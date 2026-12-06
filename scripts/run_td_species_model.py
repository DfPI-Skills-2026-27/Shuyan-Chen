"""Install and verify Personal Species v18 through the authorized local MCP."""
import base64
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client=Client();client.initialize()

def inspect():
    code="""import base64,json
v=op('/project1/VisualDNA');shader=v.op('glsl_composition') if v else None
j=v.fetch('visual_dna_job',None) if v else None
actual=[]
if shader and int(shader.seq.vec.numBlocks)>=50:
    for block in range(46,50): actual.extend(float(getattr(shader.par,'vec'+str(block)+'value'+axis)) for axis in 'xyzw')
expected=j.get('species_model',{}).get('parameter_vector',[]) if j else []
report={'project':project.name,'visual':v is not None,
 'species_shader':bool(shader and 'uniform vec4 uSpeciesMeta;' in shader.par.pixeldat.eval().text),
 'raymarch_shader':bool(shader and '#define MAX_STEPS' in shader.par.pixeldat.eval().text),
 'vec_blocks':int(shader.seq.vec.numBlocks) if shader else 0,
 'job_species':j.get('species_model',{}).get('name') if j else None,
 'uniforms_match_job':len(expected)==16 and all(abs(a-b)<.00001 for a,b in zip(actual,expected)),
 'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}
print('BTC_RESULT:'+base64.b64encode(json.dumps(report).encode()).decode())
"""
    return client.execute_json(code)

before=inspect()
result=client.request('tools/call',{'name':'execute_code','arguments':{'code':"from pathlib import Path\nexec((Path(project.folder)/'scripts/install_species_model_td.py').read_text(encoding='utf-8'))"}})
if result.get('isError'):
    detail=' '.join(item.get('text','') for item in result.get('content',[]) if item.get('type')=='text')
    raise SystemExit('TouchDesigner rejected the Personal Species installer: '+detail[:1800])
after=inspect()
print(json.dumps({'before':before,'after':after},ensure_ascii=False))
