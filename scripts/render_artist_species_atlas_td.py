"""Render every curated base artist species in TD and restore the active job."""
from pathlib import Path
import json
import re
import sys

root = Path(project.folder)
if str(root) not in sys.path:
    sys.path.insert(0, str(root))
import species_genome
visual = op("/project1/VisualDNA")
if visual is None:
    raise RuntimeError("/project1/VisualDNA is missing.")
shader = visual.op("glsl_composition")
controller = visual.op("controller").module
current = visual.fetch("visual_dna_job", None)
if current is None:
    raise RuntimeError("No current species job is loaded.")

library = json.loads((root / "artist_species_library.json").read_text(encoding="utf-8"))
order = library["parameter_order"]
folder = root / "creative_output" / "qa_profiles" / "all_artist_species_20261205"
folder.mkdir(parents=True, exist_ok=True)
manifest = []

try:
    controller.render_phase(0.0)
    for artist, record in library["artists"].items():
        if artist == "UKISS":
            continue
        vector = record["parameters"]
        for block in range(4):
            for axis, value in zip("xyzw", vector[block * 4:block * 4 + 4]):
                setattr(shader.par, "vec" + str(46 + block) + "value" + axis, float(value))
        _, topology = species_genome.visual_signature(record["body_plan"])
        meta = [0.5, 0.2, float(topology) / 15.0, float(record["visual_variant"])]
        for axis, value in zip("xyzw", meta):
            setattr(shader.par, "vec50value" + axis, float(value))
        shader.cook(force=True)
        visual.op("null_output").cook(force=True)
        filename = re.sub(r"[^A-Za-z0-9._-]+", "_", artist).strip("_") + ".png"
        path = folder / filename
        visual.op("null_output").save(str(path))
        manifest.append({"artist": artist, "species": record["species"], "body_plan": record["body_plan"],
                         "topology": topology, "visual_variant": record["visual_variant"],
                         "parameters": vector, "png": filename, "bytes": path.stat().st_size})
finally:
    controller.apply_job_features(current)
    controller.apply_uniforms()
    controller.render_phase(None)
    shader.cook(force=True)
    visual.op("null_output").cook(force=True)

(folder / "manifest.json").write_text(json.dumps({"schema": "btc-all-artist-render-v1",
    "project": project.name, "artists": len(manifest), "restored_job": current.get("job_id"),
    "records": manifest}, ensure_ascii=False, indent=2), encoding="utf-8")
print("ALL_ARTIST_SPECIES_RENDERED / " + str(len(manifest)) + " / CURRENT JOB RESTORED")
