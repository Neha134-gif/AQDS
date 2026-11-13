const mongoose = require("mongoose");

const findingSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    title: { type: String, required: true },
    label: { type: String, default: "" },
    description: { type: String, default: "" },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    defectClass: { type: String, required: true },
    confidence: { type: Number, required: true },
    bbox: {
      type: [Number], // [x1, y1, x2, y2]
      required: true,
    },
    decision: {
      type: String,
      enum: ["pending", "confirmed", "incorrect", "rejected", "false_positive", "false_negative", "pass", "fail"],
      default: "pending",
    },
  },
  { _id: false }
);

const cascadeResultSchema = new mongoose.Schema(
  {
    case: { type: Number, enum: [1, 2, 3] }, // Case 1: 0 detections, Case 2: high conf >= H, Case 3: uncertain < H
    geminiCalled: { type: Boolean, default: false },
    geminiReasoning: { type: String, default: "" },
    geminiDefectsConfirmed: { type: [String], default: [] },
    thresholdUsed: { type: Number, default: 0.80 },
    finalVerdict: {
      type: String,
      enum: ["PASS", "FAIL", "HUMAN_REVIEW"],
      required: true,
    },
  },
  { _id: false }
);

const inspectionSchema = new mongoose.Schema(
  {
    inspectionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    fileName: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Passed", "Needs Review", "Failed", "Reviewed"],
      default: "Needs Review",
      index: true,
    },
    verdict: {
      type: String,
      enum: ["PASS", "FAIL", "HUMAN_REVIEW"],
      required: true,
    },
    yoloDetections: [
      {
        class: String,
        confidence: Number,
        bbox: [Number],
      },
    ],
    cascadeResult: cascadeResultSchema,
    findings: [findingSchema],
    numDefects: {
      type: Number,
      default: 0,
    },
    imageSize: {
      type: [Number],
      default: [640, 640],
    },
    modelVersion: {
      type: String,
      default: "deeppcb_v4",
    },
    tiled: {
      type: Boolean,
      default: false,
    },
    latencyMs: {
      type: Number,
      default: 0,
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inspection", inspectionSchema);
