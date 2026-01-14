import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession, requireRole} from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/classes/:classId/students
// @desc    Get students in a class
// @access  Private (Teachers only)
router.get(
  "/:classId/students",
  authenticateSession,
  requireRole(["teacher"]),
  async (req, res, next) => {
    try {
      const {classId} = req.params;

      const {data: students, error} = await supabaseAdmin
        .from("students")
        .select(
          `
        *,
        users (
          first_name,
          last_name,
          email,
          avatar_url
        )
      `
        )
        .eq("class_id", classId);

      if (error) {
        throw error;
      }

      res.json({
        success: true,
        data: {students},
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/classes/:classId/progress
// @desc    Get class progress for a specific unit
// @access  Private (Teachers only)
router.get(
  "/:classId/progress",
  authenticateToken,
  requireRole(["teacher"]),
  async (req, res, next) => {
    try {
      const {classId} = req.params;
      const {unitId} = req.query;

      let query = supabaseAdmin
        .from("student_unit_progress")
        .select(
          `
        *,
        students!inner (
          student_id,
          student_name,
          class_id
        ),
        units (
          unit_number,
          unit_name
        )
      `
        )
        .eq("students.class_id", classId);

      if (unitId) {
        query = query.eq("unit_id", parseInt(unitId));
      }

      const {data: progress, error} = await query;

      if (error) {
        throw error;
      }

      res.json({
        success: true,
        data: {progress},
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
