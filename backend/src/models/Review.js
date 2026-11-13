const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    inspection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inspection",
      required: true,
      index: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewerName: {
      type: String,
      default: "Inspector",
    },
    decision: {
      type: String,
      enum: ["PASS", "FAIL", "NEEDS_FURTHER_INSPECTION"],
      required: true,
    },
    comment: {
      type: String,
      default: "",
    },
    findings: [
      {
        id: Number,
        title: String,
        description: String,
        severity: String,
        defectClass: String,
        humanDecision: {
          type: String,
          enum: ["confirmed", "false_positive", "false_negative", "correct", "incorrect"],
          default: "confirmed",
        },
        notes: String,
      },
    ],
    // CRITICAL: Do not automatically use unverified human corrections for model training
    verifiedForTraining: {
      type: Boolean,
      default: false,
    },
    trainingVerificationDate: {
      type: Date,
      default: null,
    },
    verifiedBySupervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
