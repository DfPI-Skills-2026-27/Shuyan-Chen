"""Restore the exact TouchDesigner state captured by load_species_contrast_td.py."""
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from td_mcp_client import Client

client=Client();client.initialize()
report=client.execute_json("""import json
v=op('/project1/VisualDNA');m=v.op('controller').module;c=v.fetch('species_contrast_checkpoint',None)
if not c: raise RuntimeError('Species contrast checkpoint is missing.')
v.store('visual_dna_job',c['job']);m.apply_job_features(c['job'])
for key in ('colour','structure','motion'):v.op(key+'_slider').par.value0=c['values'][key]
v.op('title_input').par.text=c['values']['title'];v.op('artist_input').par.text=c['values']['artist']
m.set_sculpt(c['sculpt']);v.store('bubbles_enabled',c['bubbles']);m.show_sources();m.apply_uniforms();v.op('null_output').cook(force=True)
print('BTC_RESULT:'+__import__('base64').b64encode(json.dumps({'ok':True,'job':m.job()['job_id'],'project':project.name,'errors':v.errors(recurse=True)}).encode()).decode())
""")
print(json.dumps(report,ensure_ascii=False))
