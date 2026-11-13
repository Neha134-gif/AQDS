# AQDS — Agentic Quality Detection System

AQDS (Agentic Quality Detection System) is an industrial, AI-assisted quality inspection platform for printed circuit boards (PCBs). It combines edge-speed YOLO ONNX object detection with Google Gemini Vision LLM verification in a cascade routing architecture, supported by a human-in-the-loop review workflow.

---

## 1. Project Architecture

The system is organized into three completely separated, independently runnable and testable modules:

```text
AQDS/
│
├── frontend/                     # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/           # Modular UI components
│   │   ├── pages/                # Auth, Dashboard, Inspection, Results, Reviews
│   │   ├── services/             # api.js client (with offline mock fallback)
│   │   └── App.jsx
│   ├── index.html
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── backend/                      # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── config/               # Database connection (with in-memory fallback)
│   │   ├── controllers/          # Auth, Products, Inspections, Reviews, Analytics, Reports
│   │   ├── routes/               # Clean Express REST routers
│   │   ├── models/               # User, Product, Inspection, Review schemas
│   │   ├── middleware/           # JWT auth, Multer upload, centralized errorHandler
│   │   ├── services/             # mlClientService, geminiService, cascadeEngine
│   │   └── app.js
│   ├── tests/                    # Comprehensive Node test suite (node --test)
│   ├── server.js
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── ml-service/                   # Python FastAPI Inference Service
│   ├── models/                   # ONNX weights (e.g. best.onnx)
│   ├── predict.py                # Aditya's DefectDetector implementation
│   ├── main.py                   # FastAPI service with lifespan model loading
│   ├── eval_image_level.py       # Image-level evaluation & benchmarking
│   ├── tests/                    # Pytest inference tests
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── docs/                         # Architecture diagrams & API contracts
│   └── api_contracts.md
├── docker-compose.yml            # Multi-container deployment
└── README.md
```

---

## 2. Cascade Decision Engine (YOLO + Gemini)

AQDS implements a two-stage cascade routing strategy to achieve high throughput and low false alarm rates:

```text
Uploaded Image
      │
      ▼
YOLO ONNX Inference (CPU ~180ms)
      │
      ├───────────────────────┬────────────────────────┐
      ▼                       ▼                        ▼
Case 1: No detections   Case 2: Any conf >= 0.80  Case 3: All conf < 0.80
      │                       │                        │
      ▼                       ▼                        ▼
  PASS Verdict           FAIL Verdict             Gemini Vision Verification
(Fast-path pass)       (Fast-path reject)              │
                                                       ├───────────────┬───────────────┐
                                                       ▼               ▼               ▼
                                                   Confirmed      Not Confirmed     Timeout/Error
                                                       │               │               │
                                                       ▼               ▼               ▼
                                                     FAIL            PASS        HUMAN_REVIEW
                                                                                  (Failsafe)
```

- **Threshold**: Default $H = 0.80$ (configurable in environment or per-product rules).
- **Target Gemini Call Rate**: $\sim 5-9\%$ of inspections.
- **Fail-Safe Principle**: Inconclusive or failing Gemini calls never silently convert to PASS; they are routed to `HUMAN_REVIEW`.

---

## 3. Independent Module Setup & Execution

Each module can be developed, tested, and run completely independently.

### Module 1: ML Inference Service (`ml-service/`)

Runs on port `8000`. Loads the ONNX detector once at startup.

```bash
# 1. Navigate and install dependencies
cd ml-service
pip install -r requirements.txt

# 2. Configure environment
cp .env.example .env

# 3. Run automated tests
python -m pytest tests/test_inference.py

# 4. Start the inference service
python main.py
```

### Module 2: Backend Service (`backend/`)

Runs on port `5000`. Connects to MongoDB, or automatically boots an in-memory instance if external MongoDB is unavailable.

```bash
# 1. Navigate and install dependencies
cd backend
npm install

# 2. Configure environment
cp .env.example .env

# 3. Run comprehensive automated test suite
npm test

# 4. Start the backend
npm run dev
```

### Module 3: Frontend Web Client (`frontend/`)

Runs on port `5173`. Has built-in offline mock fallback so UI development proceeds without requiring backend or ML.

```bash
# 1. Navigate and install dependencies
cd frontend
npm install

# 2. Configure environment
cp .env.example .env

# 3. Build verification
npm run build

# 4. Start development server
npm run dev
```

---

## 4. End-to-End Orchestration via Docker Compose

To run the entire system with MongoDB, ML service, Node.js backend, and Frontend:

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- ML Service: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017`

---

## 5. Security & Training Data Isolation

1. **Training Data Isolation**: Human reviews and corrections submitted through `/api/inspections/:id/review` are stored with `verifiedForTraining: false`. Unverified human inputs are strictly isolated from automated retraining pipelines.
2. **Environment Variable Protection**: Secrets, JWT keys, and Gemini API keys are read strictly from environment variables and never committed to source control.
3. **Upload Validation**: Multer strictly validates image MIME types (`image/jpeg`, `image/png`) and restricts file size to 10 MB.
4. **Password Security**: Passwords are automatically hashed with bcrypt (`10` salt rounds) and omitted from API responses.

---

## 6. API Documentation

Detailed request/response JSON contracts for all endpoints are documented in [docs/api_contracts.md](docs/api_contracts.md).
