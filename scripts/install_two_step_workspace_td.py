"""Two-step workspace using the existing interactive VisualDNA component."""
from pathlib import Path
import json

root = Path(project.folder)
if project.name != 'BEYOND_THE_COVER_interaction_v17.toe':
    raise RuntimeError('Open the current v17 working project')
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
original = json.loads(json.dumps({'controls':v.op('controller').module.values(), 'sculpt':v.op('controller').module.sculpt_grid()}))
c.store('two_step_original',original)
c.par.w = 1280
c.par.h = 920
v.par.w = 1180
v.par.h = 820
live = c.op('interactive_work')
for key,value in {'x':50,'y':60,'w':1180,'h':820,'layer':8}.items():
    setattr(live.par,key,value)
controls = ['title_label','artist_label','title_input','artist_input','reset_button','export_button','status_label','sculpt_hint'] + [k+s for k in ('colour','structure','motion') for s in ('_label','_slider','_help')]
for name in controls:
    v.op(name).par.x = 780
v.op('export_button').par.x = 904
v.op('status_label').par.y = 50
v.op('status_label').par.h = 70
v.op('heading').par.w = 1120
v.op('subtitle').par.w = 1120
notes = ['dna_heading','dna_headline','dna_reading','dna_secondary','dna_secondary_label','dna_source_heading']
notes += ['dna_keyword_'+str(i) for i in range(3)]
notes += [prefix+str(i) for i in range(5) for prefix in ('dna_thumb_','dna_short_artist_','dna_short_title_')]
c.store('visual_note_panels',notes)
c.store('visual_control_panels',controls)
c.op('sidebar_divider').par.display = False

def button(parent,name,label,x,y,w,command):
    b = parent.op(name) or parent.create(buttonCOMP,name)
    b.par.enablecloning = False
    b.name = name
    for key,value in {'x':x,'y':y,'w':w,'h':34,'layer':10,'fontsize':13,'label':label,'colorr':.8,'colorg':.16,'colorb':.4}.items():
        setattr(b.par,key,value)
    callback = parent.op(name+'_click') or parent.create(panelexecuteDAT,name+'_click')
    callback.par.panels = b
    callback.par.panelvalue = 'lselect'
    callback.par.offtoon = True
    callback.text = "def onOffToOn(panelValue):\n    op('/project1/AudioDNA/controller').module."+command+'\n'

button(c,'next_profile','NEXT / LISTENING PROFILE',930,16,300,"show_page('profile')")
button(c,'back_visual','BACK / EDIT VISUAL',50,16,240,"show_page('visual')")
button(v,'selection_notes_button','VIEW SELECTION NOTES',780,10,350,'toggle_visual_notes()')
for name,values in {
    'profile_heading':{'x':120,'y':790,'w':1040,'h':50,'fontsize':27},
    'wave_panel':{'x':120,'y':400,'w':1040,'h':260},
    'style_summary':{'x':120,'y':300,'w':1040,'h':60,'fontsize':19},
    'description_button':{'x':480,'y':100,'w':320,'h':34,'fontsize':13},
    'model':{'x':200,'y':150,'w':880,'h':130,'fontsize':14},
    'play_button':{'x':800,'y':16,'w':190,'h':34,'fontsize':12},
    'response_button':{'x':1010,'y':16,'w':220,'h':34,'fontsize':12},
    'status':{'x':120,'y':710,'w':1040,'h':50,'fontsize':13},
}.items():
    for key,value in values.items():
        setattr(c.op(name).par,key,value)
c.op('style_summary').par.alignx = 'center'
c.op('profile_heading').par.text = 'YOUR LISTENING PROFILE'
c.op('profile_heading').par.alignx = 'center'
c.op('status').par.alignx = 'center'
c.op('model').par.alignx = 'center'
c.op('profile_wave').par.resolutionw = 1040
c.op('profile_wave').par.resolutionh = 260
c.op('controller').text = (root/'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.op('controller').module.show_page('visual')
c.op('controller').module.tick()
v.op('controller').module.close()
v.op('controller').text = (root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
v.op('controller').module.startup()
assert original['controls'] == v.op('controller').module.values()
assert original['sculpt'] == v.op('controller').module.sculpt_grid()
errors = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
if errors:
    raise RuntimeError(str(errors))
out = root/'creative_output/validation/v17_two_step'
out.mkdir(parents=True,exist_ok=True)
(out/'verification.json').write_text(json.dumps({'state_preserved':True,'recursive_errors':errors},indent=2),encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    if project.save(str(root/'BEYOND_THE_COVER_interaction_v17.toe')) is False:
        raise RuntimeError('Save declined')
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('TWO_STEP_WORKSPACE_READY')
