import io
import pytest
import numpy as np
import cv2
from fastapi.testclient import TestClient

from predict import parse_class_conf, tile_starts, iou_one_to_many, nms_per_class, DefectDetector
from main import app


def test_parse_class_conf():
    res = parse_class_conf("short=0.3, pin_hole=0.6, mousebite=0.45")
    assert res == {"short": 0.3, "pin_hole": 0.6, "mousebite": 0.45}
    assert parse_class_conf("") == {}
    assert parse_class_conf(None) == {}


def test_tile_starts():
    starts = tile_starts(length=1200, tile=640, overlap=0.2)
    assert starts[0] == 0
    assert starts[-1] == 1200 - 640
    # Small length fits in single tile
    assert tile_starts(length=500, tile=640, overlap=0.2) == [0]


def test_iou_one_to_many():
    box = np.array([10, 10, 50, 50])
    boxes = np.array([
        [10, 10, 50, 50],   # Exact match -> IoU = 1.0
        [100, 100, 200, 200] # Disjoint -> IoU = 0.0
    ])
    ious = iou_one_to_many(box, boxes)
    assert pytest.approx(ious[0], 0.01) == 1.0
    assert pytest.approx(ious[1], 0.01) == 0.0


def test_nms_per_class():
    boxes = [
        [10, 10, 50, 50],
        [12, 12, 52, 52], # Overlapping same class -> should be suppressed
        [100, 100, 150, 150], # Distant same class -> keep
    ]
    scores = [0.95, 0.80, 0.90]
    classes = [1, 1, 1]
    keep = nms_per_class(boxes, scores, classes, iou_thr=0.5)
    assert 0 in keep
    assert 2 in keep
    assert 1 not in keep


def test_defect_detector_predict_mock():
    detector = DefectDetector(weights="nonexistent_weights.onnx", model_version="deeppcb_v4")
    assert detector.mock_mode is True

    # Create synthetic test image
    synthetic_img = np.zeros((640, 640, 3), dtype=np.uint8)
    res = detector.predict(synthetic_img)

    assert res["model_version"] == "deeppcb_v4"
    assert res["image_size"] == [640, 640]
    assert "num_defects" in res
    assert isinstance(res["defects"], list)
    for defect in res["defects"]:
        assert "class" in defect
        assert "confidence" in defect
        assert len(defect["bbox"]) == 4


def test_fastapi_endpoints():
    with TestClient(app) as client:
        # 1. Health check
        resp = client.get("/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert data["service"] == "aqds-ml-service"
        assert "model_version" in data

        # 2. Predict with synthetic image
        img = np.zeros((300, 300, 3), dtype=np.uint8)
        _, img_encoded = cv2.imencode(".jpg", img)
        file_bytes = io.BytesIO(img_encoded.tobytes())

        files = {"file": ("test_board.jpg", file_bytes, "image/jpeg")}
        predict_resp = client.post("/predict", files=files)
        assert predict_resp.status_code == 200
        pdata = predict_resp.json()
        assert pdata["model_version"] == "deeppcb_v4"
        assert pdata["image_size"] == [300, 300]
        assert "num_defects" in pdata
        assert "latency_ms" in pdata

        # 3. Bad request on non-image file
        bad_files = {"file": ("test.txt", io.BytesIO(b"not an image"), "text/plain")}
        bad_resp = client.post("/predict", files=bad_files)
        assert bad_resp.status_code == 400
