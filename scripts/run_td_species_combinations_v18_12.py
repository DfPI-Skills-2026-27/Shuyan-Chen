"""Run the real-combination TD validation through the authorized local MCP."""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
from art_explorer_windows import Catalog
import visual_dna
from td_mcp_client import Client

catalog = Catalog(root)
by_artist = {}
for record in catalog.records:
    by_artist.setdefault(record["artist"], record)

def cover_for(artist):
    record = by_artist[artist]
    return {"dataset": record["dataset"], "id": record["id"]}

groups = {
    "portal_power": ("aespa", "EXO", "NCT 127", "Stray Kids", "ATEEZ"),
    "soft_flux": ("ILLIT", "TWICE", "Hearts2Hearts", "OH MY GIRL", "NewJeans"),
    "retro_rebel": ("2NE1", "BIGBANG", "BLACKPINK", "G-DRAGON", "BABYMONSTER"),
    "ethereal_stage": ("Red Velvet", "f(x)", "WJSN", "Dreamcatcher", "TAEYEON"),
}
prepared = {
    label: {"artists": list(artists), "job": visual_dna.summarize(catalog, [cover_for(name) for name in artists])}
    for label, artists in groups.items()
}
folder = root / "creative_output" / "qa_profiles" / "v18_15" / "real_combinations"
folder.mkdir(parents=True, exist_ok=True)
(folder / "combination_jobs.json").write_text(json.dumps(prepared, ensure_ascii=False, indent=2), encoding="utf-8")

client = Client()
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/validate_species_combinations_v18_12_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the real-combination v18.12 validation.")
report_path = root / "creative_output" / "qa_profiles" / "v18_15" / "real_combinations" / "validation.json"
print(json.dumps(json.loads(report_path.read_text(encoding="utf-8")), ensure_ascii=False))
