"""Render three temporary QA profiles, then restore the current five-album job."""
from pathlib import Path
import json

root = Path(project.folder)
visual = op("/project1/VisualDNA")
if visual is None:
    raise RuntimeError("/project1/VisualDNA is missing.")
shader = visual.op("glsl_composition")
controller = visual.op("controller")
module = controller.module
current = visual.fetch("visual_dna_job", None)
if current is None:
    raise RuntimeError("No current five-album species job is loaded.")

profiles = {
    "gentle": {
        "vector": [.55,.22,.72,.35, .62,.18,.85,.78, .42,.72,.18,.50, .65,.28,.35,.48],
        "meta": [.28,.32,4/15,.24],
    },
    "powerful": {
        "vector": [.82,.34,.40,.78, .42,.85,.35,.28, .78,.24,.82,.65, .85,.78,.58,.72],
        "meta": [.76,.48,2/15,.72],
    },
    "mixed": {
        "vector": [.68,.38,.58,.56, .70,.48,.64,.55, .66,.48,.52,.72, .78,.54,.74,.62],
        "meta": [.56,.40,8/15,.48],
    },
}

folder = root / "creative_output" / "qa_profiles" / "v18_12"
folder.mkdir(parents=True, exist_ok=True)
report = []
try:
    for name, profile in profiles.items():
        vector = profile["vector"]
        for block in range(4):
            for axis, value in zip("xyzw", vector[block*4:block*4+4]):
                setattr(shader.par, "vec" + str(46+block) + "value" + axis, float(value))
        for axis, value in zip("xyzw", profile["meta"]):
            setattr(shader.par, "vec50value" + axis, float(value))
        shader.cook(force=True)
        visual.op("null_output").cook(force=True)
        path = folder / (name + ".png")
        visual.op("null_output").save(str(path))
        errors = visual.errors(recurse=True)
        report.append({"profile": name, "png": str(path), "bytes": path.stat().st_size, "errors": errors})
finally:
    module.apply_job_features(current)
    module.apply_uniforms()
    shader.cook(force=True)
    visual.op("null_output").cook(force=True)

(folder / "validation.json").write_text(json.dumps({
    "project": project.name,
    "restored_job": current.get("job_id"),
    "restored_fingerprint": current.get("fingerprint"),
    "profiles": report,
}, ensure_ascii=False, indent=2), encoding="utf-8")
print("SPECIES_PROFILE_QA_READY / CURRENT JOB RESTORED")
