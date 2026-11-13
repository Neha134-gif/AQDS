const Inspection = require("../models/Inspection");

exports.getInspectionReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    let inspection = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      inspection = await Inspection.findById(id)
        .populate("user", "name email role")
        .populate("product", "name code inspectionRules defectAcceptanceCriteria")
        .populate("review");
    }

    if (!inspection) {
      inspection = await Inspection.findOne({ inspectionId: id })
        .populate("user", "name email role")
        .populate("product", "name code inspectionRules defectAcceptanceCriteria")
        .populate("review");
    }

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: `Inspection with ID ${id} not found.`,
      });
    }

    const report = {
      reportId: `RPT-${inspection.inspectionId}`,
      generatedAt: new Date().toISOString(),
      inspectionDetails: {
        id: inspection.inspectionId,
        fileName: inspection.fileName,
        imageUrl: inspection.imageUrl,
        inspectionTimestamp: inspection.createdAt,
        finalDecision: inspection.verdict,
        status: inspection.status,
      },
      modelDetails: {
        modelVersion: inspection.modelVersion,
        tiledInference: inspection.tiled,
        latencyMs: inspection.latencyMs,
      },
      cascadeRouting: {
        case: inspection.cascadeResult?.case,
        geminiCalled: inspection.cascadeResult?.geminiCalled || false,
        geminiReasoning: inspection.cascadeResult?.geminiReasoning || "N/A",
        thresholdUsed: inspection.cascadeResult?.thresholdUsed,
        finalVerdict: inspection.cascadeResult?.finalVerdict,
      },
      detections: {
        totalDetected: inspection.numDefects,
        findings: inspection.findings,
        rawYoloDetections: inspection.yoloDetections,
      },
      productInfo: inspection.product
        ? {
            name: inspection.product.name,
            code: inspection.product.code,
            inspectionRules: inspection.product.inspectionRules,
          }
        : null,
      humanReview: inspection.review
        ? {
            decision: inspection.review.decision,
            comment: inspection.review.comment,
            reviewerName: inspection.review.reviewerName,
            reviewedAt: inspection.review.createdAt,
            verifiedForTraining: inspection.review.verifiedForTraining,
          }
        : null,
    };

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
