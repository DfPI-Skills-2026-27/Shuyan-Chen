"""Run inside TouchDesigner after saving the original project as v14."""
from pathlib import Path
import json

ROOT=Path(project.folder)
assert project.name=='BEYOND_THE_COVER_interaction_v14.toe', 'Build only in the new v14 project'
parent_comp=op('/project1')
if parent_comp.op('VisualDNA'): raise RuntimeError('VisualDNA already exists; do not overwrite a running build')
c=parent_comp.create(containerCOMP,'VisualDNA');c.nodeX=550;c.nodeY=-450;c.par.w=1180;c.par.h=820
c.par.parentshortcut='VisualDNA'
c.par.bgcolorr=.035;c.par.bgcolorg=.025;c.par.bgcolorb=.04;c.par.bgalpha=1

def layout(o,x,y,w,h):
    for n,v in zip(('x','y','w','h'),(x,y,w,h)): setattr(o.par,n,v)
    o.par.layer=5

def label(name,text,x,y,w,h,size=14):
    o=c.create(textCOMP,name);layout(o,x,y,w,h);o.par.text=text;o.par.fontsize=size
    o.par.alignx='left';o.par.aligny='center';o.par.fontcolorr=.94;o.par.fontcolorg=.84;o.par.fontcolorb=.9
    o.par.type='multiline';o.par.wordwrap=True
    o.par.clickthrough=True
    return o

label('heading','BEYOND THE COVER / VISUAL DNA',26,764,1100,38,27)
label('subtitle','CHROMATIC TOPOGRAPHY  /  FIVE COVERS, ONE PERSONAL COMPOSITION',28,734,1080,25,12)

for i,k in enumerate(('colour','structure','motion')):
    label(k+'_label',k.upper()+'  50%',792,643-i*108,350,24,15)
    s=c.create(sliderCOMP,k+'_slider');s.par.enablecloning=False;s.name=k+'_slider';layout(s,792,607-i*108,350,28);s.par.value0=.5
    s.par.bgcolorr=.19;s.par.bgcolorg=.055;s.par.bgcolorb=.12;s.par.bgalpha=1
    s.par.colorr=1;s.par.colorg=.18;s.par.colorb=.5
    descriptions={'colour':'Shift palette balance and chroma.\nMeasured saturation sets the base intensity.',
                  'structure':'Adjust contours and geometric density.\nMore source edges create more linework.',
                  'motion':'Adjust drift speed and deformation.\n0 freezes the current animation phase.'}
    label(k+'_help',descriptions[k],792,559-i*108,354,45,12)

label('title_label','WORK TITLE',792,315,350,22,12)
label('artist_label','ARTIST NAME',792,237,350,22,12)
for name,y,value in [('title_input',274,'VISUAL DNA'),('artist_input',196,'YOUR NAME')]:
    f=c.create(textCOMP,name);layout(f,792,y,350,34);f.par.text=value;f.par.editmode='editablecontinuous'
    f.par.fontsize=17;f.par.alignx='left';f.par.bgalpha=1;f.par.bgcolorr=.13;f.par.bgcolorg=.065;f.par.bgcolorb=.1

for name,title,x,w in [('reset_button','RESET',792,108),('export_button','SAVE PNG',916,226)]:
    b=c.create(buttonCOMP,name);b.par.enablecloning=False;b.name=name;layout(b,x,140,w,38);b.par.label=title;b.par.fontsize=14
    b.par.colorr=1;b.par.colorg=.18;b.par.colorb=.5
    callback=c.create(panelexecuteDAT,name+'_click');callback.par.language='python';callback.par.panels=name;callback.par.panelvalue='lselect';callback.par.offtoon=True
    function='reset' if name=='reset_button' else 'export_png'
    callback.text="def onOffToOn(panelValue):\n    try: parent().op('controller').module."+function+"()\n    except Exception as exc: parent().op('status_label').par.text=str(exc)\n"

label('status_label','Choose five covers in the local archive to begin.',792,31,350,97,12)
label('data_label','FIVE SOURCE COVERS / WAITING FOR ARCHIVE',26,119,730,67,12)
label('sources_label','NO ARCHIVE SELECTION RECEIVED',26,8,730,110,11)
label('sculpt_hint','DRAG ARTWORK TO SCULPT / MAX 12%\nHold left mouse; release keeps the shape.\nLeave artwork to stop. Text stays fixed.\nRESET or a new cover group clears shaping.',792,670,350,60,11)

sculpt_math=c.create(textDAT,'sculpt_math');sculpt_math.par.language='python';sculpt_math.text=(ROOT/'visual_dna_sculpt.py').read_text(encoding='utf-8')
controller=c.create(textDAT,'controller');controller.par.language='python';controller.text=(ROOT/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
clock=c.create(constantCHOP,'constant_rate');clock.par.const0name='phase'
clock.par.const0value.expr="parent.VisualDNA.op('motion_slider').par.value0 * 0.22"
speed=c.create(speedCHOP,'speed_phase');speed.inputConnectors[0].connect(clock);speed.par.resetonstart=True
phase_null=c.create(nullCHOP,'null_phase');phase_null.inputConnectors[0].connect(speed)

for name,h,size,default in [('title_type',160,64,'VISUAL DNA'),('artist_type',64,29,'YOUR NAME')]:
    t=c.create(textTOP,name);t.par.outputresolution='custom';t.par.resolutionw=1024;t.par.resolutionh=h
    t.par.text=default;t.par.font='Arial';t.par.fontsizex=size;t.par.fontsizey=size;t.par.fontautosize='fitiffat'
    t.par.bgalpha=0;t.par.fontalpha=1;t.par.alignx='center';t.par.aligny='center'

shader=c.create(glslTOP,'glsl_composition');shader.par.outputresolution='custom';shader.par.resolutionw=1024;shader.par.resolutionh=1024
shader.inputConnectors[0].connect(c.op('title_type'));shader.inputConnectors[1].connect(c.op('artist_type'))
pixel=shader.par.pixeldat.eval();pixel.par.language='glsl';pixel.text=(ROOT/'scripts/visual_dna_shader.frag').read_text(encoding='utf-8')
shader.seq.vec.numBlocks=46
defaults=[[1,.1,.45,.25],[.55,.25,.9,.2],[.08,.7,.85,.2],[.92,.65,.42,.2],[.95,.9,.93,.15],[.5,.4,.2,.06],[.5,.5,.5,0],[.42,.71,.2,.8]]
for i,name in enumerate(['uPalette0','uPalette1','uPalette2','uPalette3','uPalette4','uData','uControl','uSeed']):
    setattr(shader.par,'vec'+str(i)+'name',name)
    for axis,value in zip('xyzw',defaults[i]): setattr(shader.par,'vec'+str(i)+'value'+axis,value)
for i in range(25):
    setattr(shader.par,'vec'+str(8+i)+'name','uSculpt'+str(i))
    for axis in 'xyzw': setattr(shader.par,'vec'+str(8+i)+'value'+axis,0)
for i,name in enumerate(['uCore','uSkin','uLight','uMotion','uVoice'],41):
    setattr(shader.par,'vec'+str(i)+'name',name)
    for axis in 'xyzw': setattr(shader.par,'vec'+str(i)+'value'+axis,.5)
out=c.create(nullTOP,'null_output');out.inputConnectors[0].connect(shader)
canvas=c.create(containerCOMP,'artwork');layout(canvas,123,194,536,536)
canvas.par.top.expr="parent.VisualDNA.op('null_output')";canvas.par.topfill='best';canvas.par.clickthrough=False;canvas.par.cursor='cross'
drag_input=c.create(panelexecuteDAT,'sculpt_input');drag_input.par.language='python';drag_input.par.panels='artwork';drag_input.par.panelvalue='lselect';drag_input.par.offtoon=True;drag_input.par.ontooff=True
drag_input.text="def onOffToOn(panelValue):\n    parent().op('controller').module.panel_button(True)\n\ndef onOnToOff(panelValue):\n    parent().op('controller').module.panel_button(False)\n"

frame=c.create(executeDAT,'frame_tick');frame.par.language='python';frame.par.framestart=True;frame.par.exit=True;frame.par.start=True
frame.text="def onStart():\n    parent().op('controller').module.startup()\n    parent().openViewer()\n\ndef onFrameStart(frame):\n    parent().op('controller').module.tick()\n\ndef onExit():\n    parent().op('controller').module.close()\n"
for i,o in enumerate(c.children): o.nodeX=(i%6)*190;o.nodeY=-(i//6)*150
exec((ROOT/'scripts/install_album_dna_td.py').read_text(encoding='utf-8'))
c.op('controller').module.reset()
print('VisualDNA v14 built at '+c.path)
c.openViewer()
