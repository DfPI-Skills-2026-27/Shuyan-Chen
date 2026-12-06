"""Capture native UI edits, then restore the user's saved controls and sculpt."""
from pathlib import Path
import json
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = v.op('controller').module
out = Path(project.folder)/'creative_output/validation/v17_layout'
original = c.fetch('native_ui_checkpoint',None)
if original is None:
    c.store('native_ui_checkpoint',json.loads(json.dumps({'controls':m.values(),'sculpt':m.sculpt_grid()})))
    print('NATIVE_UI_CHECKPOINT_READY')
else:
    result = json.loads((out/'verification.json').read_text())
    changed = m.values()
    result.update({'native_slider_changed':changed['colour'] != original['controls']['colour'],
                   'native_title_editable':changed['title'] == 'PROFILE CHECK',
                   'native_drag_changed_sculpt':m.sculpt_grid() != original['sculpt'],
                   'native_details_opened':bool(c.fetch('description_open',False))})
    for key in ('colour','structure','motion'):
        v.op(key+'_slider').par.value0 = original['controls'][key]
    v.op('title_input').par.text = original['controls']['title']
    v.op('artist_input').par.text = original['controls']['artist']
    m.set_sculpt(original['sculpt'])
    m.apply_uniforms()
    c.store('description_open',False)
    c.op('controller').module.tick()
    c.unstore('native_ui_checkpoint')
    result['user_state_restored'] = m.values() == original['controls'] and m.sculpt_grid() == original['sculpt']
    result['recursive_errors'] = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
    (out/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print('NATIVE_UI_CHECKS_RECORDED')
