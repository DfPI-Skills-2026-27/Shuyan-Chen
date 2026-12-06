"""Install Personal Species v2 in the open v18 project and save a new v18.2 copy."""
from pathlib import Path
import re
import sys

root=Path(project.folder)
if not re.fullmatch(r'BEYOND_THE_COVER_interaction_v18(?:\.\d+)?\.toe',project.name):
    raise RuntimeError('Open a Personal Species v18 project before installing the v2 shader.')
v=op('/project1/VisualDNA')
if v is None: raise RuntimeError('/project1/VisualDNA is missing.')
shader=v.op('glsl_composition')
shader.par.pixeldat.eval().text=(root/'scripts/species_raymarch.frag').read_text(encoding='utf-8')

controller=v.op('controller')
controller.module.close()
controller.text=(root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
module=controller.module
module.startup();module.tick();shader.cook(force=True)

# Older v18 sessions predate the five-role fusion schema. Upgrade the stored
# session in memory so the saved v18.2 project immediately shows the same
# Core / Membrane / Appendages / Luminosity / Motion logic as the website,
# without asking the user to repeat the five-album selection.
current=v.fetch('visual_dna_job',None)
if current and not current.get('species_model',{}).get('functional_roles'):
    if str(root) not in sys.path: sys.path.insert(0,str(root))
    import species_genome
    current['species_model']=species_genome.fuse(current['sources'],current['audio_profile'])
    v.store('visual_dna_job',current)
    module.apply_job_features(current)
    module.tick();shader.cook(force=True)
errors=[(node.path,node.errors()) for node in [v]+v.findChildren() if node.errors()]
if errors: raise RuntimeError('Personal Species v2 cook errors: '+str(errors))

target=root/'BEYOND_THE_COVER_interaction_v18.2.toe'
previous=ui.preferences['general.inc']
try:
    ui.preferences['general.inc']=0
    if project.save(str(target)) is False: raise RuntimeError('TouchDesigner did not save v18.2.')
finally:
    ui.preferences['general.inc']=previous
v.openViewer()
perform=op('/perform')
if perform is not None and hasattr(perform.par,'winopen'): perform.par.winopen.pulse()
ui.performMode=True
print('PERSONAL_SPECIES_V2_READY / FIVE VISIBLE SYSTEMS / SAVED V18.2')
