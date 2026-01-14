import express from "express";
import {supabaseAdmin} from "../config/supabase.js";
import {authenticateSession} from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/games/:studentId/history
// @desc    Get student game history (all games combined)
// @access  Private
router.get("/:studentId/history", authenticateSession, async (req, res, next) => {
  try {
    const {studentId} = req.params;

    // Check permissions
    if (req.user.role === "student" && req.user.userID !== studentId) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    // Get mapping game attempts
    const {data: mappingAttempts, error: mappingError} = await supabaseAdmin
      .from("mapping_game_attempts")
      .select("*, units(unitNumber, unitName)")
      .eq("studentID", studentId)
      .order("created_at", {ascending: false});

    // Get sorting game attempts
    const {data: sortingAttempts, error: sortingError} = await supabaseAdmin
      .from("sorting_game_attempts")
      .select("*, units(unitNumber, unitName)")
      .eq("studentID", studentId)
      .order("created_at", {ascending: false});

    // Get dialogue game attempts
    const {data: dialogueAttempts, error: dialogueError} = await supabaseAdmin
      .from("dialogue_game_attempts")
      .select("*, units(unitNumber, unitName)")
      .eq("studentID", studentId)
      .order("created_at", {ascending: false});

    if (mappingError || sortingError || dialogueError) {
      throw mappingError || sortingError || dialogueError;
    }

    // Combine and format all game attempts
    const allAttempts = [
      ...(mappingAttempts?.map((attempt) => ({...attempt, gameType: "mapping"})) || []),
      ...(sortingAttempts?.map((attempt) => ({...attempt, gameType: "sorting"})) || []),
      ...(dialogueAttempts?.map((attempt) => ({...attempt, gameType: "dialogue"})) || []),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({
      success: true,
      data: {
        attempts: allAttempts,
        summary: {
          totalAttempts: allAttempts.length,
          mappingAttempts: mappingAttempts?.length || 0,
          sortingAttempts: sortingAttempts?.length || 0,
          dialogueAttempts: dialogueAttempts?.length || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
