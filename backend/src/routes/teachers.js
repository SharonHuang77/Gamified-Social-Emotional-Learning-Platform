import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession, requireRole} from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/teacher/students
// @desc    Get all students for teacher
// @access  Private (Teachers only)
router.get("/students", authenticateSession, requireRole(["teacher"]), async (req, res, next) => {
  try {
    const {data: students, error} = await supabaseAdmin.from("students").select(
      `
          *,
          users (
            firstname,
            lastname
          )
        `
    );

    if (error) {
      console.error("Database error in /teacher/students:", error);
      throw error;
    }

    res.json({
      success: true,
      data: {students},
    });
  } catch (error) {
    console.error("Error in /teacher/students:", error.message);
    next(error);
  }
});

// @route   GET /api/teacher/progress/:unitId
// @desc    Get class progress for specific unit
// @access  Private (Teachers only)
router.get(
  "/progress/:unitId",
  authenticateSession,
  requireRole(["teacher"]),
  async (req, res, next) => {
    try {
      const {unitId} = req.params;

      // Get all students' progress for this unit
      const {data: progress, error} = await supabaseAdmin.from("students").select(
        `
          studentid,
          starsnumber,
          users (
            firstname,
            lastname
          )
        `
      );

      if (error) {
        throw error;
      }

      res.json({
        success: true,
        data: {progress, unitId},
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/teacher/units
// @desc    Get all available units with student attempts (fallback to all units if no attempts)
// @access  Private (Teachers only)
router.get("/units", authenticateSession, requireRole(["teacher"]), async (req, res, next) => {
  try {
    // First try to get units with attempts
    const {data: unitsWithAttempts, error: attemptsError} = await supabaseAdmin
      .from("units_with_attempts")
      .select("*")
      .order("unitnumber");

    if (attemptsError) {
      throw attemptsError;
    }

    // If no units with attempts found, fallback to all units
    if (!unitsWithAttempts || unitsWithAttempts.length === 0) {
      const {data: allUnits, error: allUnitsError} = await supabaseAdmin
        .from("units")
        .select("*")
        .order("unitnumber");

      if (allUnitsError) {
        throw allUnitsError;
      }

      res.json({
        success: true,
        data: {units: allUnits},
      });
    } else {
      res.json({
        success: true,
        data: {units: unitsWithAttempts},
      });
    }
  } catch (error) {
    next(error);
  }
});

export default router;
