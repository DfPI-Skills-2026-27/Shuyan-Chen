"""Archive the active TouchDesigner species as one immutable derived-dataset record."""
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))

import species_dataset
import visual_dna


def main():
    status = visual_dna.send_mcp("status", root=root)
    job_id = status.get("job_id")
    if not isinstance(job_id, str):
        raise SystemExit("TouchDesigner has no active species job.")
    job_path = root / "creative_output" / "requests" / (job_id + ".json")
    job = json.loads(job_path.read_text(encoding="utf-8"))
    choices = dict(job.get("personalization") or {})
    gesture_trace = choices.pop("gesture_trace", [])
    choices["weights"] = {item["dataset"] + "/" + item["id"]: item["visual_weight"] for item in job["sources"]}
    choices["functional_roles"] = job["species_model"]["functional_roles"]
    created = datetime.fromtimestamp(job_path.stat().st_mtime, timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    record = species_dataset.build_specimen(job["sources"], job["audio_profile"], gesture_trace=gesture_trace,
        user_choices=choices, created_utc=created, session_id=job_id)
    record["touchdesigner"] = {"project": status.get("project"), "transport": status.get("transport"),
        "job_id": job_id, "fingerprint": job["fingerprint"], "render_folder": status.get("last_export")}
    record["provenance"]["pipeline_version"] = 2
    path = species_dataset.save_specimen(record, root / "species_dataset")
    print(json.dumps({"ok": True, "specimen_id": record["specimen_id"], "path": str(path),
                      "manifest": species_dataset.specimen_catalog(root / "species_dataset")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
