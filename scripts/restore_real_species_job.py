"""Rebuild the current five-release composition with the Personal Species schema and save v18."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import art_explorer_windows as archive
import visual_dna
from td_mcp_client import Client

old=json.loads((ROOT/'creative_output/requests/6e67798b90344527870d4338f715e8aa.json').read_text(encoding='utf-8'))
covers=[{'dataset':item['dataset'],'id':item['id']} for item in old['sources']]
weights={item['dataset']+'/'+item['id']:item['visual_weight']*100 for item in old['sources']}
catalog=archive.Catalog(ROOT)
result=visual_dna.create(catalog,covers,transport=visual_dna.send_mcp,weights=weights,personalization=old['personalization'])
client=Client();client.initialize()
save=client.request('tools/call',{'name':'execute_code','arguments':{'code':"v=op('/project1/VisualDNA'); v.op('glsl_composition').cook(force=True); project.save(); v.openViewer(); print('BTC_SAVED:'+project.name)"}})
job=json.loads((ROOT/'creative_output/requests'/(result['job_id']+'.json')).read_text(encoding='utf-8'))
print(json.dumps({'job_id':result['job_id'],'project':result['td']['project'],'species':job['species_model']['name'],'morphology':job['species_model']['morphology'],'dominant_artist':job['species_model']['dominant_artist'],'contributors':[{key:item[key] for key in ('artist','title','species','weight')} for item in job['species_model']['contributors']],'save_error':bool(save.get('isError'))},ensure_ascii=False))
