"""Compare every real TD base-species render and report silhouette near-duplicates."""
from itertools import combinations
import json
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "creative_output" / "qa_profiles" / "all_artist_species_20261205"


def main():
    manifest = json.loads((FOLDER / "manifest.json").read_text(encoding="utf-8"))
    rows = manifest["records"]
    images = []
    for row in rows:
        image = Image.open(FOLDER / row["png"]).convert("RGB").resize((64, 64), Image.Resampling.LANCZOS)
        images.append(np.asarray(image, dtype=np.float32) / 255.0)
    stack = np.stack(images)
    background = np.median(stack, axis=0)
    signals = np.linalg.norm(stack - background, axis=3)
    signals = np.maximum(signals - .025, 0.0)
    masks = signals > .08
    pairs = []
    for left, right in combinations(range(len(rows)), 2):
        a, b = signals[left].ravel(), signals[right].ravel()
        denom = float(np.linalg.norm(a) * np.linalg.norm(b))
        cosine = float(np.dot(a, b) / denom) if denom else 0.0
        union = int(np.logical_or(masks[left], masks[right]).sum())
        iou = float(np.logical_and(masks[left], masks[right]).sum() / union) if union else 0.0
        pairs.append({"artists": [rows[left]["artist"], rows[right]["artist"]],
                      "topologies": [rows[left]["topology"], rows[right]["topology"]],
                      "cosine": round(cosine, 6), "silhouette_iou": round(iou, 6)})
    pairs.sort(key=lambda item: (item["cosine"], item["silhouette_iou"]), reverse=True)
    # Deliberately stricter than a duplicate detector: even a pair that merely
    # reads as the same family at first glance must be reviewed and separated.
    risks = [item for item in pairs if item["cosine"] >= .80 or item["silhouette_iou"] >= .75]
    report = {"schema": "btc-rendered-species-similarity-v1", "artists": len(rows),
              "pairs_compared": len(pairs), "risk_thresholds": {"cosine": .80, "silhouette_iou": .75},
              "high_similarity_risks": risks, "nearest_render_pairs": pairs[:30]}
    (FOLDER / "render_similarity.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"artists": len(rows), "pairs": len(pairs), "risks": len(risks),
                      "nearest": pairs[:10]}, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
