"""Aggregate acoustic portrait for the selected five analysed excerpts."""
import json
import statistics
from pathlib import Path

_report = None
_report_stamp = None
_signature_key = None
_signature = None
_shader_signature_key = None


def component():
    return me.parent()


def report():
    global _report, _report_stamp
    path = Path(project.folder) / 'analysis/audio_catalog/results.json'
    if path.exists():
        stamp = path.stat().st_mtime_ns
        if stamp != _report_stamp:
            updated = json.loads(path.read_text(encoding='utf-8'))
            identities = [track['archive_identity'] for track in updated['tracks']]
            if len(set(identities)) != len(identities):
                raise ValueError('Duplicate audio catalog identities')
            _report, _report_stamp = updated, stamp
    if _report is None:
        _report = json.loads(component().op('audio_analysis').text)
    return _report


def coverage_message():
    job = op('/project1/VisualDNA').fetch('visual_dna_job', None)
    indexed = {track['archive_identity'] for track in report()['tracks']}
    sources = job['sources'] if job else []
    missing = [source for source in sources if source['dataset'] + '/' + str(source['id']) not in indexed]
    count = len(sources) - len(missing)
    if count == 5:
        return 'Audio profile ready / 5 of 5 releases analysed'
    names = ', '.join(source.get('artist', '')[:20] + ' - ' + source.get('title', source.get('name', str(source['id'])))[:30] for source in missing[:2])
    if len(missing) > 2:
        names += ' (+{} more)'.format(len(missing) - 2)
    return 'Audio profile / {}/5 ready. Choose Audio-ready covers on the website.\nMissing analysis: {}'.format(count, names or 'select five releases')


def selected_tracks():
    job = op('/project1/VisualDNA').fetch('visual_dna_job', None)
    actual = [s['dataset'] + '/' + str(s['id']) for s in job['sources']] if job else []
    indexed = {t['archive_identity']:t for t in report()['tracks']}
    return [indexed[key] for key in actual if key in indexed]


def selection_matches():
    return len({track['archive_identity'] for track in selected_tracks()}) == 5


def signature():
    global _signature_key, _signature
    tracks = selected_tracks()
    catalog = report()
    key = (id(catalog), tuple(sorted(track['archive_identity'] for track in tracks)))
    if key != _signature_key:
        _signature = component().op('signature_math').module.build(tracks, catalog['tracks'])
        _signature_key = key
    return _signature


def apply_signature(shader):
    global _shader_signature_key
    data = signature()
    if data is None or _shader_signature_key == _signature_key:
        return
    vectors = [data['identity'], data['character']]
    vectors.extend(data['envelope'][index:index+4] for index in range(0, len(data['envelope']), 4))
    vectors.extend(data['attack'][index:index+4] for index in range(0, len(data['attack']), 4))
    for index, values in enumerate(vectors, start=2):
        for axis, value in zip('xyzw', values):
            setattr(shader.par, 'vec'+str(index)+'value'+axis, value)
    _shader_signature_key = _signature_key


def coverage_details():
    job = op('/project1/VisualDNA').fetch('visual_dna_job', None)
    ready = {track['archive_identity'] for track in selected_tracks()}
    sources = job['sources'] if job else []
    lines = ['{}/5 selected releases have audio analysis.'.format(len(ready)), '']
    for source in sources:
        status = 'READY' if source['dataset'] + '/' + str(source['id']) in ready else 'NEEDS AUDIO'
        lines.append('{} / {} - {}'.format(status, source.get('artist', ''), source.get('title', source.get('name', str(source['id'])))))
    if not sources:
        lines.append('Select five releases on the website first.')
    lines.extend(['', 'On the website, choose Audio-ready covers and replace the releases marked NEEDS AUDIO.',
                  'Then click Create My Visual DNA to update this selection.'])
    return '\n'.join(lines)


def request_profile():
    if selection_matches():
        show_page('profile')
    else:
        component().store('audio_help_open', True)
        refresh_pages()


def close_audio_help():
    component().store('audio_help_open', False)
    refresh_pages()


def open_audio_catalog():
    import webbrowser
    webbrowser.open('http://127.0.0.1:8773/?audio=ready#dna-heading')


def features():
    tracks = selected_tracks()
    if len(tracks) != 5:
        return dict.fromkeys(('energy','density','bass','brightness','dynamics','spread'),0.)
    measurements = [t['measurements'] for t in tracks]
    # A fixed threshold applied equally to all clips gives a comparable activity measure.
    densities = [sum(p['onset_relative'] >= .5 for p in t['time_series']) /
                 len(t['time_series']) for t in tracks]
    median = lambda key: statistics.median(m[key] for m in measurements)
    return {'energy': min(1., max(0., (median('rms_dbfs') + 36.) / 36.)),
            'density': statistics.median(densities),
            'bass': median('bass_power_fraction'),
            'brightness': min(1., median('spectral_centroid_hz') / 4000.),
            'dynamics': min(1., median('rms_variation_coefficient')),
            'spread': statistics.pstdev(m['bass_power_fraction'] for m in measurements)}


def start():
    component().store('playing', True)
    component().store('audition_index', -1)
    if component().op('audio_output') is not None:
        component().op('audio_output').par.active = False
        component().op('audio_source').par.play = False
    if component().op('next_profile') is not None:
        show_page('visual')
    tick()


def toggle_play():
    component().store('playing', not component().fetch('playing', True))


def toggle_response():
    component().store('response', not component().fetch('response', True))


def restart():
    component().store('playing', True)


def toggle_description():
    component().store('description_open', not component().fetch('description_open', False))


def show_page(page):
    if page not in ('visual', 'profile'):
        raise ValueError('Unknown workspace page')
    c = component()
    if page == 'profile' and not selection_matches():
        page = 'visual'
    c.store('workspace_page', page)
    c.store('audio_help_open', False)
    c.store('description_open', False)
    c.store('visual_notes_open', False)
    refresh_pages()


def toggle_visual_notes():
    c = component()
    c.store('visual_notes_open', not c.fetch('visual_notes_open', False))
    refresh_pages()


def refresh_pages():
    c = component()
    visual_page = c.fetch('workspace_page', 'visual') == 'visual'
    c.op('interactive_work').par.display = visual_page
    c.op('next_profile').par.display = visual_page
    for name in ('wave_start_time', 'wave_end_time'):
        if c.op(name) is not None:
            c.op(name).par.display = not visual_page
    if c.op('audio_help') is not None:
        c.op('audio_help').par.display = visual_page and c.fetch('audio_help_open', False)
    if c.op('audio_coverage') is not None:
        c.op('audio_coverage').par.display = visual_page
    c.op('back_visual').par.display = not visual_page
    for name in ('profile_heading', 'wave_panel', 'style_summary', 'description_button', 'play_button', 'response_button', 'status'):
        c.op(name).par.display = not visual_page
    notes = bool(c.fetch('visual_notes_open', False))
    v = op('/project1/VisualDNA')
    for name in c.fetch('visual_note_panels', []):
        v.op(name).par.display = notes
    for name in c.fetch('visual_control_panels', []):
        v.op(name).par.display = not notes
    v.op('selection_notes_button').par.label = 'CLOSE SELECTION NOTES' if notes else 'VIEW SELECTION NOTES'


def description(f):
    bass = 'Bass-forward' if f['bass'] >= .55 else 'Balanced low end'
    activity = 'frequent attacks' if f['density'] >= .5 else 'spaced attacks'
    dynamics = 'moderate dynamic variation' if f['dynamics'] < .3 else 'contrasting dynamics'
    return bass + ' / ' + activity + ' / ' + dynamics


def audio_status():
    return {'available': False, 'audition_index': -1, 'playing': False,
            'source_match': selection_matches(), 'mode': 'listening-profile'}


def control(command, track_index=None):
    if command != 'stop':
        raise ValueError('Preview the excerpts on the website. TD displays the shared listening profile.')
    return audio_status()


def tick():
    c = component()
    match = selection_matches()
    if c.fetch('workspace_page', 'visual') == 'profile' and not match:
        show_page('visual')
    if c.op('audio_coverage') is not None:
        c.op('audio_coverage').par.text = coverage_message()
    c.op('next_profile').par.label = 'NEXT / LISTENING PROFILE' if match else 'AUDIO DETAILS / {}/5'.format(len(selected_tracks()))
    if c.op('audio_help') is not None:
        if match:
            c.store('audio_help_open', False)
        c.op('audio_help').par.display = c.fetch('workspace_page', 'visual') == 'visual' and c.fetch('audio_help_open', False)
        if c.fetch('audio_help_open', False):
            c.op('audio_help/details').par.text = coverage_details()
    f = features()
    shader = c.op('profile_wave')
    apply_signature(shader)
    enabled = match and c.fetch('response', True)
    for axis, value in zip('xyzw', [f['energy'], f['density'], f['bass'], f['brightness']]):
        setattr(shader.par, 'vec0value' + axis, value)
    for axis, value in zip('xyzw', [f['dynamics'], f['spread'], float(enabled), 0]):
        setattr(shader.par, 'vec1value' + axis, value)
    if c.fetch('playing', True):
        shader.par.vec1valuew = absTime.seconds
    # The original cover composition receives aggregate features, independent of audio playback.
    art = op('/project1/VisualDNA/glsl_composition')
    for axis, value in zip('xyzw', [f['energy'], f['density'], float(enabled), 0.]):
        setattr(art.par, 'vec33value' + axis, value)
    c.op('profile').par.text = ('ENERGY {:.0f}%     BASS {:.0f}%     BRIGHTNESS {:.0f}%\n'
                              'ONSET ACTIVITY {:.0f}%     DYNAMIC VARIATION {:.0f}%').format(
        f['energy'] * 100, f['bass'] * 100, f['brightness'] * 100,
        f['density'] * 100, f['dynamics'] * 100)
    c.op('status').par.text = ('Five-track aggregate / 0-15 s. Peak height / energy. Peak spacing / rhythmic change.' if match else
                             'Audio analysis is incomplete for this selection. Choose five releases from the audio catalog on the website.')
    c.op('play_button').par.label = 'PAUSE BREATHING' if c.fetch('playing', True) else 'RESUME BREATHING'
    c.op('response_button').par.label = 'PROFILE ON' if enabled else 'PROFILE OFF'
    if c.op('style_summary') is not None:
        c.op('style_summary').par.text = description(f) if match else 'Select five tracks with complete audio analysis.'
        expanded = bool(c.fetch('description_open', False))
        profile_page = c.fetch('workspace_page', 'profile') == 'profile'
        c.op('model').par.display = expanded and profile_page
        c.op('description_button').par.label = 'HIDE PROFILE NOTES' if expanded else 'ABOUT THIS PROFILE'
        c.op('model').par.text = (
            description(f) + '.\n'
            'Horizontal axis / 15 seconds. Peak height / energy. Peak spacing / rhythmic changes.\n'
            'Waveform follows the combined energy and attack curves of five excerpts. Bass / thickness.\n'
            'YAMNet predictions / see per-track scores in the website audio catalog.'
        ) if match else 'Audio analysis is incomplete for this selection.'
