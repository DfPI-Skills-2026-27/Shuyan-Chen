"""Refresh the open TD species runtime through the authorised local MCP."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client(timeout=20)
client.initialize()
client.call('execute_code', {
    'code': "from pathlib import Path\nexec((Path(project.folder)/'scripts/refresh_species_runtime_td.py').read_text(encoding='utf-8'))"
})
print('TD_RUNTIME_REFRESH_OK')
