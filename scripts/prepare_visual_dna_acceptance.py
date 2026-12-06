"""Choose contrasting real archive groups and send through the actual HTTP route."""
from pathlib import Path
import json
from urllib.request import Request,urlopen
import art_explorer_windows as app
import visual_dna as dna

ROOT=Path(__file__).resolve().parents[1]
folder=ROOT/'creative_output/validation/v11_acceptance'
folder.mkdir(parents=True,exist_ok=True)
catalog=app.Catalog()
groups={}
for name,colour in [('warm','#e53935'),('cool','#2864dc')]:
    records=catalog.search({'colour':colour,'tolerance':'25'})['items'][:5]
    covers=[{'dataset':r['dataset'],'id':r['id']} for r in records]
    groups[name]={'covers':covers,'summary':dna.summarize(catalog,covers)['summary']}
(folder/'groups.json').write_text(json.dumps(groups,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({n:{'covers':g['covers'],'edge_density':g['summary']['edge_density'],'palette':[p['hex'] for p in g['summary']['palette']]} for n,g in groups.items()},ensure_ascii=False))
