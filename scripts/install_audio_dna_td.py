"""Install a v15 preview in the open v14/v15 TouchDesigner project."""
from pathlib import Path
import json

ROOT = Path(project.folder)
if project.name not in ('BEYOND_THE_COVER_interaction_v14.toe', 'BEYOND_THE_COVER_interaction_v15.toe'):
    raise RuntimeError('Open the original working v14 project before installation')
v = op('/project1/VisualDNA')
if v is None:
    raise RuntimeError('VisualDNA component is missing')
parent_comp = op('/project1')
if parent_comp.op('AudioDNA'):
    raise RuntimeError('AudioDNA already exists; inspect it before reinstalling')
analysis = json.loads((ROOT / 'analysis/audio_pilot/results.json').read_text(encoding='utf-8'))
job = v.fetch('visual_dna_job', None)
expected = {t['archive_identity'] for t in analysis['tracks']}
actual = {s['dataset'] + '/' + str(s['id']) for s in job['sources']} if job else set()
original_state = {'job': job, 'controls': v.op('controller').module.values(),
                  'sculpt': v.op('controller').module.sculpt_grid()}
c = parent_comp.create(containerCOMP, 'AudioDNA')
c.par.w = 1580
c.par.h = 900
c.par.bgcolorr = 0.035
c.par.bgcolorg = 0.025
c.par.bgcolorb = 0.04
c.par.bgalpha = 1
c.nodeX = v.nodeX + 400
c.nodeY = v.nodeY


def layout(o, x, y, w, h):
    for key, value in zip(('x', 'y', 'w', 'h'), (x, y, w, h)):
        setattr(o.par, key, value)
    o.par.layer = 5


def label(name, text, x, y, w, h, size=14, pink=False):
    o = c.create(textCOMP, name)
    layout(o, x, y, w, h)
    o.par.text = text
    o.par.fontsize = size
    o.par.alignx = 'left'
    o.par.aligny = 'center'
    o.par.type = 'multiline'
    o.par.wordwrap = True
    o.par.clickthrough = True
    o.par.fontcolorr = 1 if pink else 0.94
    o.par.fontcolorg = 0.2 if pink else 0.86
    o.par.fontcolorb = 0.53 if pink else 0.92
    return o


label('heading', 'BEYOND THE COVER / AUDIO + VISUAL DNA', 26, 838, 1520, 40, 27)
label('subtitle', 'FIVE SELECTED EXCERPTS / ONE SHARED VISUAL RESPONSE', 28, 802, 1500, 28, 13)
artwork = c.create(containerCOMP, 'artwork')
layout(artwork, 26, 132, 650, 650)
artwork.par.top = v.op('null_output')
artwork.par.topfill = 'best'
label('artwork_caption', 'Cover palette + structure / measured sound drives expansion and pulses',
      26, 88, 650, 35, 12)
label('scope', '15-second excerpt study. High-energy candidates await listening confirmation.\n'
      'Hug uses a published sample. Original song position is unknown.', 26, 24, 650, 55, 11)
label('profile_heading', 'SHARED SOUND PROFILE', 730, 744, 800, 30, 17, True)
group = analysis['group_measurements']
label('profile', 'SPECTRAL CENTRE  {:.0f} Hz\nBASS POWER  {:.0f}% median / {:.0f}-{:.0f}% across clips'.format(
    group['spectral_centroid_hz']['median'], group['bass_power_fraction']['median'] * 100,
    group['bass_power_fraction']['minimum'] * 100, group['bass_power_fraction']['maximum'] * 100),
    730, 672, 800, 65, 16)
label('model', 'YAMNet shared prediction / Music\nDetailed genre predictions are too weak for a shared style claim.',
      730, 616, 800, 48, 12)
colors = [(0.66, 0.20, 0.45), (0.40, 0.45, 0.71), (0.33, 0.72, 0.68)]
for i, track in enumerate(analysis['tracks']):
    y = 526 - i * 78
    label('source_' + str(i), track['artist'] + ' / ' + track['track'], 730, y + 27, 800, 24, 13)
    left = 730
    f = track['measurements']
    for band, color in zip(('bass', 'mid', 'high'), colors):
        bar = c.create(containerCOMP, band + '_' + str(i))
        width = f[band + '_power_fraction'] * 650
        layout(bar, left, y + 9, width, 10)
        bar.par.bgcolorr, bar.par.bgcolorg, bar.par.bgcolorb = color
        bar.par.bgalpha = 1
        left += width
    bar = c.create(containerCOMP, 'energy_' + str(i))
    layout(bar, 730, y - 2, 200, 4)
    bar.par.bgcolorr, bar.par.bgcolorg, bar.par.bgcolorb = (1, 0.22, 0.55)
    bar.par.bgalpha = 1
label('legend', 'BASS    /    MID    /    HIGH      Pink line / current excerpt energy',
      730, 173, 800, 24, 11)
label('live_values', '', 730, 142, 640, 25, 13, True)
label('time_label', '', 1390, 142, 160, 25, 13)
label('status', '', 730, 22, 800, 38, 11)
label('timing_note', 'Energy curves align by excerpt start. This preview does not establish a common beat.',
      730, 60, 800, 25, 11)
for name, text, x, width, function in [
    ('play_button', 'PAUSE VISUAL', 730, 190, 'toggle_play'),
    ('response_button', 'AUDIO RESPONSE ON', 938, 260, 'toggle_response'),
    ('restart_button', 'RESTART', 1216, 164, 'restart')]:
    b = c.create(buttonCOMP, name)
    b.par.enablecloning = False
    b.name = name
    layout(b, x, 97, width, 34)
    b.par.label = text
    b.par.fontsize = 13
    b.par.colorr, b.par.colorg, b.par.colorb = (1, 0.18, 0.5)
    callback = c.create(panelexecuteDAT, name + '_click')
    callback.par.panels = name
    callback.par.panelvalue = 'lselect'
    callback.par.offtoon = True
    callback.text = "def onOffToOn(panelValue):\n    parent().op('controller').module." + function + '()\n'

stored = c.create(textDAT, 'audio_analysis')
stored.text = json.dumps(analysis, ensure_ascii=False)
state = c.create(textDAT, 'original_state')
state.text = json.dumps(original_state, ensure_ascii=False)
if expected != actual:
    pilot_job = json.loads((ROOT / 'analysis/audio_pilot/visual_job.json').read_text(encoding='utf-8'))
    pilot_keys = {s['dataset'] + '/' + str(s['id']) for s in pilot_job['sources']}
    if pilot_keys != expected:
        raise RuntimeError('Prepared visual pilot does not match the audio inputs')
    v.store('visual_dna_job', pilot_job)
    v.op('controller').module.apply_job_features(pilot_job)
    v.op('controller').module.show_sources()
    v.op('controller').module.apply_uniforms()
controller = c.create(textDAT, 'controller')
controller.par.language = 'python'
controller.text = (ROOT / 'scripts/td_audio_dna_runtime.py').read_text(encoding='utf-8')
shader = v.op('glsl_composition')
pixel = shader.par.pixeldat.eval()
original = c.create(textDAT, 'original_shader')
original.text = pixel.text
source = pixel.text
changes = {
    'uniform vec4 uSeed;': 'uniform vec4 uSeed;\nuniform vec4 uAudio; // level, onset, enable, loop phase\nuniform vec4 uAudioProfile; // bass median, spectral centre, bass spread, reserved',
    'vec2 q=designUV-vec2(.5,.55);': 'vec2 q=designUV-vec2(.5,.55);\n    float audioGain=clamp(uAudio.z,0.,1.);\n    float audioPulse=audioGain*(.55*uAudio.x+.3*uAudio.y);\n    q/=1.+.22*audioPulse*(.5+uAudioProfile.x);',
    'float r=length(q*vec2(1.,1.08+uSeed.w*.3))+warp;': 'warp+=audioGain*.018*sin(theta*lobes+uAudio.w*2.)*uAudio.y;\n    float r=length(q*vec2(1.,1.08+uSeed.w*.3))+warp;',
    'float count=14.+edges*48.+structure*36.;': 'float count=14.+edges*48.+structure*36.+audioGain*uAudioProfile.y*8.;',
    'float border=step(.045,uv.x)': 'col*=1.+audioGain*.15*uAudio.y;\n    float border=step(.045,uv.x)',
}
for old, new in changes.items():
    if source.count(old) != 1:
        raise RuntimeError('Unexpected base shader; inspect before applying audio mapping')
    source = source.replace(old, new)
shader.seq.vec.numBlocks = max(46,int(shader.seq.vec.numBlocks))
shader.par.vec33name = 'uAudio'
shader.par.vec34name = 'uAudioProfile'
pixel.text = source
frame = c.create(executeDAT, 'frame_tick')
frame.par.framestart = True
frame.par.start = True
frame.text = "def onStart():\n    parent().op('controller').module.start()\n    parent().openViewer()\n\ndef onFrameStart(frame):\n    parent().op('controller').module.tick()\n"
controller.module.start()
c.openViewer()
mcp = op('/project1/TDMCP') or op('/TDMCP')
if mcp is not None:
    mcp.par.Active = True
run("op('/project1/AudioDNA/controller').module.verify_and_save()", delayFrames=5)
print('AudioDNA preview installed; deferred GPU verification and v15 save scheduled.')
