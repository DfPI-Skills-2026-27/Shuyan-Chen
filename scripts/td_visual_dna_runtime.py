"""Embedded in v14 controller DAT. Editorial presentation; original artwork retained."""
import json
import socket
import builtins
import uuid
import math
from pathlib import Path
from datetime import datetime, timezone

SCHEMA='btc-visual-dna-v1'
_socket=None
_last_reply={}
_error=''
_last_export=None
_frozen_phase=None
_drag=None
_pointer_down=True
_profile_signature=None
_profile=None
_bubble_motion_state = None

def component(): return me.parent()
def root_path(): return Path(project.folder).resolve()
def job(): return component().fetch('visual_dna_job',None)

def album_rules(): return component().op('album_rules').module

def current_album_dna():
    j=job()
    return album_rules().build(j,values(),sculpt_math().record(sculpt_grid())) if j else None

def update_album_dna():
    global _profile_signature,_profile
    c=component();j=job()
    if j is None:return
    v=values();signature=(j['job_id'],v['colour'],v['structure'],v['motion'],tuple(tuple(xy) for xy in sculpt_grid()))
    if signature==_profile_signature:return
    profile=current_album_dna()
    c.op('dna_headline').par.text=profile['summary_title']
    c.op('dna_reading').par.text='\n\n'.join(profile['paragraphs'])
    for i,word in enumerate(profile['keywords']):c.op('dna_keyword_'+str(i)).par.text=word
    c.op('dna_secondary').par.text=profile['secondary']
    layout_album_dna()
    _profile=profile;_profile_signature=signature

def layout_album_dna():
    """Flow blocks using TD's measured wrapped text height, not blank fixed slots."""
    c=component();head=c.op('dna_headline');reading=c.op('dna_reading');details=c.op('dna_secondary')
    head_h=head.evalTextSize()[1]+4;head.par.h=head_h;head.par.y=686-head_h
    for size in (16,15,14):
        reading.par.fontsize=size
        height=reading.evalTextSize()[1]+4;reading.par.h=height;reading.par.y=head.par.y.eval()-20-height
        keyword_y=reading.par.y.eval()-48
        details_h=details.evalTextSize()[1]+4
        source_heading=keyword_y-38
        secondary_label=source_heading-167
        bottom=secondary_label-8-details_h
        if bottom>=40:break
    for i in range(3):c.op('dna_keyword_'+str(i)).par.y=keyword_y
    c.op('dna_secondary_label').par.y=secondary_label
    details.par.h=details_h;details.par.y=bottom
    c.op('dna_source_heading').par.y=source_heading
    for i in range(5):
        c.op('dna_thumb_'+str(i)).par.y=source_heading-82
        c.op('dna_short_artist_'+str(i)).par.y=source_heading-101
        c.op('dna_short_title_'+str(i)).par.y=source_heading-139

def sculpt_math(): return component().op('sculpt_math').module

def sculpt_grid(): return component().fetch('visual_dna_sculpt',sculpt_math().empty_grid())

def set_sculpt(grid):
    grid=sculpt_math().validate(grid)
    component().store('visual_dna_sculpt',grid)
    shader=component().op('glsl_composition')
    for i,xy in enumerate(grid):
        setattr(shader.par,'vec'+str(8+i)+'valuex',xy[0])
        setattr(shader.par,'vec'+str(8+i)+'valuey',xy[1])

def clear_sculpt():
    global _drag,_pointer_down
    _drag=None;_pointer_down=True
    set_sculpt(sculpt_math().empty_grid())

def restore_sculpt(record):
    global _drag,_pointer_down
    grid=sculpt_math().restore(record)
    _drag=None;_pointer_down=True;set_sculpt(grid)

def pointer_step(u,v,down,inside):
    """Same bounded state machine for actual panel input and acceptance tests."""
    global _drag,_pointer_down
    down=bool(down);inside=bool(inside) and 0<=u<=1 and 0<=v<=1
    if not inside or not down:
        if _drag is not None:
            # Commit the final pointer position even when a fast release lands
            # between rendered frames. Outside motion stops at the UV boundary.
            end_u=max(0.,min(1.,u));end_v=max(0.,min(1.,v))
            grid=sculpt_math().deform(_drag['base'],_drag['u'],_drag['v'],end_u-_drag['u'],end_v-_drag['v'])
            if grid!=sculpt_grid(): set_sculpt(grid)
            component().op('status_label').par.text='Shape retained. Drag again, or RESET to clear.'
        _drag=None
    elif down and not _pointer_down and job() is not None and v>=.26:
        _drag={'u':u,'v':v,'base':[xy[:] for xy in sculpt_grid()]}
        component().op('status_label').par.text='Sculpting locally. Release to keep; leave artwork to stop.'
    if _drag is not None:
        grid=sculpt_math().deform(_drag['base'],_drag['u'],_drag['v'],u-_drag['u'],v-_drag['v'])
        if grid!=sculpt_grid(): set_sculpt(grid)
    _pointer_down=down

def poll_pointer():
    panel=component().op('artwork').panel
    pointer_step(float(panel.u.val),float(panel.v.val),bool(panel.lselect.val),bool(panel.inside.val))
    if component().op('bubble_motion') is not None:
        update_bubble_motion(float(panel.u.val),float(panel.v.val),bool(panel.inside.val),absTime.seconds)


def update_bubble_motion(u, v, inside, now):
    global _bubble_motion_state
    motion = component().op('bubble_motion').module
    if _bubble_motion_state is None:
        _bubble_motion_state = motion.empty_state()
    frame = motion.step(_bubble_motion_state,u,v,inside,now)
    shader = component().op('glsl_composition')
    for index, values in enumerate(frame):
        for axis, value in zip('xyzw',values):
            setattr(shader.par,'vec'+str(36+index)+'value'+axis,value)
    return frame

def panel_button(down):
    # Panel Execute captures button transitions before the next rendered frame;
    # polling alone can miss the original position of a quick native drag.
    panel=component().op('artwork').panel
    pointer_step(float(panel.u.val),float(panel.v.val),down,bool(panel.inside.val))

def startup():
    """Reopening a saved project preserves its saved shaping and controls."""
    global _drag,_pointer_down
    previous = getattr(builtins, '_btc_visual_dna_socket', None)
    if previous is not None and previous is not _socket:
        previous.close()
        builtins._btc_visual_dna_socket = None
    _drag=None;_pointer_down=True
    set_sculpt(sculpt_grid())
    if job() is not None: apply_job_features(job())
    show_sources();apply_uniforms()
    component().op('status_label').par.text='Saved composition restored. Drag artwork to sculpt locally.'

def show_sources():
    j=job();label=component().op('sources_label')
    label.par.text=('ACTUAL SOURCE COVERS / DNA '+j['fingerprint'][:12]+'\n'+'\n'.join(
        str(i+1)+'. '+s['artist']+' / '+s['title'][:50]+' ['+s['dataset'][0]+' / '+s['id']+']'
        for i,s in enumerate(j['sources']))) if j else 'NO ARCHIVE SELECTION RECEIVED'
    label.par.display=False
    if j:
        for i,s in enumerate(j['sources']):
            component().op('dna_cover_'+str(i)).par.file=str(root_path()/s['image'])
            component().op('dna_short_artist_'+str(i)).par.text=album_rules().short(s['artist'],17)
            component().op('dna_short_title_'+str(i)).par.text=album_rules().source_title(s)
        atlas = component().op('bubble_sources')
        if atlas is not None:
            atlas.par.top = ' '.join('dna_cover_'+str(i) for i in range(5))


def toggle_bubbles():
    component().store('bubbles_enabled', not component().fetch('bubbles_enabled', True))
    apply_uniforms()

def values():
    c=component()
    return {k:float(c.op(k+'_slider').par.value0.eval()) for k in ('colour','structure','motion')} | {
        'title':str(c.op('title_input').par.text.eval())[:40],
        'artist':str(c.op('artist_input').par.text.eval())[:40]}

def phase():
    if _frozen_phase is not None: return float(_frozen_phase)
    return float(component().op('null_phase')[0][0]) % (math.pi*2)

def reset():
    global _frozen_phase,_bubble_motion_state
    c=component();j=job()
    defaults=j['defaults'] if j else {'colour':.5,'structure':.5,'motion':.5,'title':'VISUAL DNA','artist':'YOUR NAME'}
    for k in ('colour','structure','motion'): c.op(k+'_slider').par.value0=defaults[k]
    c.op('title_input').par.text=defaults['title'];c.op('artist_input').par.text=defaults['artist']
    c.op('speed_phase').par.resetpulse.pulse()
    _frozen_phase=None
    clear_sculpt()
    _bubble_motion_state = None
    apply_uniforms()
    show_sources()
    c.op('status_label').par.text='Default controls, names and animation restored. Shaping cleared.'

def apply_uniforms():
    c=component();j=job();v=values()
    c.op('title_type').par.text=v['title'];c.op('artist_type').par.text=v['artist']
    shader=c.op('glsl_composition')
    if c.op('bubble_button') is not None:
        enabled = bool(c.fetch('bubbles_enabled', True)) and j is not None
        shader.par.vec35valuex = float(enabled)
        c.op('bubble_button').par.label = 'BUBBLES ON / HIDE' if enabled else 'BUBBLES OFF / SHOW'
    vector=[v['colour'],v['structure'],v['motion'],phase()]
    for n,x in zip('xyzw',vector): setattr(shader.par,'vec6value'+n,x)
    for k in ('colour','structure','motion'):
        c.op(k+'_label').par.text=k.upper()+'  '+str(round(v[k]*100))+'%'
    update_album_dna()
    if not j: return

def apply_job_features(j):
    """TOE parameter serialization rounds floats; stored provenance keeps precision."""
    c=component()
    s=j['summary'];shader=c.op('glsl_composition')
    for i,p in enumerate(s['palette'][:5]):
        for n,x in zip('xyzw',p['rgb']+[p['proportion']]): setattr(shader.par,'vec'+str(i)+'value'+n,float(x))
    for n,k in zip('xyzw',('brightness','saturation','contrast','edge_density')): setattr(shader.par,'vec5value'+n,float(s[k]))
    seed=j.get('geometry_fingerprint',j['fingerprint'])
    for i,n in enumerate('xyzw'): setattr(shader.par,'vec7value'+n,int(seed[i*8:i*8+8],16)/4294967295)
    genome=j.get('role_genome',{})
    for block,role in enumerate(('core','skin','light','motion','voice'),41):
        values=genome.get(role,{}).get('values',[.5,.5,.5,.5])
        for axis,value in zip('xyzw',values): setattr(shader.par,'vec'+str(block)+'value'+axis,float(value))
    species=j.get('species_model',{})
    vector=species.get('parameter_vector',[.5]*16)
    for block in range(4):
        for axis,value in zip('xyzw',vector[block*4:block*4+4]):
            setattr(shader.par,'vec'+str(46+block)+'value'+axis,float(value))
    meta=[float(species.get('morphology_code',.5)),max((item.get('weight',0) for item in species.get('contributors',[])),default=.2),
          float(species.get('topology_code',3))/15.,float(species.get('visual_variant',.5))]
    for axis,value in zip('xyzw',meta): setattr(shader.par,'vec50value'+axis,float(value))

def load_job(ident):
    global _frozen_phase
    if not isinstance(ident,str) or len(ident)!=32 or any(x not in '0123456789abcdef' for x in ident): raise ValueError('Invalid job identity')
    path=root_path()/'creative_output/requests'/(ident+'.json')
    if path.stat().st_size>400000: raise ValueError('Job is too large')
    j=json.loads(path.read_text(encoding='utf-8'))
    if j.get('schema')!=SCHEMA or j.get('job_id')!=ident or len(j.get('sources',[]))!=5: raise ValueError('Invalid five-cover job')
    keys={(s['dataset'],s['id']) for s in j['sources']}
    if len(keys)!=5: raise ValueError('Duplicate source covers')
    c=component();c.store('visual_dna_job',j)
    apply_job_features(j)
    s=j['summary']
    reset()
    if j.get('initial_sculpt') is not None:
        restore_sculpt(j['initial_sculpt'])
        apply_uniforms()
    c.op('data_label').par.text='FIVE SOURCE COVERS\nLight '+str(round(s['brightness']*100))+'%  /  Saturation '+str(round(s['saturation']*100))+'%\nEdge density '+format(s['edge_density']*100,'.1f')+'%\nDNA '+j['fingerprint'][:12]
    show_sources()
    c.op('status_label').par.text='Visual DNA received. Adjust, name, then Save PNG.'
    c.openViewer()
    audio = op('/project1/AudioDNA')
    if audio is not None and hasattr(audio.op('controller').module, 'control'):
        audio.op('controller').module.control('stop')
        if hasattr(audio.op('controller').module, 'show_page'):
            audio.op('controller').module.show_page('visual')
        audio.openViewer()
    return j

def render_phase(value):
    """Exact replay/test frame. None restores live TD clock."""
    global _frozen_phase
    _frozen_phase=value
    apply_uniforms();component().op('null_output').cook(force=True)

def export_png():
    global _last_export
    c=component();j=job()
    if j is None: raise ValueError('Choose five covers and create Visual DNA first.')
    apply_uniforms()
    current=phase();v=values()
    ident=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')+'_'+uuid.uuid4().hex[:10]
    folder=root_path()/'creative_output/artworks'/ident
    folder.mkdir(parents=True,exist_ok=False)
    png=folder/'cover.png'
    c.op('null_output').cook(force=True)
    c.op('null_output').save(str(png))
    record={'schema':SCHEMA,'created_utc':datetime.now(timezone.utc).isoformat(),'td_project':str(root_path()/project.name),
            'style':j['style'],'job':j,'parameters':v,'animation_phase_radians':current,
            'sculpt':sculpt_math().record(sculpt_grid()),'album_dna':current_album_dna(),
            'render_resolution':[c.op('null_output').width,c.op('null_output').height],
            'png':'cover.png','replay':'Load job; set recorded controls and typography; controller.restore_sculpt(record["sculpt"]); controller.render_phase(animation_phase_radians).'}
    record['bubbles_enabled'] = c.fetch('bubbles_enabled', True)
    if _bubble_motion_state is not None:
        record['bubble_frame'] = [list(values) for values in _bubble_motion_state['frame']]
    record['replay'] += ' Restore bubbles_enabled before rendering.'
    (folder/'creation.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8')
    (folder/'album_dna.txt').write_text(album_rules().to_text(record['album_dna']),encoding='utf-8')
    _last_export=str(folder)
    c.op('status_label').par.text='SAVED PNG + creation.json + album_dna.txt\n'+str(folder)
    return record | {'folder':str(folder)}

def tick():
    global _socket,_error
    c=component()
    try:
        poll_pointer()
        apply_uniforms()
        if _socket is None:
            candidate=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
            try:
                candidate.bind(('127.0.0.1',18766))
                candidate.setblocking(False)
                _socket = candidate
                builtins._btc_visual_dna_socket = candidate
            except OSError: candidate.close();raise
        for _ in range(4):
            try: raw,address=_socket.recvfrom(4096)
            except BlockingIOError: break
            if address[0]!='127.0.0.1': continue
            packet={}
            try:
                packet=json.loads(raw);ident=packet.get('request_id')
                if packet.get('protocol')!=SCHEMA or not isinstance(ident,str) or len(ident)!=32: continue
                if ident in _last_reply:
                    _socket.sendto(_last_reply[ident],address);continue
                action=packet.get('action')
                if action=='create': load_job(packet.get('job_id'))
                elif action == 'audio':
                    audio = op('/project1/AudioDNA')
                    if audio is None or not hasattr(audio.op('controller').module, 'control'):
                        raise ValueError('Open the v16 audio study to use TD audition controls.')
                    audio.op('controller').module.control(packet.get('command'), packet.get('track_index'))
                elif action!='status': raise ValueError('Unsupported action')
                response={'ok':True,'request_id':ident,'project':project.name,'folder':project.folder,'ready':job() is not None,'fingerprint':job()['fingerprint'] if job() else None,'job_id':job()['job_id'] if job() else None,'sources':[{'dataset':s['dataset'],'id':s['id']} for s in job()['sources']] if job() else [],'last_export':_last_export}
                audio = op('/project1/AudioDNA')
                if audio is not None and hasattr(audio.op('controller').module, 'audio_status'):
                    response['audio'] = audio.op('controller').module.audio_status()
            except Exception as exc: response={'ok':False,'request_id':packet.get('request_id'),'project':project.name,'folder':project.folder,'error':str(exc)}
            encoded=json.dumps(response).encode();_last_reply[response['request_id']]=encoded
            if len(_last_reply)>32: _last_reply.pop(next(iter(_last_reply)))
            _socket.sendto(encoded,address)
        _error=''
    except Exception as exc:
        _error=str(exc);c.op('status_label').par.text='Visual DNA connection/render error: '+str(exc)

def close():
    global _socket
    if getattr(builtins, '_btc_visual_dna_socket', None) is _socket:
        builtins._btc_visual_dna_socket = None
    if _socket is not None: _socket.close();_socket=None
