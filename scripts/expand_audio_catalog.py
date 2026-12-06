"""Acquire published short samples and run the existing local analysis pipeline."""
from pathlib import Path
from urllib.parse import unquote, urlsplit, quote
import io
import json
import hashlib
import math
import wave
import time
import argparse
import re
import html
import sys
from datetime import datetime, timezone
from urllib.error import HTTPError
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import mediapipe as mp
from collect_audio_catalog import get
from analyse_audio_pilot import measurements, classify, MODEL, RATE, write_json

ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = ROOT/'audio/catalog'
OUT = ROOT/'analysis/audio_catalog'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--target',type=int,default=30)
    parser.add_argument('--candidates',type=Path,default=DIRECTORY/'source_candidates.json')
    parser.add_argument('--delay',type=float,default=5.0,
                        help='Seconds to wait between preview downloads (default: 5)')
    args = parser.parse_args()
    if args.target < 1:
        parser.error('--target must be positive')
    if args.delay < 0:
        parser.error('--delay must be zero or positive')
    DIRECTORY.mkdir(parents=True,exist_ok=True)
    OUT.mkdir(parents=True,exist_ok=True)
    records = {r['id']:r for p in ROOT.glob('*/metadata.json')
               for r in json.loads(p.read_text(encoding='utf-8-sig'))}
    candidates = json.loads(args.candidates.read_text(encoding='utf-8'))
    report_path = OUT/'results.json'
    report = json.loads((report_path if report_path.exists() else ROOT/'analysis/audio_pilot/results.json').read_text(encoding='utf-8'))
    tracks = report['tracks']
    for track in tracks[:5]:
        track['audio_directory'] = 'pilot'
        track['permission_status'] = 'reuse_permission_unconfirmed'
        track['representation'] = 'one_excerpt_from_one_track'
        track['release_title'] = records[track['archive_identity'].split('/')[1]]['name']
    initial_count = len(tracks)
    manifest = [{key:value for key,value in track.items() if key not in ('measurements','time_series','yamnet')}
                for track in tracks if track.get('audio_directory') == 'catalog']
    failures = []
    def checkpoint():
        report['tracks'] = tracks
        report['scope'] = 'Local research catalog; one approximately 15-second representative excerpt per release; reuse permissions unconfirmed'
        report['catalog_count'] = len(tracks)
        for key in ('group_measurements','shared_model_predictions','all_mean_scores','all_window_coverage','pilot_group_only'):
            report.pop(key,None)
        report['group_aggregation'] = 'Computed from the five selected catalog entries in TouchDesigner'
        write_json(OUT/'results.json',report)
        write_json(DIRECTORY/'manifest.json',{'checked_on':datetime.now(timezone.utc).date().isoformat(),'added_tracks':manifest,'failures':failures})
    options = mp.tasks.audio.AudioClassifierOptions(base_options=mp.tasks.BaseOptions(model_asset_path=str(MODEL)),max_results=-1)
    with mp.tasks.audio.AudioClassifier.create_from_options(options) as classifier:
        for candidate in candidates:
            if len(tracks) >= args.target:
                break
            if not candidate.get('sample_urls') and candidate.get('source_kind') != 'nct_page':
                continue
            record = records[candidate['release_id']]
            if any(t['archive_identity'].endswith('/'+candidate['release_id']) for t in tracks):
                continue
            try:
                if candidate.get('source_kind') == 'nct_page':
                    page = get(candidate['source_page']).decode('utf-8')
                    if candidate['track'].casefold() not in html.unescape(page).casefold():
                        raise ValueError('Source page does not identify the requested track')
                    links = [html.unescape(url) for url in re.findall(r'https?[^"<>\s]+\.mp3\?[^"<>\s]+',page)
                             if 'download=true' in url and '_hq' not in url]
                    if not links:
                        raise ValueError('Source page provides no normal-quality public download')
                    sample_url = links[0]
                else:
                    sample_url = candidate['sample_urls'][0]
                time.sleep(args.delay)
                try:
                    raw = get(sample_url)
                except HTTPError as error:
                    if error.code != 429:
                        raise
                    delay = max(60,int(error.headers.get('Retry-After','60')))
                    print(f'Server rate limit; waiting {delay} seconds before one retry',flush=True)
                    time.sleep(delay)
                    raw = get(sample_url)
                if candidate.get('sample_format') == 'aac':
                    import av
                    with av.open(io.BytesIO(raw)) as source:
                        frames = list(source.decode(audio=0))
                    rate = frames[0].sample_rate
                    mono = np.concatenate([frame.to_ndarray().mean(axis=0) for frame in frames]).astype(np.float64)
                else:
                    decoded, rate = sf.read(io.BytesIO(raw),dtype='float64',always_2d=True)
                    mono = decoded.mean(axis=1)
                duration = len(mono)/rate
                declared_duration = candidate.get('catalog_duration_seconds')
                if candidate.get('sample_kind') == 'full_recording' and isinstance(declared_duration,(int,float)):
                    if abs(duration-declared_duration) > max(2,declared_duration*.02):
                        raise ValueError('Decoded duration does not match the identified catalog recording')
                if duration < 10:
                    raise ValueError(f'Published sample is only {duration:.2f} seconds')
                # Choose sustained energy within the published sample, with no intro assumption.
                count = min(rate*15,len(mono))
                full_recording = candidate.get('sample_kind') == 'full_recording'
                first = max(rate*45,int(len(mono)*.35)) if full_recording else 0
                last = min(len(mono)-count,int(len(mono)*.88)-count) if full_recording else len(mono)-count
                offsets = range(first,last+1,max(1,rate//2))
                if not offsets:
                    raise ValueError('Source too short for the requested excerpt selection range')
                def score(start):
                    section = mono[start:start+count]
                    chunks = section[:len(section)//(rate//10)*(rate//10)].reshape(-1,rate//10)
                    energy = np.sqrt(np.mean(chunks**2,axis=1))
                    return float(energy.mean()-.35*energy.std())
                start = max(offsets,key=score)
                samples = np.clip(mono[start:start+count],-1,32767/32768)
                name = 'release_'+record['id']+'_15s.wav'
                path = DIRECTORY/name
                with wave.open(str(path),'wb') as target:
                    target.setnchannels(1)
                    target.setsampwidth(2)
                    target.setframerate(rate)
                    target.writeframes(np.rint(samples*32768).astype('<i2').tobytes())
                # Analyse the saved PCM values, matching the exact preview bytes.
                samples = np.rint(samples*32768).astype('<i2').astype(np.float64)/32768
                divisor = math.gcd(rate,RATE)
                mono16 = resample_poly(samples,RATE//divisor,rate//divisor).astype(np.float32)
                features,series = measurements(samples,rate,mono16)
                inference,_,_,_ = classify(classifier,mono16)
                filename = unquote(urlsplit(sample_url).path.split('/')[-2])
                file_page = 'https://en.wikipedia.org/wiki/File:'+quote(filename) if 'wikimedia.org' in sample_url else candidate['source_page']
                public_audio_url = urlsplit(sample_url)._replace(query='',fragment='').geturl()
                entry = {'archive_identity':record['dataset']+'/'+record['id'],
                         'artist':record['artist'],'track':candidate['track'], 'release_title':record['name'],
                         'source_page':candidate['source_page'],'source_file_page':file_page,
                         'source_audio_url':public_audio_url,'audio_directory':'catalog',
                         'source_identity_check':candidate.get('source_identity_check','Published article sample; exact recording edition unconfirmed'),
                         'source_catalog_duration_seconds':declared_duration,
                         'permission_status':candidate.get('permission_status','published_non_free_sample_reuse_permission_unconfirmed'),
                         'representation':'one_excerpt_from_one_track',
                         'excerpt':{'file':name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),
                                    'duration_seconds':round(len(samples)/rate,3),'sample_rate':rate,
                                    'source_offset_seconds':round(start/rate,3),
                                    'source_offset_basis':'source recording' if full_recording else 'published sample; original recording position unknown',
                                    'selection_method':'highest sustained energy in 35-88% of recording, starting after 45 seconds' if full_recording else 'highest sustained energy within the published short sample',
                                    'listening_verified':False,'musical_climax_verified':False,
                                    'recording_edition_verified':False},
                         'measurements':features,'time_series':series,'yamnet':inference}
                tracks.append(entry)
                manifest.append({key:value for key,value in entry.items() if key not in ('measurements','time_series','yamnet')})
                checkpoint()
                print(f"READY {len(tracks)} / {record['artist']} / {candidate['track']}",flush=True)
            except Exception as error:
                failures.append({'release_id':candidate['release_id'],'track':candidate['track'],'error':str(error)})
                print(f"SKIP {candidate['track']} / {error}",flush=True)
    checkpoint()
    print(json.dumps({'catalog_count':len(tracks),'new_tracks':len(tracks)-initial_count,'failures':len(failures)}))


if __name__ == '__main__':
    import msvcrt
    sys.stdout.reconfigure(encoding='utf-8')
    DIRECTORY.mkdir(parents=True,exist_ok=True)
    with (DIRECTORY/'.collection.lock').open('a+b') as lock:
        if lock.tell() == 0:
            lock.write(b'0')
            lock.flush()
        lock.seek(0)
        msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        main()
