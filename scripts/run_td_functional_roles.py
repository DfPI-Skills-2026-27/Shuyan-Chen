"""Install and verify the functional-role shader through the authorized local MCP."""
import base64
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client=Client();client.initialize()

def inspect():
    code="""import base64,json
v=op('/project1/VisualDNA')
shader=v.op('glsl_composition') if v else None
j=v.fetch('visual_dna_job',None) if v else None
role_names=('core','skin','light','motion','voice')
actual={role:[float(getattr(shader.par,'vec'+str(41+i)+'value'+axis)) for axis in 'xyzw'] for i,role in enumerate(role_names)} if shader else {}
expected={role:j.get('role_genome',{}).get(role,{}).get('values',[]) for role in role_names} if j else {}
report={'project':project.name,'folder':project.folder,'visual':v is not None,
        'shader_roles':bool(shader and 'uniform vec4 uCore;' in shader.par.pixeldat.eval().text),
        'vec_blocks':int(shader.seq.vec.numBlocks) if shader else 0,
        'job_roles':list(j.get('role_genome',{})) if j else [],
        'gesture_samples':len(j.get('personalization',{}).get('gesture_trace',[])) if j else 0,
        'uniforms_match_job':all(len(expected[r])==4 and all(abs(a-b)<.00001 for a,b in zip(actual[r],expected[r])) for r in role_names) if j else False,
        'errors':v.errors(recurse=True) if v else ['VisualDNA missing']}
print('BTC_RESULT:'+base64.b64encode(json.dumps(report).encode()).decode())
"""
    return client.execute_json(code)

before=inspect()
result=client.request('tools/call',{'name':'execute_code','arguments':{'code':"from pathlib import Path\nexec((Path(project.folder)/'scripts/install_functional_roles_td.py').read_text(encoding='utf-8'))"}})
if result.get('isError'):
    detail=' '.join(item.get('text','') for item in result.get('content',[]) if item.get('type')=='text')
    raise SystemExit('TouchDesigner rejected the functional-role installer: '+detail[:1600])
after=inspect()
print(json.dumps({'before':before,'after':after},ensure_ascii=False))
