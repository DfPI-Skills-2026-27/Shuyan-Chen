"""Compare the current weighted species with a deliberately different five-lineage specimen."""
import json
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from art_explorer_windows import Catalog
import visual_dna

root=Path(__file__).resolve().parents[1]
current_path=root/'creative_output/requests/593a81dcbe844fb4bcf0c1b109ee068d.json'
current=json.loads(current_path.read_text(encoding='utf-8'))
current_covers=[{'dataset':item['dataset'],'id':item['id']} for item in current['sources']]
current_weights={item['dataset']+'/'+item['id']:float(item['visual_weight'])*100 for item in current['sources']}
alternative=[
    {'dataset':'B_2018-2026','id':'1540251303'}, # aespa / Black Mamba
    {'dataset':'A_2010-2017','id':'999644771'},  # SEVENTEEN / 17 CARAT
    {'dataset':'B_2018-2026','id':'1714344692'}, # RIIZE / Get A Guitar
    {'dataset':'B_2018-2026','id':'1841828519'}, # Hearts2Hearts / FOCUS
    {'dataset':'B_2018-2026','id':'1381846444'}, # NCT 127 / Chain
]
catalog=Catalog(root)
a=visual_dna.summarize(catalog,current_covers,current_weights)
b=visual_dna.summarize(catalog,alternative)
av=a['species_model'];bv=b['species_model']
report={
    'current':{'name':av['name'],'topology':av['topology_code'],'variant':av['visual_variant'],
               'artists':[item['artist'] for item in av['contributors']],
               'roles':{item['role']:item['artist'] for item in av['functional_roles']}},
    'alternative':{'name':bv['name'],'topology':bv['topology_code'],'variant':bv['visual_variant'],
                   'artists':[item['artist'] for item in bv['contributors']],
                   'roles':{item['role']:item['artist'] for item in bv['functional_roles']}},
    'parameter_l1':round(sum(abs(x-y) for x,y in zip(av['parameter_vector'],bv['parameter_vector'])),6),
    'different_topology':av['topology_code']!=bv['topology_code'],
    'different_fingerprint':av['fingerprint']!=bv['fingerprint'],
}
print(json.dumps(report,ensure_ascii=False,indent=2))
