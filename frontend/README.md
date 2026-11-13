# AQDS Frontend (React + Vite + Tailwind CSS)

Modern SaaS-style web interface for the Agentic Quality Detection System (AQDS).

## Architecture & Integration

- **Independent Execution**: Runs independently on Vite (`http://localhost:5173`).
- **Configurable Backend Target**: Communicates with the Node.js backend via `VITE_API_BASE_URL`.
- **Zero Direct ML / LLM Exposure**: Communicates solely with the Node.js backend. Never invokes Python or Gemini directly.
- **Offline Mock Fallback**: When the backend is offline or `VITE_USE_MOCK=true` is set, automatically falls back to deterministic mock inspection responses so UI development and testing are unblocked.
- **Interactive Defect Overlays**: Dynamically renders red bounding boxes and confidence pills over original PCB images with interactive selection.

## User Workflow

1. **Authentication**: Sign up or log in (`/login`) with JWT token storage.
2. **Dashboard**: View high-level metrics, defect counts, review queue, and recent inspections (`/dashboard`).
3. **Upload PCB**: Select or drag-and-drop a PCB photo (`/inspection`) with file validation and real-time upload progress.
4. **Inspection Result**: Displays the AI decision (`PASS`, `FAIL`, `Needs Review`), model latency, model version (`deeppcb_v4`), Gemini verification rationale, and highlighted bounding boxes.
5. **Human Review**: Inspect findings individually, confirm or mark as false alarms, add comments, and record the human decision (`/inspection/review`).

## Setup & Running Independently

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configurable variables:
- `VITE_API_BASE_URL`: URL to the Node.js Express backend (default `http://localhost:5000/api`)
- `VITE_USE_MOCK`: Set to `true` to force client-side mock mode without needing the backend running.

### 3. Start Development Server

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
```
