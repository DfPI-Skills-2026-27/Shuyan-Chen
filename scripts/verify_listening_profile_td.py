"""GPU and selection checks for the aggregate portrait."""
import json
from pathlib import Path
import numpy as np

c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = c.op('controller').module
wave = c.op('profile_wave')
out = Path(project.folder) / 'creative_output/validation/v17_profile'
result = json.loads((out / 'verification.json').read_text())
playing = c.fetch('playing', True)
response = c.fetch('response', True)
job = v.fetch('visual_dna_job')
controls = v.op('controller').module.values()
try:
    c.store('playing', False)
    c.store('response', True)
    m.tick()
    wave.cook(force=True)
    baseline = wave.numpyArray(delayed=False).copy()
    wave.par.vec0valuez = .05
    wave.cook(force=True)
    changed = wave.numpyArray(delayed=False).copy()
    difference = float(np.mean(np.abs(changed-baseline)))
    assert difference > .0001, 'Bass mapping has no visual effect'
    m.tick()
    wave.cook(force=True)
    assert float(np.max(np.abs(wave.numpyArray(delayed=False)-baseline))) == 0
    v.store('visual_dna_job', None)
    m.tick()
    assert wave.par.vec1valuez.eval() == 0, 'Unmatched selection displayed an unrelated profile'
    assert 'incomplete' in c.op('status').par.text.eval()
    result.update({'bass_parameter_mean_pixel_difference': difference,
                   'frozen_frame_max_pixel_difference': 0,
                   'unmatched_selection_hides_profile': True,
                   'existing_controls_preserved': controls == v.op('controller').module.values()})
finally:
    v.store('visual_dna_job', job)
    c.store('playing', playing)
    c.store('response', response)
    m.tick()
    wave.cook(force=True)
    wave.save(str(out / 'listening_profile.png'))
(out / 'verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print('LISTENING_PROFILE_GPU_VERIFIED')
