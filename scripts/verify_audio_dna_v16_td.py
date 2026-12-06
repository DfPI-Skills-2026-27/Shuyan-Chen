"""Deferred live audio-signal and transport verification, loaded as a TD DAT."""
import json
from pathlib import Path
import numpy as np

_records = []
_index = 0
_pause_frame = None
_pause_elapsed = None


def comp():
    return op('/project1/AudioDNA')


def runtime():
    return comp().op('controller').module


def later(function):
    run("op('/project1/AudioDNA/live_validation').module." + function + '()', delayFrames=25)


def start():
    global _records, _index
    _records = []
    _index = 0
    runtime().control('audition', _index)
    later('capture_source')


def capture_source():
    global _index, _pause_frame, _pause_elapsed
    c = comp()
    source, output = c.op('audio_source'), c.op('audio_output')
    source.cook(force=True)
    array = source.numpyArray()
    rms = float(np.sqrt(np.mean(array.astype(np.float64) ** 2)))
    elapsed = float(c.fetch('elapsed'))
    requested_index = float(source.par.index.eval())
    errors = source.errors() + output.errors()
    if rms <= 1e-5 or not output.par.active.eval() or errors:
        raise RuntimeError('Audio signal verification failed: ' + str((rms, errors)))
    if abs(requested_index - elapsed) > 0.05:
        raise RuntimeError('Audio read index differs from the visual timeline')
    _records.append({'track_index': _index, 'signal_rms': rms,
                     'elapsed_seconds': elapsed, 'read_index_seconds': requested_index,
                     'device_output_active': True, 'operator_errors': errors})
    _index += 1
    if _index < 5:
        runtime().control('audition', _index)
        later('capture_source')
    else:
        runtime().control('pause')
        shader = op('/project1/VisualDNA/glsl_composition')
        shader.cook(force=True)
        _pause_frame = shader.numpyArray(delayed=False).copy()
        _pause_elapsed = float(c.fetch('elapsed'))
        later('capture_pause')


def capture_pause():
    c = comp()
    shader = op('/project1/VisualDNA/glsl_composition')
    shader.cook(force=True)
    delta = float(np.max(np.abs(shader.numpyArray(delayed=False) - _pause_frame)))
    if delta > 1e-6 or c.fetch('elapsed') != _pause_elapsed or c.op('audio_output').par.active.eval():
        raise RuntimeError('Pause did not freeze the visual and silence the output')
    runtime().control('resume')
    later('finish')


def finish():
    from pathlib import Path
    c = comp()
    if c.fetch('elapsed') <= _pause_elapsed or not c.op('audio_output').par.active.eval():
        raise RuntimeError('Resume did not restore playback')
    runtime().control('stop')
    if c.op('audio_output').par.active.eval():
        raise RuntimeError('Stop left audio output active')
    # Restore the user's existing names, controls and shaping after the web creation test.
    state = json.loads(c.op('original_state').text)
    v = op('/project1/VisualDNA')
    for key in ('colour', 'structure', 'motion'):
        v.op(key + '_slider').par.value0 = state['controls'][key]
    v.op('title_input').par.text = state['controls']['title']
    v.op('artist_input').par.text = state['controls']['artist']
    v.op('controller').module.set_sculpt(state['sculpt'])
    v.op('controller').module.apply_uniforms()
    errors = []
    for item in [c, v] + c.findChildren() + v.findChildren():
        if item.errors():
            errors.append({'path': item.path, 'errors': item.errors()})
    if errors:
        raise RuntimeError(str(errors))
    folder = Path(project.folder) / 'creative_output/validation/v16_audio'
    folder.mkdir(parents=True, exist_ok=True)
    result = {'project': project.name, 'sources': _records, 'pause_visual_max_difference': 0,
              'pause_silences_output': True, 'resume_advances': True,
              'stop_disables_output': True, 'recursive_errors': errors,
              'scope': 'Live signal and output-node checks. Physical audibility and device buffer latency need listening confirmation.'}
    (folder / 'verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    previous = ui.preferences['general.inc']
    try:
        ui.preferences['general.inc'] = 0
        project.save(str(Path(project.folder) / 'BEYOND_THE_COVER_interaction_v16.toe'))
    finally:
        ui.preferences['general.inc'] = previous
    print('AUDIO_V16_VERIFIED ' + json.dumps(result))
    c.openViewer()
