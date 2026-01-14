// src/routes/authRoutes.js (or similar)
import express from "express";
import { supabaseAdmin } from "../config/supabase.js";
import { requireAuth } from "../middleware/auth.js"; // MUST be service_role client

const router = express.Router();

/**
 * POST /auth/login
 * body: { userId, password }
 */
router.post("/login", async (req, res) => {
  let { userId, password, rememberMe } = req.body;
  userId = (userId || "").trim();

  try {
    // 1) Fetch user
    const { data: user, error } = await supabaseAdmin
      .from("users")
      .select("userid, password, firstname, lastname")
      .eq("userid", userId)
      .maybeSingle();

    console.log("SUPABASE RESULT (single user):", { user, error });

    if (error) {
      console.error("Supabase error (users):", error);
      return res.status(500).json({ error: "Database error" });
    }

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // 2) Check if teacher
    const { data: teacher } = await supabaseAdmin
      .from("teachers")
      .select("teacherid")
      .eq("userid", user.userid)
      .maybeSingle();

    // 3) Check if student
    const { data: student } = await supabaseAdmin
      .from("students")
      .select("studentid, grade, school, starsnumber")
      .eq("userid", user.userid)
      .maybeSingle();

    let role = "user";
    if (teacher) role = "teacher";
    else if (student) role = "student";

    // If rememberMe is true, make session last longer
    if (rememberMe) {
      // 1 day
      req.session.cookie.maxAge = 1000 * 60 * 60 * 24;
    } else {
      // shorter session (e.g. 1 hour)
      req.session.cookie.maxAge = 1000 * 60 * 60;
    }

    // 4) Store in session in a nice camelCase shape
    req.session.user = {
      userID: user.userid,
      firstName: user.firstname,
      lastName: user.lastname,
      role,
      teacherID: teacher?.teacherid || null,
      studentID: student?.studentid || null,
      grade: student?.grade || null,
      school: student?.school || null,
      starsNumber: student?.starsnumber ?? null,
    };

    return res.json({
      message: "Login successful",
      user: req.session.user,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /auth/logout
 * Destroys the session.
 */
router.post("/logout", (req, res) => {
  if (!req.session) {
    return res.json({ message: "Already logged out" });
  }

  req.session.destroy((err) => {
    if (err) {
      console.error("Session destroy error:", err);
      return res.status(500).json({ error: "Could not log out" });
    }
    // Let the browser delete the cookie
    res.clearCookie("sid");
    return res.json({ message: "Logged out" });
  });
});

/**
 * GET /auth/user_info
 * Returns the current logged-in user from the session.
 */
router.get("/user_info", requireAuth, (req, res) => {
  console.log("HIT /auth/user_info, session.user =", req.session.user);
  return res.json({ user: req.session.user });
});

export default router;

