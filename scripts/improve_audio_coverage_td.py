"""Install actionable missing-audio details while preserving the current artwork."""
from pathlib import Path
import json
import re

root = Path(project.folder)
if not re.fullmatch(r'BEYOND_THE_COVER_interaction_v17(?:\.\d+)?\.toe', project.name):
    raise RuntimeError('Open the current v17 working project')
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
vm = v.op('controller').module
before = json.loads(json.dumps({'job': vm.job(), 'controls': vm.values(), 'sculpt': vm.sculpt_grid()}))
out = root/'creative_output/validation/audio_coverage'
out.mkdir(parents=True, exist_ok=True)
backup = out/'controller_before.py'
if not backup.exists():
    backup.write_text(c.op('controller').text, encoding='utf-8')

panel = c.op('audio_help') or c.create(containerCOMP, 'audio_help')
panel.par.enablecloning = False
for key, value in {'x':140, 'y':200, 'w':1000, 'h':540, 'layer':100,
                   'bgcolorr':.065, 'bgcolorg':.025, 'bgcolorb':.05, 'bgalpha':1,
                   'clickthrough':False, 'display':False}.items():
    setattr(panel.par, key, value)

for name, template, settings in (
    ('heading', 'profile_heading', {'x':50, 'y':455, 'w':900, 'h':45, 'fontsize':24}),
    ('details', 'status', {'x':50, 'y':108, 'w':900, 'h':335, 'fontsize':16}),
):
    node = panel.op(name) or panel.copy(c.op(template), name=name)
    node.par.enablecloning = False
    for key, value in settings.items():
        setattr(node.par, key, value)
    node.par.display = True
    node.par.alignx = 'left'
    node.par.aligny = 'top'
    node.par.wordwrap = True
    node.par.clickthrough = True
panel.op('heading').par.text = 'COMPLETE YOUR LISTENING PROFILE'

for name, label, x, width, command in (
    ('open_catalog', 'OPEN AUDIO-READY COVERS', 50, 530, 'open_audio_catalog()'),
    ('close_help', 'BACK TO MY COVER', 620, 330, 'close_audio_help()'),
):
    button = panel.op(name) or panel.copy(c.op('next_profile'), name=name)
    button.par.enablecloning = False
    for key, value in {'label':label, 'x':x, 'y':40, 'w':width, 'h':40,
                       'fontsize':15, 'display':True}.items():
        setattr(button.par, key, value)
    callback = panel.op(name+'_click') or panel.create(panelexecuteDAT, name+'_click')
    callback.par.language = 'python'
    callback.par.panels = button
    callback.par.panelvalue = 'lselect'
    callback.par.offtoon = True
    callback.text = "def onOffToOn(panelValue):\n    op('/project1/AudioDNA/controller').module."+command+'\n'

c.op('next_profile_click').text = "def onOffToOn(panelValue):\n    op('/project1/AudioDNA/controller').module.request_profile()\n"
c.op('controller').text = (root/'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.store('audio_help_open', False)
c.op('controller').module.refresh_pages()
c.op('controller').module.tick()
after = {'job': vm.job(), 'controls': vm.values(), 'sculpt': vm.sculpt_grid()}
assert before == after, 'Existing artwork changed during installation'
errors = list(op('/project1').errors(recurse=True))
assert not errors, errors
(out/'installation.json').write_text(json.dumps({'project':project.name,
    'catalog_count':len(c.op('controller').module.report()['tracks']),
    'current_audio_count':len(c.op('controller').module.selected_tracks()),
    'artwork_preserved':True, 'errors':errors}, indent=2), encoding='utf-8')
print('Audio coverage details installed. Current artwork preserved.')
