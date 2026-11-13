# AQDS Backend (Node.js + Express + MongoDB)

Core backend service for the Agentic Quality Detection System (AQDS). Orchestrates authentication, PCB inspection workflows, ML inference, human reviews, analytics, and reporting.

## Key Features

- **Authentication & RBAC**: User registration, login, bcrypt password hashing, JWT tokens, role-based access (`inspector`, `reviewer`, `admin`).
- **Product Management**: Manages PCB products, acceptance criteria, and product-specific inspection rules.
- **Inspection Management**: Multipart PCB image uploads via Multer, validation, integration with ML service, cascade decision execution, MongoDB persistence.
- **Cascade Decision Engine**:
  - **Case 1**: 0 YOLO detections -> `PASS`
  - **Case 2**: High-confidence detection ($\ge 0.80$) -> `FAIL` (no LLM call)
  - **Case 3**: Uncertain detections ($< 0.80$) -> Dedicated Google Gemini Vision verification
    - Gemini confirms defect -> `FAIL`
    - Gemini confirms no defect -> `PASS`
    - Gemini timeout / failure -> `HUMAN_REVIEW` (failsafe, never silently converts to PASS)
- **Review Management & Audit Trail**: Records human corrections and reviewer notes. Strictly maintains `verifiedForTraining: false` to prevent unverified data from polluting model training sets.
- **Analytics & Reporting**: Real-time stats, defect class distributions, inspection trends, comprehensive audit reports.
- **Independent Development**: Connects to external MongoDB, or automatically starts an in-memory MongoDB instance (`mongodb-memory-server`) if external MongoDB is unavailable.

## Setup & Running Independently

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configurable variables:
- `PORT`: Service port (default `5000`)
- `MONGO_URI`: MongoDB connection string (e.g. `mongodb://localhost:27017/aqds`). If omitted or unreachable, automatically uses in-memory MongoDB.
- `JWT_SECRET`: Secret key for JWT signing
- `ML_SERVICE_URL`: URL of the FastAPI ML inference service (default `http://127.0.0.1:8000`)
- `USE_MOCK_ML`: Set to `true` to mock ML inference without running the Python service.
- `CASCADE_THRESHOLD`: High-confidence cutoff threshold (default `0.80`)
- `GEMINI_API_KEY`: API key for Google Gemini Vision verification

### 3. Run Server

```bash
npm start
```
Or for development with auto-reload:
```bash
npm run dev
```

### 4. Run Automated Tests

```bash
npm test
```
