const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const http = require("http");

// Configure test environment
process.env.NODE_ENV = "test";
process.env.USE_MOCK_ML = "true";
process.env.CASCADE_THRESHOLD = "0.80";

const app = require("../src/app");
const { connectDB, disconnectDB } = require("../src/config/db");
const cascadeEngine = require("../src/services/cascadeEngine");
const geminiService = require("../src/services/geminiService");

let server;
let baseUrl;

// Simple helper to make HTTP requests
async function makeRequest(method, endpoint, body = null, headers = {}) {
  const url = `${baseUrl}${endpoint}`;
  const options = {
    method,
    headers: { ...headers },
  };

  if (body && !(body instanceof Buffer)) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  } else if (body instanceof Buffer) {
    options.body = body;
  }

  const res = await fetch(url, options);
  let data;
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }
  return { status: res.status, data };
}

describe("AQDS Backend Comprehensive Tests", () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`[Test Suite] Server started on ${baseUrl}`);
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  let authToken = "";
  let createdProductId = "";
  let createdInspectionId = "";

  test("1. Health Check Endpoint", async () => {
    const res = await makeRequest("GET", "/api/health");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, "ok");
    assert.strictEqual(res.data.service, "aqds-backend");
  });

  test("2. User Registration and Login Flow", async () => {
    const uniqueEmail = `inspector_${Date.now()}@example.com`;

    // Registration
    const regRes = await makeRequest("POST", "/api/auth/register", {
      name: "Test Inspector",
      email: uniqueEmail,
      password: "password123",
      role: "inspector",
    });

    assert.strictEqual(regRes.status, 201);
    assert.strictEqual(regRes.data.success, true);
    assert.ok(regRes.data.token);
    assert.strictEqual(regRes.data.user.email, uniqueEmail);

    authToken = regRes.data.token;

    // Login
    const loginRes = await makeRequest("POST", "/api/auth/login", {
      email: uniqueEmail,
      password: "password123",
    });

    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.data.success, true);
    assert.ok(loginRes.data.token);

    // Get Profile (Me)
    const meRes = await makeRequest("GET", "/api/auth/me", null, {
      Authorization: `Bearer ${authToken}`,
    });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.user.email, uniqueEmail);
  });

  test("3. Product Management CRUD", async () => {
    const productCode = `PCB-REV-${Date.now().toString().slice(-4)}`;

    // Create Product
    const createRes = await makeRequest("POST", "/api/products", {
      name: "Smart Controller PCB",
      code: productCode,
      description: "Industrial IoT controller board",
      inspectionRules: {
        maxAllowedDefects: 0,
        criticalDefects: ["short", "open"],
        cascadeThreshold: 0.80,
      },
      defectAcceptanceCriteria: {
        short: false,
        open: false,
        pin_hole: false,
      },
    });

    assert.strictEqual(createRes.status, 201);
    assert.strictEqual(createRes.data.success, true);
    assert.strictEqual(createRes.data.data.code, productCode);
    createdProductId = createRes.data.data._id;

    // List Products
    const listRes = await makeRequest("GET", "/api/products");
    assert.strictEqual(listRes.status, 200);
    assert.ok(listRes.data.data.length > 0);

    // Get Product Details
    const getRes = await makeRequest("GET", `/api/products/${createdProductId}`);
    assert.strictEqual(getRes.status, 200);
    assert.strictEqual(getRes.data.data.name, "Smart Controller PCB");

    // Patch Product Details
    const patchRes = await makeRequest("PATCH", `/api/products/${createdProductId}`, {
      description: "Updated description for IoT controller",
    });
    assert.strictEqual(patchRes.status, 200);
    assert.strictEqual(patchRes.data.data.description, "Updated description for IoT controller");
  });

  test("4. Cascade Decision Engine Routing Logic", async () => {
    // Case 1: No detections -> PASS without Gemini
    const resCase1 = await cascadeEngine.evaluate({
      detections: [],
      threshold: 0.80,
    });
    assert.strictEqual(resCase1.case, 1);
    assert.strictEqual(resCase1.finalVerdict, "PASS");
    assert.strictEqual(resCase1.geminiCalled, false);

    // Case 2: High-confidence detection (>= 0.80) -> FAIL without Gemini
    const resCase2 = await cascadeEngine.evaluate({
      detections: [{ class: "short", confidence: 0.92, bbox: [10, 10, 50, 50] }],
      threshold: 0.80,
    });
    assert.strictEqual(resCase2.case, 2);
    assert.strictEqual(resCase2.finalVerdict, "FAIL");
    assert.strictEqual(resCase2.geminiCalled, false);

    // Case 3: Uncertain detections (< 0.80) -> Calls Gemini
    // 3a. When Gemini is not configured / fails: returns HUMAN_REVIEW (NEVER silently PASS!)
    const resCase3Fail = await cascadeEngine.evaluate({
      detections: [{ class: "pin_hole", confidence: 0.65, bbox: [20, 20, 40, 40] }],
      threshold: 0.80,
    });
    assert.strictEqual(resCase3Fail.case, 3);
    assert.strictEqual(resCase3Fail.geminiCalled, true);
    assert.strictEqual(resCase3Fail.finalVerdict, "HUMAN_REVIEW");

    // 3b. When Gemini confirms defect: returns FAIL
    const origVerify = geminiService.verifyDefects;
    geminiService.verifyDefects = async () => ({
      success: true,
      confirmed: true,
      defectsConfirmed: ["short"],
      reasoning: "Confirmed copper bridge between pins 4 and 5.",
    });

    const resCase3Confirmed = await cascadeEngine.evaluate({
      detections: [{ class: "short", confidence: 0.70, bbox: [30, 30, 60, 60] }],
      threshold: 0.80,
    });
    assert.strictEqual(resCase3Confirmed.case, 3);
    assert.strictEqual(resCase3Confirmed.finalVerdict, "FAIL");
    assert.strictEqual(resCase3Confirmed.geminiCalled, true);

    // 3c. When Gemini confirms no defect: returns PASS
    geminiService.verifyDefects = async () => ({
      success: true,
      confirmed: false,
      defectsConfirmed: [],
      reasoning: "Features are normal manufactured via holes, not defects.",
    });

    const resCase3Clean = await cascadeEngine.evaluate({
      detections: [{ class: "pin_hole", confidence: 0.60, bbox: [40, 40, 70, 70] }],
      threshold: 0.80,
    });
    assert.strictEqual(resCase3Clean.case, 3);
    assert.strictEqual(resCase3Clean.finalVerdict, "PASS");
    assert.strictEqual(resCase3Clean.geminiCalled, true);

    // Restore
    geminiService.verifyDefects = origVerify;
  });

  test("5. Inspection Upload & Processing", async () => {
    // Generate a synthetic test JPEG image
    const boundary = "----WebKitFormBoundary" + Math.random().toString(16).substring(2);
    // Minimal 1x1 JPEG buffer
    const minimalJpg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
      0x00, 0x60, 0x00, 0x60, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06,
      0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d,
      0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12, 0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d,
      0x1a, 0x1c, 0x1c, 0x20, 0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28,
      0x37, 0x29, 0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32,
      0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01, 0x00, 0x01,
      0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x1f, 0x00, 0x00, 0x01, 0x05, 0x01, 0x01,
      0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01, 0x02,
      0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b, 0xff, 0xda, 0x00, 0x08, 0x01,
      0x01, 0x00, 0x00, 0x3f, 0x00, 0xbf, 0x00, 0xff, 0xd9,
    ]);

    const header = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="sample_board.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
    );
    const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
    const multipartBody = Buffer.concat([header, minimalJpg, footer]);

    const uploadRes = await makeRequest("POST", "/api/inspections", multipartBody, {
      "Content-Type": `multipart/form-data; boundary=${boundary}`,
    });

    assert.strictEqual(uploadRes.status, 201);
    assert.strictEqual(uploadRes.data.success, true);
    assert.ok(uploadRes.data.inspectionId);
    assert.ok(uploadRes.data.findings);
    assert.ok(uploadRes.data.cascadeResult);

    createdInspectionId = uploadRes.data.inspectionId;

    // Verify GET /api/inspections
    const listRes = await makeRequest("GET", "/api/inspections");
    assert.strictEqual(listRes.status, 200);
    assert.ok(listRes.data.data.length > 0);

    // Verify GET /api/inspections/:id
    const detailRes = await makeRequest("GET", `/api/inspections/${createdInspectionId}`);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.data.inspectionId, createdInspectionId);
  });

  test("6. Human Review Flow & Audit Trail", async () => {
    const reviewRes = await makeRequest(
      "POST",
      `/api/inspections/${createdInspectionId}/review`,
      {
        decision: "FAIL",
        comment: "Confirmed high-severity short near IC1.",
        findings: [
          {
            id: 1,
            humanDecision: "confirmed",
            notes: "Clear short present.",
          },
        ],
      },
      {
        Authorization: `Bearer ${authToken}`,
      }
    );

    assert.strictEqual(reviewRes.status, 200);
    assert.strictEqual(reviewRes.data.success, true);
    assert.strictEqual(reviewRes.data.finalVerdict, "FAIL");
    assert.strictEqual(reviewRes.data.inspectionStatus, "Reviewed");
    // Verify training isolation requirement
    assert.strictEqual(reviewRes.data.review.verifiedForTraining, false);

    // Get Review Audit Trail
    const getReviewRes = await makeRequest("GET", `/api/inspections/${createdInspectionId}/review`);
    assert.strictEqual(getReviewRes.status, 200);
    assert.ok(getReviewRes.data.reviews.length > 0);
    assert.strictEqual(getReviewRes.data.reviews[0].verifiedForTraining, false);
  });

  test("7. Analytics and Reports Endpoints", async () => {
    // Analytics Overview
    const overviewRes = await makeRequest("GET", "/api/analytics/overview");
    assert.strictEqual(overviewRes.status, 200);
    assert.strictEqual(overviewRes.data.success, true);
    assert.ok(overviewRes.data.totalInspections >= 1);

    // Analytics Defects
    const defectsRes = await makeRequest("GET", "/api/analytics/defects");
    assert.strictEqual(defectsRes.status, 200);
    assert.ok(defectsRes.data.distribution.length === 6);

    // Analytics Trends
    const trendsRes = await makeRequest("GET", "/api/analytics/trends?days=7");
    assert.strictEqual(trendsRes.status, 200);
    assert.ok(Array.isArray(trendsRes.data.trends));

    // Dashboard Stats for Frontend
    const statsRes = await makeRequest("GET", "/api/dashboard/stats");
    assert.strictEqual(statsRes.status, 200);
    assert.strictEqual(statsRes.data.length, 4);

    // Inspection Report
    const reportRes = await makeRequest("GET", `/api/inspections/${createdInspectionId}/report`);
    assert.strictEqual(reportRes.status, 200);
    assert.strictEqual(reportRes.data.success, true);
    assert.strictEqual(reportRes.data.data.inspectionDetails.id, createdInspectionId);
    assert.ok(reportRes.data.data.cascadeRouting);
    assert.ok(reportRes.data.data.modelDetails);
  });
});
