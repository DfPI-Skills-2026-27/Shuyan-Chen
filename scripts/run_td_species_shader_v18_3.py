"""Run and verify the shared web/TD topology upgrade through local MCP."""
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client=Client();client.initialize()
code="from pathlib import Path\nexec((Path(project.folder)/'scripts/upgrade_species_shader_v18_3_td.py').read_text(encoding='utf-8'))"
result=client.request('tools/call',{'name':'execute_code','arguments':{'code':code}})
if result.get('isError'):
    raise SystemExit('TouchDesigner rejected the Personal Species v18.3 upgrade.')
report=client.execute_json("""import json
v=op('/project1/VisualDNA');shader=v.op('glsl_composition') if v else None;j=v.fetch('visual_dna_job',None) if v else None
species=j.get('species_model',{}) if j else {};meta=[]
if shader:
    meta=[float(getattr(shader.par,'vec50value'+axis)) for axis in 'xyzw']
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'project':project.name,'shared_topology':bool(shader and 'Eight macro body plans' in shader.par.pixeldat.eval().text),'topology_code':species.get('topology_code'),'visual_variant':species.get('visual_variant'),'meta':meta,'job':j.get('job_id') if j else None,'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}).encode()).decode())
""")
print(json.dumps(report,ensure_ascii=False))
