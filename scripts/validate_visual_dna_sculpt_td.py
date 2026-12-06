"""Actual TD state-machine and GPU-output acceptance; run inside v12."""
from pathlib import Path
import json
import numpy as np
import math
c=op('/project1/VisualDNA');m=c.op('controller').module
p=Path(project.folder)/'creative_output/validation/v12_sculpt';p.mkdir(parents=True,exist_ok=True)
original=m.job();assert original is not None
c.store('sculpt_acceptance_original_job',original['job_id'])
def frame(name):
    m.render_phase(0)
    top=c.op('null_output');a=top.numpyArray(delayed=False).copy();top.save(str(p/(name+'.png')))
    return a
m.reset();base=frame('baseline')
m.pointer_step(.6,.6,False,True);m.pointer_step(.6,.6,True,True);m.pointer_step(.72,.65,True,True)
shaped=frame('local_pull');grid=[xy[:] for xy in m.sculpt_grid()]
m.pointer_step(.72,.65,False,True);released=frame('released')
report={'project':project.name,'job_id':original['job_id'],'drag_changes_pixels':bool(not np.array_equal(base,shaped)),
        'release_retains_exact_pixels':bool(np.array_equal(shaped,released)),
        'locality_unchanged_pixel_fraction':float(np.all(base==shaped,axis=2).mean()),
        'footer_exact':bool(np.array_equal(base[:260],shaped[:260])),
        'max_node_displacement':max(math.hypot(*xy) for xy in grid)}
m.pointer_step(.5,.7,True,True);m.pointer_step(.57,.75,True,True)
m.pointer_step(1.3,.8,True,False);edge=[xy[:] for xy in m.sculpt_grid()]
m.pointer_step(.2,.8,True,True)
report['leave_releases_and_held_reentry_does_not_drag']=m._drag is None and edge==m.sculpt_grid()
m.pointer_step(.2,.8,False,True)
record=m.sculpt_math().record(m.sculpt_grid());before=frame('before_record')
m.clear_sculpt();m.restore_sculpt(json.loads(json.dumps(record)));after=frame('record_replay')
report['record_restores_exact_pixels']=bool(np.array_equal(before,after))
m.reset();reset=frame('reset');report['reset_clears_shape_and_exact_baseline']=m.sculpt_grid()==m.sculpt_math().empty_grid() and bool(np.array_equal(base,reset))
for k in ('colour','structure','motion'):
    m.restore_sculpt(record);c.op(k+'_slider').par.value0=0;low=frame(k+'_0')
    c.op(k+'_slider').par.value0=1;high=frame(k+'_1')
    report[k+'_still_changes_shaped_output']=bool(not np.array_equal(low,high))
    m.reset()
m.restore_sculpt(record);m.render_phase(None)
report['errors']=c.errors(recurse=True)
(p/'gpu_and_pointer.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
(p/'shape_record.json').write_text(json.dumps(record,indent=2),encoding='utf-8')
print(json.dumps(report))
