"""Give the five selected albums separate Core/Skin/Light/Motion/Voice jobs."""
from pathlib import Path
import re

root=Path(project.folder)
if not re.fullmatch(r'BEYOND_THE_COVER_interaction_v17(?:\.\d+)?\.toe',project.name):
    raise RuntimeError('Open a v17 TouchDesigner project before installing functional roles.')
v=op('/project1/VisualDNA');shader=v.op('glsl_composition');pixel=shader.par.pixeldat.eval()
source=pixel.text
if 'uniform vec4 uCore;' not in source:
    replacements={
        'uniform vec4 uSeed;':'uniform vec4 uSeed;\n// Five source albums control five different systems.\nuniform vec4 uCore;\nuniform vec4 uSkin;\nuniform vec4 uLight;\nuniform vec4 uMotion;\nuniform vec4 uVoice;',
        'float angle=uSeed.x*6.283 + .10*sin(t)*motion;':'q*=vec2(mix(1.13,.88,uCore.x),mix(.88,1.13,uCore.x));\n    float angle=uSeed.x*6.283 + (.04+.16*uMotion.z)*sin(t*(.35+uMotion.x))*motion;',
        'vec2 drift=.022*motion*vec2(sin(t*.7+uSeed.y*6.),cos(t*.6+uSeed.z*6.));':'vec2 drift=(.008+.032*uMotion.w)*motion*vec2(sin(t*(.3+uMotion.x)+uSeed.y*6.),cos(t*(.26+uMotion.x)+uSeed.z*6.));',
        'float lobes=3.+floor(uSeed.y*5.);':'float lobes=3.+floor(uCore.y*7.);',
        'float warp=.028*sin(theta*lobes + uSeed.z*6. + t*.4)*(.35+structure)':'float warp=(.012+.044*uCore.w)*sin(theta*lobes + uSeed.z*6. + t*(.12+uMotion.x*.55))*(.35+structure)',
        '    float r=length(q*vec2(1.,1.08+uSeed.w*.3))+warp;':'    warp+=(.008+.038*uSkin.y)*sin(theta*(lobes+2.)-t*(.10+uMotion.y*.35));\n    warp+=.016*(uVoice.x-.5)*sin(theta*2.-t*.4);\n    float r=length(q*vec2(1.,1.08+uSeed.w*.3))+warp;\n    r*=.92+.16*uCore.x;',
        '    float count=14.+edges*48.+structure*36.':'    float count=14.+edges*48.+structure*36.+uSkin.z*24.+uVoice.z*10.',
        '    vec3 ink=palette(band);':'    band=fract(band+uLight.y*.22+uLight.w*.08);\n    vec3 ink=palette(band);',
        '    float silhouette=1.-smoothstep(.34,.41,r);':'    ink*=.76+.38*uLight.x;\n    float silhouette=1.-smoothstep(.31+.035*uCore.x,.385+.045*uCore.x,r);',
        '    float inner=smoothstep(.085,.15,r);':'    float inner=smoothstep(.055+.055*uCore.z,.12+.075*uCore.z,r);',
        '    col+=line*ribbon*palette(band+.27)*(.12+structure*.16);':'    col+=line*ribbon*palette(band+.27)*(.08+structure*.13+uLight.z*.15);',
    }
    for old,new in replacements.items():
        if source.count(old)!=1: raise RuntimeError('Unexpected live shader near: '+old[:55])
        source=source.replace(old,new,1)
    pixel.text=source

shader.seq.vec.numBlocks=max(46,int(shader.seq.vec.numBlocks))
for index,name in enumerate(('uCore','uSkin','uLight','uMotion','uVoice'),41):
    setattr(shader.par,'vec'+str(index)+'name',name)
    for axis in 'xyzw':
        if getattr(shader.par,'vec'+str(index)+'value'+axis).eval()==0:
            setattr(shader.par,'vec'+str(index)+'value'+axis,.5)

module=v.op('controller').module
module.close()
v.op('controller').text=(root/'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
module=v.op('controller').module
module.startup();module.tick();shader.cook(force=True)
errors=[(node.path,node.errors()) for node in [v]+v.findChildren() if node.errors()]
if errors: raise RuntimeError(str(errors))
target=root/'BEYOND_THE_COVER_interaction_v17.7.toe'
previous=ui.preferences['general.inc']
try:
    ui.preferences['general.inc']=0
    if project.save(str(target)) is False: raise RuntimeError('TouchDesigner did not save v17.7')
finally: ui.preferences['general.inc']=previous
v.openViewer()
print('FUNCTIONAL_ROLE_GENOME_READY / SAVED V17.7')
