const Score = require("../models/Score");
const { getTitleForXP, getNextTitle, XP_TABLE, TITLES } = require("./headlineController");

const BADGES = [
  { id: "perfect", label: "Perfect Round", emoji: "🎯", condition: (s) => s.accuracy === 100 },
  { id: "sharpshooter", label: "Sharpshooter", emoji: "🔫", condition: (s) => s.accuracy >= 90 },
  { id: "streak5", label: "On Fire", emoji: "🔥", condition: (s) => s.streak >= 5 },
  { id: "streak10", label: "Unstoppable", emoji: "⚡", condition: (s) => s.streak >= 10 },
  { id: "hardmode", label: "Hard Mode Hero", emoji: "💀", condition: (s) => s.difficulty === "hard" && s.accuracy >= 80 },
  { id: "veteran", label: "Media Veteran", emoji: "🏅", condition: (_, g) => g >= 10 },
  { id: "centurion", label: "Centurion", emoji: "💯", condition: (_, __, q) => q >= 100 },
  { id: "polymath", label: "Polymath", emoji: "🧠", condition: (_, __, ___, u) => u >= 5 },
  { id: "oracle", label: "Oracle of Truth", emoji: "🔮", condition: (_, __, ___, ____, xp) => xp >= 3500 }
];

const computeBadges = (score, games, questions, topics, xp) =>
  BADGES.filter(b => b.condition(score, games, questions, topics, xp))
    .map(({ id, label, emoji }) => ({ id, label, emoji }));

const calcXP = (correct, total, difficulty, streak) => {
  const table = XP_TABLE[difficulty] || XP_TABLE.easy;
  let xp = correct * table.correct;
  if (streak >= 5) xp += table.streak5;
  else if (streak >= 3) xp += table.streak3;
  return xp;
};

// ── Save score ────────────────────────────────────────────────────────────────
const saveScore = async (req, res) => {
  try {
    const { username, correct, total, topic, difficulty = "easy", streak = 0 } = req.body;
    if (correct > total) return res.status(400).json({ message: "correct cannot exceed total." });

    const accuracy = Number(((correct / total) * 100).toFixed(2));
    const xpEarned = calcXP(correct, total, difficulty, streak);

    // Get lifetime XP so far
    const [prev] = await Score.aggregate([
      { $match: { username: username.trim() } },
      { $group: { _id: null, totalXP: { $sum: "$xpEarned" }, totalGames: { $sum: 1 }, totalQ: { $sum: "$total" }, topics: { $addToSet: "$topic" } } }
    ]);
    const lifetimeXP = (prev?.totalXP || 0) + xpEarned;
    const titleObj = getTitleForXP(lifetimeXP);
    const nextTitleObj = getNextTitle(lifetimeXP);

    const created = await Score.create({
      username: username.trim(), correct, total, accuracy, topic: topic.trim(),
      difficulty, streak, xpEarned, totalXP: lifetimeXP, title: titleObj.title
    });

    const totalGames = (prev?.totalGames || 0) + 1;
    const totalQ = (prev?.totalQ || 0) + total;
    const uniqueTopics = new Set([...(prev?.topics || []), topic]).size;
    const badges = computeBadges({ accuracy, streak, difficulty }, totalGames, totalQ, uniqueTopics, lifetimeXP);

    return res.status(201).json({
      ...created.toObject(), badges,
      titleObj, nextTitle: nextTitleObj,
      xpEarned, lifetimeXP,
      xpToNext: nextTitleObj ? nextTitleObj.minXP - lifetimeXP : 0
    });
  } catch (err) {
    console.error("saveScore error:", err);
    return res.status(500).json({ message: "Failed to save score.", error: err.message });
  }
};

// ── Leaderboard ───────────────────────────────────────────────────────────────
const getLeaderboard = async (_req, res) => {
  try {
    const lb = await Score.aggregate([
      {
        $group: {
          _id: "$username",
          gamesPlayed: { $sum: 1 },
          totalQuestions: { $sum: "$total" },
          totalCorrect: { $sum: "$correct" },
          avgAccuracy: { $avg: "$accuracy" },
          bestAccuracy: { $max: "$accuracy" },
          bestStreak: { $max: "$streak" },
          totalXP: { $max: "$totalXP" },
          title: { $last: "$title" },
          topicSet: { $addToSet: "$topic" }
        }
      },
      { $match: { totalQuestions: { $gte: 5 } } },
      {
        $project: {
          _id: 0, username: "$_id", gamesPlayed: 1, totalQuestions: 1, totalCorrect: 1,
          avgAccuracy: { $round: ["$avgAccuracy", 2] }, bestAccuracy: { $round: ["$bestAccuracy", 2] },
          bestStreak: 1, totalXP: 1, title: 1, uniqueTopics: { $size: "$topicSet" }
        }
      },
      { $sort: { totalXP: -1, avgAccuracy: -1 } },
      { $limit: 20 }
    ]);
    return res.status(200).json(lb);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch leaderboard.", error: err.message });
  }
};

// ── User stats ────────────────────────────────────────────────────────────────
const getUserStats = async (req, res) => {
  try {
    const username = req.params.username?.trim();
    if (!username) return res.status(400).json({ message: "Username required." });
    const [agg] = await Score.aggregate([
      { $match: { username } },
      {
        $group: {
          _id: null, gamesPlayed: { $sum: 1 }, totalQ: { $sum: "$total" },
          totalCorrect: { $sum: "$correct" }, avgAccuracy: { $avg: "$accuracy" },
          bestAccuracy: { $max: "$accuracy" }, bestStreak: { $max: "$streak" },
          totalXP: { $max: "$totalXP" }, title: { $last: "$title" },
          topicSet: { $addToSet: "$topic" }
        }
      }
    ]);
    if (!agg) return res.status(404).json({ message: "User not found." });

    const titleObj = getTitleForXP(agg.totalXP);
    const nextTitleObj = getNextTitle(agg.totalXP);
    const topicBreakdown = await Score.aggregate([
      { $match: { username } },
      { $group: { _id: "$topic", avgAccuracy: { $avg: "$accuracy" }, gamesPlayed: { $sum: 1 }, totalXP: { $sum: "$xpEarned" } } },
      { $sort: { avgAccuracy: -1 } }
    ]);
    const recentGames = await Score.find({ username })
      .sort({ createdAt: -1 }).limit(10)
      .select("topic difficulty correct total accuracy streak xpEarned createdAt -_id");

    const badges = computeBadges(
      { accuracy: agg.bestAccuracy, streak: agg.bestStreak, difficulty: "hard" },
      agg.gamesPlayed, agg.totalQ, agg.topicSet.length, agg.totalXP
    );

    return res.status(200).json({
      username, gamesPlayed: agg.gamesPlayed, totalQuestions: agg.totalQ,
      totalCorrect: agg.totalCorrect, avgAccuracy: Number(agg.avgAccuracy.toFixed(2)),
      bestAccuracy: agg.bestAccuracy, bestStreak: agg.bestStreak,
      totalXP: agg.totalXP, uniqueTopics: agg.topicSet.length,
      titleObj, nextTitle: nextTitleObj,
      xpToNext: nextTitleObj ? nextTitleObj.minXP - agg.totalXP : 0,
      topicBreakdown, recentGames, badges
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch stats.", error: err.message });
  }
};

module.exports = { saveScore, getLeaderboard, getUserStats };
