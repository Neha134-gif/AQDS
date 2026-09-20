# API Contracts

Shared reference for request/response shapes so frontend, backend, and ML can work in parallel without blocking each other.

Update this file whenever an endpoint changes. This file is the single source of truth for data exchanged between the frontend, backend, AI pipeline, and ML components.

---

# Authentication

## POST /api/auth/signup

Creates a new user account.

### Request

```json
{
  "name": "string",
  "email": "string",
  "password": "string"
}
```

### Success Response — 201 Created

```json
{
  "token": "string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string"
  }
}
```

### Possible Errors

- `400 Bad Request` — Invalid or missing fields
- `409 Conflict` — Email already registered
- `500 Internal Server Error` — Server error

---

## POST /api/auth/login

Authenticates an existing user.

### Request

```json
{
  "email": "string",
  "password": "string"
}
```

### Success Response — 200 OK

```json
{
  "token": "string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string"
  }
}
```

### Possible Errors

- `400 Bad Request` — Invalid request
- `401 Unauthorized` — Invalid email or password
- `500 Internal Server Error` — Server error

---

# Inspections

## POST /api/inspections

Uploads a PCB image and runs it through the AQDS inspection pipeline.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Request

`multipart/form-data`

Form field:

```text
image: File
```

### Success Response — 201 Created

```json
{
  "id": "string",
  "verdict": "ACCEPT | REJECT",
  "findings": [
    {
      "id": "string",
      "defectType": "string",
      "severity": "Minor | Major | Critical",
      "confidence": 0.0,
      "description": "string"
    }
  ],
  "annotatedImageUrl": "string",
  "createdAt": "ISO date"
}
```

### Image Validation Error — 422 Unprocessable Entity

```json
{
  "error": "IMAGE_NOT_CLEAR",
  "message": "Please re-upload a clearer image"
}
```

### Possible Errors

- `400 Bad Request` — Missing or invalid image
- `401 Unauthorized` — Authentication required
- `413 Payload Too Large` — Image exceeds allowed size
- `422 Unprocessable Entity` — Image fails validation
- `500 Internal Server Error` — Inspection pipeline error

---

## GET /api/inspections

Returns inspection history for the authenticated user.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Success Response — 200 OK

```json
{
  "inspections": [
    {
      "id": "string",
      "fileName": "string",
      "verdict": "ACCEPT | REJECT",
      "defectCount": 0,
      "status": "PENDING_REVIEW | REVIEWED",
      "createdAt": "ISO date"
    }
  ]
}
```

### Possible Errors

- `401 Unauthorized` — Authentication required
- `500 Internal Server Error` — Server error

---

## GET /api/inspections/:id

Returns the full details of a single inspection.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Success Response — 200 OK

```json
{
  "id": "string",
  "fileName": "string",
  "verdict": "ACCEPT | REJECT",
  "findings": [
    {
      "id": "string",
      "defectType": "string",
      "severity": "Minor | Major | Critical",
      "confidence": 0.0,
      "description": "string"
    }
  ],
  "annotatedImageUrl": "string",
  "createdAt": "ISO date",
  "review": {
    "status": "PENDING | COMPLETED",
    "correctedVerdict": "ACCEPT | REJECT | null",
    "comment": "string",
    "reviewedAt": "ISO date | null"
  }
}
```

### Possible Errors

- `401 Unauthorized` — Authentication required
- `404 Not Found` — Inspection does not exist
- `500 Internal Server Error` — Server error

---

# Human Review / Feedback

## POST /api/feedback/:inspectionId

Human inspector submits a correction for an inspection.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Request Body

```json
{
  "correctedVerdict": "ACCEPT | REJECT",
  "comment": "string",
  "markedAs": "false_positive | false_negative | correct"
}
```

### Success Response — 201 Created

```json
{
  "success": true,
  "feedback": {
    "inspectionId": "string",
    "correctedVerdict": "ACCEPT | REJECT",
    "comment": "string",
    "markedAs": "false_positive | false_negative | correct",
    "reviewedAt": "ISO date"
  }
}
```

### Possible Errors

- `400 Bad Request` — Invalid feedback data
- `401 Unauthorized` — Authentication required
- `404 Not Found` — Inspection does not exist
- `500 Internal Server Error` — Server error

---

# Dashboard

## GET /api/dashboard/summary

Returns summary information required by the AQDS dashboard.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Success Response — 200 OK

```json
{
  "totalInspections": 0,
  "defectsDetected": 0,
  "pendingReview": 0,
  "reviewed": 0
}
```

### Possible Errors

- `401 Unauthorized` — Authentication required
- `500 Internal Server Error` — Server error

---

# Analytics

## GET /api/analytics

Returns inspection and defect statistics for the authenticated user.

### Authentication

```text
Authorization: Bearer <JWT_TOKEN>
```

### Success Response — 200 OK

```json
{
  "totalInspections": 0,
  "accepted": 0,
  "rejected": 0,
  "defectsBySeverity": {
    "Minor": 0,
    "Major": 0,
    "Critical": 0
  },
  "inspectionsByDate": [
    {
      "date": "YYYY-MM-DD",
      "count": 0
    }
  ]
}
```

### Possible Errors

- `401 Unauthorized` — Authentication required
- `500 Internal Server Error` — Server error

---

# Standard Error Format

APIs should return a consistent error structure.

```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable error message"
}
```

### Example

```json
{
  "error": "UNAUTHORIZED",
  "message": "Authentication required"
}
```

---

# Authentication

Protected endpoints should use:

```text
Authorization: Bearer <JWT_TOKEN>
```

The frontend should send the authentication token according to the final authentication implementation decided by the backend team.

---

# Data Flow

The main inspection data flow is:

```text
Frontend
   ↓
POST /api/inspections
   ↓
Backend
   ↓
Image Validation
   ↓
AI / Agent Pipeline
   ↓
ML / Computer Vision
   ↓
Inspection Result
   ↓
Frontend
   ↓
Human Review
   ↓
POST /api/feedback/:inspectionId
   ↓
Database
```

---

# Contract Notes

1. `findings` is an array because a single PCB inspection may contain multiple detected findings.

2. `verdict` represents the overall inspection decision.

3. `severity` belongs to an individual finding and is not the overall inspection severity.

4. `confidence` represents the confidence associated with an individual finding.

5. `annotatedImageUrl` points to the processed/annotated inspection image.

6. `createdAt`, `reviewedAt`, and other timestamps should use ISO date format.

7. The frontend currently uses mock data and browser `localStorage` for prototype purposes. These will be replaced by API responses during integration.

8. Backend, AI, and ML teams should update this document whenever request or response structures change.

9. Any breaking API change should be discussed with the frontend, backend, and ML members before implementation.

10. HTTP status codes should follow the conventions documented for each endpoint.

---

# Status

🚧 **Active Development**

Current contracts cover:

- Authentication
- PCB inspection
- Inspection history
- Inspection details
- Human feedback
- Dashboard summary
- Analytics

The contract will evolve as the backend and AI/ML pipeline are integrated.
