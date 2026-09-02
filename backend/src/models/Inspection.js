const mongoose = require("mongoose");

const inspectionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    imageUrl: String,
    verdict: { type: String, enum: ["ACCEPT", "REJECT"] },
    defectType: String,
    severity: { type: String, enum: ["Minor", "Major", "Critical"] },
    confidence: Number,
    annotatedImageUrl: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inspection", inspectionSchema);
