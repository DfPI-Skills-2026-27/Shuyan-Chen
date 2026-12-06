"""Run the stage-one extreme-profile renderer through the authorized local TD MCP."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from td_mcp_client import Client

client = Client(timeout=90)
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/validate_species_combinations_v18_12_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the stage-one profile validation.")
report = json.loads((ROOT / "creative_output" / "qa_profiles" / "submission_stage1_20261205" / "validation.json").read_text(encoding="utf-8"))
print(json.dumps(report, ensure_ascii=True, indent=2))
