# API Contract

## Overview
- **Base URL:** `http://localhost:5000/api` (configured in `frontend/src/services/api.js`)
- **Note:** The frontend currently makes **zero** actual API calls (no `fetch`, `axios`, `react-query` usage found in components). It relies entirely on `localStorage` and hardcoded arrays to manage state. The endpoints below are **inferred** from the mock data and UI interactions. In order for the frontend to actually call this backend, the frontend code would need to be updated to make API calls using the `api.js` client.

## Endpoints (Inferred)

| Method | Path | Purpose | Request Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/login` | Authenticate user | `{ email, password }` | `{ token, user }` |
| POST | `/api/auth/signup` | Register user | `{ name, email, password }` | `{ token, user }` |
| GET | `/api/dashboard/stats` | Get overview stats | None | `[{ title, value, change }]` |
| GET | `/api/dashboard/recent-inspections` | Get recent inspections | None | `[{ id, name, date, defects, status }]` |
| POST | `/api/inspections` | Upload PCB image | `multipart/form-data` (file) | `{ id, imageUrl, fileName }` |
| GET | `/api/inspections/{id}` | Get inspection result | None | `{ id, imageUrl, fileName, status, findings: [{id, title, description, severity}] }` |
| POST | `/api/inspections/{id}/review` | Submit human review | `{ decision, comment, findings: [...] }` | `{ success: true }` |

### 1. Auth - Login
**Request:**
```json
{
  "email": "you@company.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "jwt-token-here",
  "user": {
    "name": "User",
    "email": "you@company.com"
  }
}
```

### 2. Auth - Signup
**Request:**
```json
{
  "name": "John Doe",
  "email": "you@company.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "jwt-token-here",
  "user": {
    "name": "John Doe",
    "email": "you@company.com"
  }
}
```

### 3. Dashboard Stats
**Response:**
```json
[
  {
    "title": "Total Inspections",
    "value": "24",
    "change": "+8 this month"
  },
  {
    "title": "Defects Detected",
    "value": "17",
    "change": "Across recent inspections"
  },
  {
    "title": "Pending Review",
    "value": "4",
    "change": "Awaiting human review"
  },
  {
    "title": "Reviewed",
    "value": "20",
    "change": "Human-reviewed inspections"
  }
]
```
*(Note: Icons are hardcoded in the frontend as Lucide-react components, so they are not included in the response payload).*

### 4. Recent Inspections
**Response:**
```json
[
  {
    "id": "INS-024",
    "name": "PCB_Board_024.jpg",
    "date": "Today, 10:42 AM",
    "defects": 2,
    "status": "Needs Review"
  },
  {
    "id": "INS-023",
    "name": "PCB_Board_023.jpg",
    "date": "Today, 09:18 AM",
    "defects": 0,
    "status": "Passed"
  }
]
```

### 5. Upload Inspection
**Request:**
Multipart form data with a `file` field containing the PCB image.
**Response:**
```json
{
  "id": "INS-025",
  "imageUrl": "/uploads/pcb123.jpg",
  "fileName": "PCB_Board.jpg"
}
```

### 6. Get Inspection Result
**Response:**
```json
{
  "id": "INS-025",
  "imageUrl": "/uploads/pcb123.jpg",
  "fileName": "PCB_Board.jpg",
  "status": "Needs Review",
  "findings": [
    {
      "id": 1,
      "title": "Possible soldering issue",
      "description": "Potential irregularity detected around a component connection.",
      "severity": "Medium"
    },
    {
      "id": 2,
      "title": "Component area anomaly",
      "description": "An area differs from the expected visual pattern.",
      "severity": "High"
    },
    {
      "id": 3,
      "title": "Surface-level defect",
      "description": "A visible surface variation was flagged for review.",
      "severity": "Low"
    }
  ]
}
```

### 7. Submit Review
**Request:**
```json
{
  "decision": "pass",
  "comment": "Looks good.",
  "findings": [
    {
      "id": 1,
      "title": "Possible soldering issue",
      "description": "Potential irregularity detected around a component connection.",
      "severity": "Medium",
      "decision": "confirmed"
    }
  ]
}
```
**Response:**
```json
{
  "success": true
}
```
