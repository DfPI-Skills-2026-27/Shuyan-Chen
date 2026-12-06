"""Small read-only diagnostic for the current authorized TouchDesigner scene."""
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client=Client();client.initialize()
code="""import json
v=op('/project1/VisualDNA')
shader=v.op('glsl_composition') if v else None
j=v.fetch('visual_dna_job',None) if v else None
actual=[]
if shader and int(shader.seq.vec.numBlocks)>=50:
    for block in range(46,50): actual.extend(float(getattr(shader.par,'vec'+str(block)+'value'+axis)) for axis in 'xyzw')
expected=j.get('species_model',{}).get('parameter_vector',[]) if j else []
print('BTC_DIAG:'+json.dumps({'project':project.name,'folder':project.folder,'visual':v is not None,'shader':shader is not None,'blocks':int(shader.seq.vec.numBlocks) if shader else None,'species':j.get('species_model',{}).get('name') if j else None,'uniforms_match':len(expected)==16 and all(abs(a-b)<.00001 for a,b in zip(actual,expected)),'errors':v.errors(recurse=True) if v else []}))
"""
print(json.dumps(client.request('tools/call',{'name':'execute_code','arguments':{'code':code}}),ensure_ascii=False))
