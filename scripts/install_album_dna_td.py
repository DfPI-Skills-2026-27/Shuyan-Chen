"""Idempotent v14 editorial layout; original artwork and controls retained."""
from pathlib import Path
ROOT=Path(project.folder)
assert project.name=='BEYOND_THE_COVER_interaction_v14.toe'
c=op('/project1/VisualDNA');c.par.w=1580;c.par.h=820
c.op('heading').par.w=1530
for name in ('data_label','sources_label','dna_artist_profile','dna_artist_profile_label','dna_music_direction','dna_music_direction_label','dna_visual_aesthetic','dna_visual_aesthetic_label','dna_note','dna_selection'):
    o=c.op(name)
    if o:o.par.display=False
for key,value in {'x':26,'y':104,'w':626,'h':626}.items():setattr(c.op('artwork').par,key,value)
for name in ['title_label','artist_label','title_input','artist_input','reset_button','status_label','sculpt_hint']+[k+suffix for k in ('colour','structure','motion') for suffix in ('_label','_slider','_help')]:
    c.op(name).par.x=1180
c.op('export_button').par.x=1304

def label(name,text,x,y,w,h,size,pink=False):
    o=c.op(name) or c.create(textCOMP,name)
    for key,value in {'x':x,'y':y,'w':w,'h':h,'layer':5,'text':text,'fontsize':size,'alignx':'left','aligny':'top',
        'type':'multiline','wordwrap':True,'clickthrough':True,'display':True,'fontcolorr':1 if pink else .94,
        'fontcolorg':.20 if pink else .84,'fontcolorb':.53 if pink else .9}.items():setattr(o.par,key,value)
    return o

label('dna_heading','MY ALBUM DNA',720,702,390,22,14,True)
label('dna_headline','Your five picks, in colour',720,642,390,50,25)
label('dna_reading','Choose five covers to see a short reading of your selection.',720,420,390,200,16)
for i in range(3):
    o=label('dna_keyword_'+str(i),'—',720+i*130,365,122,30,12,True)
    o.par.bgalpha=1;o.par.bgcolorr=.13;o.par.bgcolorg=.04;o.par.bgcolorb=.085
    o.par.alignx='center';o.par.aligny='center'
label('dna_secondary_label','DETAILS & SOURCES',720,327,390,18,10,True)
label('dna_secondary','Full credits are saved with your artwork.',720,246,390,74,11)
label('dna_source_heading','YOUR FIVE PICKS',720,204,390,18,11,True)
label('dna_preview_caption','YOUR COVER / LIVE PREVIEW',26,70,626,20,11)
for i in range(5):
    x=720+i*78
    top=c.op('dna_cover_'+str(i)) or c.create(moviefileinTOP,'dna_cover_'+str(i));top.par.play=True;top.par.alwaysloadinitial=True
    thumb=c.op('dna_thumb_'+str(i)) or c.create(containerCOMP,'dna_thumb_'+str(i))
    for key,value in {'x':x,'y':122,'w':72,'h':72,'layer':5,'clickthrough':True,'topfill':'best'}.items():setattr(thumb.par,key,value)
    thumb.par.top.expr="parent.VisualDNA.op('dna_cover_"+str(i)+"')"
    label('dna_short_artist_'+str(i),'',x,103,72,15,10)
    label('dna_short_title_'+str(i),'',x,66,72,34,10)
r=c.op('album_rules') or c.create(textDAT,'album_rules');r.par.language='python';r.text=(ROOT/'album_dna.py').read_text(encoding='utf-8')
print('v14 editorial layout installed; artwork TOP and user names untouched.')
