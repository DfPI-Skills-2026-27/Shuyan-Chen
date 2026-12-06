"""Repair current profile coverage and verify the incomplete-selection guard."""
from pathlib import Path
import json

root = Path(project.folder)
assert project.name == 'BEYOND_THE_COVER_interaction_v17.toe'
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
vm = v.op('controller').module
state = json.loads(json.dumps({'job': v.fetch('visual_dna_job'),
                              'controls': vm.values(), 'sculpt': vm.sculpt_grid()}))
report = json.loads((root / 'analysis/audio_catalog/results.json').read_text(encoding='utf-8'))
assert len(report['tracks']) == 33
c.op('audio_analysis').text = json.dumps(report, ensure_ascii=False)
coverage = c.op('audio_coverage') or c.create(textCOMP, 'audio_coverage')
for key, value in {'x':50, 'y':8, 'w':850, 'h':44, 'layer':10, 'fontsize':12,
                   'alignx':'left', 'aligny':'center', 'clickthrough':True,
                   'fontcolorr':1., 'fontcolorg':.65, 'fontcolorb':.8}.items():
    setattr(coverage.par, key, value)
c.op('controller').text = (root / 'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
controller = c.op('controller').module
assert controller.selection_matches(), controller.coverage_message()
c.store('response', True)
controller.show_page('profile')
controller.tick()
assert c.op('profile_wave').par.vec1valuez.eval() == 1
# A future unsupported selection must stay in the visual workspace.
unsupported = json.loads(json.dumps(state['job']))
unsupported['sources'][0]['id'] = 'unavailable-for-validation'
try:
    v.store('visual_dna_job', unsupported)
    controller.show_page('profile')
    assert c.fetch('workspace_page') == 'visual'
    assert 'Missing analysis' in controller.coverage_message()
finally:
    v.store('visual_dna_job', state['job'])
controller.show_page('profile')
controller.tick()
assert state['controls'] == vm.values()
assert state['sculpt'] == vm.sculpt_grid()
errors = [{'path': node.path, 'errors':node.errors()} for node in [c,v]+c.findChildren()+v.findChildren() if node.errors()]
assert not errors, errors
out = root / 'creative_output/validation/audio_profile_fix'
out.mkdir(parents=True, exist_ok=True)
(out / 'verification.json').write_text(json.dumps({'catalog_count':33, 'current_sources':state['job']['sources'],
    'five_audio_sources_matched': True, 'incomplete_selection_guard':True,
    'controls_and_sculpt_preserved':True, 'features':controller.features(), 'errors':errors}, indent=2), encoding='utf-8')
c.op('profile_wave').save(str(out / 'profile_wave.png'))
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root / 'BEYOND_THE_COVER_interaction_v17.toe')) is not False
finally:
    ui.preferences['general.inc'] = previous
print('CURRENT_PROFILE_FIXED / 5 OF 5 / SAVED V17')
