const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    inspection: { type: mongoose.Schema.Types.ObjectId, ref: "Inspection" },
    correctedVerdict: String,
    comment: String,
    markedAs: { type: String, enum: ["false_positive", "false_negative", "correct"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
