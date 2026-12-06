"""Install and verify Personal Species v18.16 through the authorized local MCP."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client()
client.initialize()
code = "from pathlib import Path\nexec((Path(project.folder)/'scripts/upgrade_species_shader_v18_16_td.py').read_text(encoding='utf-8'))"
result = client.request("tools/call", {"name": "execute_code", "arguments": {"code": code}})
if result.get("isError"):
    raise SystemExit("TouchDesigner rejected the Personal Species v18.16 upgrade.")
report = client.execute_json(r'''import json
v=op('/project1/VisualDNA');shader=v.op('glsl_composition') if v else None;j=v.fetch('visual_dna_job',None) if v else None
text=shader.par.pixeldat.eval().text if shader else ''
names=[getattr(shader.par,'vec'+str(i)+'name').eval() for i in range(8,33)] if shader else []
grid=v.fetch('visual_dna_sculpt',[]) if v else []
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'project':project.name,
 'force_trace_shader':bool('sculptField' in text and 'applyForceTrace' in text and 'p=applyForceTrace(p)' in text),
 'force_trace_uniforms':names==['uSculpt'+str(i) for i in range(25)],
 'force_trace_nodes':len(grid),'job':j.get('job_id') if j else None,
 'fingerprint':j.get('fingerprint') if j else None,'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}).encode()).decode())
''')
print(json.dumps(report, ensure_ascii=False))
