"""
Baseline YOLOv8 training script.
Stage 1: DeepPCB dataset
"""
from ultralytics import YOLO

def train():
    model = YOLO("yolov8n.pt")
    model.train(data="config.yaml", epochs=50, imgsz=640)

if __name__ == "__main__":
    train()
