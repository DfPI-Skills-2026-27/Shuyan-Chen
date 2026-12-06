"""Retain descriptive interpretation alongside the aggregate portrait."""
from pathlib import Path
root = Path(project.folder)
if project.name != 'BEYOND_THE_COVER_interaction_v17.toe':
    raise RuntimeError('Open the working listening-profile project')
c = op('/project1/AudioDNA')
summary = c.op('style_summary') or c.create(textCOMP, 'style_summary')
for key, value in {'x':730, 'y':632, 'w':800, 'h':36, 'layer':6, 'fontsize':13,
                   'alignx':'left', 'aligny':'center', 'clickthrough':True,
                   'fontcolorr':1., 'fontcolorg':.55, 'fontcolorb':.74}.items():
    setattr(summary.par,key,value)
c.op('timing_note').par.display = False
notes = c.op('model')
for key,value in {'x':730,'y':145,'w':800,'h':86,'fontsize':12,'layer':6}.items():
    setattr(notes.par,key,value)
existing = [o for o in c.children if hasattr(o.par, 'label') and o.par.label.eval() in ('ABOUT THIS PROFILE', 'HIDE PROFILE NOTES')]
button = c.op('description_button') or (existing[0] if existing else c.create(buttonCOMP,'description_button'))
button.par.enablecloning = False
button.name = 'description_button'
for duplicate in existing:
    if duplicate != button:
        duplicate.destroy()
for key,value in {'x':1216,'y':97,'w':310,'h':34,'layer':6,'fontsize':13,
                  'label':'ABOUT THIS PROFILE','colorr':1.,'colorg':.18,'colorb':.5}.items():
    setattr(button.par,key,value)
callback = c.op('description_click') or c.create(panelexecuteDAT,'description_click')
callback.par.panels = button
callback.par.panelvalue = 'lselect'
callback.par.offtoon = True
callback.text = "def onOffToOn(panelValue):\n    parent().op('controller').module.toggle_description()\n"
c.op('controller').text = (root/'scripts/td_listening_profile_runtime.py').read_text(encoding='utf-8')
c.store('description_open',False)
c.op('controller').module.tick()
errors = [o.path + ' ' + o.errors() for o in [c]+c.findChildren() if o.errors()]
if errors:
    raise RuntimeError(str(errors))
target = root/'BEYOND_THE_COVER_interaction_v17.toe'
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    if project.save(str(target)) is False:
        raise RuntimeError('Save declined')
finally:
    ui.preferences['general.inc'] = previous
c.openViewer()
print('PROFILE_DESCRIPTION_READY')
