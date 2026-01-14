import express from "express";
import {supabaseAdmin} from "../config/supabase.js";

const router = express.Router();

/**
 * 重新评估并更新所有 badges
 * 逻辑：检查该 unit 的所有学生，移除不符合条件的 badges（超过前5名）
 */
async function revalidateAllBadges(unitId, postClass) {
  try {
    console.log(`🔄 Revalidating all badges for unit ${unitId}, postClass: ${postClass}`);

    // 1. 统计该 unit + postClass 组合下，有多少个不同的学生完成了 mapping 游戏
    const { data, error } = await supabaseAdmin
      .from('mapping_game_attempts')
      .select('studentid')
      .eq('unitid', unitId)
      .eq('post_class', !!postClass);

    if (error) {
      console.error('Error fetching mapping attempts:', error);
      return;
    }

    // 使用 Set 去重，统计不同的学生数量
    const uniqueStudents = new Set(data.map(row => row.studentid));
    const totalCompletedStudents = uniqueStudents.size;
    
    console.log(`📊 Total students who completed mapping game for unit ${unitId} (postClass=${postClass}): ${totalCompletedStudents}`);

    // 2. 获取对应的 badge
    const badgeNumber = unitId;
    const { data: award, error: awardError } = await supabaseAdmin
      .from('awards')
      .select('awardid, badgename')
      .eq('badgenumber', badgeNumber)
      .single();

    if (awardError || !award) {
      console.error(`❌ Badge ${badgeNumber} not found:`, awardError);
      return;
    }

    // 3. 获取所有拥有该 badge 的学生
    const { data: awardedStudents } = await supabaseAdmin
      .from('student_awards')
      .select('studentid')
      .eq('awardid', award.awardid);

    // 4. 移除不符合条件的 badges
    if (awardedStudents) {
      for (const {studentid} of awardedStudents) {
        // 如果学生没有游戏记录，或者总人数超过5，移除 badge
        if (!uniqueStudents.has(studentid) || totalCompletedStudents > 5) {
          const { error: deleteError } = await supabaseAdmin
            .from('student_awards')
            .delete()
            .eq('studentid', studentid)
            .eq('awardid', award.awardid);

          if (!deleteError) {
            console.log(`🗑️ Removed badge from student ${studentid} (no longer eligible)`);
          }
        }
      }
    }

    // 5. 为符合条件的学生授予 badge（如果他们还没有）
    if (totalCompletedStudents <= 5) {
      for (const studentId of uniqueStudents) {
        const { data: existingAward } = await supabaseAdmin
          .from('student_awards')
          .select('*')
          .eq('studentid', studentId)
          .eq('awardid', award.awardid)
          .single();

        if (!existingAward) {
          const { error: insertError } = await supabaseAdmin
            .from('student_awards')
            .insert({
              studentid: studentId,
              awardid: award.awardid,
            });

          if (!insertError) {
            console.log(`🎉 Badge "${award.badgename}" awarded to student ${studentId}!`);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error in revalidateAllBadges:', error);
  }
}

/**
 * 检查并授予 badge（旧版本，保留兼容性）
 */
async function checkAndAwardBadge(studentId, unitId, postClass) {
  // 直接调用新的重新验证函数
  await revalidateAllBadges(unitId, postClass);
}

/**
 * POST /games/mapping
 * Body:
 * {
 *   unitId: number;
 *   postClass?: boolean;        // false = pre-class, true = post-class
 *   snapshot: MappingAttemptSnapshot;
 * }
 */
router.post("/", async (req, res) => {
  try {
    const {unitId, postClass = false, snapshot} = req.body;

    if (!snapshot) {
      return res.status(400).json({error: "Missing snapshot"});
    }

    const {studentId, score, attempt} = snapshot;

    if (!studentId) {
      return res.status(400).json({error: "snapshot.studentId is required"});
    }

    if (!score || typeof score.placedIcons !== "number") {
      return res.status(400).json({error: "snapshot.score {placedIcons} required"});
    }

    if (!unitId) {
      return res.status(400).json({error: "unitId is required"});
    }

    // 🔒 1) Check if this student already has a result for this unit+mode (pre/post)
    const {data: existing, error: existingError} = await supabaseAdmin
      .from("mapping_game_attempts")
      .select("*")
      .eq("studentid", studentId)
      .eq("unitid", unitId)
      .eq("post_class", !!postClass) // 👈 include pre/post dimension
      .order("created_at", {ascending: false})
      .limit(1)
      .maybeSingle();

    if (existingError) {
      console.error("Supabase existing check error:", existingError);
      return res.status(500).json({error: existingError.message});
    }

    if (existing) {
      // 🔄 Update existing attempt with new data
      const {data: updatedData, error: updateError} = await supabaseAdmin
        .from("mapping_game_attempts")
        .update({
          placed_icons: score.placedIcons,
          total_icons: score.total || score.placedIcons,
          snapshot,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (updateError) {
        console.error("Supabase update error (mapping_game_attempts):", updateError);
        return res.status(500).json({error: updateError.message});
      }

      return res.status(200).json({
        attempt: updatedData,
        alreadyExists: true,
        updated: true,
      });
    }

    // 🔓 2) No previous attempt for this combination — insert the FIRST result
    const {data, error} = await supabaseAdmin
      .from("mapping_game_attempts")
      .insert({
        studentid: studentId,
        unitid: unitId,
        post_class: !!postClass,
        attempt_number: attempt ?? 1,
        placed_icons: score.placedIcons,
        total_icons: score.total || score.placedIcons,
        snapshot,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error (mapping_game_attempts):", error);
      return res.status(500).json({error: error.message});
    }

    // 🏆 检查是否应该授予 badge（前5名完成的学生）
    await checkAndAwardBadge(studentId, unitId, postClass);

    return res.status(201).json({
      attempt: data,
      alreadyExists: false,
      updated: false,
    });
  } catch (err) {
    console.error("POST /games/mapping error:", err);
    return res.status(500).json({error: "Internal server error"});
  }
});

/**
 * GET /api/games/mapping/:studentId
 * Optional query params:
 *   ?unitId=1         -> filter by unit
 *   postClass=true  -> filter by post-class attempts
 *   ?latestOnly=true  -> return just the most recent attempt
 *
 * Returns rows from mapping_game_attempts (including snapshot).
 */
router.get("/:studentId", async (req, res) => {
  try {
    const {studentId} = req.params;
    const {unitId, latestOnly, postClass} = req.query;

    if (!studentId) {
      return res.status(400).json({error: "studentId is required"});
    }

    let query = supabaseAdmin
      .from("mapping_game_attempts")
      .select("*")
      .eq("studentid", studentId)
      .order("created_at", {ascending: false});

    if (unitId) {
      const u = Number(unitId);
      if (!Number.isNaN(u)) {
        query = query.eq("unitid", u);
      }
    }

    if (typeof postClass !== "undefined") {
      // postClass will be "true" | "false" as string
      const flag = postClass === "true";
      query = query.eq("post_class", flag);
    }

    const {data, error} = await query;

    if (error) {
      console.error("Supabase select error (mapping_game_attempts):", error);
      return res.status(500).json({error: error.message});
    }

    if (!data || data.length === 0) {
      return res.json([]);
    }

    if (latestOnly === "true") {
      // 为前端优化数据结构
      const result = data[0];
      if (result) {
        return res.json({
          ...result,
          // 添加便于前端使用的字段映射
          studentId: result.studentid, // 映射为驼峰命名
          unitId: result.unitid,
        });
      }
      return res.json(result);
    }

    return res.json(data);
  } catch (err) {
    console.error("GET /games/mapping/:studentId error:", err);
    return res.status(500).json({error: "Internal server error"});
  }
});

export default router;
