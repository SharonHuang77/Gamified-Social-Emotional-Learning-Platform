import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession} from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/badges/cleanup/:studentId/:unitId
// @desc    清理不符合条件的 badges（当游戏记录被删除后）
// @access  Private
router.get("/cleanup/:studentId/:unitId", authenticateSession, async (req, res, next) => {
  try {
    const {studentId, unitId} = req.params;
    
    console.log(`🧹 Cleaning up badges for student ${studentId}, unit ${unitId}`);

    // 1. 检查该学生在该 unit 的游戏完成情况（pre 和 post 分别检查）
    const gameTables = {
      1: 'mapping_game_attempts',
      2: 'sorting_game_attempts',
      6: 'dialogue_game_attempts',
    };

    const tableName = gameTables[parseInt(unitId)];
    if (!tableName) {
      return res.json({success: true, message: 'No game table for this unit'});
    }

    // 检查 pre-class 和 post-class
    for (const postClass of [false, true]) {
      // 2. 统计该 unit + postClass 下完成游戏的学生数
      const {data: allAttempts} = await supabaseAdmin
        .from(tableName)
        .select('studentid')
        .eq('unitid', parseInt(unitId))
        .eq('post_class', postClass);

      const uniqueStudents = new Set(allAttempts?.map(row => row.studentid) || []);
      const totalStudents = uniqueStudents.size;

      // 3. 检查该学生是否在前5名
      const studentHasAttempt = uniqueStudents.has(studentId);

      console.log(`  → Unit ${unitId} postClass=${postClass}: ${totalStudents} students, current student has attempt: ${studentHasAttempt}`);

      // 4. 如果学生没有游戏记录，或者排名超过第5，移除 badge
      if (!studentHasAttempt || totalStudents > 5) {
        const {data: award} = await supabaseAdmin
          .from('awards')
          .select('awardid')
          .eq('badgenumber', parseInt(unitId))
          .single();

        if (award) {
          const {error: deleteError} = await supabaseAdmin
            .from('student_awards')
            .delete()
            .eq('studentid', studentId)
            .eq('awardid', award.awardid);

          if (!deleteError) {
            console.log(`  ✅ Removed badge ${unitId} from student ${studentId}`);
          }
        }
      }
    }

    res.json({success: true, message: 'Badges cleaned up'});
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/badges
// @desc    Get all badges/awards
// @access  Private
router.get("/", authenticateSession, async (req, res, next) => {
  try {
    const {data: awards, error} = await supabaseAdmin
      .from("awards")
      .select("*")
      .order("badgenumber", { ascending: true });

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: {awards},
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/badges/:studentId/award/:badgeId
// @desc    Award a badge to a student
// @access  Private (Teachers only or system)
router.post("/:studentId/award/:badgeId", authenticateSession, async (req, res, next) => {
  try {
    const {studentId, badgeId} = req.params;

    // Check if student can only award to themselves or if teacher
    if (req.user.role === "student" && req.user.user_id !== studentId) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    // Check if badge already awarded
    const {data: existingBadge} = await supabaseAdmin
      .from("student_badges")
      .select("*")
      .eq("student_id", studentId)
      .eq("badge_id", badgeId)
      .single();

    if (existingBadge) {
      return res.status(409).json({
        success: false,
        error: "Badge already awarded to this student",
      });
    }

    // Award the badge
    const {data: awardedBadge, error} = await supabaseAdmin
      .from("student_badges")
      .insert([
        {
          student_id: studentId,
          badge_id: parseInt(badgeId),
        },
      ])
      .select(
        `
        *,
        badges (
          badge_name,
          description,
          icon_url
        )
      `
      )
      .single();

    if (error) {
      throw error;
    }

    // Update student badge count
    const {data: student} = await supabaseAdmin
      .from("students")
      .select("badges_earned")
      .eq("student_id", studentId)
      .single();

    if (student) {
      await supabaseAdmin
        .from("students")
        .update({
          badges_earned: (student.badges_earned || 0) + 1,
        })
        .eq("student_id", studentId);
    }

    res.status(201).json({
      success: true,
      data: {awardedBadge},
    });
  } catch (error) {
    next(error);
  }
});

export default router;
