import sys,urllib.request,urllib.parse,json,pathlib,time,concurrent.futures,hashlib,io,colorsys,csv
from PIL import Image
ROOT=pathlib.Path(__file__).parent
artists=['RIIZE','TWS','ITZY','SEVENTEEN','Hearts2Hearts','BTS','EXO','SHINee','Girls’ Generation','Super Junior','BIGBANG','2NE1','TWICE','Red Velvet','BLACKPINK','NCT 127','NCT DREAM','NCT U','Stray Kids','ATEEZ','MONSTA X','GOT7','BTOB','VIXX','INFINITE','BEAST','Highlight','Apink','AOA','EXID','Girl’s Day','SISTAR','miss A','f(x)','Wonder Girls','KARA','T-ARA','4Minute','Brown Eyed Girls','IU','Taeyeon','G-DRAGON','Taeyang','BoA','TVXQ!','JYJ','2PM','2AM','CNBLUE','FTISLAND','B1A4','Block B','B.A.P','WINNER','iKON','GFRIEND','Lovelyz','OH MY GIRL','MAMAMOO','WJSN','Dreamcatcher','PENTAGON','ASTRO','SF9','VICTON','ONF','THE BOYZ','Wanna One','NU’EST','TXT','TOMORROW X TOGETHER','ENHYPEN','aespa','IVE','LE SSERAFIM','NewJeans','NMIXX','STAYC','KISS OF LIFE','ZEROBASEONE','BOYNEXTDOOR','ILLIT','BABYMONSTER','tripleS','(G)I-DLE','CLC','PRISTIN','Weki Meki','Chungha','Sunmi','HyunA','Eric Nam','B.A.P','U-KISS','TEEN TOP','MBLAQ','Rainbow','Nine Muses','Dalshabet','Orange Caramel','After School','Secret','SS501','ZE:A']
cache=ROOT/'api';cache.mkdir(exist_ok=True)
def search(artist):
 f=cache/(hashlib.md5(artist.encode()).hexdigest()+'.json')
 if f.exists():return artist,json.loads(f.read_text())
 if '--refresh' not in sys.argv:return artist,[]
 try:
  url='https://itunes.apple.com/search?'+urllib.parse.urlencode(dict(term=artist,entity='album',limit=200,country='us'))
  data=json.load(urllib.request.urlopen(url,timeout=35))['results'];f.write_text(json.dumps(data));return artist,data
 except Exception as e:print('SEARCH_FAILED',artist,str(e),flush=True);return artist,[]
# Exact artist matching, with explicit spelling aliases only.
def norm(s):return ''.join(c.lower() for c in s if c.isalnum())
aliases={'Girls’ Generation':['Girls Generation'],'Girl’s Day':['Girls Day'],'NU’EST':['NUEST'],'TVXQ!':['TVXQ'],'(G)I-DLE':['GIDLE','i-dle'],'TXT':['TOMORROW X TOGETHER']}
records={}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for artist,items in pool.map(search,artists):
  valid={norm(artist),*[norm(x) for x in aliases.get(artist,[])]}
  matched=[a for a in items if norm(a.get('artistName','')) in valid]
  ids={}
  for a in matched:
   aid=a.get('artistId');ids[aid]=ids.get(aid,0)+(10 if a.get('primaryGenreName')=='K-Pop' else 0)
  selected_id=max(ids,key=ids.get) if ids and max(ids.values())>0 else None
  for a in items:
   if norm(a.get('artistName','')) not in valid or a.get('artistId')!=selected_id:continue
   date=a.get('releaseDate','')[:10]
   if not '2010-01-01'<=date<='2026-11-03':continue
   id=str(a['collectionId']);records[id]=dict(id=id,artist_id=a.get('artistId'),genre=a.get('primaryGenreName'),artist=a['artistName'],name=a['collectionName'],date=date,source=a['collectionViewUrl'],image_source=a['artworkUrl100'].replace('100x100bb','600x600bb'),dataset='A_2010-2017' if date<'2018-01-01' else 'B_2018-2026')
  print('SEARCH',artist,len(records),flush=True)
(ROOT/'candidates.json').write_text(json.dumps(list(records.values()),ensure_ascii=False,indent=2))
print('CANDIDATES', {g:sum(a['dataset']==g for a in records.values()) for g in ['A_2010-2017','B_2018-2026']},flush=True)
