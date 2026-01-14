import compression from "compression";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import session from "express-session";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/auth.js";
import badgeRoutes from "./routes/badges.js";
import dialogueRoutes from "./routes/dialogue.js";
import gameRoutes from "./routes/games.js";
import mappingRoutes from "./routes/mapping.js";
import sortingRoutes from "./routes/sorting.js";
import studentRoutes from "./routes/students.js";
import teacherRoutes from "./routes/teachers.js";
import unitRoutes from "./routes/units.js";

import {errorHandler} from "./middleware/errorHandler.js";
import {notFound} from "./middleware/notFound.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const isDev = process.env.NODE_ENV !== "production";

// 🔹 CORS FIRST so every response (even 4xx/5xx) gets CORS headers
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Security / compression / logging
app.use(helmet());
app.use(compression());
app.use(morgan("combined"));

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 1000, // limit each IP to 1000 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later.",
  },
  // Skip limiting in development to avoid blocking yourself
  skip: () => isDev,
});

// Middleware
app.use(limiter);
// app.use(helmet());
// app.use(compression());
// app.use(
//   cors({
//     origin: process.env.CORS_ORIGIN || "http://localhost:5173",
//     credentials: true,
//   })
// );
// app.use(morgan("combined"));
// app.use(express.json({limit: "10mb"}));
// app.use(express.urlencoded({extended: true, limit: "10mb"}));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use(
  session({
    name: "sid",
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // set true if using HTTPS in prod
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// API Routes
app.use("/auth", authRoutes);
app.use("/students", studentRoutes);
app.use("/teacher", teacherRoutes);
app.use("/games", gameRoutes);
app.use("/games/mapping", mappingRoutes);
app.use("/games/sorting", sortingRoutes);
app.use("/games/dialogue", dialogueRoutes);
app.use("/units", unitRoutes);
app.use("/badges", badgeRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

export default app;
