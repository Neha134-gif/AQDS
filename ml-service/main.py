import os
import io
import time
from contextlib import asynccontextmanager
from typing import Optional

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware

from predict import DefectDetector, parse_class_conf

# Environment-driven configuration
MODEL_PATH = os.getenv("MODEL_PATH", "models/best.onnx")
MODEL_VERSION = os.getenv("MODEL_VERSION", "deeppcb_v4")
DEFAULT_CONF = float(os.getenv("DEFAULT_CONF", "0.4"))
CLASS_CONF_STR = os.getenv("CLASS_CONF", "")
TILE_SIZE = int(os.getenv("TILE_SIZE", "640"))
TILE_OVERLAP = float(os.getenv("TILE_OVERLAP", "0.2"))
TILE_TRIGGER = float(os.getenv("TILE_TRIGGER", "1.5"))
DEVICE = os.getenv("DEVICE", "cpu")

# Global detector instance (loaded ONCE at startup)
detector: Optional[DefectDetector] = None
detector_error: Optional[str] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global detector, detector_error
    print(f"[ML Service] Initializing DefectDetector with weights: {MODEL_PATH} (version: {MODEL_VERSION})...")
    
    if not os.path.exists(MODEL_PATH):
        detector_error = f"Model weights file '{MODEL_PATH}' does not exist on disk."
        print(f"[ML Service] Error: {detector_error}")
        detector = None
    else:
        try:
            class_conf = parse_class_conf(CLASS_CONF_STR)
            detector = DefectDetector(
                weights=MODEL_PATH,
                model_version=MODEL_VERSION,
                conf=DEFAULT_CONF,
                class_conf=class_conf,
                tile_size=TILE_SIZE,
                tile_overlap=TILE_OVERLAP,
                tile_trigger=TILE_TRIGGER,
                device=DEVICE,
            )
            print(f"[ML Service] DefectDetector loaded successfully. Classes: {detector.names}")
            detector_error = None
        except Exception as e:
            detector_error = f"Failed to initialize DefectDetector from '{MODEL_PATH}': {str(e)}"
            print(f"[ML Service] Error: {detector_error}")
            detector = None

    yield
    print("[ML Service] Shutting down inference service...")


app = FastAPI(
    title="AQDS ML Inference Service",
    description="Dedicated FastAPI service for PCB defect detection via Aditya's DefectDetector",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint reporting model status and version."""
    if detector is None:
        return {
            "status": "error",
            "service": "aqds-ml-service",
            "model_loaded": False,
            "error": detector_error or "Model weights not loaded.",
            "expected_path": MODEL_PATH,
        }
    return {
        "status": "ok",
        "service": "aqds-ml-service",
        "model_loaded": True,
        "model_version": detector.model_version,
        "weights": str(detector.weights),
        "device": detector.device,
        "conf": detector.conf,
        "classes": detector.names,
    }


@app.post("/predict", tags=["Inference"])
async def predict_image(
    file: UploadFile = File(..., description="PCB image file (JPG, PNG)"),
    conf: Optional[float] = Query(None, description="Override confidence threshold"),
    tile: Optional[str] = Query("auto", pattern="^(auto|on|off)$", description="Tile inference mode"),
):
    """
    Run defect detection inference on an uploaded PCB image.
    Uses the globally pre-loaded DefectDetector instance (no per-request reloading).
    """
    global detector
    if detector is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Inference unavailable: {detector_error or 'Model weights not loaded. Please provide best.onnx'}",
        )

    # Validate file extension/content type
    allowed_types = ["image/jpeg", "image/png", "image/jpg", "application/octet-stream"]
    if file.content_type and file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {file.content_type}. Please upload a JPEG or PNG image.",
        )

    contents = await file.read()
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    # Decode image buffer into OpenCV BGR numpy array
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to decode image. Ensure the file is a valid image.",
        )

    tile_mode = {"auto": None, "on": True, "off": False}.get(tile, None)

    # Temporary override of confidence if requested
    orig_conf = detector.conf
    if conf is not None:
        detector.conf = conf

    start_time = time.time()
    try:
        result = detector.predict(img, tile=tile_mode)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error in DefectDetector: {str(e)}",
        )
    finally:
        detector.conf = orig_conf

    latency_ms = int(round((time.time() - start_time) * 1000))
    result["latency_ms"] = latency_ms
    result["filename"] = file.filename

    return result


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
