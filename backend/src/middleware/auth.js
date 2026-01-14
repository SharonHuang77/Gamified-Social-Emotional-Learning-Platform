

export const authenticateSession = (req, res, next) => {
  try {
    if (!req.session || !req.session.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    // Attach user from session to req.user for convenience
    req.user = req.session.user; 
    next();
  } catch (error) {
    next(error);
  }
};

// Role-based middleware stays almost the same
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    // roles can be ['student'], ['teacher'], or ['student', 'teacher']
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: "Insufficient permissions",
      });
    }

    next();
  };
};

export const requireTeacher = (req, res, next) => {
  return requireRole(["teacher"])(req, res, next);
};

export const requireStudent = (req, res, next) => {
  return requireRole(["student"])(req, res, next);
};

export const requireAuthenticated = (req, res, next) => {
  return requireRole(["student", "teacher"])(req, res, next);
};

export function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: "Not authenticated" });
}