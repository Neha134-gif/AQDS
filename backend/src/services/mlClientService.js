const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

class MLClientService {
  constructor(baseUrl = ML_SERVICE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async healthCheck() {
    try {
      const res = await axios.get(`${this.baseUrl}/health`, { timeout: 3000 });
      return res.data;
    } catch (err) {
      return {
        status: "offline",
        error: err.response?.data?.detail || err.message,
      };
    }
  }

  async predictImage(filePathOrBuffer, filename = "image.jpg") {
    if (process.env.USE_MOCK_ML === "true") {
      return {
        model_version: "mock_yolo_v1",
        total_defects: 0,
        defects: [],
        latency_ms: 15,
        filename,
      };
    }

    try {
      const form = new FormData();

      if (typeof filePathOrBuffer === "string") {
        form.append("file", fs.createReadStream(filePathOrBuffer), {
          filename: path.basename(filePathOrBuffer),
        });
      } else if (Buffer.isBuffer(filePathOrBuffer)) {
        form.append("file", filePathOrBuffer, { filename });
      } else {
        throw new Error("Invalid image input: expected file path or Buffer");
      }

      const response = await axios.post(`${this.baseUrl}/predict`, form, {
        headers: {
          ...form.getHeaders(),
        },
        timeout: 20000,
        maxContentLength: 50 * 1024 * 1024,
      });

      return response.data;
    } catch (error) {
      const detail = error.response?.data?.detail || error.message;
      console.error(`[MLClientService] Python ML inference error: ${detail}`);
      throw new Error(`ML inference failed: ${detail}`);
    }
  }
}

module.exports = new MLClientService();
