import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession} from "../middleware/auth.js";

const router = express.Router();

/**
 * 验证并清理单个学生的所有 badges
 * 检查该学生的每个 badge 是否仍然符合获得条件
 */
async function validateStudentBadges(studentId) {
  try {
    console.log(`🔍 Validating badges for student ${studentId}`);

    // 获取该学生拥有的所有 badges
    const {data: studentAwards, error: awardsError} = await supabaseAdmin
      .from('student_awards')
      .select(`
        awardid,
        awards (
          badgenumber
        )
      `)
      .eq('studentid', studentId);

    if (awardsError) {
      console.error('  ❌ Error fetching student awards:', awardsError);
      return; // 出错也不影响主流程
    }

    if (!studentAwards || studentAwards.length === 0) {
      console.log(`  ✅ No badges to validate`);
      return;
    }

    const gameTables = {
      1: 'mapping_game_attempts',
      2: 'sorting_game_attempts',
      6: 'dialogue_game_attempts',
    };

    // 检查每个 badge
    for (const award of studentAwards) {
      if (!award.awards) {
        console.warn(`  ⚠️ Award ${award.awardid} has no badge info, skipping`);
        continue;
      }

      const unitId = award.awards.badgenumber;
      const tableName = gameTables[unitId];

      if (!tableName) {
        console.log(`  ⚠️ No game table for unit ${unitId}, skipping`);
        continue;
      }

      // 检查 pre-class 和 post-class
      let badgeShouldBeRemoved = true;
      for (const postClass of [false, true]) {
        // 统计该 unit + postClass 下完成游戏的所有学生
        const {data: allAttempts, error: attemptsError} = await supabaseAdmin
          .from(tableName)
          .select('studentid')
          .eq('unitid', unitId)
          .eq('post_class', postClass);

        if (attemptsError) {
          console.error(`  ❌ Error fetching attempts from ${tableName}:`, attemptsError);
          continue;
        }

        const uniqueStudents = new Set(allAttempts?.map(row => row.studentid) || []);
        const totalStudents = uniqueStudents.size;
        const studentHasAttempt = uniqueStudents.has(studentId);

        console.log(`  📊 Unit ${unitId} postClass=${postClass}: ${totalStudents} students, student has attempt: ${studentHasAttempt}`);

        // 如果学生有游戏记录，并且总人数 <= 5，badge 应该保留
        if (studentHasAttempt && totalStudents <= 5) {
          badgeShouldBeRemoved = false;
          console.log(`  ✅ Badge ${unitId} should be kept`);
          break;
        }
      }

      // 移除不符合条件的 badge
      if (badgeShouldBeRemoved) {
        const {error: deleteError} = await supabaseAdmin
          .from('student_awards')
          .delete()
          .eq('studentid', studentId)
          .eq('awardid', award.awardid);

        if (deleteError) {
          console.error(`  ❌ Error removing badge:`, deleteError);
        } else {
          console.log(`  🗑️ Removed badge ${unitId} from student ${studentId} (no longer eligible)`);
        }
      }
    }

    console.log(`  ✅ Badge validation complete for student ${studentId}`);
  } catch (error) {
    console.error('❌ Error validating student badges:', error);
    // 不要抛出错误，让主流程继续执行
  }
}

// @route   GET /api/students/:studentId
// @desc    Get student profile information
// @access  Private (student themselves or teacher)
router.get("/:studentId", authenticateSession, async (req, res, next) => {
  try {
    const {studentId} = req.params;

    // Check permissions
    if (req.user.role === "student" && req.user.userID !== studentId) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    const {data: student, error} = await supabaseAdmin
      .from("students")
      .select(
        `
        *,
        users (
          firstname,
          lastname
        )
      `
      )
      .eq("studentid", studentId)
      .single();

    if (error || !student) {
      return res.status(404).json({
        success: false,
        error: "Student not found",
      });
    }

    res.json({
      success: true,
      data: {student},
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/students/:studentId/progress
// @desc    Get student learning progress with game completion status
// @access  Private (student themselves or teacher)
router.get("/:studentId/progress", authenticateSession, async (req, res, next) => {
  try {
    const {studentId} = req.params;

    // Check permissions
    if (req.user.role === "student" && req.user.userID !== studentId) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    // 🔥 在获取进度之前先验证并清理 badges
    await validateStudentBadges(studentId);

    const {data: student, error: studentError} = await supabaseAdmin
      .from("students")
      .select("*")
      .eq("studentid", studentId)
      .single();

    if (studentError || !student) {
      return res.status(404).json({
        success: false,
        error: "Student not found",
      });
    }

    // Get all units for progress tracking
    const {data: units, error: unitsError} = await supabaseAdmin
      .from("units")
      .select("*")
      .order("unitnumber");

    if (unitsError) {
      throw unitsError;
    }

    // 🎮 Get game completion status for each unit
    // Check dialogue game attempts
    const {data: dialogueAttempts, error: dialogueError} = await supabaseAdmin
      .from("dialogue_game_attempts")
      .select("unitid, post_class, created_at")
      .eq("studentid", studentId);

    if (dialogueError) {
      console.error("Error fetching dialogue attempts:", dialogueError);
    } else {
      console.log("🎮 Dialogue attempts for student", studentId, ":", dialogueAttempts);
    }

    // Check sorting game attempts
    const {data: sortingAttempts, error: sortingError} = await supabaseAdmin
      .from("sorting_game_attempts")
      .select("unitid, post_class, created_at")
      .eq("studentid", studentId);

    if (sortingError) {
      console.error("Error fetching sorting attempts:", sortingError);
    } else {
      console.log("🎮 Sorting attempts for student", studentId, ":", sortingAttempts);
    }

    // Check mapping game attempts
    const {data: mappingAttempts, error: mappingError} = await supabaseAdmin
      .from("mapping_game_attempts")
      .select("unitid, post_class, created_at")
      .eq("studentid", studentId);

    if (mappingError) {
      console.error("Error fetching mapping attempts:", mappingError);
    } else {
      console.log("🎮 Mapping attempts for student", studentId, ":", mappingAttempts);
    }

    // Build progress map for each unit
    const unitsWithProgress = units.map(unit => {
      const unitId = unit.unitid;

      // Check if dialogue game is completed for this unit
      const dialoguePre = dialogueAttempts?.find(a => a.unitid === unitId && !a.post_class);
      const dialoguePost = dialogueAttempts?.find(a => a.unitid === unitId && a.post_class);

      // Check if sorting game is completed for this unit
      const sortingPre = sortingAttempts?.find(a => a.unitid === unitId && !a.post_class);
      const sortingPost = sortingAttempts?.find(a => a.unitid === unitId && a.post_class);

      // Check if mapping game is completed for this unit
      const mappingPre = mappingAttempts?.find(a => a.unitid === unitId && !a.post_class);
      const mappingPost = mappingAttempts?.find(a => a.unitid === unitId && a.post_class);

      // Determine overall pre/post status
      // A unit is "COMPLETED" if at least one game (dialogue, sorting, or mapping) is completed
      const preClassStatus = (dialoguePre || sortingPre || mappingPre) ? "COMPLETED" : "NOT STARTED";
      const afterClassStatus = (dialoguePost || sortingPost || mappingPost) ? "COMPLETED" : "NOT STARTED";

      // Get last played date
      const allAttempts = [
        dialoguePre, dialoguePost,
        sortingPre, sortingPost,
        mappingPre, mappingPost
      ].filter(Boolean);

      const lastPlayed = allAttempts.length > 0
        ? allAttempts.reduce((latest, attempt) => {
            return new Date(attempt.created_at) > new Date(latest.created_at) ? attempt : latest;
          }).created_at
        : null;

      return {
        ...unit,
        preClassStatus,
        afterClassStatus,
        lastPlayed,
        games: {
          dialogue: {
            preClass: dialoguePre ? "COMPLETED" : "NOT STARTED",
            afterClass: dialoguePost ? "COMPLETED" : "NOT STARTED",
          },
          sorting: {
            preClass: sortingPre ? "COMPLETED" : "NOT STARTED",
            afterClass: sortingPost ? "COMPLETED" : "NOT STARTED",
          },
          mapping: {
            preClass: mappingPre ? "COMPLETED" : "NOT STARTED",
            afterClass: mappingPost ? "COMPLETED" : "NOT STARTED",
          }
        }
      };
    });

    // 🔢 Calculate unitsCompleted and badgesCount
    const unitsCompleted = unitsWithProgress.filter(unit => 
      unit.preClassStatus === "COMPLETED" || unit.afterClassStatus === "COMPLETED"
    ).length;

    // Get badges count from student_awards table
    const {data: earnedAwards, error: awardsError} = await supabaseAdmin
      .from("student_awards")
      .select("awardid")
      .eq("studentid", studentId);

    const badgesCount = earnedAwards ? earnedAwards.length : 0;

    // ⭐ Calculate stars: 每完成一个游戏（pre 或 post）获得 1 个 star
    let totalStars = 0;
    unitsWithProgress.forEach(unit => {
      // 计算每个 unit 完成的游戏数量
      if (unit.games.dialogue.preClass === "COMPLETED") totalStars++;
      if (unit.games.dialogue.afterClass === "COMPLETED") totalStars++;
      if (unit.games.sorting.preClass === "COMPLETED") totalStars++;
      if (unit.games.sorting.afterClass === "COMPLETED") totalStars++;
      if (unit.games.mapping.preClass === "COMPLETED") totalStars++;
      if (unit.games.mapping.afterClass === "COMPLETED") totalStars++;
    });

    res.json({
      success: true,
      data: {
        student,
        units: unitsWithProgress,
        starsNumber: totalStars, // 使用动态计算的 stars
        badgesCount,
        unitsCompleted,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/students/:studentId/awards
// @desc    Get student earned awards/badges
// @access  Private (student themselves or teacher)
router.get("/:studentId/awards", authenticateSession, async (req, res, next) => {
  try {
    const {studentId} = req.params;

    // Check permissions
    if (req.user.role === "student" && req.user.userID !== studentId) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    // 🔥 在获取 badges 之前先验证并清理
    await validateStudentBadges(studentId);

    const {data: earnedAwards, error} = await supabaseAdmin
      .from("student_awards")
      .select(
        `
        earned_at,
        awards (
          awardid,
          badgename,
          badgenumber
        )
      `
      )
      .eq("studentid", studentId)
      .order("earned_at", {ascending: false});

    if (error) {
      throw error;
    }

    // Get all available awards
    const {data: allAwards, error: awardsError} = await supabaseAdmin
      .from("awards")
      .select("*")
      .order("badgenumber");

    if (awardsError) {
      throw awardsError;
    }

    const earnedAwardIds = earnedAwards.map((ea) => ea.awards.awardid);
    const availableAwards = allAwards.filter((award) => !earnedAwardIds.includes(award.awardid));

    res.json({
      success: true,
      data: {
        earnedAwards,
        availableAwards,
        totalEarned: earnedAwards.length,
        totalAvailable: allAwards.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
