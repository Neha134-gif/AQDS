const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

const BACKEND_URL = "http://localhost:5000";
const ML_URL = "http://localhost:8000";

async function runAudit() {
  console.log("=================================================");
  console.log("   AQDS END-TO-END TECHNICAL AUDIT PROBE SUITE   ");
  console.log("=================================================\n");

  const results = {};

  // -----------------------------------------------------------------
  // 1. ML SERVICE PROBE
  // -----------------------------------------------------------------
  console.log("--- 1. AUDITING ML SERVICE DIRECTLY (Port 8000) ---");
  try {
    const health = await axios.get(`${ML_URL}/health`);
    console.log("ML /health status:", health.status);
    console.log("ML /health body:", JSON.stringify(health.data, null, 2));

    results.mlHealth = {
      status: "PASS",
      data: health.data,
      isMock: health.data.mock_mode === true,
    };
  } catch (err) {
    console.error("ML /health failed:", err.message);
    results.mlHealth = { status: "FAIL", error: err.message };
  }

  // Create a synthetic 100x100 JPEG buffer for testing
  const dummyJpg = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
    0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
    0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12,
    0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20, 0x24, 0x2e, 0x27, 0x20,
    0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29, 0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27,
    0x39, 0x3d, 0x38, 0x32, 0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x0a,
    0x00, 0x0a, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x1f, 0x00, 0x00, 0x01, 0x05, 0x01, 0x01,
    0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04,
    0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f,
    0x00, 0xbf, 0x00, 0xff, 0xd9
  ]);

  try {
    const form = new FormData();
    form.append("file", dummyJpg, { filename: "test_board.jpg", contentType: "image/jpeg" });
    const predRes = await axios.post(`${ML_URL}/predict`, form, { headers: form.getHeaders() });
    console.log("ML /predict status:", predRes.status);
    console.log("ML /predict body:", JSON.stringify(predRes.data, null, 2));

    results.mlPredict = {
      status: "PASS",
      data: predRes.data,
      isHardcodedCoords:
        JSON.stringify(predRes.data.defects?.[0]?.bbox) === JSON.stringify([1, 2, 2, 3]) ||
        predRes.data.defects?.some(d => d.confidence === 0.85 || d.confidence === 0.72),
    };
  } catch (err) {
    console.error("ML /predict failed:", err.message);
    results.mlPredict = { status: "FAIL", error: err.message };
  }

  // -----------------------------------------------------------------
  // 2. ERROR HANDLING AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 2. AUDITING ERROR HANDLING (Backend Port 5000) ---");

  // A. Invalid file extension (.txt)
  try {
    const txtForm = new FormData();
    txtForm.append("file", Buffer.from("hello world"), { filename: "notes.txt", contentType: "text/plain" });
    await axios.post(`${BACKEND_URL}/api/inspections`, txtForm, { headers: txtForm.getHeaders() });
    results.errInvalidExtension = { status: "FAIL", note: "Server accepted .txt file without rejection" };
  } catch (err) {
    console.log("Invalid file upload response status:", err.response?.status, err.response?.data);
    results.errInvalidExtension = {
      status: err.response?.status === 400 ? "PASS" : "FAIL",
      code: err.response?.status,
      message: err.response?.data?.message,
    };
  }

  // B. Empty upload (no file parameter)
  try {
    const emptyForm = new FormData();
    await axios.post(`${BACKEND_URL}/api/inspections`, emptyForm, { headers: emptyForm.getHeaders() });
    results.errEmptyUpload = { status: "FAIL", note: "Server accepted empty upload" };
  } catch (err) {
    console.log("Empty upload response status:", err.response?.status, err.response?.data);
    results.errEmptyUpload = {
      status: err.response?.status === 400 ? "PASS" : "FAIL",
      code: err.response?.status,
      message: err.response?.data?.message,
    };
  }

  // C. Auth error (invalid credentials)
  try {
    await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: "nonexistent_user@aqds.io",
      password: "wrongpassword123",
    });
    results.errInvalidLogin = { status: "FAIL", note: "Accepted invalid login" };
  } catch (err) {
    console.log("Invalid login response status:", err.response?.status, err.response?.data);
    results.errInvalidLogin = {
      status: err.response?.status === 401 ? "PASS" : "FAIL",
      code: err.response?.status,
      message: err.response?.data?.message,
    };
  }

  // -----------------------------------------------------------------
  // 3. AUTHENTICATION & USER REGISTRATION
  // -----------------------------------------------------------------
  console.log("\n--- 3. AUDITING USER REGISTRATION & AUTHENTICATION ---");
  const testEmail = `auditor_${Date.now()}@aqds.io`;
  let authToken = null;
  try {
    const regRes = await axios.post(`${BACKEND_URL}/api/auth/register`, {
      name: "Lead QA Auditor",
      email: testEmail,
      password: "Password@123!",
      role: "inspector",
    });
    console.log("Registration status:", regRes.status, "User ID:", regRes.data?.user?.id);
    authToken = regRes.data?.token;

    // Verify /api/auth/me
    const meRes = await axios.get(`${BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    console.log("Auth Me status:", meRes.status, "User email:", meRes.data?.user?.email);

    results.auth = {
      status: "PASS",
      registeredEmail: testEmail,
      receivedToken: Boolean(authToken),
      verifiedMe: meRes.data?.user?.email === testEmail,
    };
  } catch (err) {
    console.error("Auth test failed:", err.message);
    results.auth = { status: "FAIL", error: err.message };
  }

  // -----------------------------------------------------------------
  // 4. REAL IMAGE UPLOAD & PERSISTENCE
  // -----------------------------------------------------------------
  console.log("\n--- 4. AUDITING REAL IMAGE UPLOAD & INSPECTION CREATION ---");
  let createdInspection = null;
  try {
    const uploadForm = new FormData();
    uploadForm.append("file", dummyJpg, { filename: "audit_board_test.jpg", contentType: "image/jpeg" });
    const inspRes = await axios.post(`${BACKEND_URL}/api/inspections`, uploadForm, {
      headers: {
        ...uploadForm.getHeaders(),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });

    console.log("Inspection creation status:", inspRes.status);
    console.log("Created inspection ID:", inspRes.data?.inspectionId);
    console.log("Findings count:", inspRes.data?.findings?.length);
    console.log("Cascade result:", JSON.stringify(inspRes.data?.cascadeResult, null, 2));

    createdInspection = inspRes.data;

    results.inspectionUpload = {
      status: "PASS",
      inspectionId: createdInspection.inspectionId,
      verdict: createdInspection.verdict,
      numDefects: createdInspection.numDefects,
      cascadeResult: createdInspection.cascadeResult,
      isMockModeInML: createdInspection.findings?.some(f => f.confidence === 0.85 || f.confidence === 0.72),
    };
  } catch (err) {
    console.error("Inspection upload failed:", err.message);
    results.inspectionUpload = { status: "FAIL", error: err.message };
  }

  // -----------------------------------------------------------------
  // 5. HUMAN REVIEW & MONGODB PERSISTENCE
  // -----------------------------------------------------------------
  console.log("\n--- 5. AUDITING HUMAN REVIEW & MONGODB PERSISTENCE ---");
  if (createdInspection?.inspectionId) {
    const inspId = createdInspection.inspectionId;

    try {
      // A. Fetch from backend /api/inspections/:id
      const getRes = await axios.get(`${BACKEND_URL}/api/inspections/${inspId}`);
      console.log("GET /api/inspections/:id status:", getRes.status);
      const initialFinding = getRes.data?.findings?.[0];
      console.log("Initial finding #1 state:", {
        id: initialFinding?.id,
        defectClass: initialFinding?.defectClass,
        confidence: initialFinding?.confidence,
        decision: initialFinding?.decision,
      });

      // B. Update finding #1 to 'confirmed'
      const patchRes = await axios.patch(
        `${BACKEND_URL}/api/inspections/${inspId}/findings/${initialFinding.id}`,
        { decision: "confirmed" },
        { headers: authToken ? { Authorization: `Bearer ${authToken}` } : {} }
      );
      console.log("PATCH finding decision status:", patchRes.status, patchRes.data?.message);

      // C. Submit Final Human Review
      const reviewRes = await axios.post(
        `${BACKEND_URL}/api/inspections/${inspId}/review`,
        {
          decision: "FAIL",
          comment: "QA Auditor verified severe short circuit. Board rejected.",
          findings: [
            { id: initialFinding.id, defectClass: initialFinding.defectClass, decision: "confirmed" },
          ],
        },
        { headers: authToken ? { Authorization: `Bearer ${authToken}` } : {} }
      );
      console.log("Submit review status:", reviewRes.status, reviewRes.data?.message);

      // D. Verify persistence in MongoDB by re-fetching
      const verifyRes = await axios.get(`${BACKEND_URL}/api/inspections/${inspId}`);
      const updatedInsp = verifyRes.data;
      console.log("Re-fetched inspection from MongoDB:");
      console.log("  - Status:", updatedInsp?.status);
      console.log("  - Verdict:", updatedInsp?.verdict);
      console.log("  - Finding #1 decision:", updatedInsp?.findings?.[0]?.decision);
      console.log("  - Review record exists:", Boolean(updatedInsp?.review));
      console.log("  - verifiedForTraining:", updatedInsp?.review?.verifiedForTraining);

      results.humanReview = {
        status: "PASS",
        persistedStatus: updatedInsp?.status === "Reviewed",
        findingDecisionUpdated: updatedInsp?.findings?.[0]?.decision === "confirmed",
        verifiedForTrainingIsFalse: updatedInsp?.review?.verifiedForTraining === false,
      };
    } catch (err) {
      console.error("Human review persistence failed:", err.message);
      results.humanReview = { status: "FAIL", error: err.message };
    }
  } else {
    results.humanReview = { status: "BLOCKED", reason: "Inspection creation was not successful" };
  }

  // -----------------------------------------------------------------
  // 6. INSPECTION HISTORY & ANALYTICS AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 6. AUDITING INSPECTION HISTORY & ANALYTICS ---");
  try {
    const [historyRes, statsRes, overviewRes, defectsRes] = await Promise.all([
      axios.get(`${BACKEND_URL}/api/inspections`),
      axios.get(`${BACKEND_URL}/api/dashboard/stats`),
      axios.get(`${BACKEND_URL}/api/analytics/overview`),
      axios.get(`${BACKEND_URL}/api/analytics/defects`),
    ]);

    console.log("History total items in DB:", historyRes.data?.pagination?.total || historyRes.data?.data?.length);
    console.log("Dashboard stats array:", JSON.stringify(statsRes.data, null, 2));
    console.log("Analytics overview:", JSON.stringify(overviewRes.data, null, 2));
    console.log("Analytics defect distribution:", JSON.stringify(defectsRes.data?.distribution, null, 2));

    results.analytics = {
      status: "PASS",
      historyCount: historyRes.data?.pagination?.total,
      totalInspectionsInStats: statsRes.data?.find(s => s.title === "Total Inspections")?.value,
      acceptedBoards: overviewRes.data?.acceptedBoards,
      rejectedBoards: overviewRes.data?.rejectedBoards,
      humanReviewCount: overviewRes.data?.humanReviewCount,
    };
  } catch (err) {
    console.error("Analytics audit failed:", err.message);
    results.analytics = { status: "FAIL", error: err.message };
  }

  console.log("\n=================================================");
  console.log("             AUDIT SUMMARY RESULTS               ");
  console.log("=================================================");
  console.log(JSON.stringify(results, null, 2));
}

runAudit();
