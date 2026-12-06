"""Replace the flat poster shader with the weighted 3D personal-species renderer."""
from pathlib import Path
import re

root=Path(project.folder)
if not re.fullmatch(r'BEYOND_THE_COVER_interaction_v17(?:\.\d+)?\.toe',project.name):
    raise RuntimeError('Open the stable v17 TouchDesigner project before installing Personal Species v18.')
v=op('/project1/VisualDNA')
if v is None: raise RuntimeError('/project1/VisualDNA is missing.')
shader=v.op('glsl_composition')
pixel=shader.par.pixeldat.eval()
pixel.text=(root/'scripts/species_raymarch.frag').read_text(encoding='utf-8')

shader.seq.vec.numBlocks=max(51,int(shader.seq.vec.numBlocks))
for index,name in enumerate(('uSpecies0','uSpecies1','uSpecies2','uSpecies3','uSpeciesMeta'),46):
    setattr(shader.par,'vec'+str(index)+'name',name)
    for axis in 'xyzw':
        setattr(shader.par,'vec'+str(index)+'value'+axis,.5 if index<50 else 0.)

controller=v.op('controller')
controller.module.close()
controller.text=(root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
module=controller.module
module.startup();module.tick();shader.cook(force=True)
errors=[(node.path,node.errors()) for node in [v]+v.findChildren() if node.errors()]
if errors: raise RuntimeError('Personal Species v18 cook errors: '+str(errors))

target=root/'BEYOND_THE_COVER_interaction_v18.toe'
previous=ui.preferences['general.inc']
try:
    ui.preferences['general.inc']=0
    if project.save(str(target)) is False: raise RuntimeError('TouchDesigner did not save v18.')
finally:
    ui.preferences['general.inc']=previous
v.openViewer()
print('PERSONAL_SPECIES_V18_READY / 3D MODEL / SAVED')
