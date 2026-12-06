"""Analyse the five manifest-linked excerpts locally with YAMNet and DSP.

Run with .audio-venv/Scripts/python.exe scripts/analyse_audio_pilot.py.
No audio acquisition, project edits or network requests occur in this script.
"""

from pathlib import Path
import csv
import hashlib
import importlib.metadata
import json
import math
import os
import wave

import mediapipe as mp
import numpy as np
from scipy.signal import find_peaks, resample_poly


ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / 'audio/pilot/manifest.json'
MODEL = ROOT / 'audio/models/yamnet.tflite'
OUTPUT = ROOT / 'analysis/audio_pilot'
RATE = 16000
HOP = 160
FFT_SIZE = 2048
SCORE_THRESHOLD = 0.2


def write_json(path, value):
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, indent=2,
                                    allow_nan=False), encoding='utf-8')
    os.replace(temporary, path)


def read_excerpt(track):
    candidate = track['highlight_candidate']
    path = INPUT.parent / candidate['file']
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != candidate['sha256']:
        raise ValueError(f'Excerpt hash mismatch: {path.name}')
    with wave.open(str(path), 'rb') as source:
        if source.getnchannels() != 1 or source.getsampwidth() != 2:
            raise ValueError(f'Expected mono 16-bit PCM: {path.name}')
        rate = source.getframerate()
        frames = source.getnframes()
        data = source.readframes(frames)
    if len(data) != frames * 2 or abs(frames / rate - 15) > 0.01:
        raise ValueError(f'Incomplete or unexpected excerpt: {path.name}')
    samples = np.frombuffer(data, dtype='<i2').astype(np.float64) / 32768
    if not np.any(samples):
        raise ValueError(f'Silent excerpt: {path.name}')
    divisor = math.gcd(rate, RATE)
    mono16 = resample_poly(samples, RATE // divisor, rate // divisor)
    return samples, rate, mono16.astype(np.float32)


def pulse_candidates(onsets):
    centered = onsets - onsets.mean()
    autocorrelation = np.correlate(centered, centered, mode='full')[len(centered)-1:]
    if autocorrelation[0] < 1e-10:
        return []
    autocorrelation /= autocorrelation[0]
    peaks, _ = find_peaks(autocorrelation)
    candidates = [int(lag) for lag in peaks
                  if 60 <= 60 * RATE / (HOP * lag) <= 200
                  and autocorrelation[lag] > 0]
    candidates.sort(key=lambda lag: autocorrelation[lag], reverse=True)
    return [{'bpm_candidate': round(60 * RATE / (HOP * lag), 2),
             'autocorrelation': round(float(autocorrelation[lag]), 4)}
            for lag in candidates[:3]]


def measurements(samples, rate, mono16):
    windows = np.lib.stride_tricks.sliding_window_view(mono16, FFT_SIZE)[::HOP]
    magnitude = np.abs(np.fft.rfft(windows * np.hanning(FFT_SIZE), axis=1))
    power = magnitude ** 2
    frequencies = np.fft.rfftfreq(FFT_SIZE, 1 / RATE)
    frame_power = power.sum(axis=1)
    valid = frame_power > max(float(frame_power.max()) * 1e-6, 1e-12)
    centroid = (magnitude @ frequencies) / np.maximum(magnitude.sum(axis=1), 1e-12)
    cumulative = np.cumsum(power, axis=1)
    rolloff = frequencies[(cumulative >= frame_power[:, None] * 0.85).argmax(axis=1)]
    mean_power = power[valid].mean(axis=0)
    denominator = mean_power[(frequencies >= 20) & (frequencies <= 8000)].sum()
    bands = {}
    for name, low, high in [('bass', 20, 250), ('mid', 250, 2000),
                            ('high', 2000, 8000.01)]:
        selected = (frequencies >= low) & (frequencies < high)
        bands[name + '_power_fraction'] = round(float(mean_power[selected].sum()
                                                     / denominator), 5)
    frame_rms = np.sqrt((windows.astype(np.float64) ** 2).mean(axis=1))
    log_spectrum = np.log1p(magnitude * 100)
    flux = np.maximum(np.diff(log_spectrum, axis=0), 0).mean(axis=1)
    flux = np.r_[0, flux]
    rms = float(np.sqrt(np.mean(samples ** 2)))
    peak = float(np.max(np.abs(samples)))
    features = {
        'duration_seconds': round(len(samples) / rate, 4),
        'rms_dbfs': round(20 * math.log10(max(rms, 1e-12)), 3),
        'peak_dbfs': round(20 * math.log10(max(peak, 1e-12)), 3),
        'near_full_scale_fraction': round(float(np.mean(np.abs(samples) >= 0.999)), 6),
        'crest_db': round(20 * math.log10(max(peak, 1e-12) / max(rms, 1e-12)), 3),
        'spectral_centroid_hz': round(float(centroid[valid].mean()), 2),
        'rolloff85_hz': round(float(rolloff[valid].mean()), 2),
        'rms_variation_coefficient': round(float(frame_rms.std() / frame_rms.mean()), 4),
        **bands,
        'pulse_candidates': pulse_candidates(flux),
    }
    # Relative clip-time curves for animation experiments, downsampled to 10 Hz.
    times = (np.arange(len(windows)) * HOP + FFT_SIZE / 2) / RATE
    onset_scale = max(float(np.percentile(flux, 95)), 1e-12)
    series = []
    for start in np.arange(0, len(samples) / rate, 0.1):
        mask = (times >= start) & (times < start + 0.1)
        if np.any(mask):
            series.append({'time_seconds': round(float(start), 2),
                           'rms': round(float(frame_rms[mask].mean()), 5),
                           'onset_relative': round(float(np.clip(flux[mask].mean()
                                                                 / onset_scale, 0, 1)), 5)})
    return features, series


def classify(classifier, samples):
    audio = mp.tasks.components.containers.AudioData.create_from_array(
        samples, sample_rate=RATE)
    results = classifier.classify(audio)
    scores = []
    windows = []
    labels = None
    for result in results:
        categories = sorted(result.classifications[0].categories,
                            key=lambda category: category.index)
        current_labels = [category.category_name for category in categories]
        if labels is not None and current_labels != labels:
            raise ValueError('Inconsistent model label order')
        labels = current_labels
        vector = np.array([category.score for category in categories])
        if len(vector) != 521 or not np.all(np.isfinite(vector)):
            raise ValueError('Expected 521 finite YAMNet scores')
        scores.append(vector)
        strongest = np.argsort(vector)[-8:][::-1]
        windows.append({'timestamp_ms': result.timestamp_ms,
                        'top_predictions': [{'label': labels[i],
                                             'score': round(float(vector[i]), 5)}
                                            for i in strongest]})
    if not scores:
        raise ValueError('Model returned no inference windows')
    matrix = np.stack(scores)
    means = matrix.mean(axis=0)
    coverage = (matrix >= SCORE_THRESHOLD).mean(axis=0)
    strongest = np.argsort(means)[-12:][::-1]
    return {'windows': windows,
            'window_count': len(windows),
            'top_mean_predictions': [{'label': labels[i],
                                      'mean_score': round(float(means[i]), 5),
                                      'fraction_windows_score_ge_0_2': round(float(coverage[i]), 4)}
                                     for i in strongest]}, labels, means, coverage


def report_markdown(report):
    lines = ['# Five-excerpt audio pilot', '',
             'YAMNet predictions and measured acoustic features of the five selected 15-second candidates.', '',
             '## Scope', '',
             'Results describe these excerpts. Listening, recording-edition authenticity and musical-climax '
             'confirmation remain pending. Hug uses a published sample with unknown original song position. '
             'ILLIT uses City Night Remix. Score thresholds below are exploratory settings, not validated labels.', '',
             '## Per-excerpt comparison', '',
             '| Track | RMS dBFS | Spectral centroid Hz | Bass / mid / high power % | Pulse candidate BPM |',
             '| --- | ---: | ---: | --- | --- |']
    for track in report['tracks']:
        f = track['measurements']
        bands = ' / '.join(f"{100*f[key+'_power_fraction']:.1f}" for key in ['bass', 'mid', 'high'])
        pulse = ', '.join(str(p['bpm_candidate']) for p in f['pulse_candidates']) or 'No candidate'
        lines.append(f"| {track['artist']} — {track['track']} | {f['rms_dbfs']:.2f} | "
                     f"{f['spectral_centroid_hz']:.0f} | {bands} | {pulse} |")
    lines += ['', 'Pulse candidates are autocorrelation peaks between 60 and 200 BPM. '
              'Short excerpts and half/double-time ambiguity prevent treating these as verified song tempos.', '',
              '## ML predictions', '']
    for track in report['tracks']:
        predictions = ', '.join(f"{p['label']} ({p['mean_score']:.3f})"
                                for p in track['yamnet']['top_mean_predictions'][:5])
        lines.append(f"- {track['artist']} — {track['track']}: {predictions}.")
    lines += ['', 'Scores are model outputs, not detection accuracy or genre ground truth.', '',
              '## Measured group ranges', '',
              '| Measurement | Median | Minimum | Maximum |',
              '| --- | ---: | ---: | ---: |']
    for name, values in report['group_measurements'].items():
        lines.append(f"| {name} | {values['median']:.3f} | {values['minimum']:.3f} | {values['maximum']:.3f} |")
    lines += ['', 'These are descriptive ranges across five excerpts. Similarity thresholds and '
              'preference or personality interpretations have not been validated.', '',
              '## Shared predictions', '',
              'An event qualifies when its mean score is at least 0.2 and at least half '
              'the inference windows score at least 0.2 in EACH of the five excerpts.', '']
    common = report['shared_model_predictions']
    lines += [f"- {item['label']}, minimum mean score across excerpts {item['minimum_mean_score']:.3f}."
              for item in common] or ['No model event passes this exploratory five-way criterion.']
    lines += ['', '## Visual mapping experiments', '',
              '- Use measured bass power to propose expansion strength, with a user-adjustable mapping.',
              '- Use spectral centroid to propose edge sharpness or light texture.',
              '- Use each excerpt\'s relative onset curve to compare motion timing. Excerpt starts are not beat-aligned.',
              '- Keep pulse candidates per excerpt; a shared tempo has not been established.',
              '- These are authored design proposals. They have not been applied in TouchDesigner.', '',
              '## Reproduction', '',
              'Run `.audio-venv/Scripts/python.exe scripts/analyse_audio_pilot.py` from the project root. '
              'Inputs are hash-checked against `audio/pilot/manifest.json`. The model is local and no '
              'audio is sent to a service. Full model vectors and provenance are in `results.json`.', '',
              'DSP uses mono audio resampled to 16 kHz, 2048-sample Hann frames and 160-sample hops. '
              'Bands are 20–250 Hz, 250–2000 Hz and 2000–8000 Hz. Power fractions are relative to '
              '20–8000 Hz. Original 44.1 kHz samples supply level measurements. Mastering, encoding '
              'and mono conversion affect comparisons.', '',
              'Model documentation: https://developers.google.com/edge/mediapipe/solutions/audio/audio_classifier', '',
              '![Measured audio comparison](comparison.png)', '']
    return '\n'.join(lines)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(INPUT.read_text(encoding='utf-8'))
    if len(manifest['tracks']) != 5:
        raise ValueError('This pilot requires exactly five input tracks')
    options = mp.tasks.audio.AudioClassifierOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(MODEL)), max_results=-1)
    tracks, means, coverages = [], [], []
    with mp.tasks.audio.AudioClassifier.create_from_options(options) as classifier:
        for track in manifest['tracks']:
            samples, rate, mono16 = read_excerpt(track)
            features, series = measurements(samples, rate, mono16)
            inference, labels, mean, coverage = classify(classifier, mono16)
            tracks.append({'archive_identity': track['archive_identity'],
                           'artist': track['artist'], 'track': track['track'],
                           'source_page': track['source_page'],
                           'excerpt': track['highlight_candidate'],
                           'measurements': features, 'time_series': series,
                           'yamnet': inference})
            means.append(mean)
            coverages.append(coverage)
            print(f"Analysed {track['artist']} / {track['track']}", flush=True)
    mean_matrix = np.stack(means)
    coverage_matrix = np.stack(coverages)
    shared = np.flatnonzero((mean_matrix.min(axis=0) >= SCORE_THRESHOLD)
                            & (coverage_matrix.min(axis=0) >= 0.5))
    shared = sorted(shared, key=lambda i: mean_matrix[:, i].min(), reverse=True)
    group_measurements = {}
    for name in ['rms_dbfs', 'spectral_centroid_hz', 'bass_power_fraction',
                 'mid_power_fraction', 'high_power_fraction', 'rms_variation_coefficient']:
        values = np.array([track['measurements'][name] for track in tracks])
        group_measurements[name] = {'median': round(float(np.median(values)), 5),
                                    'minimum': round(float(values.min()), 5),
                                    'maximum': round(float(values.max()), 5)}
    report = {'schema': 'btc-audio-analysis-v1', 'input_manifest': str(INPUT.relative_to(ROOT)),
              'model': {'name': 'YAMNet', 'sha256': hashlib.sha256(MODEL.read_bytes()).hexdigest(),
                        'source': 'https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite',
                        'mediapipe_version': importlib.metadata.version('mediapipe')},
              'scope': 'Five unconfirmed highlight excerpts, not full recordings or albums',
              'analysis_settings': {'sample_rate': RATE, 'fft_size': FFT_SIZE, 'hop_samples': HOP,
                                    'shared_score_threshold': SCORE_THRESHOLD,
                                    'minimum_shared_window_fraction': 0.5},
              'group_measurements': group_measurements,
              'shared_model_predictions': [{'label': labels[i],
                                             'minimum_mean_score': round(float(mean_matrix[:, i].min()), 5),
                                             'minimum_window_fraction': round(float(coverage_matrix[:, i].min()), 4)}
                                            for i in shared],
              'all_model_labels': labels, 'all_mean_scores': mean_matrix.round(6).tolist(),
              'all_window_coverage': coverage_matrix.round(6).tolist(), 'tracks': tracks}
    write_json(OUTPUT / 'results.json', report)
    rows = [{'artist': t['artist'], 'track': t['track'],
             **{k: v for k, v in t['measurements'].items() if k != 'pulse_candidates'}}
            for t in tracks]
    with (OUTPUT / 'features.csv').open('w', newline='', encoding='utf-8-sig') as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (OUTPUT / 'REPORT.md').write_text(report_markdown(report), encoding='utf-8')
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, axes = plt.subplots(1, 2, figsize=(12, 5.2), layout='constrained')
    names = ['Pretty U', 'Magnetic\nCity Night Remix', 'Boom Boom Bass', 'Hug', 'Kiss Kiss Shy Shy']
    bottom = np.zeros(5)
    for band, color in [('bass', '#a83372'), ('mid', '#6572b5'), ('high', '#55b8ad')]:
        values = np.array([t['measurements'][band + '_power_fraction'] for t in tracks]) * 100
        axes[0].barh(names, values, left=bottom, label=band, color=color)
        bottom += values
    axes[0].set(xlabel='Share of measured 20–8000 Hz power (%)', xlim=(0, 100),
                title='Frequency-band power in each excerpt')
    axes[0].legend(loc='upper center', bbox_to_anchor=(0.5, -0.18), ncol=3)
    axes[0].invert_yaxis()
    for name, track in zip(names, tracks):
        series = track['time_series']
        axes[1].plot([p['time_seconds'] for p in series], [p['rms'] for p in series],
                     label=name.replace('\n', ' '), linewidth=1)
    axes[1].set(xlabel='Time within excerpt (seconds)', ylabel='RMS amplitude (0–1)',
                title='Energy changes; starts are not beat-aligned')
    axes[1].legend(fontsize=8, loc='upper center', bbox_to_anchor=(0.5, -0.18), ncol=2)
    fig.savefig(OUTPUT / 'comparison.png', dpi=160)
    plt.close(fig)
    print(json.dumps({'output': str(OUTPUT.relative_to(ROOT)),
                      'shared_predictions': report['shared_model_predictions']}))


if __name__ == '__main__':
    main()
