"""Restore the original live interface and add a compact listening sidebar."""
from pathlib import Path
import json

root = Path(project.folder)
if project.name != 'BEYOND_THE_COVER_interaction_v17.toe':
    raise RuntimeError('Open the current v17 working project')
c = op('/project1/AudioDNA')
v = op('/project1/VisualDNA')
before = {'controls':v.op('controller').module.values(), 'sculpt':v.op('controller').module.sculpt_grid()}
c.par.w = 1580
c.par.h = 680
# Select the live panel, including all original controls, descriptions and source covers.
v.par.scalex = 1
v.par.scaley = 1
live = c.op('interactive_work') or c.create(selectCOMP, 'interactive_work')
live.par.selectpanel = v
live.par.matchsize = False
live.par.w = 1170
live.par.h = 607
live.par.x = 12
live.par.y = 26
live.par.layer = 8
for name in ['heading','subtitle','artwork','artwork_caption','scope','profile','timing_note']:
    c.op(name).par.display = False
for name, values in {
    'profile_heading': {'x':1220,'y':598,'w':320,'h':32,'fontsize':17},
    'wave_panel': {'x':1220,'y':438,'w':320,'h':130},
    'style_summary': {'x':1220,'y':345,'w':320,'h':72,'fontsize':13},
    'description_button': {'x':1220,'y':294,'w':320,'h':32,'fontsize':12},
    'model': {'x':1220,'y':120,'w':320,'h':158,'fontsize':12},
    'play_button': {'x':1220,'y':70,'w':155,'h':30,'fontsize':11},
    'response_button': {'x':1385,'y':70,'w':155,'h':30,'fontsize':11},
    'status': {'x':1220,'y':10,'w':320,'h':50,'fontsize':11},
}.items():
    for key,value in values.items():
        setattr(c.op(name).par,key,value)
c.op('profile_heading').par.text = 'LISTENING PROFILE'
c.op('style_summary').par.wordwrap = True
c.op('style_summary').par.type = 'multiline'
c.op('style_summary').par.fontcolorg = .44
c.op('style_summary').par.fontcolorb = .58
c.op('profile_heading').par.fontcolorr = .75
c.op('profile_heading').par.fontcolorg = .55
c.op('profile_heading').par.fontcolorb = .65
pixel = c.op('profile_wave').par.pixeldat.eval()
pixel.text = (root/'scripts/listening_profile.frag').read_text(encoding='utf-8').replace(
    'tint*(outline+inside+halo)', 'tint*.55*(outline+inside+halo)')
divider = c.op('sidebar_divider') or c.create(containerCOMP,'sidebar_divider')
for key,value in {'x':1195,'y':30,'w':1,'h':605,'layer':5,'bgalpha':1,
                  'bgcolorr':.18,'bgcolorg':.10,'bgcolorb':.14}.items():
    setattr(divider.par,key,value)
# Explicit bindings also keep the original actions usable through the selected panel.
for callback,panel in [('sculpt_input','artwork'),('reset_button_click','reset_button'),('export_button_click','export_button')]:
    v.op(callback).par.panels = v.op(panel)
for callback,panel in [('description_click','description_button'),('play_button_click','play_button'),('response_button_click','response_button')]:
    c.op(callback).par.panels = c.op(panel)
c.store('description_open',False)
c.op('controller').module.tick()
errors = [{'path':o.path,'errors':o.errors()} for o in [c,v]+c.findChildren()+v.findChildren() if o.errors()]
if errors:
    raise RuntimeError(str(errors))
after = {'controls':v.op('controller').module.values(), 'sculpt':v.op('controller').module.sculpt_grid()}
assert before == after, 'User state changed during layout installation'
out = root/'creative_output/validation/v17_layout'
out.mkdir(parents=True,exist_ok=True)
(out/'verification.json').write_text(json.dumps({'state_preserved':before==after,'selected_panel':str(live.par.selectpanel.eval()),
    'source_dimensions':[v.width,v.height], 'panel_dimensions':[live.width,live.height], 'recursive_errors':errors},indent=2),encoding='utf-8')
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    if project.save(str(root/'BEYOND_THE_COVER_interaction_v17.toe')) is False:
        raise RuntimeError('Save declined')
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('INTERACTIVE_LAYOUT_READY')
