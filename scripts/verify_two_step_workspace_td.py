"""Verify native navigation retains edits, then restore the user's initial state."""
from pathlib import Path
import json
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = v.op('controller').module
current = json.loads(json.dumps({'controls':m.values(),'sculpt':m.sculpt_grid()}))
out = Path(project.folder)/'creative_output/validation/v17_two_step/verification.json'
result = json.loads(out.read_text())
stage = c.fetch('navigation_test_stage','capture')
if stage == 'capture':
    c.store('navigation_test_state',current)
    c.store('navigation_test_stage','profile')
    original = c.fetch('two_step_original')
    result['native_slider_editable'] = current['controls']['colour'] != original['controls']['colour']
    result['native_drag_editable'] = current['sculpt'] != original['sculpt']
elif stage == 'profile':
    result['native_next_opens_profile'] = c.fetch('workspace_page') == 'profile'
    result['visual_hidden_on_profile'] = not bool(c.op('interactive_work').par.display.eval())
    result['profile_has_live_wave'] = bool(c.op('wave_panel').par.display.eval())
    result['profile_notes_expand'] = bool(c.op('model').par.display.eval())
    result['edits_retained_on_profile'] = current == c.fetch('navigation_test_state')
    c.store('navigation_test_stage','back')
else:
    result['native_back_opens_visual'] = c.fetch('workspace_page') == 'visual'
    result['edits_retained_after_back'] = current == c.fetch('navigation_test_state')
    result['selection_notes_expand'] = bool(c.fetch('visual_notes_open',False))
    original = c.fetch('two_step_original')
    for key in ('colour','structure','motion'):
        v.op(key+'_slider').par.value0 = original['controls'][key]
    v.op('title_input').par.text = original['controls']['title']
    v.op('artist_input').par.text = original['controls']['artist']
    m.set_sculpt(original['sculpt'])
    m.apply_uniforms()
    c.op('controller').module.show_page('visual')
    c.op('controller').module.tick()
    c.unstore('navigation_test_stage')
    c.unstore('navigation_test_state')
    result['user_state_restored'] = m.values() == original['controls'] and m.sculpt_grid() == original['sculpt']
    result['recursive_errors'] = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
out.write_text(json.dumps(result,indent=2),encoding='utf-8')
print('TWO_STEP_NATIVE_CHECK / '+stage)
