export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Default error
  let error = {
    statusCode: err.statusCode || 500,
    message: err.message || "Internal Server Error",
  };

  // Supabase errors
  if (err.code) {
    switch (err.code) {
      case "23505": // Duplicate key
        error.statusCode = 409;
        error.message = "Resource already exists";
        break;
      case "23503": // Foreign key violation
        error.statusCode = 400;
        error.message = "Invalid reference to related resource";
        break;
      case "23502": // Not null violation
        error.statusCode = 400;
        error.message = "Missing required field";
        break;
      default:
        error.message = "Database error";
    }
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error.statusCode = 401;
    error.message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    error.statusCode = 401;
    error.message = "Token expired";
  }

  // Validation errors
  if (err.isJoi) {
    error.statusCode = 400;
    error.message = err.details[0].message;
  }

  res.status(error.statusCode).json({
    success: false,
    error: error.message,
    ...(process.env.NODE_ENV === "development" && {stack: err.stack}),
  });
};
