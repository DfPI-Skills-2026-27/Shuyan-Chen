"""Install the measured, selection-specific acoustic portrait."""
from pathlib import Path
import json
import re

root = Path(project.folder)
assert re.fullmatch(r'BEYOND_THE_COVER_interaction_v17(?:\.\d+)?\.toe', project.name)
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
vm = v.op('controller').module
before = json.loads(json.dumps({'job': vm.job(), 'controls':vm.values(), 'sculpt':vm.sculpt_grid()}))
out = root/'creative_output/validation/listening_signature'
out.mkdir(parents=True, exist_ok=True)
shader = c.op('profile_wave')
for name, content in [('previous.frag',shader.par.pixeldat.eval().text), ('previous_runtime.py',c.op('controller').text)]:
    if not (out/name).exists():
        (out/name).write_text(content, encoding='utf-8')
math_dat = c.op('signature_math') or c.create(textDAT, 'signature_math')
math_dat.par.language = 'python'
math_dat.text = (root/'listening_signature.py').read_text(encoding='utf-8')
math_dat.nodeX = shader.nodeX
math_dat.nodeY = shader.nodeY+180
names = ['uProfile','uShape','uIdentity','uCharacter']
names += ['uEnvelope'+str(index) for index in range(16)]
names += ['uAttack'+str(index) for index in range(16)]
shader.seq.vec.numBlocks = len(names)
for index, name in enumerate(names):
    setattr(shader.par, 'vec'+str(index)+'name', name)
shader.par.pixeldat.eval().text = (root/'scripts/listening_profile.frag').read_text(encoding='utf-8')
shader.par.resolutionw = 1040
shader.par.resolutionh = 390
for name, settings in {
    'wave_panel': {'x':120,'y':330,'w':1040,'h':390},
    'status': {'y':735,'h':40},
    'style_summary': {'y':260,'h':50},
    'model': {'y':145,'h':95},
}.items():
    for key, value in settings.items():
        setattr(c.op(name).par, key, value)
for name, x, label, align in (
    ('wave_start_time', 120, '0 s', 'left'),
    ('wave_end_time', 1080, '15 s', 'right'),
):
    node = c.op(name) or c.copy(c.op('status'), name=name)
    node.par.enablecloning = False
    for key, value in {'x':x, 'y':310, 'w':80, 'h':20, 'fontsize':11,
                       'text':label, 'alignx':align, 'display':c.fetch('workspace_page','visual') == 'profile'}.items():
        setattr(node.par, key, value)
c.op('controller').text = (root/'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.op('controller').module.tick()
shader.cook(force=True)
assert 'compile errors' not in shader.warnings().lower(), shader.warnings()
errors = list(op('/project1').errors(recurse=True))
assert not errors, errors
assert before == {'job':vm.job(),'controls':vm.values(),'sculpt':vm.sculpt_grid()}
shader.save(str(out/'current.png'))
print('Selection-specific listening portrait installed. Artwork state preserved.')
