const geminiService = require("./geminiService");

const DEFAULT_THRESHOLD = parseFloat(process.env.CASCADE_THRESHOLD || "0.80");

class CascadeEngine {
  constructor(defaultThreshold = DEFAULT_THRESHOLD) {
    this.defaultThreshold = defaultThreshold;
  }

  /**
   * Executes Aditya's YOLO + Gemini cascade decision routing.
   *
   * @param {Object} params
   * @param {Array} params.detections - Array of { class, confidence, bbox }
   * @param {string|Buffer} params.imageInput - Original image file path or buffer
   * @param {number} [params.threshold] - Optional threshold override (e.g. from product rules)
   * @returns {Promise<{
   *   finalVerdict: "PASS" | "FAIL" | "HUMAN_REVIEW",
   *   status: "Passed" | "Needs Review" | "Failed",
   *   case: 1 | 2 | 3,
   *   geminiCalled: boolean,
   *   geminiReasoning: string,
   *   geminiDefectsConfirmed: string[],
   *   thresholdUsed: number
   * }>}
   */
  async evaluate({ detections = [], imageInput, threshold }) {
    const H = typeof threshold === "number" ? threshold : this.defaultThreshold;

    // Case 1: No YOLO detections
    if (!detections || detections.length === 0) {
      return {
        finalVerdict: "PASS",
        status: "Passed",
        case: 1,
        geminiCalled: false,
        geminiReasoning: "Case 1: No defects detected by primary YOLO detector.",
        geminiDefectsConfirmed: [],
        thresholdUsed: H,
      };
    }

    // Check if ANY detection meets or exceeds high-confidence threshold H
    const highConfDetections = detections.filter((d) => d.confidence >= H);

    // Case 2: High-confidence detection (any confidence >= H)
    if (highConfDetections.length > 0) {
      const topDefect = highConfDetections.sort((a, b) => b.confidence - a.confidence)[0];
      return {
        finalVerdict: "FAIL",
        status: "Failed",
        case: 2,
        geminiCalled: false,
        geminiReasoning: `Case 2: High-confidence defect detected (${topDefect.class} at ${(topDefect.confidence * 100).toFixed(1)}% >= ${(H * 100).toFixed(0)}%). Rejected without LLM call.`,
        geminiDefectsConfirmed: [topDefect.class],
        thresholdUsed: H,
      };
    }

    // Case 3: Uncertain detections (all detections < H)
    console.log(
      `[CascadeEngine] Case 3: ${detections.length} uncertain detection(s) found (all < ${H}). Triggering Gemini verification...`
    );

    const geminiResult = await geminiService.verifyDefects(imageInput, detections);

    // If Gemini verification failed or timed out, NEVER silently convert to PASS!
    // Return HUMAN_REVIEW when verification fails or the result is inconclusive.
    if (!geminiResult.success) {
      console.warn(`[CascadeEngine] Gemini verification inconclusive/failed: ${geminiResult.reasoning}`);
      return {
        finalVerdict: "HUMAN_REVIEW",
        status: "Needs Review",
        case: 3,
        geminiCalled: true,
        geminiReasoning: `Case 3 Verification Failure: ${geminiResult.reasoning}. Flagged for human review.`,
        geminiDefectsConfirmed: [],
        thresholdUsed: H,
      };
    }

    // If Gemini confirms any defect -> FAIL
    if (geminiResult.confirmed) {
      return {
        finalVerdict: "FAIL",
        status: "Failed",
        case: 3,
        geminiCalled: true,
        geminiReasoning: `Case 3 Verified Defect: Gemini confirmed defect: ${geminiResult.reasoning}`,
        geminiDefectsConfirmed: geminiResult.defectsConfirmed,
        thresholdUsed: H,
      };
    }

    // If Gemini does not confirm any defect -> PASS
    return {
      finalVerdict: "PASS",
      status: "Passed",
      case: 3,
      geminiCalled: true,
      geminiReasoning: `Case 3 False Alarm Dismissed: Gemini verified candidate regions as non-defective: ${geminiResult.reasoning}`,
      geminiDefectsConfirmed: [],
      thresholdUsed: H,
    };
  }
}

module.exports = new CascadeEngine();
