const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const compression = require("compression");
const morgan = require("morgan");
const mongoSanitize = require("express-mongo-sanitize");
const helmetConfig   = require("./middlewares/helmet.middleware");
const { apiLimiter } = require("./middlewares/rateLimiter.middleware");
const { errorHandler } = require("./middlewares/error.middleware");

const app = express();

// ─── 1. Security — Helmet (first) ─────────────────────────────────────────────
app.use(helmetConfig);

// Make req.query writable (Express 5+ compatibility)
app.use((req, res, next) => {
  Object.defineProperty(req, "query", {
    value:        { ...req.query },
    writable:     true,
    configurable: true,
    enumerable:   true
  });
  next();
});

// ─── 2. CORS ──────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin:      process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// ─── 3. Body Parsers ──────────────────────────────────────────────────────────
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// ─── 4. Mongo Sanitize — prevent NoSQL injection ─────────────────────────────
app.use(mongoSanitize({
  onSanitizeError: (req, res) => {
    res.status(400).json({ success: false, message: "Invalid input characters detected" });
  }
}));

// ─── 5. Compression ───────────────────────────────────────────────────────────
app.use(compression());

// ─── 6. Request Logging ───────────────────────────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// ─── 7. Global Rate Limit ─────────────────────────────────────────────────────
// Auth and payment routes get stricter limits defined in their own routers.
app.use("/api", apiLimiter);

// ─── 8. Health Check ──────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    status:      "ok",
    service:     "Smart Service API",
    environment: process.env.NODE_ENV || "development",
    timestamp:   new Date().toISOString()
  });
});

// ─── 9. API Routes ────────────────────────────────────────────────────────────
app.use("/api", require("./routes/index.routes"));

// ─── 10. 404 Handler ──────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status:  404,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ─── 11. Global Error Handler (must be last) ──────────────────────────────────
app.use(errorHandler);

module.exports = app;
