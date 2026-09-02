"""
Evaluate trained YOLOv8 model on validation/test set.
"""
from ultralytics import YOLO

def evaluate(weights_path):
    model = YOLO(weights_path)
    metrics = model.val()
    print(metrics)

if __name__ == "__main__":
    evaluate("../models/best.pt")
