"""Match missing archive releases to their official Apple audio previews."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
from urllib.parse import urlencode

from collect_audio_catalog import get
from analyse_audio_pilot import write_json

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--target', type=int, default=100)
    args = parser.parse_args()
    report = json.loads((ROOT/'analysis/audio_catalog/results.json').read_text(encoding='utf-8'))
    ready = {track['archive_identity'] for track in report['tracks']}
    counts = Counter(track['artist'].casefold() for track in report['tracks'])
    records = [record for path in ROOT.glob('*/metadata.json')
               for record in json.loads(path.read_text(encoding='utf-8-sig'))
               if record['dataset']+'/'+record['id'] not in ready]
    ordered = []
    while records:
        record = min(records, key=lambda item: (counts[item['artist'].casefold()], item['artist'].casefold(), item['date'], item['id']))
        ordered.append(record)
        counts[record['artist'].casefold()] += 1
        records.remove(record)
    needed = max(0, args.target-len(ready))
    candidates, skipped = [], []
    output = ROOT/'audio/catalog/official_expansion_candidates.json'
    for start in range(0, len(ordered), 16):
        if len(candidates) >= needed+12:
            break
        batch = ordered[start:start+16]
        query = urlencode({'id':','.join(record['id'] for record in batch),
                           'entity':'song', 'country':'us', 'limit':200})
        data = json.loads(get('https://itunes.apple.com/lookup?'+query))
        songs = [item for item in data['results'] if item.get('kind') == 'song' and item.get('previewUrl')]
        for record in batch:
            matching = [song for song in songs
                        if str(song.get('collectionId')) == record['id']
                        and (str(song.get('artistId')) == str(record['artist_id']) or song.get('artistName','').casefold() == record['artist'].casefold())
                        and song.get('trackTimeMillis', 0) >= 120000
                        and not re.search(r'\b(intro|outro|instrumental|karaoke|acapella|a cappella)\b', song['trackName'], re.I)]
            if not matching:
                skipped.append({'release_id':record['id'], 'reason':'No matching vocal preview in the official US album listing'})
                continue
            song = matching[0]
            candidates.append({'release_id':record['id'], 'track':song['trackName'],
                'source_page':song['trackViewUrl'], 'sample_urls':[song['previewUrl']],
                'sample_format':'aac', 'sample_kind':'published_preview',
                'catalog_duration_seconds':song['trackTimeMillis']/1000,
                'source_identity_check':'Official Apple collectionId matches archive release ID; track artist matches archive artist',
                'permission_status':'official_preview_reuse_permission_unconfirmed'})
        write_json(output, candidates)
        write_json(ROOT/'audio/catalog/official_expansion_skipped.json', skipped)
        print('OFFICIAL CANDIDATES '+str(len(candidates)), flush=True)
    print(json.dumps({'candidates':len(candidates), 'skipped':len(skipped), 'target':args.target}))


if __name__ == '__main__':
    main()
