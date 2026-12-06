"""Render the three submission-stage extreme combinations and restore the user job."""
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

folder = root / "creative_output" / "qa_profiles" / "submission_stage1_20261205"
folder.mkdir(parents=True, exist_ok=True)
prepared = json.loads((folder / "combination_jobs.json").read_text(encoding="utf-8"))
report = []
final_export = None
try:
    for label, prepared_row in prepared.items():
        artists = prepared_row["artists"]
        job = prepared_row["job"]
        module.apply_job_features(job)
        shader.cook(force=True)
        visual.op("null_output").cook(force=True)
        path = folder / (label + ".png")
        visual.op("null_output").save(str(path))
        model = job["species_model"]
        report.append({
            "profile": label,
            "artists": list(artists),
            "species": model["name"],
            "topology": model["topology_code"],
            "fingerprint": model["fingerprint"],
            "png": str(path),
            "bytes": path.stat().st_size,
            "errors": visual.errors(recurse=True),
        })
finally:
    module.apply_job_features(current)
    module.apply_uniforms()
    shader.cook(force=True)
    visual.op("null_output").cook(force=True)
    final_export = module.export_png()

payload = {
    "project": project.name,
    "restored_job": current.get("job_id"),
    "restored_fingerprint": current.get("fingerprint"),
    "website_render": final_export.get("folder") if final_export else None,
    "combinations": report,
}
(folder / "validation.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
print("REAL_COMBINATION_QA_READY / CURRENT JOB RESTORED / WEBSITE RENDER REFRESHED")
