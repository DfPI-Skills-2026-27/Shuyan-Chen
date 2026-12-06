"""Find published short audio samples for releases already in the archive."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote
import json
import re
import html

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT/'audio/catalog'
CANDIDATES = [
 ('1555389971','Cheer Up','Cheer_Up_(song)'),
 ('1555401119','TT','TT_(song)'),
 ('1555393686','Signal','Signal_(Twice_song)'),
 ('1555401291','Like Ooh-Ahh','Like_Ooh-Ahh'),
 ('1555390082','What Is Love?','What_Is_Love?_(Twice_song)'),
 ('1315917456','Whistle','Whistle_(Blackpink_song)'),
 ('1313151079','Playing with Fire','Playing_with_Fire_(Blackpink_song)'),
 ('1251249729',"As If It’s Your Last",'As_If_It%27s_Your_Last'),
 ('1551479990','Ddu-Du Ddu-Du','Ddu-Du_Ddu-Du'),
 ('854908236','Growl','Growl_(song)'),
 ('409076726','Good Day','Good_Day_(IU_song)'),
 ('1438614238','Bbibbi','Bbibbi'),
 ('446059802','I Am the Best','I_Am_the_Best'),
 ('854891682','Lucifer','Lucifer_(Shinee_song)'),
 ('1337452970','Fantastic Baby','Fantastic_Baby'),
 ('977068452','Ice Cream Cake','Ice_Cream_Cake_(song)'),
 ('1037732950','Dumb Dumb','Dumb_Dumb_(Red_Velvet_song)'),
 ('1341259280','Bad Boy','Bad_Boy_(Red_Velvet_song)'),
 ('1421648323','Power Up','Power_Up_(song)'),
 ('1540251303','Black Mamba','Black_Mamba_(song)'),
 ('1567326687','Next Level','Next_Level_(Aespa_song)'),
 ('1616804151','Love Dive','Love_Dive'),
 ('1639416895','After Like','After_Like'),
 ('1657231957','Ditto','Ditto_(song)'),
 ('1659513441','OMG','OMG_(NewJeans_song)'),
 ('1635469682','Attention','Attention_(NewJeans_song)'),
 ('1598660934','Fake Love','Fake_Love_(BTS_song)'),
 ('1598730614','Idol','Idol_(BTS_song)'),
]


def get(url):
    request = Request(url,headers={'User-Agent':'BeyondTheCoverCourseProject/1.0 (local audio research)'})
    with urlopen(request,timeout=35) as response:
        return response.read()


def find_sample(candidate):
    ident, track, slug = candidate
    page = 'https://en.wikipedia.org/wiki/'+quote(slug,safe='_%()?')
    try:
        body = get(page).decode('utf-8')
        urls = re.findall(r'(?:src|href)=["\']([^"\']+\.(?:ogg|oga|mp3|wav)(?:\?[^"\']*)?)["\']',body)
        urls = [html.unescape(u) for u in urls if 'upload.wikimedia.org' in u]
        urls = list(dict.fromkeys('https:'+u if u.startswith('//') else u for u in urls))
        return {'release_id':ident,'track':track,'source_page':page,'sample_urls':urls}
    except Exception as error:
        return {'release_id':ident,'track':track,'source_page':page,'error':str(error)}


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(find_sample,CANDIDATES))
    (OUTPUT/'source_candidates.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    for result in results:
        print(result['release_id'],result['track'],len(result.get('sample_urls',[])),result.get('error',''))
