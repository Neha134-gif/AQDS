# AQDS API Contract & Architecture Specification

This document defines the stable HTTP API contract between the Frontend and Backend, as well as the internal service-to-service communication contract between the Node.js Backend and the Python FastAPI ML Service.

---

## Architecture & Communication Flow

```text
┌─────────────────┐       HTTP / JSON        ┌──────────────────┐       HTTP / Multipart      ┌─────────────────────┐
│  React Frontend │ ───────────────────────> │  Node.js Backend │ ──────────────────────────> │  Python ML Service  │
│  (Port 5173)    │ <─────────────────────── │  (Port 5000)     │ <────────────────────────── │  (Port 8000)        │
└─────────────────┘                          └────────┬─────────┘                             └─────────────────────┘
                                                      │
                                                      │ HTTPS / Vision API
                                                      ▼
                                             ┌──────────────────┐
                                             │  Google Gemini   │
                                             │  (Vision Verif.) │
                                             └──────────────────┘
```

1. **Frontend** interacts ONLY with the Node.js Backend (`http://localhost:5000/api`). It never directly calls Python ML or Gemini.
2. **Backend** orchestrates authentication, product inspection rules, database persistence (MongoDB), calls the Python ML inference service, executes the Cascade Decision Engine, calls Gemini when uncertain, and records human reviews.
3. **ML Service** runs independently as a FastAPI service, keeping the ONNX model in memory and executing CPU inference on demand.

---

## 1. Authentication Endpoints

### `POST /api/auth/register` (or `/signup`)
Register a new user account. Passwords are automatically hashed with bcrypt.

**Request:**
```json
{
  "name": "Jane Inspector",
  "email": "jane@aqds.corp",
  "password": "SecurePassword123",
  "role": "inspector"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673418579cf431e2890a1bc2",
    "name": "Jane Inspector",
    "email": "jane@aqds.corp",
    "role": "inspector"
  }
}
```

---

### `POST /api/auth/login`
Authenticate existing user and retrieve JWT token.

**Request:**
```json
{
  "email": "jane@aqds.corp",
  "password": "SecurePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673418579cf431e2890a1bc2",
    "name": "Jane Inspector",
    "email": "jane@aqds.corp",
    "role": "inspector"
  }
}
```

---

### `GET /api/auth/me`
Retrieve currently authenticated user profile.
- **Headers:** `Authorization: Bearer <jwt_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "673418579cf431e2890a1bc2",
    "name": "Jane Inspector",
    "email": "jane@aqds.corp",
    "role": "inspector"
  }
}
```

---

## 2. Product Management Endpoints

### `POST /api/products`
Create a product profile with product-specific inspection rules and defect acceptance criteria.

**Request:**
```json
{
  "name": "Industrial IoT Controller Rev B",
  "code": "PCB-IOT-REVB",
  "description": "4-layer FR4 industrial communication board",
  "inspectionRules": {
    "maxAllowedDefects": 0,
    "criticalDefects": ["short", "open"],
    "cascadeThreshold": 0.80
  },
  "defectAcceptanceCriteria": {
    "short": false,
    "open": false,
    "pin_hole": false,
    "mousebite": false,
    "spur": false,
    "spurious_copper": false
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "_id": "67341998fcf431e2890a1bc9",
    "name": "Industrial IoT Controller Rev B",
    "code": "PCB-IOT-REVB",
    "description": "4-layer FR4 industrial communication board",
    "inspectionRules": {
      "maxAllowedDefects": 0,
      "criticalDefects": ["short", "open"],
      "cascadeThreshold": 0.8
    },
    "defectAcceptanceCriteria": {
      "short": false,
      "open": false,
      "pin_hole": false,
      "mousebite": false,
      "spur": false,
      "spurious_copper": false
    },
    "status": "active",
    "createdAt": "2026-11-13T06:45:00.000Z"
  }
}
```

---

### `GET /api/products`
List all products with optional `search` and `status` query filters.

**Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "67341998fcf431e2890a1bc9",
      "name": "Industrial IoT Controller Rev B",
      "code": "PCB-IOT-REVB",
      "status": "active"
    }
  ]
}
```

---

### `GET /api/products/:id`
Retrieve details of a single product.

---

### `PATCH /api/products/:id`
Update product description, inspection rules, or acceptance criteria.

---

## 3. Inspection Management Endpoints

### `POST /api/inspections`
Upload a PCB image via `multipart/form-data`.
1. Saves image file to local uploads directory (`/uploads`).
2. Calls Python FastAPI ML service to run YOLO inference (`deeppcb_v4`).
3. Executes Cascade Decision Engine:
   - **Case 1**: 0 detections -> `PASS`
   - **Case 2**: Any defect confidence $\ge 0.80$ -> `FAIL` (no LLM call)
   - **Case 3**: Detections exist, all $< 0.80$ -> invokes Gemini Vision verification
     - Defect confirmed -> `FAIL`
     - Defect not confirmed -> `PASS`
     - Verification failure/timeout -> `HUMAN_REVIEW` (failsafe, never silently passes)
4. Persists record in MongoDB and returns inspection results.

**Request:** `multipart/form-data`
- `file`: `<binary image data>` (JPG / PNG up to 10MB)
- `productId` (optional): `67341998fcf431e2890a1bc9`

**Response (201 Created):**
```json
{
  "success": true,
  "id": "INS-025",
  "_id": "67342018fcf431e2890a1bdf",
  "inspectionId": "INS-025",
  "imageUrl": "/uploads/pcb-1731480300-123456789.jpg",
  "fileName": "pcb_sample_01.jpg",
  "status": "Failed",
  "verdict": "FAIL",
  "numDefects": 2,
  "findings": [
    {
      "id": 1,
      "title": "Possible short circuit",
      "description": "Conductive bridge detected between traces or component pads.",
      "severity": "High",
      "defectClass": "short",
      "confidence": 0.91,
      "bbox": [100, 120, 180, 200],
      "decision": "pending"
    },
    {
      "id": 2,
      "title": "Mousebite edge erosion",
      "description": "Irregular bite-like erosion detected along conductor perimeter.",
      "severity": "Low",
      "defectClass": "mousebite",
      "confidence": 0.65,
      "bbox": [320, 240, 360, 280],
      "decision": "pending"
    }
  ],
  "cascadeResult": {
    "case": 2,
    "geminiCalled": false,
    "geminiReasoning": "Case 2: High-confidence defect detected (short at 91.0% >= 80%). Rejected without LLM call.",
    "geminiDefectsConfirmed": ["short"],
    "thresholdUsed": 0.8,
    "finalVerdict": "FAIL"
  },
  "modelVersion": "deeppcb_v4",
  "tiled": false,
  "latencyMs": 185,
  "createdAt": "2026-11-13T06:48:10.000Z"
}
```

---

### `GET /api/inspections`
Retrieve paginated inspection history with optional filtering by `status`, `verdict`, `product`, or `search`.

**Query Parameters:**
- `page`: default `1`
- `limit`: default `10`
- `status`: `Passed` | `Needs Review` | `Failed` | `Reviewed`
- `verdict`: `PASS` | `FAIL` | `HUMAN_REVIEW`

**Response (200 OK):**
```json
{
  "success": true,
  "total": 25,
  "page": 1,
  "pages": 3,
  "count": 10,
  "data": [
    {
      "id": "INS-025",
      "_id": "67342018fcf431e2890a1bdf",
      "inspectionId": "INS-025",
      "fileName": "pcb_sample_01.jpg",
      "imageUrl": "/uploads/pcb-1731480300-123456789.jpg",
      "status": "Failed",
      "verdict": "FAIL",
      "defects": 2,
      "date": "11/13/2026, 12:18:10 PM",
      "createdAt": "2026-11-13T06:48:10.000Z"
    }
  ]
}
```

---

### `GET /api/inspections/:id`
Retrieve comprehensive details of a single inspection by `inspectionId` (e.g. `INS-025`) or MongoDB `_id`.

---

## 4. Review Management Endpoints

### `POST /api/inspections/:id/review`
Submit a human review for an inspection.
- **Rule**: Sets `verifiedForTraining: false` to ensure unverified human notes never contaminate automated model training sets.

**Request:**
```json
{
  "decision": "FAIL",
  "comment": "Confirmed bridging defect near IC pin 4.",
  "findings": [
    {
      "id": 1,
      "humanDecision": "confirmed",
      "notes": "Severe solder bridge"
    },
    {
      "id": 2,
      "humanDecision": "false_positive",
      "notes": "Surface reflection, not a mousebite"
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Human review recorded successfully.",
  "review": {
    "_id": "67342129fcf431e2890a1bf1",
    "inspection": "67342018fcf431e2890a1bdf",
    "reviewerName": "Inspector",
    "decision": "FAIL",
    "comment": "Confirmed bridging defect near IC pin 4.",
    "verifiedForTraining": false,
    "createdAt": "2026-11-13T06:52:00.000Z"
  },
  "inspectionStatus": "Reviewed",
  "finalVerdict": "FAIL"
}
```

---

### `GET /api/inspections/:id/review`
Retrieve the review history and audit trail for an inspection.

---

## 5. Analytics Endpoints

### `GET /api/analytics/overview`
Aggregated quality metrics across all inspections.

**Response (200 OK):**
```json
{
  "success": true,
  "totalInspections": 25,
  "acceptedBoards": 18,
  "rejectedBoards": 7,
  "needsReviewCount": 2,
  "humanReviewCount": 5,
  "passRate": "72.0%"
}
```

---

### `GET /api/analytics/defects`
Defect class frequency and average detection confidence across the standard defect taxonomy.

**Response (200 OK):**
```json
{
  "success": true,
  "totalDefects": 19,
  "distribution": [
    { "class": "short", "count": 8, "avgConfidence": 91.2 },
    { "class": "open", "count": 3, "avgConfidence": 87.5 },
    { "class": "pin_hole", "count": 4, "avgConfidence": 71.0 },
    { "class": "mousebite", "count": 2, "avgConfidence": 65.4 },
    { "class": "spur", "count": 1, "avgConfidence": 62.0 },
    { "class": "spurious_copper", "count": 1, "avgConfidence": 78.0 }
  ]
}
```

---

### `GET /api/analytics/trends`
Historical volume and pass/fail distribution over time.
- `days`: default `7`

---

## 6. Report Endpoints

### `GET /api/inspections/:id/report`
Audit-grade inspection summary including model metadata, cascade routing trace, defect list with bounding boxes, and human review history.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "reportId": "RPT-INS-025",
    "generatedAt": "2026-11-13T06:55:00.000Z",
    "inspectionDetails": {
      "id": "INS-025",
      "fileName": "pcb_sample_01.jpg",
      "imageUrl": "/uploads/pcb-1731480300-123456789.jpg",
      "inspectionTimestamp": "2026-11-13T06:48:10.000Z",
      "finalDecision": "FAIL",
      "status": "Reviewed"
    },
    "modelDetails": {
      "modelVersion": "deeppcb_v4",
      "tiledInference": false,
      "latencyMs": 185
    },
    "cascadeRouting": {
      "case": 2,
      "geminiCalled": false,
      "geminiReasoning": "Case 2: High-confidence defect detected (short at 91.0% >= 80%). Rejected without LLM call.",
      "thresholdUsed": 0.8,
      "finalVerdict": "FAIL"
    },
    "detections": {
      "totalDetected": 2,
      "findings": [
        {
          "id": 1,
          "title": "Possible short circuit",
          "severity": "High",
          "defectClass": "short",
          "confidence": 0.91,
          "bbox": [100, 120, 180, 200]
        }
      ]
    },
    "humanReview": {
      "decision": "FAIL",
      "comment": "Confirmed bridging defect near IC pin 4.",
      "reviewerName": "Inspector",
      "verifiedForTraining": false
    }
  }
}
```

---

## 7. Internal Service-to-Service Contract (Node.js <-> Python ML)

**Endpoint**: `POST http://127.0.0.1:8000/predict`
- **Method**: `POST`
- **Body**: `multipart/form-data` with `file`
- **Response**:
```json
{
  "model_version": "deeppcb_v4",
  "image_size": [640, 640],
  "tiled": false,
  "num_defects": 2,
  "defects": [
    {
      "class": "short",
      "confidence": 0.91,
      "bbox": [100, 120, 180, 200]
    }
  ],
  "latency_ms": 185,
  "filename": "board.jpg"
}
```
