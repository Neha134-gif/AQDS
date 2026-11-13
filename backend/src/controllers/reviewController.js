const Inspection = require("../models/Inspection");
const Review = require("../models/Review");

exports.submitReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { decision, comment, findings: reviewedFindings } = req.body;

    if (!decision) {
      return res.status(400).json({
        success: false,
        message: "Final review decision is required (e.g. PASS, FAIL, or NEEDS_FURTHER_INSPECTION).",
      });
    }

    // Locate inspection by _id or inspectionId
    let inspection = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      inspection = await Inspection.findById(id);
    }
    if (!inspection) {
      inspection = await Inspection.findOne({ inspectionId: id });
    }

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: `Inspection with ID ${id} not found.`,
      });
    }

    // Normalize decision string
    const normalizedDecision = decision.toUpperCase() === "PASS" ? "PASS" : "FAIL";

    // Create review record
    const review = await Review.create({
      inspection: inspection._id,
      reviewer: req.user ? req.user._id : null,
      reviewerName: req.user ? req.user.name : "Inspector",
      decision: normalizedDecision,
      comment: comment || "",
      findings: Array.isArray(reviewedFindings) ? reviewedFindings : [],
      // CRITICAL REQUIREMENT: Do not automatically use unverified human corrections for model training
      verifiedForTraining: false,
    });

    // Update inspection findings decisions if provided
    if (Array.isArray(reviewedFindings) && reviewedFindings.length > 0) {
      const decisionMap = new Map();
      reviewedFindings.forEach((rf) => decisionMap.set(rf.id, rf.decision || rf.humanDecision));

      inspection.findings.forEach((f) => {
        if (decisionMap.has(f.id) && decisionMap.get(f.id)) {
          f.decision = decisionMap.get(f.id);
        }
      });
      inspection.markModified("findings");
    }

    // Update inspection status
    inspection.status = "Reviewed";
    inspection.verdict = normalizedDecision;
    inspection.review = review._id;
    await inspection.save();

    res.json({
      success: true,
      message: "Human review recorded successfully.",
      review,
      inspectionStatus: inspection.status,
      finalVerdict: inspection.verdict,
    });
  } catch (error) {
    next(error);
  }
};

exports.getInspectionReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    let inspection = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      inspection = await Inspection.findById(id);
    }
    if (!inspection) {
      inspection = await Inspection.findOne({ inspectionId: id });
    }

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: `Inspection with ID ${id} not found.`,
      });
    }

    const reviews = await Review.find({ inspection: inspection._id })
      .sort({ createdAt: -1 })
      .populate("reviewer", "name email role");

    res.json({
      success: true,
      inspectionId: inspection.inspectionId,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateFindingDecision = async (req, res, next) => {
  try {
    const { id, findingId } = req.params;
    const { decision } = req.body; // "confirmed" or "incorrect"

    let inspection = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      inspection = await Inspection.findById(id);
    }
    if (!inspection) {
      inspection = await Inspection.findOne({ inspectionId: id });
    }

    if (!inspection) {
      return res.status(404).json({ success: false, message: `Inspection with ID ${id} not found.` });
    }

    const finding = inspection.findings.find((f) => f.id === parseInt(findingId, 10));
    if (!finding) {
      return res.status(404).json({ success: false, message: `Finding ${findingId} not found.` });
    }

    finding.decision = decision;
    inspection.markModified("findings");
    await inspection.save();

    res.json({
      success: true,
      message: `Finding ${findingId} marked as ${decision}.`,
      finding,
      inspectionId: inspection.inspectionId,
    });
  } catch (error) {
    next(error);
  }
};
