const mongoose = require("mongoose");
const scoreSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, index: true },
  correct: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
  accuracy: { type: Number, required: true, min: 0, max: 100 },
  topic: { type: String, required: true, trim: true },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
  streak: { type: Number, default: 0, min: 0 },
  xpEarned: { type: Number, default: 0 },
  totalXP: { type: Number, default: 0 },
  title: { type: String, default: "News Newbie" },
  createdAt: { type: Date, default: Date.now, index: true }
});
module.exports = mongoose.model("Score", scoreSchema);
