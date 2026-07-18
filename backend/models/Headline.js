const mongoose = require("mongoose");

const headlineSchema = new mongoose.Schema({
  topic: { type: String, required: true, trim: true },
  real: { type: String, required: true, trim: true },
  fake: { type: String, required: true, trim: true },
  realImage: { type: String, default: "", trim: true },
  fakeImage: { type: String, default: "", trim: true },
  tactics: { type: String, required: true, trim: true },
  context: { type: String, default: "", trim: true },
  realContext: { type: String, default: "", trim: true },
  fakeWhy: { type: String, default: "", trim: true },
  summary: { type: String, default: "", trim: true },
  explanation: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Headline", headlineSchema);
