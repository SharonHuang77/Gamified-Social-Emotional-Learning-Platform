import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession} from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/units
// @desc    Get all units
// @access  Private
router.get("/", authenticateSession, async (req, res, next) => {
  try {
    const {data: units, error} = await supabaseAdmin.from("units").select("*").order("unitnumber");

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: {units},
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/units/:unitId
// @desc    Get specific unit
// @access  Private
router.get("/:unitId", authenticateSession, async (req, res, next) => {
  try {
    const {unitId} = req.params;

    const {data: unit, error} = await supabaseAdmin
      .from("units")
      .select("*")
      .eq("unitid", unitId)
      .single();

    if (error || !unit) {
      return res.status(404).json({
        success: false,
        error: "Unit not found",
      });
    }

    res.json({
      success: true,
      data: {unit},
    });
  } catch (error) {
    next(error);
  }
});

export default router;
