"""Run inside TD: actual GPU pixels, control isolation and reset acceptance."""
from pathlib import Path
import json
import numpy as np
c=op('/project1/VisualDNA');runtime=c.op('controller').module
folder=Path(project.folder)/'creative_output/validation/v11_acceptance'
folder.mkdir(parents=True,exist_ok=True)
assert runtime.job() is not None
def frame(name,phase=0):
    runtime.render_phase(phase)
    top=c.op('null_output');a=top.numpyArray(delayed=False).copy()
    top.save(str(folder/(name+'.png')))
    return a
runtime.reset();base=frame('default');repeat=frame('default_repeat')
report={'project':project.name,'job_id':runtime.job()['job_id'],'source_ids':[(s['dataset'],s['id']) for s in runtime.job()['sources']],
        'same_input_exact':bool(np.array_equal(base,repeat)),'resolution':[base.shape[1],base.shape[0]],'controls':{}}
for key in ('colour','structure','motion'):
    runtime.reset();c.op(key+'_slider').par.value0=0;a=frame(key+'_0')
    c.op(key+'_slider').par.value0=1;b=frame(key+'_1')
    report['controls'][key]={'changed':bool(not np.array_equal(a,b)),'mean_difference':float(np.abs(a-b).mean())}
runtime.reset();a=frame('phase_0',0);b=frame('phase_1',1)
report['animation_changes_pixels']=bool(not np.array_equal(a,b))
c.op('title_input').par.text='COLOUR MEMORY';c.op('artist_input').par.text='BEYOND STUDIO'
named=frame('named');report['text_changes_footer']=bool(not np.array_equal(named[:300],a[:300]))
runtime.reset();again=frame('reset');report['reset_exact']=bool(np.array_equal(base,again));report['reset_values']=runtime.values()
runtime.render_phase(None);c.op('motion_slider').par.value0=0
(folder/'gpu_acceptance.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
