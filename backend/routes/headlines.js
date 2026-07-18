const express = require("express");
const { body, validationResult } = require("express-validator");
const { generateHeadline } = require("../controllers/headlineController");
const router = express.Router();

const VALID_TOPICS = ["Health", "Politics", "Technology", "Climate", "Sports", "Science", "Finance", "Entertainment", "Education", "Food"];
const VALID_LANGS = ["en", "hi", "ta", "te", "kn", "ml", "mr", "bn", "gu", "pa"];
const VALID_DIFF = ["easy", "medium", "hard"];

const validate = [
  body("topic").trim().notEmpty().isIn(VALID_TOPICS).withMessage("Invalid topic."),
  body("language").optional().trim().isIn(VALID_LANGS).withMessage("Invalid language."),
  body("difficulty").optional().trim().isIn(VALID_DIFF).withMessage("Invalid difficulty."),
  (req, res, next) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ message: errs.array()[0].msg });
    next();
  }
];

router.post("/generate", validate, generateHeadline);
module.exports = router;
