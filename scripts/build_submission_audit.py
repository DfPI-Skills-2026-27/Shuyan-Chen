"""Build a local, non-publishing audit for the draft submission package."""
from datetime import datetime, timezone
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "SUBMISSION_PREP" / "submission_audit.json"
EXCLUDED_PARTS = {".yolo-venv", ".audio-venv", "__pycache__", "Backup", "handover_staging"}
SCRIPT_SUFFIXES = {".py", ".js", ".frag", ".vert", ".cmd"}


def relative_files(folder):
    if not folder.is_dir():
        return []
    return [str(path.relative_to(ROOT)).replace("\\", "/") for path in folder.rglob("*") if path.is_file()]


scripts = []
for path in ROOT.rglob("*"):
    if not path.is_file() or path.suffix.lower() not in SCRIPT_SUFFIXES:
        continue
    if any(part in EXCLUDED_PARTS for part in path.parts):
        continue
    scripts.append(str(path.relative_to(ROOT)).replace("\\", "/"))

dataset_folders = ["A_2010-2017", "B_2018-2026", "audio", "analysis", "YOLO_analysis",
                   "SAM_review_EN", "SAM_prompted_review_EN", "Canny_analysis_EN", "species_dataset"]
datasets = {}
for name in dataset_folders:
    files = relative_files(ROOT / name)
    datasets[name] = {"file_count": len(files), "bytes": sum((ROOT / item).stat().st_size for item in files)}

manifest_path = ROOT / "species_dataset" / "manifest.json"
specimen_manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.is_file() else {"count": 0}
report = {
    "generated_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
    "purpose": "Local preparation audit only; nothing was uploaded or made public.",
    "script_count": len(scripts),
    "scripts": sorted(scripts),
    "datasets": datasets,
    "generated_specimen_count": specimen_manifest.get("count", 0),
    "required_links": {"github": "PENDING_USER_PUBLICATION", "onedrive": "PENDING_USER_PUBLICATION"},
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"ok": True, "output": str(OUT), "script_count": report["script_count"],
                  "dataset_folders": len(datasets), "specimens": report["generated_specimen_count"]}))

