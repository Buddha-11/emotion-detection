const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  dominantEmotion: String,
  happinessPercentage: Number,
  emotionDistribution: Object,
  duration: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Session", SessionSchema);