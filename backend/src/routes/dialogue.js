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

    // 1. 统计该 unit + postClass 组合下，有多少个不同的学生完成了 dialogue 游戏
    const { data, error } = await supabaseAdmin
      .from('dialogue_game_attempts')
      .select('studentid')
      .eq('unitid', unitId)
      .eq('post_class', !!postClass);

    if (error) {
      console.error('Error fetching dialogue attempts:', error);
      return;
    }

    // 使用 Set 去重，统计不同的学生数量
    const uniqueStudents = new Set(data.map(row => row.studentid));
    const totalCompletedStudents = uniqueStudents.size;
    
    console.log(`📊 Total students who completed dialogue game for unit ${unitId} (postClass=${postClass}): ${totalCompletedStudents}`);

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
 * POST /games/dialogue
 * Body:
 * {
 *   unitId: number;              // default 6
 *   postClass?: boolean;         // false = pre-class, true = post-class (after-class)
 *   snapshot: DialogueAttemptSnapshot;
 * }
 * 
 * snapshot format:
 * {
 *   studentId: string;
 *   results: Array<{
 *     questionNumber: number;    // 1-8
 *     topic: string;
 *     choiceId: string;
 *     level: 'healthy' | 'moderate' | 'unhealthy';
 *   }>;
 *   healthCounts: {
 *     healthy: number;
 *     moderate: number;
 *     unhealthy: number;
 *   };
 * }
 */
router.post("/", async (req, res) => {
  try {
    const { unitId = 6, postClass = false, snapshot } = req.body;

    console.log("🎮 ========== DIALOGUE GAME POST ==========");
    console.log("📦 Request body:", JSON.stringify(req.body, null, 2));
    console.log("📦 unitId:", unitId);
    console.log("📦 postClass:", postClass);
    console.log("📦 snapshot:", snapshot ? "exists" : "MISSING");

    if (!snapshot) {
      console.log("❌ ERROR: Missing snapshot");
      return res.status(400).json({ error: "Missing snapshot" });
    }

    const { studentId, results, healthCounts } = snapshot;

    console.log("👤 studentId from snapshot:", studentId);
    console.log("📊 results length:", results ? results.length : 0);
    console.log("💚 healthCounts:", healthCounts);

    if (!studentId) {
      return res.status(400).json({ error: "snapshot.studentId is required" });
    }

    if (!results || !Array.isArray(results) || results.length !== 8) {
      return res.status(400).json({ error: "snapshot.results must be an array of 8 questions" });
    }

    if (!healthCounts || 
        typeof healthCounts.healthy !== "number" || 
        typeof healthCounts.moderate !== "number" || 
        typeof healthCounts.unhealthy !== "number") {
      return res.status(400).json({ 
        error: "snapshot.healthCounts {healthy, moderate, unhealthy} required" 
      });
    }

    // 🔒 1) Check if this student already has a result for this unit+mode (pre/post)
    const { data: existing, error: existingError } = await supabaseAdmin
      .from("dialogue_game_attempts")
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
      // 🔄 Update existing record with the latest attempt
      console.log("📝 Updating existing dialogue game attempt:", existing.id);
      
      const { data: updated, error: updateError } = await supabaseAdmin
        .from("dialogue_game_attempts")
        .update({
          healthy_count: healthCounts.healthy,
          moderate_count: healthCounts.moderate,
          unhealthy_count: healthCounts.unhealthy,
          snapshot,
          created_at: new Date().toISOString(), // Update timestamp to latest
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (updateError) {
        console.error("Supabase update error:", updateError);
        return res.status(500).json({ 
          success: false,
          error: updateError.message 
        });
      }

      return res.status(200).json({
        success: true,
        updated: true,
        data: {
          attempt: updated
        }
      });
    }

    // 🔓 2) No previous attempt for this combination — insert the FIRST result
    console.log("💾 ========== INSERTING NEW RECORD ==========");
    console.log("💾 studentid:", studentId);
    console.log("💾 unitid:", unitId);
    console.log("💾 post_class:", !!postClass);
    
    const { data, error } = await supabaseAdmin
      .from("dialogue_game_attempts")
      .insert({
        studentid: studentId,
        unitid: unitId,
        post_class: !!postClass,
        attempt_number: 1,
        healthy_count: healthCounts.healthy,
        moderate_count: healthCounts.moderate,
        unhealthy_count: healthCounts.unhealthy,
        snapshot,
      })
      .select()
      .single();

    if (error) {
      console.error("❌ ========== SUPABASE INSERT ERROR ==========");
      console.error("❌ Error:", JSON.stringify(error, null, 2));
      return res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }

    console.log("✅ ========== INSERT SUCCESSFUL ==========");
    console.log("✅ Inserted data:", JSON.stringify(data, null, 2));

    // 🏆 检查是否应该授予 badge（前5名完成的学生）
    await checkAndAwardBadge(studentId, unitId, postClass);

    return res.status(201).json({ 
      success: true,
      data: {
        attempt: data
      },
      created: true 
    });
  } catch (err) {
    console.error("POST /games/dialogue error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/games/dialogue/:studentId
 * Optional query params:
 *   ?unitId=6         -> filter by unit
 *   ?postClass=true   -> filter by post-class attempts
 *   ?latestOnly=true  -> return just the most recent attempt
 *   ?role=student     -> filter data by role (student/teacher)
 *
 * Returns rows from dialogue_game_attempts.
 * - Student role: Only sees choiceId (not health level)
 * - Teacher role: Sees everything including health levels
 */
router.get("/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const { unitId, latestOnly, postClass, role } = req.query;

    if (!studentId) {
      return res.status(400).json({ error: "studentId is required" });
    }

    // 🆔 Fetch student name from users table
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("firstname, lastname")
      .eq("userid", studentId)
      .single();

    let studentFirstName = "Unknown";
    let studentLastName = "";
    
    if (!userError && userData) {
      studentFirstName = userData.firstname || "Unknown";
      studentLastName = userData.lastname || "Doe"; // 默认 fallback
      console.log("📝 Retrieved student name:", { studentId, firstName: studentFirstName, lastName: studentLastName });
    } else {
      console.error("❌ Error fetching user data:", userError);
    }

    let query = supabaseAdmin
      .from("dialogue_game_attempts")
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
      console.error("Supabase select error (dialogue_game_attempts):", error);
      return res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }

    if (!data || data.length === 0) {
      return res.json({
        success: true,
        data: {
          attempts: []
        }
      });
    }

    // 🎭 Filter data based on role
    let filteredData = data;
    
    if (role === "student") {
      // Student view: Hide health levels, only show choices
      filteredData = data.map(attempt => {
        // snapshot 是一个对象: { studentId, results, healthCounts }
        // 对于学生，只返回 results 数组，并隐藏 level 信息
        const snapshot = attempt.snapshot || {};
        const results = Array.isArray(snapshot.results) ? snapshot.results : [];
        
        return {
          id: attempt.id,
          studentid: attempt.studentid,
          unitid: attempt.unitid,
          post_class: attempt.post_class,
          attempt_number: attempt.attempt_number,
          created_at: attempt.created_at,
          // 只返回 results 数组，每个 result 只包含 questionNumber, topic, choiceId（不包含 level）
          snapshot: results.map(r => ({
            questionNumber: r.questionNumber,
            topic: r.topic,
            choiceId: r.choiceId,
            // level is hidden for students
          })),
        };
      });
    } else if (role === "teacher") {
      // Teacher view: Show everything including health levels
      filteredData = data;
    } else {
      // No role specified: return raw data (for backwards compatibility)
      filteredData = data;
    }

    if (latestOnly === "true") {
      return res.json({
        success: true,
        data: {
          attempt: filteredData[0],
          studentFirstName,
          studentLastName,
        }
      });
    }

    return res.json({
      success: true,
      data: {
        attempts: filteredData,
        studentFirstName,
        studentLastName,
      }
    });
  } catch (err) {
    console.error("GET /games/dialogue/:studentId error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
