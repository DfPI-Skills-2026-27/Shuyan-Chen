"""Install shared web/TD artist topology seeds and save a reversible v18.3 copy."""
from pathlib import Path
import re
import sys

root=Path(project.folder)
if not re.fullmatch(r'BEYOND_THE_COVER_interaction_v18(?:\.\d+)?\.toe',project.name):
    raise RuntimeError('Open a Personal Species v18 project before installing v18.3.')
v=op('/project1/VisualDNA')
if v is None: raise RuntimeError('/project1/VisualDNA is missing.')
shader=v.op('glsl_composition');controller=v.op('controller')
shader.par.pixeldat.eval().text=(root/'scripts/species_raymarch.frag').read_text(encoding='utf-8')
controller.module.close();controller.text=(root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
module=controller.module;module.startup()

current=v.fetch('visual_dna_job',None)
if current:
    if str(root) not in sys.path: sys.path.insert(0,str(root))
    import importlib
    import species_genome
    species_genome=importlib.reload(species_genome)
    current['species_model']=species_genome.fuse(current['sources'],current['audio_profile'])
    v.store('visual_dna_job',current);module.apply_job_features(current)
module.tick();shader.cook(force=True)
errors=[(node.path,node.errors()) for node in [v]+v.findChildren() if node.errors()]
if errors: raise RuntimeError('Personal Species v18.3 cook errors: '+str(errors))

target=root/'BEYOND_THE_COVER_interaction_v18.3.toe'
previous=ui.preferences['general.inc']
try:
    ui.preferences['general.inc']=0
    if project.save(str(target)) is False: raise RuntimeError('TouchDesigner did not save v18.3.')
finally:
    ui.preferences['general.inc']=previous
v.openViewer()
print('PERSONAL_SPECIES_V18_3_READY / SHARED WEB_TD TOPOLOGY / SAVED')
