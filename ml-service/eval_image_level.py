"""
AQDS - Score one or more variants (A / B / C) on the balanced eval set at IMAGE level.

Reads manifest.csv (ground truth: 1 = defective board, 0 = good board) and one
JSONL predictions file per variant (format documented in run_variant_yolo.py).

Prints, per variant:
    TP / FP / FN / TN, accuracy, precision, recall, F1,
    latency (mean, median, 95th percentile), Gemini call rate.

An image missing from a predictions file counts as a WRONG answer (and is
reported), so a variant can't look better by skipping hard images.

Usage:
    python eval_image_level.py --manifest datasets/eval_balanced/manifest.csv \
        --preds preds_A.jsonl preds_B.jsonl preds_C.jsonl
"""

import argparse
import csv
import json
import os
import sys

import numpy as np


def score(truth: dict, preds: dict):
    tp = fp = fn = tn = missing = 0
    for img, y in truth.items():
        p = preds.get(img)
        if p is None:
            missing += 1
            # missing = wrong: a defective board counts as missed, a good board as a false alarm
            if y == 1:
                fn += 1
            else:
                fp += 1
            continue
        d = bool(p.get("defective", False))
        if y == 1 and d:
            tp += 1
        elif y == 1:
            fn += 1
        elif d:
            fp += 1
        else:
            tn += 1
    n = tp + fp + fn + tn
    prec = tp / (tp + fp) if tp + fp else 0.0
    rec = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
    lat = np.array([p["latency_ms"] for p in preds.values() if "latency_ms" in p], float)
    calls = [bool(p.get("gemini_called", False)) for p in preds.values()]
    return {
        "TP": tp,
        "FP": fp,
        "FN": fn,
        "TN": tn,
        "missing": missing,
        "acc": (tp + tn) / n if n else 0.0,
        "P": prec,
        "R": rec,
        "F1": f1,
        "lat_mean": lat.mean() if lat.size else float("nan"),
        "lat_p50": np.percentile(lat, 50) if lat.size else float("nan"),
        "lat_p95": np.percentile(lat, 95) if lat.size else float("nan"),
        "gemini_pct": 100 * sum(calls) / len(calls) if calls else 0.0,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True, help="Path to manifest.csv with image,label columns")
    ap.add_argument("--preds", nargs="+", required=True, help="One or more JSONL predictions files")
    args = ap.parse_args()

    if not os.path.exists(args.manifest):
        print(f"Error: Manifest file '{args.manifest}' does not exist.", file=sys.stderr)
        sys.exit(1)

    with open(args.manifest, encoding="utf-8") as f:
        truth = {r["image"]: int(r["label"]) for r in csv.DictReader(f)}
    print(f"Eval set: {len(truth)} images ({sum(truth.values())} defective, "
          f"{len(truth) - sum(truth.values())} good)\n")

    hdr = (f"{'variant':<10}{'TP':>5}{'FP':>5}{'FN':>5}{'TN':>5}{'acc':>7}{'P':>7}{'R':>7}{'F1':>7}"
           f"{'lat mean':>10}{'p50':>8}{'p95':>8}{'Gemini%':>9}")
    print(hdr)
    print("-" * len(hdr))
    for path in args.preds:
        preds = {}
        if not os.path.exists(path):
            print(f"  [warning] Predictions file '{path}' not found, skipping.")
            continue
        with open(path, encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    p = json.loads(line)
                    preds[p["image"]] = p
        name = next(iter(preds.values()), {}).get("variant", path)
        s = score(truth, preds)
        print(f"{name:<10}{s['TP']:>5}{s['FP']:>5}{s['FN']:>5}{s['TN']:>5}{s['acc']:>7.3f}{s['P']:>7.3f}"
              f"{s['R']:>7.3f}{s['F1']:>7.3f}{s['lat_mean']:>10.1f}{s['lat_p50']:>8.1f}{s['lat_p95']:>8.1f}"
              f"{s['gemini_pct']:>8.1f}%")
        if s["missing"]:
            print(f"  [warning] {s['missing']} images had no prediction in {path} (counted as wrong)")
    print("\nlatency in ms per image; P/R/F1 are for the 'defective' class.")


if __name__ == "__main__":
    main()
