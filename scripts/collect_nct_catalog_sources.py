"""Resolve exact track/artist matches from the provider's public search response."""
from pathlib import Path
from urllib.parse import urlencode
import json
import re
import time
import argparse
from collect_audio_catalog import get

ROOT = Path(__file__).resolve().parents[1]
CANDIDATES = [
    ('1779150243','Last Festival'), ('1841828519','FOCUS'),
    ('1728927806','Super (Workout Remix)'), ('1598730614','Idol'),
    ('1608248892','Dalla Dalla'), ('1608253207','Wannabe'),
    ('1247335504','Cherry Bomb'), ('1751362472',"If I'm S, Can You Be My N?"),
    ('854890642','Oh!'), ('854890807','Run Devil Run'),
    ('1336413292','Tonight'), ('1608247235','Not Shy'),
    ('1723932647','Plot Twist'), ('1754048179','Rough'),
    ('1647830231','Antifragile'), ('1589497186','Rock with You'),
    ('1571363156','Ready to Love'),
]


def normalize(text):
    return ''.join(c for c in text.casefold() if c.isalnum())


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--release',nargs=2,action='append',metavar=('ID','TRACK'))
    parser.add_argument('--output',type=Path,default=ROOT/'audio/catalog/source_candidates_nct_round2.json')
    args = parser.parse_args(argv)
    records = {r['id']:r for p in ROOT.glob('*/metadata.json') for r in json.loads(p.read_text(encoding='utf-8-sig'))}
    result = []
    for ident,title in args.release or CANDIDATES:
        artist = records[ident]['artist']
        entry = {'release_id':ident,'track':title,'sample_urls':[]}
        try:
            page = 'https://www.nhaccuatui.com/search?'+urlencode({'key':title+' '+artist})
            body = get(page).decode('utf-8')
            match = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>',body,re.S)
            if not match:
                raise ValueError('Search response contains no catalog data')
            data = json.loads(match[1])
            def value(reference):
                return data[reference] if type(reference) is int and 0 <= reference < len(data) else None
            songs = [item for item in data if isinstance(item,dict) and 'name' in item and 'artistName' in item and 'key' in item
                     and '/song/' in str(value(item.get('linkShare')))]
            exact = [item for item in songs if normalize(str(value(item['name']))) == normalize(title)
                     and normalize(str(value(item['artistName']))) == normalize(artist)]
            if not exact:
                albums = [item for item in data if isinstance(item,dict) and 'name' in item and 'artistName' in item
                          and '/album/' in str(value(item.get('linkShare')))
                          and normalize(str(value(item['name']))) == normalize(title)
                          and normalize(str(value(item['artistName']))) == normalize(artist)]
                if albums:
                    album_page = value(albums[0]['linkShare'])
                    album_body = get(album_page).decode('utf-8')
                    album_match = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>',album_body,re.S)
                    data = json.loads(album_match[1])
                    exact = [item for item in data if isinstance(item,dict) and 'name' in item and 'artistName' in item
                             and '/song/' in str(value(item.get('linkShare')))
                             and normalize(str(value(item['name']))) == normalize(title)
                             and normalize(str(value(item['artistName']))) == normalize(artist)]
            if not exact:
                raise ValueError('No exact track and artist match in public search results')
            song = exact[0]
            entry.update({'source_page':'https://www.nhaccuatui.com/song/'+value(song['key']),
                          'source_kind':'nct_page','sample_kind':'full_recording',
                          'permission_status':'reuse_permission_unconfirmed',
                          'source_identity_check':'Exact normalized track and artist match in public catalog',
                          'catalog_duration_seconds':value(song.get('duration'))})
            print('FOUND / '+artist+' / '+title,flush=True)
        except Exception as error:
            entry['error'] = str(error)
            print('UNRESOLVED / '+artist+' / '+title+' / '+str(error),flush=True)
        result.append(entry)
        time.sleep(1)
    output = args.output
    output.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')


if __name__ == '__main__':
    main()
