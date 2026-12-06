"""Embedded v16 audio study. Five measured excerpts drive one composition."""
import bisect
import json
import statistics

_data = None
_last_time = None
_testing = False
_pause_reference = None
_pause_elapsed = None


def component():
    return me.parent()


def data():
    global _data
    if _data is None:
        _data = json.loads(component().op('audio_analysis').text)
    return _data


def visual():
    return op('/project1/VisualDNA')


def selection_matches():
    job = visual().fetch('visual_dna_job', None)
    actual = {source['dataset'] + '/' + str(source['id'])
              for source in job['sources']} if job else set()
    expected = {track['archive_identity'] for track in data()['tracks']}
    return actual == expected


def start():
    global _last_time
    _last_time = absTime.seconds
    controller = visual().op('controller').module
    controller.render_phase(None if component().fetch('playing', True) else controller.phase())
    if component().op('audio_output') is not None:
        component().store('audition_index', -1)
        component().op('audio_output').par.active = False
    tick()


def toggle_play():
    c = component()
    playing = not c.fetch('playing', True)
    if playing and c.fetch('elapsed', 0) >= 15:
        c.store('elapsed', 0.0)
    c.store('playing', playing)
    controller = visual().op('controller').module
    controller.render_phase(None if playing else controller.phase())


def toggle_response():
    c = component()
    c.store('response', not c.fetch('response', True))


def restart():
    component().store('elapsed', 0.0)
    component().store('playing', True)
    visual().op('controller').module.render_phase(None)
    visual().op('speed_phase').par.resetpulse.pulse()


def audio_status():
    c = component()
    return {'available': c.op('audio_output') is not None,
            'audition_index': int(c.fetch('audition_index', -1)),
            'playing': bool(c.fetch('playing', True)),
            'elapsed_seconds': float(c.fetch('elapsed', 0)),
            'source_match': selection_matches()}


def control(command, track_index=None):
    global _last_time
    c = component()
    if command not in ('audition', 'pause', 'resume', 'stop'):
        raise ValueError('Unknown audio control')
    if command == 'audition':
        if type(track_index) is not int or not 0 <= track_index < len(data()['tracks']):
            raise ValueError('Choose one of the five analysed excerpts')
        if not selection_matches():
            raise ValueError('Select the five audio-study covers and create the TD composition first.')
        from pathlib import Path
        import hashlib
        track = data()['tracks'][track_index]
        excerpt = track['excerpt']
        directory = (Path(project.folder) / 'audio/pilot').resolve()
        path = (directory / excerpt['file']).resolve()
        if path.parent != directory or hashlib.sha256(path.read_bytes()).hexdigest() != excerpt['sha256']:
            raise ValueError('Audio source changed; rebuild its analysis before playback.')
        source = c.op('audio_source')
        if source is None:
            raise ValueError('Audio playback requires the v16 study')
        c.op('audio_output').par.active = False
        source.par.file = str(path)
        c.store('audition_index', track_index)
        restart()
        _last_time = absTime.seconds
    elif command == 'pause':
        if c.fetch('playing', True):
            toggle_play()
    elif command == 'resume':
        if not c.fetch('playing', True):
            toggle_play()
    else:
        c.store('audition_index', -1)
        if c.op('audio_output') is not None:
            c.op('audio_output').par.active = False
    tick()
    return audio_status()


def interpolate(series, seconds, key):
    times = [item['time_seconds'] for item in series]
    i = max(0, min(len(series) - 2, bisect.bisect_right(times, seconds) - 1))
    a, b = series[i], series[i + 1]
    weight = max(0.0, min(1.0, (seconds - times[i]) / (times[i + 1] - times[i])))
    return a[key] + weight * (b[key] - a[key])


def apply(seconds, enabled):
    c = component()
    group = data()['group_measurements']
    bass = group['bass_power_fraction']['median']
    brightness = max(0.0, min(1.0, group['spectral_centroid_hz']['median'] / 4000))
    spread = group['bass_power_fraction']['maximum'] - group['bass_power_fraction']['minimum']
    energies, onsets = [], []
    for i, track in enumerate(data()['tracks']):
        series = track['time_series']
        energy = interpolate(series, seconds, 'rms')
        onset = interpolate(series, seconds, 'onset_relative')
        energies.append(max(0.0, min(1.0, energy / 0.5)))
        onsets.append(onset)
        c.op('energy_' + str(i)).par.w = max(2, 650 * min(1.0, energy / 0.5))
    level = statistics.median(energies)
    pulse = statistics.median(onsets)
    shader = visual().op('glsl_composition')
    for axis, value in zip('xyzw', [level, pulse, float(enabled), seconds / 15 * 6.283185]):
        setattr(shader.par, 'vec33value' + axis, value)
    for axis, value in zip('xyzw', [bass, brightness, spread, 0]):
        setattr(shader.par, 'vec34value' + axis, value)
    c.op('live_values').par.text = 'GROUP ENERGY  {:02d}%     PULSE  {:02d}%'.format(
        round(level * 100), round(pulse * 100))
    c.op('time_label').par.text = '{:04.1f} / 15.0 s'.format(seconds)
    return {'seconds': seconds, 'energy': level, 'pulse': pulse, 'enabled': bool(enabled)}


def tick():
    global _last_time
    if _testing:
        return
    c = component()
    now = absTime.seconds
    delta = min(0.1, max(0.0, now - (_last_time if _last_time is not None else now)))
    _last_time = now
    elapsed = float(c.fetch('elapsed', 0))
    playing = bool(c.fetch('playing', True))
    if playing:
        elapsed += delta
        if c.fetch('audition_index', -1) >= 0 and elapsed >= 15:
            elapsed = 15.0
            playing = False
            c.store('playing', False)
            controller = visual().op('controller').module
            controller.render_phase(controller.phase())
        elif c.fetch('audition_index', -1) < 0:
            elapsed %= 15
        c.store('elapsed', elapsed)
    matches = selection_matches()
    enabled = bool(c.fetch('response', True)) and matches
    if c.op('audio_output') is not None:
        index = int(c.fetch('audition_index', -1))
        active = index >= 0 and playing and matches
        c.op('audio_source').par.play = active
        c.op('audio_output').par.active = active
        c.op('audio_now').par.text = ('LISTENING / ' + data()['tracks'][index]['artist'] +
                                    ' / ' + data()['tracks'][index]['track']) if index >= 0 else 'Select LISTEN to audition a source. Visual response combines all five.'
        for i in range(5):
            c.op('listen_' + str(i)).par.label = 'LISTENING' if active and i == index else 'LISTEN'
    apply(elapsed, enabled)
    c.op('play_button').par.label = 'PAUSE' if playing else 'PLAY'
    c.op('response_button').par.label = 'AUDIO RESPONSE ON' if enabled else 'AUDIO RESPONSE OFF'
    c.op('status').par.text = ('Five excerpts jointly drive the preview. Click response to compare.'
                             if matches else 'This audio pilot belongs to the original five covers. Restore that selection.')


def verify_pause_and_save():
    global _pause_reference, _pause_elapsed
    restart()
    toggle_play()
    tick()
    shader = visual().op('glsl_composition')
    shader.cook(force=True)
    _pause_reference = shader.numpyArray(delayed=False).copy()
    _pause_elapsed = component().fetch('elapsed')
    run("op('/project1/AudioDNA/controller').module.finish_pause_check()", delayFrames=20)


def finish_pause_check():
    global _pause_reference
    from pathlib import Path
    import numpy as np
    shader = visual().op('glsl_composition')
    shader.cook(force=True)
    difference = float(np.max(np.abs(shader.numpyArray(delayed=False) - _pause_reference)))
    if difference > 1e-6 or component().fetch('elapsed') != _pause_elapsed:
        raise RuntimeError('Pause did not freeze the complete visual output')
    _pause_reference = None
    output = Path(project.folder) / 'creative_output/validation/v15_audio/controls.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({'pause_max_pixel_difference': difference,
                                  'elapsed_frozen': True, 'frames_waited': 20}), encoding='utf-8')
    restart()
    verify_and_save()


def verify_and_save():
    """Check source identity, neutral shader equivalence, audio response and errors."""
    global _testing
    from pathlib import Path
    import hashlib
    import numpy as np
    root = Path(project.folder)
    out = root / 'creative_output/validation/v15_audio'
    out.mkdir(parents=True, exist_ok=True)
    c = component()
    v = visual()
    controller = v.op('controller').module
    shader = v.op('glsl_composition')
    pixel = shader.par.pixeldat.eval()
    audio_shader = pixel.text
    original_shader = c.op('original_shader').text
    controls_before = controller.values()
    sculpt_before = controller.sculpt_grid()
    _testing = True
    try:
        if not selection_matches():
            raise RuntimeError('Audio sources do not match the live five-cover job')
        controller.render_phase(0.8)
        pixel.text = original_shader
        shader.cook(force=True)
        baseline = shader.numpyArray(delayed=False).copy()
        pixel.text = audio_shader
        apply(2.0, False)
        shader.cook(force=True)
        neutral = shader.numpyArray(delayed=False).copy()
        neutral_difference = float(np.max(np.abs(baseline - neutral)))
        if neutral_difference > 1e-6:
            raise RuntimeError('Disabled audio response changed the original artwork')
        apply(2.0, True)
        shader.cook(force=True)
        frame_a = shader.numpyArray(delayed=False).copy()
        shader.save(str(out / 'audio_response_02s.png'))
        apply(8.0, True)
        shader.cook(force=True)
        frame_b = shader.numpyArray(delayed=False).copy()
        shader.save(str(out / 'audio_response_08s.png'))
        response_difference = float(np.mean(np.abs(frame_a - neutral)))
        time_difference = float(np.mean(np.abs(frame_a - frame_b)))
        if response_difference < 1e-5 or time_difference < 1e-5:
            raise RuntimeError('Audio response did not measurably affect the GPU output')
        errors = []
        for item in [c, v] + c.findChildren() + v.findChildren():
            message = item.errors()
            if message:
                errors.append({'path': item.path, 'errors': message})
        if errors:
            raise RuntimeError(str(errors))
        if controller.values() != controls_before or controller.sculpt_grid() != sculpt_before:
            raise RuntimeError('Existing user controls or sculpting changed')
        result = {'project': 'BEYOND_THE_COVER_interaction_v15.toe',
                  'source_match': True, 'neutral_max_pixel_difference': neutral_difference,
                  'response_mean_pixel_difference': response_difference,
                  'time_mean_pixel_difference': time_difference,
                  'controls_preserved': True, 'recursive_errors': errors,
                  'analysis_sha256': hashlib.sha256(c.op('audio_analysis').text.encode()).hexdigest(),
                  'scope': 'Precomputed five-excerpt analysis-driven animation; no audio playback or beat synchronization'}
        (out / 'verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    finally:
        pixel.text = audio_shader
        controller.render_phase(None)
        _testing = False
        tick()
    target = root / 'BEYOND_THE_COVER_interaction_v15.toe'
    if target.exists() and project.name != target.name:
        raise RuntimeError('Refusing to overwrite an existing v15 project')
    previous = ui.preferences['general.inc']
    try:
        ui.preferences['general.inc'] = 0
        if project.save(str(target)) is False:
            raise RuntimeError('Project save declined')
    finally:
        ui.preferences['general.inc'] = previous
    c.openViewer()
    print('AUDIO_DNA_VERIFIED ' + json.dumps(result))
