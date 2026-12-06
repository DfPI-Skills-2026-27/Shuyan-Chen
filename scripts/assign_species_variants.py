"""Assign collision-free curated silhouette variants inside every macro topology."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import species_genome


def main():
    path = ROOT / "artist_species_library.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    groups = {}
    for artist, record in data["artists"].items():
        if artist == "UKISS":
            continue
        old_variant, topology = species_genome.visual_signature(record["body_plan"])
        groups.setdefault(topology, []).append((old_variant, artist))

    assignments = {}
    for topology, rows in sorted(groups.items()):
        rows.sort(key=lambda item: (item[0], item[1].casefold()))
        count = len(rows)
        # Even spacing avoids body-plan hash collisions while preserving the
        # previous left-to-right ordering of each topology family.
        slots = [(index + 1) / (count + 1) for index in range(count)]
        for (_, artist), slot in zip(rows, slots):
            assignments[artist] = round(slot, 6)

    assignments["UKISS"] = assignments["U-KISS"]
    for artist, variant in assignments.items():
        data["artists"][artist]["visual_variant"] = variant

    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"artists": len(assignments), "topologies": len(groups),
                      "minimum_slot_gap": round(min(1 / (len(rows) + 1) for rows in groups.values()), 6)},
                     ensure_ascii=True))


if __name__ == "__main__":
    main()
