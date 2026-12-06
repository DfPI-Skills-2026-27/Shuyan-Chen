"""Install and verify Personal Species v18.12 through the authorized local MCP."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client()
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/upgrade_species_shader_v18_12_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the Personal Species v18.12 upgrade.")
report = client.execute_json(r'''import json
v=op('/project1/VisualDNA');shader=v.op('glsl_composition') if v else None;j=v.fetch('visual_dna_job',None) if v else None
text=shader.par.pixeldat.eval().text if shader else ''
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'project':project.name,
 'continuous_skin':bool('#define MAX_STEPS 128' in text and 'd*.34' in text and 'if(d<.0025)' in text),
 'smooth_material':bool('surfaceCoord' in text and 'vec2(.006,0.)' in text),
 'clean_silhouette':bool('uSpecies0.w*3.5' in text and 'vec3(0.,0.,3.72)' in text),
 'job':j.get('job_id') if j else None,'fingerprint':j.get('fingerprint') if j else None,
 'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}).encode()).decode())
''')
print(json.dumps(report, ensure_ascii=False))
