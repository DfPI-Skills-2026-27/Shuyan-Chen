"""Add drifting source-detail bubbles to the existing interactive artwork."""
from pathlib import Path
import json
import shutil

root = Path(project.folder)
assert project.name == 'BEYOND_THE_COVER_interaction_v17.toe'
v = op('/project1/VisualDNA')
c = op('/project1/AudioDNA')
m = v.op('controller').module
state = json.loads(json.dumps({'controls':m.values(),'sculpt':m.sculpt_grid(),'job':v.fetch('visual_dna_job')}))
out = root/'creative_output/validation/cover_bubbles'
out.mkdir(parents=True, exist_ok=True)
if not (out/'before_bubbles.toe').exists():
    shutil.copy2(root/project.name, out/'before_bubbles.toe')
v.store('bubbles_validation_original',state)
atlas = v.op('bubble_sources') or v.create(layoutTOP,'bubble_sources')
atlas.par.align = 'horizlr'
atlas.par.fit = 'fill'
atlas.par.scaleres = False
atlas.par.outputresolution = 'custom'
atlas.par.resolutionw = 1280
atlas.par.resolutionh = 256
atlas.par.top = ' '.join('dna_cover_'+str(i) for i in range(5))
shader = v.op('glsl_composition')
shader.inputConnectors[2].connect(atlas)
pixel = shader.par.pixeldat.eval()
if 'vec3 coverBubbles(' not in pixel.text:
    (out/'previous_shader.frag').write_text(pixel.text,encoding='utf-8')
    source = pixel.text.replace('void main(){',(root/'scripts/cover_bubbles.glsl').read_text(encoding='utf-8')+'\nvoid main(){',1)
    source = source.replace('    // Quiet editorial band reserves space for user typography.',
        '    if (uBubbles.x > .5) col = coverBubbles(col, uv, t, motion);\n    // Quiet editorial band reserves space for user typography.',1)
    pixel.text = source
shader.seq.vec.numBlocks = max(46,int(shader.seq.vec.numBlocks))
shader.par.vec35name = 'uBubbles'
button = v.op('bubble_button') or v.create(buttonCOMP,'bubble_button')
button.par.enablecloning = False
button.name = 'bubble_button'
for key,value in {'x':26,'y':10,'w':300,'h':34,'layer':10,'fontsize':12,
                  'label':'BUBBLES ON / HIDE','colorr':.8,'colorg':.16,'colorb':.4}.items():
    setattr(button.par,key,value)
callback = v.op('bubble_click') or v.create(panelexecuteDAT,'bubble_click')
callback.par.panels = button
callback.par.panelvalue = 'lselect'
callback.par.offtoon = True
callback.text = "def onOffToOn(panelValue):\n    parent().op('controller').module.toggle_bubbles()\n"
v.store('bubbles_enabled',True)
m.close()
v.op('controller').text = (root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
m = v.op('controller').module
m.startup()
m.tick()
c.op('controller').module.show_page('visual')
shader.cook(force=True)
errors = [(node.path,node.errors()) for node in [v,c]+v.findChildren()+c.findChildren() if node.errors()]
assert not errors, errors
assert m.values() == state['controls']
assert m.sculpt_grid() == state['sculpt']
v.op('null_output').cook(force=True)
v.op('null_output').save(str(out/'bubbles.png'))
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/project.name)) is not False
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('SOURCE_DETAIL_BUBBLES_INSTALLED / SAVED V17')
