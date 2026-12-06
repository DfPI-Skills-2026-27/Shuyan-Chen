"""Checkpoint the live TD state, then load a contrasting five-lineage species for visual QA."""
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from art_explorer_windows import Catalog
import visual_dna
from td_mcp_client import Client

root=Path(__file__).resolve().parents[1]
client=Client();client.initialize()
client.execute_json("""import json
v=op('/project1/VisualDNA');m=v.op('controller').module
checkpoint={'job':m.job(),'values':m.values(),'sculpt':m.sculpt_grid(),'bubbles':v.fetch('bubbles_enabled',True)}
v.store('species_contrast_checkpoint',json.loads(json.dumps(checkpoint)))
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'ok':True,'job':checkpoint['job']['job_id']}).encode()).decode())
""")
covers=[{'dataset':'B_2018-2026','id':'1540251303'},{'dataset':'A_2010-2017','id':'999644771'},
        {'dataset':'B_2018-2026','id':'1714344692'},{'dataset':'B_2018-2026','id':'1841828519'},
        {'dataset':'B_2018-2026','id':'1381846444'}]
result=visual_dna.create(Catalog(root),covers,transport=visual_dna.send_mcp)
job=json.loads((root/'creative_output/requests'/(result['job_id']+'.json')).read_text(encoding='utf-8'))
print(json.dumps({'job_id':result['job_id'],'name':job['species_model']['name'],'topology':job['species_model']['topology_code'],
                  'variant':job['species_model']['visual_variant']},ensure_ascii=False))
