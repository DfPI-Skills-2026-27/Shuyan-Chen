"""Verify pointer following and exact five-second expiry in the live TD renderer."""
from pathlib import Path
import json
import numpy as np

root = Path(project.folder)
v = op('/project1/VisualDNA')
c = op('/project1/AudioDNA')
m = v.op('controller').module
shader = v.op('glsl_composition')
out = root/'creative_output/validation/following_bubbles'
out.mkdir(parents=True,exist_ok=True)
controls = m.values()
sculpt = m.sculpt_grid()
m._bubble_motion_state = None
for index in range(30):
    m.update_bubble_motion(.25+index*.015,.65+.08*np.sin(index*.15),True,100.+index*.02)
visible = json.loads(json.dumps(m._bubble_motion_state['frame']))
assert len(visible) == 5 and all(row[2] == 1 for row in visible)
assert visible[0][:2] != visible[4][:2]
shader.cook(force=True)
v.op('null_output').cook(force=True)
v.op('null_output').save(str(out/'following.png'))
last = m._bubble_motion_state['path'][-1]
m.update_bubble_motion(*last,False,105.18)
assert all(abs(row[2]-.5) < .00001 for row in m._bubble_motion_state['frame'])
m.update_bubble_motion(*last,False,105.58)
assert all(row[2] < .000001 for row in m._bubble_motion_state['frame'])
m.update_bubble_motion(.7,.6,True,106.)
assert all(row[2] == 1 for row in m._bubble_motion_state['frame'])
assert len(m._bubble_motion_state['path']) == 1
m._bubble_motion_state = None
m.update_bubble_motion(.5,.5,False,absTime.seconds)
assert m.values() == controls and m.sculpt_grid() == sculpt
errors = [(node.path,node.errors()) for node in [v,c]+v.findChildren()+c.findChildren() if node.errors()]
assert not errors,errors
(out/'verification.json').write_text(json.dumps({'five_following_bubbles':True,'fades_after_idle':True,
    'fully_hidden_at_five_seconds':True,'reappears_on_motion':True,'controls_and_sculpt_preserved':True,
    'errors':errors},indent=2),encoding='utf-8')
print('FOLLOWING_BUBBLES_VERIFIED / FIVE SECOND EXPIRY / NEW MOVEMENT RESTARTS')
