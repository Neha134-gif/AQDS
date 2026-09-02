"""
Run inference on a single image using the trained model.
"""
from ultralytics import YOLO

def predict(image_path, weights_path="../models/best.pt"):
    model = YOLO(weights_path)
    results = model(image_path)
    return results

if __name__ == "__main__":
    predict("sample.jpg")
