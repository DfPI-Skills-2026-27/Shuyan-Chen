"""Actual GPU-output acceptance. Run inside TD with a real five-cover job loaded."""
from pathlib import Path
import json
import hashlib
import uuid
import numpy as np

c=op('/project1/VisualDNA');runtime=c.op('controller').module
assert runtime.job() is not None
folder=Path(project.folder)/'creative_output/validation'/('gpu_'+uuid.uuid4().hex[:10]);folder.mkdir(parents=True)

def frame(name,phase=0):
    runtime.render_phase(phase)
    top=c.op('null_output');pixels=top.numpyArray(delayed=False).copy()
    top.save(str(folder/(name+'.png')))
    return pixels

runtime.reset()
baseline=frame('baseline')
repeat=frame('repeat')
results={'project':project.name,'job_id':runtime.job()['job_id'],'same_frame_exact':bool(np.array_equal(baseline,repeat)),'resolution':[baseline.shape[1],baseline.shape[0]],'changes':{}}
for control in ('colour','structure','motion'):
    runtime.reset();c.op(control+'_slider').par.value0=0
    low=frame(control+'_0')
    c.op(control+'_slider').par.value0=1
    high=frame(control+'_1')
    results['changes'][control]={'mean_absolute_pixel_difference':float(np.mean(np.abs(high-low))),'changed':bool(not np.array_equal(low,high))}
runtime.reset();a=frame('phase_0',0);b=frame('phase_1',1)
results['animation_phase_changes_output']=bool(not np.array_equal(a,b))
c.op('title_input').par.text='NIGHT SIGNAL';c.op('artist_input').par.text='BTC STUDIO'
named=frame('named',0)
results['typography_changes_output']=bool(not np.array_equal(a,named))
runtime.reset();reset=frame('reset',0)
results['reset_reproduces_baseline']=bool(np.array_equal(baseline,reset))
results['baseline_sha256']=hashlib.sha256(baseline.tobytes()).hexdigest()
results['folder']=str(folder)
(folder/'validation.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
runtime.render_phase(None)
print(json.dumps(results,indent=2))
