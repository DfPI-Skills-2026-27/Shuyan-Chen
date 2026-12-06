"""Verify a new website-selected group changes the profile, then restore user state."""
from pathlib import Path
import json
import numpy as np

root = Path(project.folder)
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = c.op('controller').module
vm = v.op('controller').module
original = c.fetch('catalog_validation_original')
playing = c.fetch('playing',True)
out = root/'creative_output/validation/audio_catalog'
result = json.loads((out/'verification.json').read_text())
result.pop('original_group_features',None)
selected = m.selected_tracks()
expected = {'1555389971','1555401119','1540251303','1341259280','1598660934'}
assert {t['archive_identity'].split('/')[1] for t in selected} == expected
assert m.selection_matches()
c.store('playing',False)
try:
    m.tick()
    wave = c.op('profile_wave')
    wave.cook(force=True)
    current_image = wave.numpyArray(delayed=False).copy()
    wave.save(str(out/'new_five_profile.png'))
    current_features = m.features()
    pilot = json.loads((root/'analysis/audio_pilot/visual_job.json').read_text(encoding='utf-8'))
    v.store('visual_dna_job',pilot)
    assert m.selection_matches()
    m.tick()
    wave.cook(force=True)
    difference = float(np.mean(np.abs(wave.numpyArray(delayed=False)-current_image)))
    assert difference > 1e-5
    result.update({'website_selected_new_five':[t['archive_identity'] for t in selected],
                   'selected_group_features':current_features,
                   'pilot_group_features':m.features(),
                   'profile_mean_pixel_difference_between_groups':difference,
                   'new_group_supported':True})
finally:
    v.store('visual_dna_job',original['job'])
    vm.apply_job_features(original['job'])
    for key in ('colour','structure','motion'):
        v.op(key+'_slider').par.value0 = original['controls'][key]
    v.op('title_input').par.text = original['controls']['title']
    v.op('artist_input').par.text = original['controls']['artist']
    vm.set_sculpt(original['sculpt'])
    vm.show_sources()
    vm.apply_uniforms()
    c.store('playing',playing)
    m.show_page('visual')
    m.tick()
result['user_state_restored'] = vm.values() == original['controls'] and vm.sculpt_grid() == original['sculpt']
result['recursive_errors'] = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
assert result['user_state_restored'] and not result['recursive_errors']
(out/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/'BEYOND_THE_COVER_interaction_v17.toe')) is not False
finally:
    ui.preferences['general.inc'] = previous
print('EXPANDED_CATALOG_VERIFIED')
