"""Verify that the saved website force trace changes the TD 3D render, then restore it."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client = Client()
client.initialize()
report = client.execute_json(r'''import json, hashlib
v=op('/project1/VisualDNA');controller=v.op('controller').module if v else None
if controller is None: raise RuntimeError('/project1/VisualDNA/controller is missing.')
current=[list(point) for point in controller.sculpt_grid()]
if len(current)!=25: raise RuntimeError('The saved force field does not contain 25 nodes.')
output=v.op('null_output')
def digest():
    output.cook(force=True)
    pixels=output.numpyArray(delayed=False)
    return hashlib.sha256(pixels.tobytes()).hexdigest(),float(pixels.mean()),float(pixels.std())
try:
    controller.render_phase(1.2345)
    controller.set_sculpt([[0.0,0.0] for _ in range(25)])
    zero_hash,zero_mean,zero_std=digest()
    controller.set_sculpt(current)
    trace_hash,trace_mean,trace_std=digest()
finally:
    controller.set_sculpt(current)
    controller.render_phase(None)
nonzero=sum(1 for point in current if abs(point[0])+abs(point[1])>1e-9)
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({
 'project':project.name,'nodes':len(current),'nonzero_nodes':nonzero,
 'zero_hash':zero_hash,'trace_hash':trace_hash,'pixels_changed':zero_hash!=trace_hash,
 'zero_mean':zero_mean,'trace_mean':trace_mean,'zero_std':zero_std,'trace_std':trace_std,
 'restored':controller.sculpt_grid()==current,'errors':v.errors(recurse=True)
}).encode()).decode())
''')
print(json.dumps(report, ensure_ascii=False))
