import express from "express";
import { supabaseAdmin } from "../config/supabase.js";

const router = express.Router();

/**
 * 重新评估并更新所有 badges
 * 逻辑：检查该 unit 的所有学生，移除不符合条件的 badges（超过前5名）
 */
async function revalidateAllBadges(unitId, postClass) {
  try {
    console.log(`🔄 Revalidating all badges for unit ${unitId}, postClass: ${postClass}`);

    // 1. 统计该 unit + postClass 组合下，有多少个不同的学生完成了 sorting 游戏
    const { data, error } = await supabaseAdmin
      .from('sorting_game_attempts')
      .select('studentid')
      .eq('unitid', unitId)
      .eq('post_class', !!postClass);

    if (error) {
      console.error('Error fetching sorting attempts:', error);
      return;
    }

    // 使用 Set 去重，统计不同的学生数量
    const uniqueStudents = new Set(data.map(row => row.studentid));
    const totalCompletedStudents = uniqueStudents.size;
    
    console.log(`📊 Total students who completed sorting game for unit ${unitId} (postClass=${postClass}): ${totalCompletedStudents}`);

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
 * POST /games/sorting
 * Body:
 * {
 *   unitId: number;
 *   postClass?: boolean;        // false = pre-class, true = post-class
 *   snapshot: SortingAttemptSnapshot;
 * }
 */
router.post("/", async (req, res) => {
  try {
    const { unitId, postClass = false, snapshot } = req.body;

    if (!snapshot) {
      return res.status(400).json({ error: "Missing snapshot" });
    }

    const { studentId, score, attempt } = snapshot;

    if (!studentId) {
      return res.status(400).json({ error: "snapshot.studentId is required" });
    }

    if (!score || typeof score.correct !== "number" || typeof score.total !== "number") {
      return res.status(400).json({ error: "snapshot.score {correct, total} required" });
    }

    if (!unitId) {
      return res.status(400).json({ error: "unitId is required" });
    }

    // 🔒 1) Check if this student already has a result for this unit+mode (pre/post)
    const { data: existing, error: existingError } = await supabaseAdmin
      .from("sorting_game_attempts")
      .select("*")
      .eq("studentid", studentId)
      .eq("unitid", unitId)
      .eq("post_class", !!postClass)                 // 👈 include pre/post dimension
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingError) {
      console.error("Supabase existing check error:", existingError);
      return res.status(500).json({ error: existingError.message });
    }

    if (existing) {
      // Already have first attempt for this (student, unit, post_class)
      return res.status(200).json({
        attempt: existing,
        alreadyExists: true,
      });
    }

    // 🔓 2) No previous attempt for this combination — insert the FIRST result
    const { data, error } = await supabaseAdmin
      .from("sorting_game_attempts")
      .insert({
        studentid: studentId,
        unitid: unitId,
        post_class: !!postClass,
        attempt_number: attempt ?? 1,
        score_correct: score.correct,
        score_total: score.total,
        snapshot,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error (sorting_game_attempts):", error);
      return res.status(500).json({ error: error.message });
    }

    // 🏆 检查是否应该授予 badge（前5名完成的学生）
    await checkAndAwardBadge(studentId, unitId, postClass);

    return res.status(201).json({ attempt: data, alreadyExists: false });
  } catch (err) {
    console.error("POST /games/sorting error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/games/sorting/:studentId
 * Optional query params:
 *   ?unitId=2         -> filter by unit
 *   postClass=true  -> filter by post-class attempts
 *   ?latestOnly=true  -> return just the most recent attempt
 *
 * Returns rows from sorting_game_attempts (including snapshot).
 */
router.get("/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const { unitId, latestOnly, postClass } = req.query;

    if (!studentId) {
      return res.status(400).json({ error: "studentId is required" });
    }

    let query = supabaseAdmin
      .from("sorting_game_attempts")
      .select("*")
      .eq("studentid", studentId)
      .order("created_at", { ascending: false });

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

    const { data, error } = await query;

    if (error) {
      console.error("Supabase select error (sorting_game_attempts):", error);
      return res.status(500).json({ error: error.message });
    }

    if (!data || data.length === 0) {
      return res.json([]);
    }

    if (latestOnly === "true") {
      return res.json(data[0]);
    }

    return res.json(data);
  } catch (err) {
    console.error("GET /games/sorting/:studentId error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
