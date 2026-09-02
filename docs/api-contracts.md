# API Contracts

Shared reference for request/response shapes so frontend, backend, and ML can work in parallel without blocking each other. Update this file whenever an endpoint changes — don't let it go stale.

---

## POST /api/auth/signup
**Request**
```json
{ "name": "string", "email": "string", "password": "string" }
```
**Response**
```json
{ "token": "string", "user": { "id": "string", "name": "string", "email": "string" } }
```

## POST /api/auth/login
**Request**
```json
{ "email": "string", "password": "string" }
```
**Response**
```json
{ "token": "string", "user": { "id": "string", "name": "string", "email": "string" } }
```

---

## POST /api/inspections
Uploads an image and runs it through the agent pipeline.

**Request:** multipart/form-data with `image` file

**Response**
```json
{
  "id": "string",
  "verdict": "ACCEPT | REJECT",
  "defectType": "string | null",
  "severity": "Minor | Major | Critical | null",
  "confidence": 0.0,
  "annotatedImageUrl": "string",
  "createdAt": "ISO date"
}
```

If the image fails the validation gate:
```json
{
  "error": "IMAGE_NOT_CLEAR",
  "message": "Please re-upload a clearer image"
}
```

## GET /api/inspections
Returns inspection history for the logged-in user.

## GET /api/inspections/:id
Returns full detail for a single inspection.

---

## POST /api/feedback/:inspectionId
Human inspector submits a correction.

**Request**
```json
{
  "correctedVerdict": "ACCEPT | REJECT",
  "comment": "string",
  "markedAs": "false_positive | false_negative | correct"
}
```

---

*Keep this updated as the pipeline evolves — this is the single source of truth for what data flows between frontend and backend.*
