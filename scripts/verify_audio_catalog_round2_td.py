"""Check the restored user's five sources against the expanded audio catalog."""
from pathlib import Path
import json
import numpy as np

root = Path(project.folder)
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = c.op('controller').module
vm = v.op('controller').module
original = c.fetch('catalog_validation_original')
out = root/'creative_output/validation/audio_catalog_round2'
out.mkdir(parents=True,exist_ok=True)
required = {'1728927806','1779150243','1841828519'}
assert required <= {t['archive_identity'].split('/')[1] for t in m.report()['tracks']}
assert m.selection_matches(), 'The current five-source job lacks analysis'
playing = c.fetch('playing',True)
current_features = m.features()
selected_keys = [t['archive_identity'] for t in m.selected_tracks()]
c.store('playing',False)
try:
    m.tick()
    wave = c.op('profile_wave')
    wave.cook(force=True)
    current_pixels = wave.numpyArray(delayed=False).copy()
    wave.save(str(out/'current_five_profile.png'))
    pilot = json.loads((root/'analysis/audio_pilot/visual_job.json').read_text(encoding='utf-8'))
    v.store('visual_dna_job',pilot)
    assert m.selection_matches()
    m.tick()
    wave.cook(force=True)
    difference = float(np.mean(np.abs(wave.numpyArray(delayed=False)-current_pixels)))
    assert difference > 1e-5
    v.store('visual_dna_job',None)
    m.tick()
    assert wave.par.vec1valuez.eval() == 0
finally:
    v.store('visual_dna_job',original['job'])
    c.store('playing',playing)
    m.show_page('visual')
    m.tick()
assert original['controls'] == vm.values()
assert original['sculpt'] == vm.sculpt_grid()
errors = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
assert not errors
result = {'catalog_count':len(m.report()['tracks']), 'previously_missing_three_present':True,
          'current_five_supported':True,'current_sources':selected_keys,'current_features':current_features,
          'profile_pixel_difference_from_pilot':difference,'missing_selection_hides_profile':True,
          'user_controls_and_sculpt_preserved':True,'recursive_errors':errors}
(out/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/'BEYOND_THE_COVER_interaction_v17.toe')) is not False
finally:
    ui.preferences['general.inc'] = previous
print('AUDIO_CATALOG_ROUND2_VERIFIED')
