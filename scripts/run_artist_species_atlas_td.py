"""Run the all-artist TD renderer through the authorized local MCP."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from td_mcp_client import Client

client = Client(timeout=180)
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/render_artist_species_atlas_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    detail = " ".join(item.get("text", "") for item in result.get("content", []) if item.get("type") == "text")
    raise SystemExit("TouchDesigner rejected the all-artist species render. " + detail[:1800])
manifest = json.loads((ROOT / "creative_output" / "qa_profiles" / "all_artist_species_20261205" / "manifest.json").read_text(encoding="utf-8"))
print(json.dumps({"project": manifest["project"], "artists": manifest["artists"],
                  "restored_job": manifest["restored_job"]}, ensure_ascii=True))
