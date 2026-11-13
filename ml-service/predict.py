"""
AQDS - PCB defect inference (the backend contract).

Returns:
{
  "model_version": "deeppcb_v3",
  "image": "path/to/img.jpg",
  "image_size": [w, h],
  "tiled": false,
  "num_defects": 2,
  "defects": [
    {"class": "short", "confidence": 0.91, "bbox": [x1, y1, x2, y2]}
  ]
}

Two features beyond a plain model.predict():
  1. Per-class thresholds (class_conf): e.g. stricter for pin_hole, looser for short.
  2. Tiled inference for large photos: images much bigger than the tile size are
     cut into overlapping tiles, each tile is predicted at full resolution, boxes
     are shifted back to full-image coordinates, and duplicates from overlapping
     tiles are merged with NMS. Without this, a 3000 px phone photo would be
     shrunk to 800 px and tiny defects would vanish.

Usage (CLI):
    python predict.py --weights best.onnx --image board.jpg
    python predict.py --weights best.onnx --image phone_photo.jpg --save out.jpg
    python predict.py --weights best.pt --image board.jpg --class-conf "short=0.3,pin_hole=0.6"

Usage (Python, from the backend):
    from predict import DefectDetector
    det = DefectDetector("best.onnx", model_version="deeppcb_v3")   # load once
    result = det.predict("board.jpg")                               # call per request
"""

import argparse
import json
from pathlib import Path

import cv2
import numpy as np


# ---------- pure helpers (no model needed; easy to unit-test) ----------

def parse_class_conf(text):
    """'short=0.3, pin_hole=0.6' -> {'short': 0.3, 'pin_hole': 0.6}"""
    out = {}
    if text:
        for item in text.split(","):
            k, v = item.split("=")
            out[k.strip()] = float(v)
    return out


def tile_starts(length, tile, overlap):
    """Start positions so tiles cover [0, length) with the given overlap fraction."""
    if length <= tile:
        return [0]
    stride = max(1, int(tile * (1 - overlap)))
    starts = list(range(0, length - tile + 1, stride))
    if starts[-1] != length - tile:
        starts.append(length - tile)  # last tile flush with the edge
    return starts


def iou_one_to_many(box, boxes):
    x1 = np.maximum(box[0], boxes[:, 0]); y1 = np.maximum(box[1], boxes[:, 1])
    x2 = np.minimum(box[2], boxes[:, 2]); y2 = np.minimum(box[3], boxes[:, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    area = (box[2] - box[0]) * (box[3] - box[1])
    areas = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
    return inter / np.maximum(area + areas - inter, 1e-9)


def nms_per_class(boxes, scores, classes, iou_thr=0.5):
    """Classic NMS, run separately for each class. Returns indices to keep.
    Keep the most confident box, drop same-class boxes overlapping it > iou_thr, repeat."""
    boxes, scores, classes = np.asarray(boxes, float), np.asarray(scores, float), np.asarray(classes)
    keep = []
    for c in np.unique(classes):
        idx = np.where(classes == c)[0]
        idx = idx[np.argsort(-scores[idx])]
        while idx.size:
            i = idx[0]
            keep.append(int(i))
            if idx.size == 1:
                break
            ious = iou_one_to_many(boxes[i], boxes[idx[1:]])
            idx = idx[1:][ious <= iou_thr]
    return sorted(keep, key=lambda i: -scores[i])


# ---------- the detector ----------

class DefectDetector:
    def __init__(self, weights, model_version=None, conf=0.4, imgsz=800, device=None,
                 class_conf=None, tile_size=640, tile_overlap=0.2, tile_trigger=1.5):
        from ultralytics import YOLO
        self.weights = weights
        self.model = YOLO(weights, task="detect")   # works for .pt and .onnx
        self.names = self.model.names
        self.conf = conf
        self.imgsz = imgsz
        # ONNX is meant for CPU servers (Render); onnxruntime's GPU path can fail on Colab's cuDNN
        self.device = device or ("cpu" if str(weights).endswith(".onnx") else None)
        self.class_conf = class_conf or {}           # {"pin_hole": 0.6, ...}
        self.tile_size = tile_size
        self.tile_overlap = tile_overlap
        self.tile_trigger = tile_trigger             # tile if image > tile_size * this
        self.model_version = model_version or Path(weights).parent.parent.name or Path(weights).stem

    def _thr(self, cls_name):
        return self.class_conf.get(cls_name, self.conf)

    def _raw_predict(self, img):
        """Run the model on one BGR array; return lists of boxes, scores, class ids."""
        kw = {"conf": min([self.conf, *self.class_conf.values()]), "imgsz": self.imgsz, "verbose": False}
        if self.device:
            kw["device"] = self.device
        r = self.model.predict(img, **kw)[0]
        return r.boxes.xyxy.tolist(), r.boxes.conf.tolist(), [int(c) for c in r.boxes.cls.tolist()]

    def predict(self, image, tile=None):
        """image: file path or BGR numpy array. tile: None = auto, True/False = force."""
        img = cv2.imread(image) if isinstance(image, str) else image
        if img is None:
            raise ValueError(f"Could not read image: {image}")
        h, w = img.shape[:2]
        use_tiles = tile if tile is not None else max(h, w) > self.tile_size * self.tile_trigger

        if not use_tiles:
            boxes, scores, classes = self._raw_predict(img)
        else:
            boxes, scores, classes = [], [], []
            for y0 in tile_starts(h, self.tile_size, self.tile_overlap):
                for x0 in tile_starts(w, self.tile_size, self.tile_overlap):
                    crop = img[y0:y0 + self.tile_size, x0:x0 + self.tile_size]
                    b, s, c = self._raw_predict(crop)
                    boxes += [[x1 + x0, y1 + y0, x2 + x0, y2 + y0] for x1, y1, x2, y2 in b]
                    scores += s
                    classes += c
            if boxes:  # the same defect seen in two overlapping tiles -> keep one
                keep = nms_per_class(boxes, scores, classes, iou_thr=0.5)
                boxes = [boxes[i] for i in keep]
                scores = [scores[i] for i in keep]
                classes = [classes[i] for i in keep]

        defects = []
        for b, s, c in zip(boxes, scores, classes):
            name = self.names[c]
            if s >= self._thr(name):                 # per-class threshold
                defects.append({"class": name, "confidence": round(float(s), 4),
                                "bbox": [int(round(v)) for v in b]})
        defects.sort(key=lambda d: d["confidence"], reverse=True)
        return {
            "model_version": self.model_version,
            "image": image if isinstance(image, str) else None,
            "image_size": [w, h],
            "tiled": bool(use_tiles),
            "num_defects": len(defects),
            "defects": defects,
        }


def draw(image_path, result, out_path):
    im = cv2.imread(image_path)
    t = max(2, im.shape[1] // 800)  # thicker lines on big photos
    for d in result["defects"]:
        x1, y1, x2, y2 = d["bbox"]
        cv2.rectangle(im, (x1, y1), (x2, y2), (0, 0, 255), t)
        cv2.putText(im, f'{d["class"]} {d["confidence"]:.2f}', (x1, max(12, y1 - 4)),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45 * t / 2 + 0.2, (0, 0, 255), max(1, t // 2))
    cv2.imwrite(out_path, im)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--weights", required=True)
    ap.add_argument("--image", required=True)
    ap.add_argument("--conf", type=float, default=0.4)
    ap.add_argument("--class-conf", default=None, help='e.g. "short=0.3,pin_hole=0.6"')
    ap.add_argument("--imgsz", type=int, default=800, help="Must match training size (v3 = 800)")
    ap.add_argument("--tile", choices=["auto", "on", "off"], default="auto")
    ap.add_argument("--version", default=None, help="Model version label, e.g. deeppcb_v3")
    ap.add_argument("--device", default=None, help="cpu or 0 (GPU). Default: cpu for .onnx")
    ap.add_argument("--save", default=None, help="Optional path to save an annotated image")
    args = ap.parse_args()

    det = DefectDetector(args.weights, model_version=args.version, conf=args.conf, imgsz=args.imgsz,
                         device=args.device, class_conf=parse_class_conf(args.class_conf))
    tile = {"auto": None, "on": True, "off": False}[args.tile]
    result = det.predict(args.image, tile=tile)
    print(json.dumps(result, indent=2))
    if args.save:
        draw(args.image, result, args.save)


if __name__ == "__main__":
    main()
