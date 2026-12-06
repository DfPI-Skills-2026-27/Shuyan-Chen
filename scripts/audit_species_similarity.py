"""Audit artist base-species separation without rendering private source media."""
from itertools import combinations
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import species_genome


def distance(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)) / len(a))


def main():
    library = species_genome.load_library()
    artists = library["artists"]
    rows = []
    topology_counts = {}
    for artist, record in artists.items():
        # UKISS is a catalog spelling alias of U-KISS, not a distinct species.
        if artist == "UKISS":
            continue
        fallback, topology = species_genome.visual_signature(record["body_plan"])
        variant = float(record.get("visual_variant", fallback))
        topology_counts[topology] = topology_counts.get(topology, 0) + 1
        rows.append({"artist": artist, "body_plan": record["body_plan"], "parameters": record["parameters"],
                     "variant": variant, "topology": topology})
    risks = []
    nearest = []
    for a, b in combinations(rows, 2):
        parameter_distance = distance(a["parameters"], b["parameters"])
        variant_distance = abs(a["variant"] - b["variant"])
        nearest.append({"artists": [a["artist"], b["artist"]],
                        "body_plans": [a["body_plan"], b["body_plan"]],
                        "topologies": [a["topology"], b["topology"]],
                        "same_topology": a["topology"] == b["topology"],
                        "parameter_distance": round(parameter_distance, 4),
                        "variant_distance": round(variant_distance, 4)})
        # The macro topology dominates perceived shape in both WebGL and TD.
        # Variants closer than .075 inside one topology are treated as a
        # silhouette collision even when their material parameters differ.
        if a["topology"] == b["topology"] and variant_distance < .075:
            risks.append({"artists": [a["artist"], b["artist"]], "topology": a["topology"],
                          "parameter_distance": round(parameter_distance, 4),
                          "variant_distance": round(variant_distance, 4)})
    result = {"schema": "btc-species-separation-audit-v2", "artists": len(rows),
              "topology_families": len(topology_counts), "topology_distribution": topology_counts,
              "exact_duplicate_parameter_vectors": len({tuple(row["parameters"]) for row in rows}) != len(rows),
              "nearest_parameter_pairs": sorted(nearest, key=lambda item: item["parameter_distance"])[:20],
              "high_similarity_risks": sorted(risks, key=lambda item: (item["parameter_distance"], item["variant_distance"]))}
    output = ROOT / "creative_output" / "qa_profiles" / "submission_stage1_20261205" / "artist_species_similarity.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
