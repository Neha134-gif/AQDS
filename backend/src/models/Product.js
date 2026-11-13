const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Product code is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      default: "",
    },
    inspectionRules: {
      maxAllowedDefects: {
        type: Number,
        default: 0,
      },
      criticalDefects: {
        type: [String],
        default: ["short", "open"],
      },
      cascadeThreshold: {
        type: Number,
        default: 0.80,
      },
    },
    defectAcceptanceCriteria: {
      open: { type: Boolean, default: false }, // false = reject if present
      short: { type: Boolean, default: false },
      mousebite: { type: Boolean, default: false },
      spur: { type: Boolean, default: false },
      spurious_copper: { type: Boolean, default: false },
      pin_hole: { type: Boolean, default: false },
    },
    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
