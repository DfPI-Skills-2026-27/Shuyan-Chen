"""Install the website-preview / TD aggregate-portrait workflow."""
from pathlib import Path
import json

root = Path(project.folder)
if project.name not in ('BEYOND_THE_COVER_interaction_v16.toe', 'BEYOND_THE_COVER_interaction_v17.toe'):
    raise RuntimeError('Open the working v16 project first')
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
target = root / 'BEYOND_THE_COVER_interaction_v17.toe'
if target.exists() and project.name != target.name:
    raise RuntimeError('Inspect the existing v17 before replacing it')
c.op('audio_output').par.active = False
c.op('audio_source').par.play = False
# Hide per-source meters and playback controls in the aggregate presentation.
for name in ['model', 'legend', 'live_values', 'time_label', 'audio_now', 'stop_audio', 'restart_button']:
    c.op(name).par.display = False
for i in range(5):
    for name in ['source_', 'bass_', 'mid_', 'high_', 'energy_', 'listen_']:
        c.op(name + str(i)).par.display = False
wave = c.op('profile_wave') or c.create(glslTOP, 'profile_wave')
wave.par.outputresolution = 'custom'
wave.par.resolutionw = 800
wave.par.resolutionh = 420
wave.par.pixeldat.eval().text = (root / 'scripts/listening_profile.frag').read_text(encoding='utf-8')
wave.seq.vec.numBlocks = 2
wave.par.vec0name = 'uProfile'
wave.par.vec1name = 'uShape'
panel = c.op('wave_panel') or c.create(containerCOMP, 'wave_panel')
for key, value in {'x': 730, 'y': 240, 'w': 800, 'h': 390, 'layer': 5}.items():
    setattr(panel.par, key, value)
panel.par.top = wave
panel.par.topfill = 'best'
c.op('heading').par.text = 'BEYOND THE COVER / YOUR LISTENING PROFILE'
c.op('subtitle').par.text = 'FIVE SELECTED TRACKS / ONE ACOUSTIC PORTRAIT'
c.op('profile_heading').par.text = 'YOUR LISTENING PROFILE'
c.op('artwork_caption').par.text = 'Your cover composition / aggregate sound characteristics influence the shape'
c.op('scope').par.text = 'Preview each 15-second excerpt on the website.\nThis profile represents the current five-track selection.'
c.op('timing_note').par.text = 'Height / energy     Density / onset activity     Thickness / bass     Halo / variation'
c.op('timing_note').par.y = 178
c.op('timing_note').par.h = 46
c.op('response_button').par.w = 200
c.op('controller').text = (root / 'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.op('controller').module.start()
wave.cook(force=True)
errors = [{'path': item.path, 'error': item.errors()} for item in [c,v]+c.findChildren()+v.findChildren() if item.errors()]
if errors:
    raise RuntimeError(str(errors))
out = root / 'creative_output/validation/v17_profile'
out.mkdir(parents=True, exist_ok=True)
wave.save(str(out / 'listening_profile.png'))
result = {'features': c.op('controller').module.features(), 'source_match': c.op('controller').module.selection_matches(),
          'td_audio_active': bool(c.op('audio_output').par.active.eval()), 'recursive_errors': errors}
(out / 'verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    if project.save(str(target)) is False:
        raise RuntimeError('Saving v17 was declined')
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('LISTENING_PROFILE_V17_READY')
