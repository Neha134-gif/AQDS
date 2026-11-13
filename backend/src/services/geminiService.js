const axios = require("axios");
const fs = require("fs");

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || "";
    this.model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
    this.timeoutMs = parseInt(process.env.GEMINI_TIMEOUT_MS || "8000", 10);
  }

  /**
   * Verifies uncertain defects on a PCB image.
   * Focuses on:
   *  - Real copper bridges vs tracks that are merely close together (short)
   *  - Real holes vs normal vias (pin_hole)
   *
   * @param {string|Buffer} imageInput - File path or buffer of original image
   * @param {Array} candidateDefects - Array of { class, confidence, bbox }
   * @returns {Promise<{ success: boolean, confirmed: boolean, defectsConfirmed: string[], reasoning: string, error?: string }>}
   */
  async verifyDefects(imageInput, candidateDefects = []) {
    // If no API key is provided, report inability to verify (triggers HUMAN_REVIEW)
    if (!this.apiKey) {
      console.warn("[GeminiService] GEMINI_API_KEY not configured. Verification cannot proceed.");
      return {
        success: false,
        confirmed: false,
        defectsConfirmed: [],
        reasoning: "GEMINI_API_KEY is not configured in environment.",
        error: "NO_API_KEY",
      };
    }

    try {
      let base64Image = "";
      let mimeType = "image/jpeg";

      if (Buffer.isBuffer(imageInput)) {
        base64Image = imageInput.toString("base64");
      } else if (typeof imageInput === "string" && fs.existsSync(imageInput)) {
        const fileBuffer = fs.readFileSync(imageInput);
        base64Image = fileBuffer.toString("base64");
        if (imageInput.endsWith(".png")) mimeType = "image/png";
      } else {
        throw new Error("Invalid image input for Gemini verification.");
      }

      const prompt = `You are an expert PCB Quality Assurance specialist examining an optical inspection image.
A preliminary detector flagged the following candidate defect regions with uncertain confidence:
${JSON.stringify(candidateDefects, null, 2)}

Your task:
Carefully inspect these regions on the provided PCB image.
Focus on these critical distinctions:
1. "short": Distinguish real conductive copper bridges from tracks or traces that are merely placed close together.
2. "pin_hole": Distinguish genuine copper void holes or substrate punctures from normal manufactured PCB vias or mounting holes.

Respond ONLY with valid JSON in this exact structure:
{
  "confirmed": <true if AT LEAST ONE genuine defect is confirmed, otherwise false>,
  "defects_confirmed": [<list of confirmed defect classes>],
  "reasoning": "<detailed reasoning explaining what was observed in the candidate regions>"
}`;

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

      const response = await axios.post(
        endpoint,
        {
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Image,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            response_mime_type: "application/json",
          },
        },
        {
          timeout: this.timeoutMs,
          headers: { "Content-Type": "application/json" },
        }
      );

      const candidate = response.data?.candidates?.[0];
      const rawText = candidate?.content?.parts?.[0]?.text;

      if (!rawText) {
        throw new Error("Empty response received from Gemini API.");
      }

      // Parse JSON from text response
      const cleaned = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      return {
        success: true,
        confirmed: Boolean(parsed.confirmed),
        defectsConfirmed: Array.isArray(parsed.defects_confirmed) ? parsed.defects_confirmed : [],
        reasoning: parsed.reasoning || "Defect verification completed by Gemini.",
      };
    } catch (err) {
      console.error(`[GeminiService] Gemini call failed: ${err.message}`);
      return {
        success: false,
        confirmed: false,
        defectsConfirmed: [],
        reasoning: `Gemini verification failed or timed out: ${err.message}`,
        error: err.code || err.message,
      };
    }
  }
}

module.exports = new GeminiService();
