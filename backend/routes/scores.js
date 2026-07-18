const express = require("express");
const { body, validationResult } = require("express-validator");
const { saveScore, getLeaderboard, getUserStats } = require("../controllers/scoreController");

const router = express.Router();

const validateScore = [
  body("username")
    .trim()
    .notEmpty().withMessage("Username is required.")
    .isLength({ min: 2, max: 24 }).withMessage("Username must be 2–24 characters.")
    .matches(/^[a-zA-Z0-9_\- ]+$/).withMessage("Username contains invalid characters."),
  body("correct")
    .isInt({ min: 0 }).withMessage("correct must be a non-negative integer."),
  body("total")
    .isInt({ min: 1 }).withMessage("total must be a positive integer."),
  body("topic")
    .trim()
    .notEmpty().withMessage("Topic is required."),
  body("streak")
    .optional()
    .isInt({ min: 0 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    next();
  }
];

// POST /api/scores
router.post("/", validateScore, saveScore);

// GET /api/scores/leaderboard
router.get("/leaderboard", getLeaderboard);

// GET /api/scores/user/:username
router.get("/user/:username", getUserStats);

module.exports = router;
