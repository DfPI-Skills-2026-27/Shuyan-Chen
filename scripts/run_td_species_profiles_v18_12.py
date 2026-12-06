"""Run temporary v18.12 profile renders through the authorized local MCP."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client()
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/validate_species_profiles_v18_12_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the v18.12 profile validation.")
report_path = Path(__file__).resolve().parents[1] / "creative_output" / "qa_profiles" / "v18_12" / "validation.json"
print(json.dumps(json.loads(report_path.read_text(encoding="utf-8")), ensure_ascii=False))
