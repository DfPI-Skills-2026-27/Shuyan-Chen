"""Enable arbitrary five-release acoustic portraits from the analysed catalog."""
from pathlib import Path
import json
import hashlib

root = Path(project.folder)
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
if project.name != 'BEYOND_THE_COVER_interaction_v17.toe':
    raise RuntimeError('Open the current two-step v17 project')
report = json.loads((root/'analysis/audio_catalog/results.json').read_text(encoding='utf-8'))
assert len(report['tracks']) >= 20
assert len({t['archive_identity'] for t in report['tracks']}) == len(report['tracks'])
for track in report['tracks']:
    directory = track['audio_directory']
    assert directory in ('pilot','catalog')
    path = (root/'audio'/directory/track['excerpt']['file']).resolve()
    assert path.parent == (root/'audio'/directory).resolve()
    assert hashlib.sha256(path.read_bytes()).hexdigest() == track['excerpt']['sha256']
state = json.loads(json.dumps({'job':v.fetch('visual_dna_job'),'controls':v.op('controller').module.values(),
                              'sculpt':v.op('controller').module.sculpt_grid()}))
c.store('catalog_validation_original',state)
c.op('audio_analysis').text = json.dumps(report,ensure_ascii=False)
c.op('controller').text = (root/'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.op('controller').module.show_page('visual')
c.op('controller').module.tick()
assert state['controls'] == v.op('controller').module.values()
assert state['sculpt'] == v.op('controller').module.sculpt_grid()
errors = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
if errors:
    raise RuntimeError(str(errors))
out = root/'creative_output/validation/audio_catalog'
out.mkdir(parents=True,exist_ok=True)
(out/'verification.json').write_text(json.dumps({'catalog_count':len(report['tracks']),
    'all_audio_hashes_verified':True,'original_controls_preserved':True,'recursive_errors':errors},indent=2),encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/'BEYOND_THE_COVER_interaction_v17.toe')) is not False
finally:
    ui.preferences['general.inc'] = previous
print('EXPANDED_AUDIO_CATALOG_READY')
