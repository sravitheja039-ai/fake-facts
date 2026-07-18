require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const headlineRoutes = require("./routes/headlines");
const scoreRoutes = require("./routes/scores");

const app = express();

// ── Connect DB ──────────────────────────────────────────────────────────────
connectDB();

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "*" }));
app.use(express.json({ limit: "10kb" }));

// ── Global rate limiter: 120 req / 15 min per IP ─────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." }
});
app.use(globalLimiter);

// ── Stricter limiter for headline generation ──────────────────────────────────
const headlineLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: "Too many headline requests. Please slow down." }
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/headlines", headlineLimiter, headlineRoutes);
app.use("/api/scores", scoreRoutes);

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ status: "ok", ts: Date.now() }));

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: "Route not found." }));

// ── Error handler ────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FakeOrFact server running on port ${PORT}`));
