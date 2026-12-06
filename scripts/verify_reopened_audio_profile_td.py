"""Check saved profile through the reopened project."""
from pathlib import Path
import json
import numpy as np

root = Path(project.folder)
assert project.name == 'BEYOND_THE_COVER_interaction_v17.toe'
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
m = c.op('controller').module
out = root / 'creative_output/validation/audio_profile_fix'
proof = json.loads((out / 'verification.json').read_text(encoding='utf-8'))
assert v.fetch('visual_dna_job')['sources'] == proof['current_sources']
assert len(m.report()['tracks']) == 33
assert m.selection_matches()
assert m.features() == proof['features']
m.show_page('profile')
m.tick()
wave = c.op('profile_wave')
wave.cook(force=True)
pixels = wave.numpyArray(delayed=False)
assert np.isfinite(pixels).all()
assert float(np.std(pixels[:,:,:3])) > .01
errors = [{'path':node.path,'errors':node.errors()} for node in [c,v]+c.findChildren()+v.findChildren() if node.errors()]
assert not errors, errors
proof['reopened_v17_verified'] = True
proof['wave_pixels_nonblank'] = True
(out / 'verification.json').write_text(json.dumps(proof, indent=2), encoding='utf-8')
wave.save(str(out / 'profile_wave.png'))
print('REOPENED_V17_VERIFIED / 33 ENTRIES / CURRENT FIVE MATCH / WAVE VISIBLE')
