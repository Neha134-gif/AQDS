# AQDS ML Inference Service

Dedicated Python FastAPI inference service for automated PCB defect detection using YOLO ONNX.

## Capabilities

- **Loaded Once at Startup**: Uses FastAPI lifespan events to load ONNX weights once and reuse the instance across requests.
- **ONNX CPU/GPU Support**: Optimized for fast CPU inference.
- **Tiled Inference**: Automatically splits large high-resolution images into overlapping tiles to detect microscopic defects.
- **Per-Class Thresholds**: Configurable confidence thresholds per defect class (e.g., stricter for pin_hole, looser for short).
- **Graceful Fallback / Mock Mode**: Operates deterministically in mock/test mode if weights file is absent, enabling independent development and testing.

Supported defect classes:
- `open`
- `short`
- `mousebite`
- `spur`
- `spurious_copper`
- `pin_hole`

## Setup & Running Independently

### 1. Install Dependencies

```bash
cd ml-service
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configurable options:
- `PORT`: Service port (default `8000`)
- `MODEL_PATH`: Path to ONNX model weights (e.g. `models/best.onnx`)
- `MODEL_VERSION`: Version label (default `deeppcb_v4`)
- `DEFAULT_CONF`: General confidence threshold (default `0.4`)
- `CLASS_CONF`: Comma-separated per-class confidence (e.g. `short=0.3,pin_hole=0.6`)
- `TILE_SIZE`: Tile dimension in pixels (default `640`)
- `TILE_OVERLAP`: Overlap fraction (default `0.2`)
- `DEVICE`: `cpu` or `0` (GPU)

### 3. Start Service

```bash
python main.py
```
Or via uvicorn:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 4. Run Tests

```bash
python -m pytest tests/test_inference.py
```

### 5. CLI Single Image Test

```bash
python predict.py --image path/to/board.jpg --save out.jpg
```

### 6. Image-Level Evaluation & Benchmarking

```bash
python eval_image_level.py --manifest path/to/manifest.csv --preds preds.jsonl
```
