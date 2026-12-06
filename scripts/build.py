import json,pathlib,urllib.request,concurrent.futures,hashlib,io,colorsys,csv,collections,zipfile,shutil
from PIL import Image
R=pathlib.Path(__file__).parent
rows=json.loads((R/'candidates.json').read_text());pool={g:[] for g in ['A_2010-2017','B_2018-2026']}
# Round-robin artists to avoid a few large discographies dominating each group.
for g in pool:
 by=collections.defaultdict(list)
 for a in rows:
  if a['dataset']==g:by[a['artist']].append(a)
 for v in by.values():v.sort(key=lambda a:a['date'])
 for i in range(max(map(len,by.values()),default=0)):
  for v in by.values():
   if i<len(v):pool[g].append(v[i])
seen_hash={};seen_visual={};accepted=[];rejected=[]
for group,candidates in pool.items():
 out=R/group;(out/'images').mkdir(parents=True,exist_ok=True);n=0
 def download(a):
  f=out/'images'/(a['id']+'.jpg')
  try:
   if f.exists():b=f.read_bytes()
   else:raise ValueError('not_cached_network_unavailable')
   im=Image.open(io.BytesIO(b)).convert('RGB');im.load()
   if min(im.size)<200:raise ValueError('too small')
   buf=io.BytesIO();im.save(buf,format='JPEG',quality=88);b=buf.getvalue()
   sha=hashlib.sha256(im.tobytes()).hexdigest();thumb=im.resize((16,16)).quantize(colors=16).convert('RGB');visual=hashlib.sha256(thumb.tobytes()).hexdigest()
   pal=[c for count,c in sorted(im.resize((80,80)).quantize(colors=5).convert('RGB').getcolors(6400),reverse=True)[:5]];cols=[]
   for rgb in pal:
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in rgb]);h*=360
    c='neutral' if s<.18 or v<.16 else ('red' if h<18 or h>=345 else 'orange' if h<45 else 'yellow' if h<70 else 'green' if h<165 else 'blue' if h<255 else 'purple' if h<290 else 'pink')
    if c not in cols:cols.append(c)
   return a,f,b,sha,visual,pal,cols
  except Exception as e:return a,None,str(e)
 with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
  for start in range(0,len(candidates),80):
   for result in ex.map(download,candidates[start:start+80]):
    a=result[0]
    if n>=320:break
    if result[1] is None:rejected.append(dict(id=a['id'],reason='download_or_decode_failure',detail=result[2]));continue
    a,f,b,sha,visual,pal,cols=result
    if sha in seen_hash or visual in seen_visual:
     rejected.append(dict(id=a['id'],reason='duplicate_artwork',duplicate_of=seen_hash.get(sha,seen_visual.get(visual))));continue
    seen_hash[sha]=a['id'];seen_visual[visual]=a['id'];f.write_bytes(b);a.update(image='images/'+f.name,pixel_sha256=sha,visual_signature=visual,width=400,height=400,palette=['#%02x%02x%02x'%c for c in pal],colors=cols,year=a['date'][:4]);accepted.append(a);n+=1
   print(group,n,'accepted',flush=True)
   if n>=320:break
 (out/'metadata.json').write_text(json.dumps([a for a in accepted if a['dataset']==group],ensure_ascii=False,indent=2))
 fields=['id','artist','name','date','dataset','image','source','image_source','pixel_sha256','palette','colors']
 with (out/'metadata.csv').open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');w.writeheader();w.writerows([a for a in accepted if a['dataset']==group])
 counts=collections.Counter(a['artist'] for a in accepted if a['dataset']==group);(out/'artist_counts.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2))
 # Preserve honest partial groups when network access is unavailable.
(R/'rejections.json').write_text(json.dumps(rejected,ensure_ascii=False,indent=2));(R/'accepted.json').write_text(json.dumps(accepted,ensure_ascii=False));print('COMPLETE',len(accepted),flush=True)
