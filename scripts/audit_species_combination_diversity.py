"""Audit the three submission-stage extreme selections and prepare TD QA jobs."""
from itertools import combinations
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from art_explorer_windows import Catalog
import visual_dna


catalog = Catalog(ROOT)
by_artist = {}
for record in catalog.records:
    by_artist.setdefault(record["artist"], record)


def cover_for(artist):
    record = by_artist[artist]
    return {"dataset": record["dataset"], "id": record["id"]}


groups = {
    "soft_dreamy": ("ILLIT", "NewJeans", "TWICE", "Hearts2Hearts", "Red Velvet"),
    "strong_mechanical": ("aespa", "ITZY", "Stray Kids", "2NE1", "LE SSERAFIM"),
    "mixed_experimental": ("2PM", "SEVENTEEN", "BTS", "RIIZE", "NMIXX"),
}

models = {}
prepared = {}
for label, artists in groups.items():
    covers = [cover_for(name) for name in artists]
    # Keep all five sources visible while making the first artist the structural
    # control. This gives the three tests intentionally different macro bodies.
    weights = {cover["dataset"] + "/" + cover["id"]: (24 if index == 0 else 19)
               for index, cover in enumerate(covers)}
    summary = visual_dna.summarize(catalog, covers, weights)
    model = summary["species_model"]
    prepared[label] = {"artists": list(artists), "job": summary}
    models[label] = {
        "artists": [item["artist"] for item in model["contributors"]],
        "name": model["name"],
        "topology": model["topology_code"],
        "body_plan": model["body_plan"],
        "dominant_artist": model["dominant_artist"],
        "variant": model["visual_variant"],
        "fingerprint": model["fingerprint"],
        "parameter_vector": model["parameter_vector"],
        "roles": {item["role"]: item["artist"] for item in model["functional_roles"]},
        "base_species": [{"artist": item["artist"], "species": item["species"],
                          "body_plan": item["body_plan"], "topology": item["topology_code"]}
                         for item in model["contributors"]],
    }

pairwise = []
for (left, a), (right, b) in combinations(models.items(), 2):
    distance = sum(abs(x-y) for x, y in zip(a["parameter_vector"], b["parameter_vector"]))
    rms = (sum((x-y) ** 2 for x, y in zip(a["parameter_vector"], b["parameter_vector"])) / 16) ** .5
    pairwise.append({
        "left": left,
        "right": right,
        "parameter_l1": round(distance, 6),
        "parameter_rms": round(rms, 6),
        "different_topology": a["topology"] != b["topology"],
        "different_fingerprint": a["fingerprint"] != b["fingerprint"],
    })

report = {
    "schema": "btc-species-combination-audit-v2",
    "groups": models,
    "pairwise": pairwise,
    "minimum_parameter_l1": min(row["parameter_l1"] for row in pairwise),
    "all_fingerprints_unique": len({row["fingerprint"] for row in models.values()}) == len(models),
    "topologies_represented": sorted({row["topology"] for row in models.values()}),
    "acceptance": {
        "all_fingerprints_unique": len({row["fingerprint"] for row in models.values()}) == len(models),
        "all_macro_topologies_unique": len({row["topology"] for row in models.values()}) == len(models),
        "minimum_parameter_l1_at_least_0_75": min(row["parameter_l1"] for row in pairwise) >= .75,
    },
}
output = ROOT / "creative_output" / "qa_profiles" / "submission_stage1_20261205" / "combination_audit.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
(output.parent / "combination_jobs.json").write_text(
    json.dumps(prepared, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(report, ensure_ascii=True, indent=2))
