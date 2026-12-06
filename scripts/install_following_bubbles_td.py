"""Replace ambient bubbles with transient pointer-following bubbles."""
from pathlib import Path

root = Path(project.folder)
v = op('/project1/VisualDNA')
c = op('/project1/AudioDNA')
shader = v.op('glsl_composition')
motion = v.op('bubble_motion') or v.create(textDAT,'bubble_motion')
motion.text = (root/'visual_dna_bubbles.py').read_text(encoding='utf-8')
pixel = shader.par.pixeldat.eval()
source = pixel.text
start = source.index('uniform vec4 uBubbles;')
end = source.index('void main(){',start)
pixel.text = source[:start]+(root/'scripts/cover_bubbles.glsl').read_text(encoding='utf-8')+'\n'+source[end:]
shader.seq.vec.numBlocks = max(46,int(shader.seq.vec.numBlocks))
for index in range(5):
    setattr(shader.par,'vec'+str(36+index)+'name','uBubble'+str(index))
    for axis in 'xyzw':
        setattr(shader.par,'vec'+str(36+index)+'value'+axis,0.)
v.op('controller').module.close()
v.op('controller').text = (root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
v.op('controller').module.startup()
v.op('controller').module.tick()
v.op('sculpt_hint').par.text = 'MOVE OVER ARTWORK / BUBBLES FOLLOW\nStop moving / fade out after 5 seconds.\nHold left mouse to sculpt the artwork.\nRESET clears shaping.'
v.op('status_label').par.text = 'Move over the artwork to release your five source bubbles.'
c.op('controller').module.show_page('visual')
shader.cook(force=True)
errors = [(node.path,node.errors()) for node in [v,c]+v.findChildren()+c.findChildren() if node.errors()]
assert not errors, errors
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root/project.name)) is not False
finally:
    ui.preferences['general.inc'] = previous
print('FOLLOWING_BUBBLES_READY / FIVE SECOND FADE / SAVED V17')
