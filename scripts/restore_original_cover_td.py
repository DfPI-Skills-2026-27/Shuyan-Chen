"""Restore the pre-collage interactive cover while retaining current editing state."""
from pathlib import Path
import json

root = Path(project.folder)
assert project.name == 'BEYOND_THE_COVER_interaction_v17.toe'
v = op('/project1/VisualDNA')
c = op('/project1/AudioDNA')
m = v.op('controller').module
state = json.loads(json.dumps({'controls':m.values(), 'sculpt':m.sculpt_grid(), 'job':v.fetch('visual_dna_job')}))
m.close()
v.op('glsl_composition').par.pixeldat.eval().text = (root/'creative_output/validation/source_collage/previous_shader.frag').read_text(encoding='utf-8')
for name in ('cover_mode_button','cover_mode_click','source_atlas','clear_trails_button','clear_trails_click'):
    node = v.op(name)
    if node is not None:
        node.destroy()
v.op('glsl_composition').seq.vec.numBlocks = 35
v.op('glsl_composition').par.vec34name = 'uAudioProfile'
for axis in 'xyzw':
    setattr(v.op('glsl_composition').par, 'vec34value' + axis, 0.)
v.op('controller').text = (root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
m = v.op('controller').module
m.startup()
m.tick()
v.op('sculpt_hint').par.text = 'DRAG ARTWORK TO SCULPT / MAX 12%\nHold left mouse; release keeps the shape.\nLeave artwork to stop. Text stays fixed.\nRESET or a new cover group clears shaping.'
v.op('subtitle').par.text = 'CHROMATIC TOPOGRAPHY / FIVE COVERS, ONE PERSONAL COMPOSITION'
v.op('colour_help').par.text = 'Shift palette balance and chroma.\nMeasured saturation sets the base intensity.'
v.op('structure_help').par.text = 'Adjust contours and geometric density.\nMore source edges create more linework.'
v.op('motion_help').par.text = 'Adjust drift speed and deformation.\n0 freezes the current animation phase.'
c.op('controller').module.show_page('visual')
c.op('controller').module.tick()
assert m.values() == state['controls']
assert m.sculpt_grid() == state['sculpt']
assert v.fetch('visual_dna_job') == state['job']
errors = [(node.path,node.errors()) for node in [c,v]+c.findChildren()+v.findChildren() if node.errors()]
assert not errors, errors
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/project.name)) is not False
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('ORIGINAL_INTERACTIVE_COVER_RESTORED / SAVED V17')
