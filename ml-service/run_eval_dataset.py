import csv
import json
import os
import sys
import time
from pathlib import Path

# Add ml-service to path
CURRENT_DIR = Path(__file__).resolve().parent
sys.path.append(str(CURRENT_DIR))

from predict import DefectDetector
import eval_image_level

MANIFEST_PATH = CURRENT_DIR / "datasets" / "eval_balanced" / "manifest.csv"
IMAGES_DIR = CURRENT_DIR / "datasets" / "eval_balanced" / "images" / "test"
WEIGHTS_PATH = CURRENT_DIR / "models" / "best.onnx"
OUTPUT_JSONL = CURRENT_DIR / "preds_deeppcb_v4.jsonl"


def run_full_evaluation():
    print("=======================================================")
    print("      RUNNING FULL EVAL_BALANCED DATASET BENCHMARK     ")
    print("=======================================================")
    print(f"Weights: {WEIGHTS_PATH}")
    print(f"Manifest: {MANIFEST_PATH}")
    print(f"Images Dir: {IMAGES_DIR}")
    print(f"Output: {OUTPUT_JSONL}\n")

    if not WEIGHTS_PATH.exists():
        print(f"Error: Weights file '{WEIGHTS_PATH}' not found!")
        sys.exit(1)

    if not MANIFEST_PATH.exists():
        print(f"Error: Manifest file '{MANIFEST_PATH}' not found!")
        sys.exit(1)

    with open(MANIFEST_PATH, encoding="utf-8") as f:
        manifest_rows = list(csv.DictReader(f))

    total_images = len(manifest_rows)
    print(f"Total evaluation images: {total_images}")

    print("Loading DefectDetector (weights: models/best.onnx, version: deeppcb_v4)...")
    detector = DefectDetector(str(WEIGHTS_PATH), model_version="deeppcb_v4")
    print(f"Loaded successfully on device: {detector.device}\n")

    start_total_time = time.time()
    processed_count = 0

    with open(OUTPUT_JSONL, "w", encoding="utf-8") as out_f:
        for idx, row in enumerate(manifest_rows, 1):
            img_name = row["image"]
            img_path = IMAGES_DIR / img_name

            if not img_path.exists():
                print(f"[Warning] Image file '{img_path}' not found! Skipping.")
                continue

            t0 = time.time()
            result = detector.predict(str(img_path))
            lat_ms = int(round((time.time() - t0) * 1000))

            num_defects = result.get("num_defects", 0)
            defective = num_defects > 0

            record = {
                "image": img_name,
                "variant": "deeppcb_v4",
                "defective": defective,
                "num_defects": num_defects,
                "defects": result.get("defects", []),
                "latency_ms": lat_ms,
                "tiled": result.get("tiled", False),
                "gemini_called": False,
            }

            out_f.write(json.dumps(record) + "\n")
            processed_count += 1

            if idx % 50 == 0 or idx == total_images:
                elapsed = time.time() - start_total_time
                avg_time = elapsed / idx
                rem_seconds = (total_images - idx) * avg_time
                print(
                    f"[{idx:>4}/{total_images}] Processed: {img_name:<20} | Defective: {str(defective):<5} | "
                    f"Latency: {lat_ms}ms | Elapsed: {elapsed:.1f}s | Est. Rem: {rem_seconds:.1f}s"
                )

    total_elapsed = time.time() - start_total_time
    print(f"\nAll {processed_count} images evaluated in {total_elapsed:.1f}s ({total_elapsed/60:.2f} min).")
    print(f"Predictions saved to: {OUTPUT_JSONL}\n")

    # Run eval_image_level scoring
    print("=======================================================")
    print("               EVALUATION BENCHMARK METRICS            ")
    print("=======================================================")

    with open(MANIFEST_PATH, encoding="utf-8") as f:
        truth = {r["image"]: int(r["label"]) for r in csv.DictReader(f)}

    preds = {}
    with open(OUTPUT_JSONL, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                p = json.loads(line)
                preds[p["image"]] = p

    s = eval_image_level.score(truth, preds)

    hdr = (
        f"{'variant':<12}{'TP':>5}{'FP':>5}{'FN':>5}{'TN':>5}{'acc':>8}{'P':>8}{'R':>8}{'F1':>8}"
        f"{'lat mean':>10}{'p50':>8}{'p95':>8}{'Gemini%':>9}"
    )
    print(hdr)
    print("-" * len(hdr))
    print(
        f"{'deeppcb_v4':<12}{s['TP']:>5}{s['FP']:>5}{s['FN']:>5}{s['TN']:>5}{s['acc']:>8.3f}{s['P']:>8.3f}"
        f"{s['R']:>8.3f}{s['F1']:>8.3f}{s['lat_mean']:>10.1f}{s['lat_p50']:>8.1f}{s['lat_p95']:>8.1f}"
        f"{s['gemini_pct']:>8.1f}%"
    )

    print("\nDetailed Summary:")
    print(f"  - Total Evaluated Images: {len(truth)}")
    print(f"  - True Positives (TP):    {s['TP']}")
    print(f"  - False Positives (FP):   {s['FP']}")
    print(f"  - False Negatives (FN):   {s['FN']}")
    print(f"  - True Negatives (TN):    {s['TN']}")
    print(f"  - Accuracy:               {(s['acc']*100):.2f}%")
    print(f"  - Precision:              {(s['P']*100):.2f}%")
    print(f"  - Recall:                 {(s['R']*100):.2f}%")
    print(f"  - F1 Score:               {s['F1']:.4f}")
    print(f"  - Mean Latency:           {s['lat_mean']:.1f} ms")
    print(f"  - Median (P50) Latency:   {s['lat_p50']:.1f} ms")
    print(f"  - 95th Percentile Latency:{s['lat_p95']:.1f} ms")


if __name__ == "__main__":
    run_full_evaluation()
