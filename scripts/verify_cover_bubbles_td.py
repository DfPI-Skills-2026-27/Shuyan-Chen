"""Check bubble visibility, animation, source refresh and PNG export."""
from pathlib import Path
import json
import numpy as np

root = Path(project.folder)
v = op('/project1/VisualDNA')
c = op('/project1/AudioDNA')
m = v.op('controller').module
state = v.fetch('bubbles_validation_original')
out = root/'creative_output/validation/cover_bubbles'
shader = v.op('glsl_composition')

def pixels(phase):
    m.render_phase(phase)
    shader.cook(force=True)
    return shader.numpyArray(delayed=False).copy()

try:
    first = pixels(0.)
    assert np.isfinite(first).all()
    m.toggle_bubbles()
    hidden = pixels(0.)
    visibility = float(np.mean(np.abs(first-hidden)))
    assert visibility > .001
    m.toggle_bubbles()
    assert np.max(np.abs(pixels(0.)-first)) < .00001
    movement = float(np.mean(np.abs(pixels(2.)-first)))
    assert movement > .001
    pilot = json.loads((root/'analysis/audio_pilot/visual_job.json').read_text(encoding='utf-8'))
    v.store('visual_dna_job',pilot)
    m.apply_job_features(pilot)
    m.show_sources()
    assert all(Path(v.op('dna_cover_'+str(i)).par.file.eval()) == root/source['image'] for i,source in enumerate(pilot['sources']))
finally:
    v.store('visual_dna_job',state['job'])
    m.apply_job_features(state['job'])
    m.show_sources()
    v.store('bubbles_enabled',True)
    m.render_phase(None)
m.tick()
c.op('controller').module.tick()
assert m.values() == state['controls']
assert m.sculpt_grid() == state['sculpt']
export = m.export_png()
assert export['bubbles_enabled'] is True
errors = [(node.path,node.errors()) for node in [v,c]+v.findChildren()+c.findChildren() if node.errors()]
assert not errors, errors
(out/'verification.json').write_text(json.dumps({'visible_pixel_difference':visibility,'animated_pixel_difference':movement,
    'source_refresh_verified':True,'controls_and_sculpt_preserved':True,'export_folder':export['folder'],
    'audio_selection_matches':c.op('controller').module.selection_matches(),'errors':errors},indent=2),encoding='utf-8')
v.op('null_output').cook(force=True)
v.op('null_output').save(str(out/'bubbles.png'))
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/project.name)) is not False
finally:
    ui.preferences['general.inc'] = previous
print('COVER_BUBBLES_VERIFIED / ANIMATION / SOURCE CHANGE / TOGGLE / PNG / SAVED')
