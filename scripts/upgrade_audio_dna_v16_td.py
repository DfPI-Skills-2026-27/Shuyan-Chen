"""Run in TD v15 to install bounded audio audition and the v16 local bridge."""
from pathlib import Path
import json

ROOT = Path(project.folder)
if project.name not in ('BEYOND_THE_COVER_interaction_v15.toe', 'BEYOND_THE_COVER_interaction_v16.toe'):
    raise RuntimeError('Open the working v15 audio study before upgrading')
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
if c is None or v is None:
    raise RuntimeError('AudioDNA and VisualDNA are required')
target = ROOT / 'BEYOND_THE_COVER_interaction_v16.toe'
if target.exists() and project.name != target.name:
    raise RuntimeError('A v16 file already exists; inspect it before replacing')

source = c.op('audio_source') or c.create(audiofileinCHOP, 'audio_source')
source.par.playmode = 'specify'
source.par.indexunit = 'seconds'
source.par.index.expr = "parent().fetch('elapsed', 0.0)"
source.par.repeat = 'off'
source.par.mono = True
source.par.play = False
report = json.loads(c.op('audio_analysis').text)
source.par.file = str(ROOT / 'audio/pilot' / report['tracks'][0]['excerpt']['file'])
output = c.op('audio_output') or c.create(audiodeviceoutCHOP, 'audio_output')
output.inputConnectors[0].connect(source)
output.par.active = False
output.par.volume = 0.2
output.par.clampoutput = True


def button(name, title, x, y, w, function):
    b = c.op(name) or c.create(buttonCOMP, name)
    b.par.enablecloning = False
    b.name = name
    for key, value in {'x': x, 'y': y, 'w': w, 'h': 28, 'layer': 6,
                       'label': title, 'fontsize': 12, 'colorr': 1, 'colorg': .18, 'colorb': .5}.items():
        setattr(b.par, key, value)
    callback = c.op(name + '_click') or c.create(panelexecuteDAT, name + '_click')
    callback.par.panels = name
    callback.par.panelvalue = 'lselect'
    callback.par.offtoon = True
    callback.text = "def onOffToOn(panelValue):\n    parent().op('controller').module." + function + '\n'


for i in range(5):
    button('listen_' + str(i), 'LISTEN', 1400, 536 - i * 78, 130,
           "control('audition', " + str(i) + ')')
button('stop_audio', 'STOP AUDIO', 1400, 100, 130, "control('stop')")
now = c.op('audio_now') or c.create(textCOMP, 'audio_now')
for key, value in {'x': 730, 'y': 584, 'w': 800, 'h': 24, 'layer': 6,
                   'fontsize': 12, 'text': 'Choose LISTEN to audition a source.',
                   'alignx': 'left', 'aligny': 'center', 'clickthrough': True,
                   'fontcolorr': 1, 'fontcolorg': .2, 'fontcolorb': .53}.items():
    setattr(now.par, key, value)
c.op('controller').text = (ROOT / 'scripts/td_audio_dna_runtime.py').read_text(encoding='utf-8')
c.op('controller').module.start()
v.op('controller').module.close()
v.op('controller').text = (ROOT / 'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
v.op('controller').module.startup()
c.op('timing_note').par.text = 'Listen to one source at a time. The visual profile continues to combine all five excerpts.'
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    if project.save(str(target)) is False:
        raise RuntimeError('Saving v16 was declined')
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('AUDIO_DNA_V16_READY')
