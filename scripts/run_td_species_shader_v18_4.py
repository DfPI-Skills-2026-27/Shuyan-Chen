"""Install and verify Personal Species v18.4 through the authorized local MCP."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client()
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/upgrade_species_shader_v18_4_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the Personal Species v18.4 upgrade.")
report = client.execute_json(r'''import json
v=op('/project1/VisualDNA');shader=v.op('glsl_composition') if v else None;j=v.fetch('visual_dna_job',None) if v else None
text=shader.par.pixeldat.eval().text if shader else ''
species=j.get('species_model',{}) if j else {}
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'project':project.name,
 'sound_aura':bool('visible acoustic field' in text and 'acousticWave' in text),
 'five_roles':[item.get('role') for item in species.get('functional_roles',[])],
 'audio_ready':bool(j and j.get('audio_profile',{}).get('ready')),
 'job':j.get('job_id') if j else None,'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}).encode()).decode())
''')
print(json.dumps(report, ensure_ascii=False))
