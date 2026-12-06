"use strict";
(() => {
  const order=['body_mass','cavity_depth','symmetry','branch_count','branch_curvature','sharpness','softness','membrane','appendage_span','transparency','metalness','particle_density','emission','motion_speed','orbit','pulse'];
  const topologyNames=['GATEWAY','MAGNETIC SOFT BODY','ASCENDING FINS','CONTINUOUS RIBBON','COCOON WINGS','COORDINATED COLONY','ARMOURED ENGINE','REFRACTIVE PRISM','CELESTIAL ORBITS','MODULAR LATTICE','CROWN TOWER','RESONANCE WAVE','SHADOW MASK','TEMPORAL MECHANISM','BOTANICAL GROWTH','SIGNAL ORGANISM'];
  const materialNames=['IRIDESCENT GEL','GLASS MEMBRANE','CHROME EDGE','VELVET FIELD','PRISM SHELL'];
  const vertex=`#version 300 es
  in vec2 position;out vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
  const fragment=`#version 300 es
  precision highp float;in vec2 uv;out vec4 outColor;
  uniform vec2 resolution;uniform float time;uniform float archetype;uniform float variant;uniform float mode;uniform vec2 orbit;
  uniform vec4 p0,p1,p2,p3;uniform vec3 c0,c1,c2;
  #define STEPS 86
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
  float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
  float sphere(vec3 p,float r){return length(p)-r;}
  float ellipsoid(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
  float capsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
  float torus(vec3 p,vec2 r){vec2 q=vec2(length(p.xy)-r.x,p.z);return length(q)-r.y;}
  float boxSdf(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
  float body(vec3 p){
    float t=time*(.16+.36*p3.y);p.xz*=rot(orbit.x+t*.08*p3.z);p.yz*=rot(orbit.y);float pulse=1.+(.018+.06*p3.w)*sin(t*2.2);p/=pulse;
    float a=archetype,v=variant,d=8.;
    if(a<.5){ // gateway: distinct concept-specific portal structures
      if(v>.61&&v<.72){
        vec3 g=p;g.xy*=rot(-.12+.28*p0.y);float outer=boxSdf(g,vec3(.62+.10*p0.x,.54+.09*p2.x,.10+.10*p1.w));float inner=boxSdf(g,vec3(.40+.06*p0.x,.31+.05*p2.x,.22));d=max(outer,-inner);
        d=smin(d,capsule(p,vec3(-.58,-.48,.02),vec3(.58,.48,-.02),.030+.035*p1.z),.025);
      }else if(v>.72&&v<.83){
        float an=atan(p.y,p.x),fr=.68+.13*sin(an*4.+t*.34);d=abs(length(p.xy)-fr)-(.040+.065*p1.w);d=max(d,abs(p.z)-(.08+.13*p2.x));
        for(int i=0;i<4;i++){float f=float(i),q=f*1.5707963+t*.08*(f-1.5);vec3 n=vec3(cos(q),sin(q),.16*sin(q*2.+t*.2))*(.80+.07*f);d=smin(d,sphere(p-n,.055+.025*f),.018);}
      }else{
        vec3 g=p;g.xy*=rot((v-.5)*.55);d=torus(g,vec2(.64+.26*p0.x+.10*v,.07+.10*p1.w));
        d=smin(d,capsule(p,vec3(-.42,0.,0.),vec3(-.88-.52*p2.x,.20+.42*v,.10+.25*v),.06+.09*p1.z),.10+.05*v);
        d=smin(d,capsule(p,vec3(.42,0.,0.),vec3(.88+.52*p2.x,-.44+.32*v,-.24+.18*v),.06+.09*p1.z),.10+.05*(1.-v));
      }
    }else if(a<1.5){ // magnetic soft body: attracted translucent lobes
      d=ellipsoid(p,vec3(.48+.26*p0.x,.50+.20*v+.16*p0.x,.44+.17*(1.-v)));
      for(int i=0;i<8;i++){float f=float(i);if(f>4.+floor(v*4.))continue;float an=f*(.80+.22*v)+t*.13;vec3 q=vec3(cos(an),sin(an),sin(an*(1.5+v)+t)*(.18+.32*v))*(.40+.28*p2.x);d=smin(d,sphere(p-q,.16+.15*p1.z+.035*sin(f+v*9.)),.15+.17*p1.z);}
    }else if(a<2.5){ // RIIZE: a clearly vertical, layered growth body (kept distinct from NewJeans' soft magnetic cell)
      vec3 s=p;s.xz*=rot(s.y*(v-.5)*.72);
      // A narrow rising spine makes the “Rise + Realize” lineage readable even
      // when the sampled palette is pale or low contrast.
      d=ellipsoid(s,vec3(.18+.13*p0.x,1.08+.30*p2.x,.18+.10*p1.w));
      for(int i=0;i<7;i++){
        float f=float(i);if(f>3.+floor(v*4.))continue;
        float y=-.84+f*.275;
        float phase=f*1.37+v*4.2;
        float side=mod(f+floor(v*3.),2.)<.5?1.:-1.;
        vec3 root=vec3(.035*sin(phase),y,.02*cos(phase));
        float reach=.52+.42*p2.x+.08*sin(f+v*5.);
        vec3 tip=vec3(side*reach,y+.13+.20*v+.06*sin(phase),.20*sin(f*1.7+t+v*4.));
        d=smin(d,capsule(p,root,tip,.038+.055*p1.z),.045+.035*v);
        // Short horizontal strata mark accumulated experience rather than a
        // single rounded blob.
        if(i>0)d=smin(d,torus(p-vec3(0.,y,0.),vec2(.22+.06*p0.x,.018+.018*p1.w)),.035);
      }
    }else if(a<3.5){ // continuous ribbon / Möbius current
      vec3 q=p;q.xy*=rot((.25+.48*v)*sin(t*.25));float ang=atan(q.y,q.x);q.z+=sin(ang*(1.5+2.5*v)+t)*(.12+.29*p1.x);d=torus(q,vec2(.61+.35*p2.x+.10*v,.055+.11*p1.w));
      vec3 r=q.yzx;r.xy*=rot(v*1.2);d=smin(d,torus(r,vec2(.42+.22*v,.04+.075*p1.z)),.07+.08*v);
    }else if(a<4.5){ // cocoon opening into wings
      d=ellipsoid(p,vec3(.31+.21*p0.x,.68+.28*v,.27+.13*(1.-v)));
      d=smin(d,capsule(p,vec3(-.10,.12,0.),vec3(-.82-.52*p2.x,.38+.52*v,.08+.28*v),.07+.09*p1.z),.10+.10*v);
      d=smin(d,capsule(p,vec3(.10,.12,0.),vec3(.82+.52*p2.x,.74-.42*v,-.22+.15*v),.07+.09*p1.z),.10+.08*(1.-v));
    }else if(a<5.5){ // coordinated colony: distinct members held by a shared field
      for(int i=0;i<10;i++){float f=float(i);if(f>2.+floor(v*7.))continue;float an=f*(.62+.38*v)+v*6.283+t*.04;vec3 q=vec3(cos(an),sin(an),sin(an*(1.2+v*2.4)))*(.45+.42*p3.z+.12*v);vec3 rr=vec3(.05+.10*p0.x,.08+.13*p0.x+.06*sin(f+v*9.),.05+.09*p0.x);float n=ellipsoid(p-q,rr);d=i==0?n:min(d,n);}
      d=min(d,ellipsoid(p,vec3(.11+.13*p0.x,.13+.18*v,.11+.10*(1.-v))));
    }else if(a<6.5){ // armoured core / entertainment power shell
      vec3 q=p;q.xy*=rot(t*.07+(v-.5)*.6);d=boxSdf(q,vec3(.43+.30*p0.x+.08*v,.48+.20*p0.x,.34+.27*p1.w));
      d=max(d,-sphere(p-vec3(.10*(v-.5),0.,0.),.15+.33*p0.y));
      for(int i=0;i<8;i++){float f=float(i);if(f>4.+floor(v*4.))continue;float an=f*(.78+.20*v);d=smin(d,capsule(p,vec3(cos(an),sin(an),0.)*.34,vec3(cos(an),sin(an),(.18+.24*v)*sin(an*2.+v*5.))*(.72+.52*p2.x),.035+.06*p1.z),.025+.04*v);}
    }else if(a<7.5){ // prism: faceted light body
      vec3 q=p;q.xy*=rot(.35+(v-.5)*.8);q.yz*=rot(.25*v);d=boxSdf(q,vec3(.36+.20*p0.x,.60+.18*v,.26+.14*p1.w));
      d=max(d,-sphere(p,.16+.22*p0.y));d=smin(d,capsule(p,vec3(-.18,-.42,0.),vec3(-.62-.30*v,.62,.18),.045+.05*p1.z),.035);
      d=smin(d,capsule(p,vec3(.18,-.42,0.),vec3(.62+.30*v,.62,-.18),.045+.05*p1.z),.035);
    }else if(a<8.5){ // celestial: core with non-coplanar orbital bodies
      d=sphere(p,.22+.20*p0.x);vec3 o1=p.xzy;o1.xy*=rot(.25+v*1.3);vec3 o2=p.yzx;o2.xy*=rot(1.0-v*.7);
      d=min(d,torus(o1,vec2(.56+.30*p3.z+.08*v,.028+.055*p1.w)));d=min(d,torus(o2,vec2(.40+.30*v,.024+.050*p1.z)));
      for(int i=0;i<4;i++){float f=float(i);if(f>floor(v*4.))continue;float an=t*.28+f*1.57+v*3.14;vec3 moon=vec3(cos(an),sin(an),sin(an*(1.2+v)))*(.62+.24*v+.07*f);d=smin(d,sphere(p-moon,.065+.055*p2.w+.018*f),.025);}
    }else if(a<9.5){ // modular: articulated grid of independent cells
      d=8.;for(int i=0;i<9;i++){float f=float(i);if(f>3.+floor(v*5.))continue;float x=mod(f,3.)-1.,y=floor(f/3.)-1.;vec3 q=p-vec3(x*(.27+.18*v),y*(.40-.14*v),.08+.23*sin(f*(1.1+v)+v*9.));q.xy*=rot((f-4.)*(.035+.08*v)+t*.025);float cell=boxSdf(q,vec3(.08+.08*p0.x,.08+.06*p1.z,.08+.08*(1.-v)));d=min(d,cell);}
      d=smin(d,capsule(p,vec3(-.70,0.,0.),vec3(.70,0.,0.),.025+.03*p1.w),.02);
    }else if(a<10.5){ // crown: vertical authority spine and asymmetric prongs
      d=ellipsoid(p,vec3(.25+.14*p0.x,.70+.30*p2.x,.23+.12*v));
      for(int i=0;i<6;i++){float f=float(i),an=(f-2.5)*.42;vec3 root=vec3(an*.18,.34,0.);vec3 tip=vec3(an*.38,.92+.20*sin(f*1.7+v*4.),.18*sin(f+v*5.));d=smin(d,capsule(p,root,tip,.045+.045*p1.z),.045);}
    }else if(a<11.5){ // wave: open travelling resonance spine
      d=8.;for(int i=0;i<9;i++){float f=float(i),x=-.88+f*.22,y=.30*sin(f*(.72+.25*v)+t*.55);vec3 a0=vec3(x,y,.16*sin(f+v*6.)),b0=vec3(x+.25,.30*sin((f+1.)*(.72+.25*v)+t*.55),.16*sin(f+1.+v*6.));d=min(d,capsule(p,a0,b0,.055+.05*p1.w));}
      d=smin(d,torus(p.yzx,vec2(.30+.18*p3.z,.025+.035*p1.z)),.04);
    }else if(a<12.5){ // shadow mask: hollow face, eyes and antennae
      vec3 q=p;q.xz*=rot((v-.5)*.65);d=ellipsoid(q,vec3(.38+.22*p0.x+.10*v,.72-.22*v,.22+.17*p1.w));float gap=.11+.17*v,ey=.06+.16*(1.-v),ew=.08+.08*p0.y;
      d=max(d,-ellipsoid(p-vec3(-gap,ey,-.20),vec3(ew,.055+.065*v,.18)));d=max(d,-ellipsoid(p-vec3(gap,ey,-.20),vec3(ew,.055+.065*(1.-v),.18)));
      d=smin(d,capsule(p,vec3(-.20,.45,0.),vec3(-.55,.92,.12),.045+.04*p1.z),.03);d=smin(d,capsule(p,vec3(.20,.45,0.),vec3(.55,.92,-.12),.045+.04*p1.z),.03);
    }else if(a<13.5){ // temporal: clock ring and moving phase hands
      d=torus(p,vec2(.61+.14*p3.z,.055+.055*p1.w));
      float ang=t*.32+v*3.14;d=smin(d,capsule(p,vec3(0.),vec3(cos(ang),sin(ang),.08)*(.55+.18*p2.x),.035+.035*p1.z),.03);
      d=smin(d,capsule(p,vec3(0.),vec3(cos(-ang*.61),sin(-ang*.61),-.08)*(.40+.15*v),.03+.03*p1.z),.03);d=min(d,sphere(p,.11+.09*p0.x));
    }else if(a<14.5){ // botanical: seed core with unequal living petals
      d=sphere(p,.20+.15*p0.x);for(int i=0;i<9;i++){float f=float(i);if(f>5.+floor(v*4.))continue;float an=f*(.76+.12*v)+t*.025;vec3 root=vec3(cos(an),sin(an),0.)*.12;vec3 tip=vec3(cos(an),sin(an),.28*sin(an*2.+v*7.))*(.56+.35*p2.x);d=smin(d,capsule(p,root,tip,.07+.07*p1.z+.02*sin(f)),.10+.05*p1.z);}
    }else{ // signal: offset core crossed by three data orbits
      vec3 c=p;c.xy*=rot((v-.5)*.7);d=ellipsoid(c,vec3(.30+.22*p0.x,.38+.18*v+.14*p0.x,.28+.16*(1.-v)));vec3 o1=p.xzy;o1.xy*=rot(v*.9);vec3 o2=p.yzx;o2.xy*=rot((1.-v)*1.1);
      d=smin(d,torus(o1,vec2(.70+.24*p3.z,.028+.050*p1.w)),.045);d=smin(d,torus(o2,vec2(.50+.22*(1.-v),.025+.045*p1.z)),.04);vec3 o3=p;o3.xy*=rot(.78);d=min(d,torus(o3,vec2(.86-.18*v,.018+.025*p1.w)));
    }
    return d;
  }
  vec3 normalAt(vec3 p){vec2 e=vec2(.0025,0.);return normalize(vec3(body(p+e.xyy)-body(p-e.xyy),body(p+e.yxy)-body(p-e.yxy),body(p+e.yyx)-body(p-e.yyx)));}
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 q=uv*2.-1.;q.x*=resolution.x/resolution.y;float framing=1.;if(archetype>5.5&&archetype<7.5)framing=1.15;else if(archetype>14.5)framing=.88;else if(archetype>.5&&archetype<2.5)framing=.94;q*=framing;vec3 ro=vec3(0.,0.,4.40),rd=normalize(vec3(q,-2.60));float travel=0.,glow=0.;bool hit=false;vec3 pos=ro;
    for(int i=0;i<STEPS;i++){pos=ro+rd*travel;float d=body(pos);glow+=exp(-16.*abs(d))*.0022*(.25+p3.x);if(abs(d)<.0015){hit=true;break;}travel+=max(.008,abs(d)*.72);if(travel>7.)break;}
    vec3 col=mix(vec3(.004,.003,.008),c0*.035,1.-length(q)*.32);float stars=step(.9965-.002*p2.w,hash(floor((q+2.)*180.)));col+=stars*mix(c1,c2,hash(q*91.))*.38;col+=glow*mix(c0,vec3(.35,.16,.42),.35)*.9;
    if(hit){vec3 n=normalAt(pos),ld=normalize(vec3(-.45,.7,.65));float diff=max(dot(n,ld),0.),rim=pow(1.-max(dot(n,-rd),0.),2.);float spec=pow(max(dot(reflect(-ld,n),-rd),0.),mix(18.,110.,p2.z));float bands=.5+.5*sin(length(pos)*11.+atan(pos.y,pos.x)*3.);float depthBands=.5+.5*sin(pos.z*22.+pos.y*5.);vec3 base=mix(c0,c1,bands);base=mix(base,c2,.10+.18*max(n.y,0.))*.48;base=mix(base,base*.36,depthBands*.22);col=base*(.16+.82*diff)+spec*mix(vec3(.72),c2*.72,.35)+rim*mix(c0,vec3(.55,.14,.48),.4)*(.25+.65*p3.x);col=mix(col,col*.42+c2*.16,p2.y*.35);}
    // Material pass: the topology selects a distinct surface language while
    // the measured genome parameters control its strength.
    float material=mod(floor(archetype),5.);float grain=.5+.5*sin(pos.x*19.+pos.y*11.+pos.z*34.);float sheen=.5+.5*sin(length(pos)*18.+atan(pos.y,pos.x)*5.+time*.18);
    if(hit){
      if(material<1.) col=mix(col,c2,.28*sheen)+c1*(.08+.16*sheen);
      else if(material<2.) col=mix(col,vec3(1.),.16+.20*p2.y)+c2*.10*grain;
      else if(material<3.) col+=c2*(.10+.22*p2.z)+c1*.08*step(.75,grain);
      else if(material<4.) col*=.72+.28*grain;
      else col=mix(col,c1,.12+.24*sheen);
    }
    col*=smoothstep(1.55,.18,length(q));col=pow(max(col,0.),vec3(.82));outColor=vec4(clamp(col,0.,1.),1.);}
  `;
  const vertex100=vertex.replace('#version 300 es\n','').replace('in vec2 position;out vec2 uv;','attribute vec2 position;varying vec2 uv;');
  const fragment100=fragment.replace('#version 300 es\n','').replace('precision highp float;in vec2 uv;out vec4 outColor;','precision highp float;varying vec2 uv;').replace('outColor=','gl_FragColor=');
  let gl,program,canvas,ctx2d,state=null,frame=0,lastPaint=0,drag=null,orbit=[-.18,.12],webglVersion=0,software3d=false,inViewport=false;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function attachControls(){canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;orbit[0]+=(e.clientX-drag[0])*.006;orbit[1]=Math.max(-.9,Math.min(.9,orbit[1]+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',()=>drag=null);}
  function init(){if(gl||software3d)return true;canvas=document.getElementById('lineage-canvas');if(!canvas)return false;canvas.width=600;canvas.height=600;new IntersectionObserver(entries=>{inViewport=entries[0]?.isIntersecting===true;},{rootMargin:'80px'}).observe(canvas);const options={antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'};gl=canvas.getContext('webgl2',options);webglVersion=gl?2:0;if(!gl){gl=canvas.getContext('webgl',options)||canvas.getContext('experimental-webgl',options);webglVersion=gl?1:0;}const label=document.getElementById('lineage-canvas-label');if(!gl){ctx2d=canvas.getContext('2d');if(!ctx2d)return false;software3d=true;canvas.dataset.renderer='software-3d';if(label)label.dataset.renderer='SOFTWARE MESH / TRUE 3D';attachControls();return true;}const vs=webglVersion===2?vertex:vertex100,fs=webglVersion===2?fragment:fragment100;program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);canvas.dataset.renderer='webgl'+webglVersion;if(label)label.dataset.renderer='WEBGL '+webglVersion+' / TRUE 3D';const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);attachControls();return true;}
  function hex(value){const v=(value||'#ff73b4').replace('#','');return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255);}
  function archetypeCode(contributor){
    // topology_code is the exact macro body sent to TouchDesigner. Keeping it
    // authoritative prevents the browser concept label and TD geometry from
    // drifting into different families.
    if(Number.isFinite(Number(contributor.topology_code)))return Math.max(0,Math.min(15,Math.round(Number(contributor.topology_code))));
    if(Number.isFinite(Number(contributor.concept_archetype_code)))return Math.max(0,Math.min(15,Math.round(Number(contributor.concept_archetype_code))));
    const plan=(contributor.body_plan||'').toLowerCase();
    // Canonical project lineages must remain aligned with species_genome.py.
    // These precede the broader vocabulary rules because several names contain
    // words (for example "time") that would otherwise select a different family.
    if(plan.includes('dual_self_synk_portal'))return 0;
    if(plan.includes('reality_fiction_parallax'))return 15;
    if(plan.includes('emotional_growth_strata'))return 2;
    if(plan.includes('boyhood_time_current'))return 3;
    if(plan.includes('youth_resistance_shell'))return 4;
    if(plan.includes('self_producing_polyphony'))return 5;
    if(/mobius|ribbon|stream|liquid/.test(plan))return 3;
    if(/wing|cocoon|flight|butterfly/.test(plan))return 4;
    if(/clock|time|cycle|phase/.test(plan))return 13;
    if(/mask|shadow|dark|phantom|night/.test(plan))return 12;
    if(/prism|crystal|light|spectrum|chrome/.test(plan))return 7;
    if(/crown|tower|peak|throne/.test(plan))return 10;
    if(/wave|tidal|echo|resonance|sound/.test(plan))return 11;
    if(/flower|bloom|seed|petal|garden/.test(plan))return 14;
    if(/portal|threshold|cavity|gateway|corridor/.test(plan))return 0;
    if(/gel|soft|capsule|bubble|elastic/.test(plan))return 1;
    if(/blade|fin|forward|ascending|arc|strata|growth/.test(plan))return 2;
    if(/armour|engine|turbine|machine|craft/.test(plan))return 6;
    if(/modular|grid|node|lattice|polyphony/.test(plan))return 9;
    if(/colony|constellation|multi|unity|friendship/.test(plan))return 5;
    if(/orbital|orbit|stellar|star|lunar|solar|comet|planet/.test(plan))return 8;
    return 15;
  }
  function speciesVariant(contributor){const curated=Number(contributor?.visual_variant);if(Number.isFinite(curated))return Math.max(0,Math.min(1,curated));const value=String(contributor.body_plan||contributor.species||contributor.artist||'archive_signal');let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}return ((hash>>>0)%10007)/10006;}
  function materialIndex(contributor,code){const explicit=Number(contributor?.material_variant);return Number.isFinite(explicit)?Math.max(0,Math.min(4,Math.round(explicit))):code%5;}
  function colour(value){const rgb=hex(value);return rgb.map(v=>Math.round(v*255));}
  function mixColour(a,b,t,light=1){return `rgb(${a.map((v,i)=>Math.max(0,Math.min(255,Math.round((v+(b[i]-v)*t)*light)))).join(',')})`;}
  function mesh(){return {vertices:[],faces:[]};}
  function addEllipsoid(target,rx,ry,rz,cx=0,cy=0,cz=0,turn=0,nu=12,nv=18){const start=target.vertices.length,ct=Math.cos(turn),st=Math.sin(turn);for(let i=0;i<=nu;i++){const th=i/nu*Math.PI,s=Math.sin(th),c=Math.cos(th);for(let j=0;j<nv;j++){const ph=j/nv*Math.PI*2,x=rx*s*Math.cos(ph),y=ry*c,z=rz*s*Math.sin(ph);target.vertices.push([x*ct-y*st+cx,x*st+y*ct+cy,z+cz]);}}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=start+i*nv+j,b=start+i*nv+(j+1)%nv,c=start+(i+1)*nv+(j+1)%nv,d=start+(i+1)*nv+j;target.faces.push([a,b,c,d]);}}
  function addTorus(target,R,r,axis=0,nu=18,nv=10){const start=target.vertices.length;for(let i=0;i<nu;i++){const u=i/nu*Math.PI*2;for(let j=0;j<nv;j++){const v=j/nv*Math.PI*2,x=(R+r*Math.cos(v))*Math.cos(u),y=(R+r*Math.cos(v))*Math.sin(u),z=r*Math.sin(v);target.vertices.push(axis===0?[x,y,z]:axis===1?[x,z,y]:[z,y,x]);}}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=start+i*nv+j,b=start+i*nv+(j+1)%nv,c=start+((i+1)%nu)*nv+(j+1)%nv,d=start+((i+1)%nu)*nv+j;target.faces.push([a,b,c,d]);}}
  function buildSoftwareMesh(code,p,variant){
    const m=mesh(),mass=.58+.38*p[0],span=.68+.64*p[8],v=variant,ring=(count,rx,ry,rz,r=.6)=>{for(let i=0;i<count;i++){const a=i/count*Math.PI*2;addEllipsoid(m,rx,ry,rz,Math.cos(a)*r,Math.sin(a)*r,.16*Math.sin(a*2+v*6),a,8,12);}};
    if(code===0){addTorus(m,.61+.2*v,.07+.10*p[7]);addEllipsoid(m,.54+.3*v,.11+.07*p[6],.12+.07*v,-.48,.02,0,.18+.45*v);addEllipsoid(m,.72-.16*v,.11+.07*p[6],.18-.06*v,.52,-.08,.05,-.48+.30*v);}
    else if(code===1){addEllipsoid(m,mass*.72,mass*(.88+.2*v),.48+.18*(1-v));ring(5+Math.floor(v*4),.14+.10*p[6],.22+.08*v,.13,.42+.18*p[8]);}
    else if(code===2){addEllipsoid(m,.25+.12*v,.96+.25*p[8],.26+.13*(1-v));for(let i=0;i<5+Math.floor(v*3);i++){const y=-.68+i*.28,side=i%2?1:-1;addEllipsoid(m,.52+.25*v,.06+.04*p[6],.11,side*.32,y,.08*Math.sin(i+v*5),side*.35,8,14);}}
    else if(code===3){addTorus(m,.60+.23*v,.055+.075*p[7],0,22,9);addTorus(m,.43+.22*(1-v),.04+.055*p[6],v>.5?2:1,20,8);}
    else if(code===4){addEllipsoid(m,.31+.13*v,.68+.22*p[0],.3+.08*(1-v));addEllipsoid(m,span*.7,.15+.11*p[6],.14,-.51,.25,.10,.35,10,16);addEllipsoid(m,span*.72,.15+.11*p[6],.14,.58,.28,-.08,-.42,10,16);}
    else if(code===5){ring(6+Math.floor(v*5),.09+.07*p[0],.14+.08*v,.09+.04*v,.58+.15*v);addEllipsoid(m,.14+.11*p[0],.16+.12*v,.14);}
    else if(code===6){addEllipsoid(m,mass*.72,mass*.76,mass*.6,0,0,0,(v-.5)*.3,8,11);ring(5+Math.floor(v*4),.30+.15*v,.07+.05*p[6],.08,.5+.08*v);}
    else if(code===7){addEllipsoid(m,.42+.14*p[0],.70+.15*v,.31,0,0,0,.4+(v-.5)*.7,6,8);addEllipsoid(m,.08,.65,.08,-.42,.05,.08,.55,6,10);addEllipsoid(m,.08,.65,.08,.42,.05,-.08,-.55,6,10);}
    else if(code===8){addEllipsoid(m,.31+.14*p[0],.31+.14*p[0],.31+.14*p[0]);addTorus(m,.68+.15*v,.035+.05*p[7],1);addTorus(m,.50+.18*(1-v),.03+.045*p[6],2);addEllipsoid(m,.11,.11,.11,.62,.28,.16);}
    else if(code===9){for(let i=0;i<9;i++){const x=i%3-1,y=Math.floor(i/3)-1;addEllipsoid(m,.13+.04*p[0],.13+.04*p[0],.12,x*.35,y*.35,.1*Math.sin(i+v*8),i*.08,6,8);}}
    else if(code===10){addEllipsoid(m,.27+.12*p[0],.74+.18*p[8],.25);for(let i=0;i<6;i++){const x=(i-2.5)*.16;addEllipsoid(m,.055,.38+.12*Math.sin(i+v*5),.055,x,.62+.08*Math.sin(i),.06*Math.sin(i+v*6),x*.8,6,9);}}
    else if(code===11){for(let i=0;i<9;i++){const x=-.82+i*.205,y=.3*Math.sin(i*(.72+.22*v));addEllipsoid(m,.16,.055+.04*p[7],.07,x,y,.14*Math.sin(i+v*7),Math.atan2(.3*Math.cos(i),.205),6,10);}addTorus(m,.32+.12*v,.03+.04*p[6],1);}
    else if(code===12){addEllipsoid(m,.50+.12*p[0],.64+.12*v,.27);addTorus(m,.18,.05,1,14,7);addTorus(m,.18,.05,2,14,7);addEllipsoid(m,.07,.45,.07,-.38,.58,.08,.55,6,9);addEllipsoid(m,.07,.45,.07,.38,.58,-.08,-.55,6,9);}
    else if(code===13){addTorus(m,.64+.12*p[14],.06+.05*p[7]);addEllipsoid(m,.08,.55,.07,0,.18,0,v*1.4,6,10);addEllipsoid(m,.07,.40,.06,.12,.05,.05,-v*.9,6,10);addEllipsoid(m,.13,.13,.13);}
    else if(code===14){addEllipsoid(m,.22+.12*p[0],.22+.12*p[0],.20);ring(6+Math.floor(v*4),.11+.08*p[6],.34+.15*v,.09,.46+.18*p[8]);}
    else{addEllipsoid(m,mass*.52,mass*.62,mass*.48,0,0,0,(v-.5)*.22,12,18);addTorus(m,.70+.14*v,.03+.05*p[7],1);addTorus(m,.52+.18*(1-v),.03+.04*p[6],2);addTorus(m,.84-.12*v,.02+.03*p[7],0);}
    return m;
  }
  function rotatePoint(v,ay,ax){let [x,y,z]=v,cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax),x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx;return [x1,y1,z2];}
  function renderSoftware(ms){const contributor=state.contributor,params=state.mode==='base'?contributor.base_parameters:contributor.parameters,p=order.map(k=>Number(params?.[k]??.5)),variant=speciesVariant(contributor),code=archetypeCode(contributor),model=buildSoftwareMesh(code,p,variant),ay=orbit[0]+ms*.00016*(.35+p[13]),ax=orbit[1]+(variant-.5)*.12,verts=model.vertices.map(v=>rotatePoint(v,ay,ax)),projected=verts.map(v=>{const s=640/(v[2]+4.25);return [canvas.width*.5+v[0]*s,canvas.height*.48-v[1]*s,v[2]];}),faces=[];for(const indices of model.faces){const a=verts[indices[0]],b=verts[indices[1]],c=verts[indices[2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1,light=Math.max(.12,(n[0]*-.35+n[1]*.62+n[2]*.7)/len),depth=indices.reduce((s,i)=>s+verts[i][2],0)/indices.length;if(n[2]>0)faces.push({indices,light,depth});}faces.sort((a,b)=>a.depth-b.depth);const colours=(state.palette||[]).concat(['#ff73b4','#75c8ff','#fff4f8']),ca=colour(colours[0]),cb=colour(colours[1]);ctx2d.clearRect(0,0,canvas.width,canvas.height);const bg=ctx2d.createRadialGradient(canvas.width*.5,canvas.height*.45,10,canvas.width*.5,canvas.height*.5,canvas.width*.62);bg.addColorStop(0,'#24101e');bg.addColorStop(.48,'#09060c');bg.addColorStop(1,'#020203');ctx2d.fillStyle=bg;ctx2d.fillRect(0,0,canvas.width,canvas.height);ctx2d.save();ctx2d.shadowColor=colours[0];ctx2d.shadowBlur=13+28*p[12];for(const face of faces){ctx2d.beginPath();face.indices.forEach((i,k)=>{const q=projected[i];k?ctx2d.lineTo(q[0],q[1]):ctx2d.moveTo(q[0],q[1]);});ctx2d.closePath();const tone=.34+face.light*.72,t=.5+.5*Math.sin(face.depth*5+code+variant*4);ctx2d.fillStyle=mixColour(ca,cb,t,tone);ctx2d.strokeStyle=mixColour(cb,[255,235,246],.42,Math.min(1.2,tone+.18));ctx2d.lineWidth=.7;ctx2d.fill();ctx2d.stroke();}ctx2d.restore();ctx2d.fillStyle='#c9aeba';ctx2d.font='11px Consolas';ctx2d.fillText('UNIQUE SPECIES MESH · '+faces.length+' VISIBLE FACES',26,canvas.height-28);}
  function uniform(name,...values){const location=gl.getUniformLocation(program,name);if(values.length===1)gl.uniform1f(location,values[0]);else if(values.length===2)gl.uniform2f(location,...values);else if(values.length===3)gl.uniform3f(location,...values);else gl.uniform4f(location,...values);}
  function render(ms){frame=requestAnimationFrame(render);if(!state||document.hidden||!inViewport||canvas.closest('[hidden]')||!canvas.getClientRects().length)return;if(ms-lastPaint<50)return;lastPaint=ms;if(software3d){renderSoftware(ms);return;}gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);uniform('resolution',canvas.width,canvas.height);uniform('time',ms*.001);const variant=speciesVariant(state.contributor),macro=archetypeCode(state.contributor);uniform('archetype',macro);uniform('variant',variant);uniform('mode',state.mode==='base'?0:1);uniform('orbit',...orbit);const parameters=state.mode==='base'?state.contributor.base_parameters:state.contributor.parameters,values=order.map(key=>Number(parameters?.[key]??.5));uniform('p0',...values.slice(0,4));uniform('p1',...values.slice(4,8));uniform('p2',...values.slice(8,12));uniform('p3',...values.slice(12,16));const colours=(state.palette||[]).concat(['#ff73b4','#75c8ff','#fff4f8']);uniform('c0',...hex(colours[0]));uniform('c1',...hex(colours[1]));uniform('c2',...hex(colours[2]));gl.drawArrays(gl.TRIANGLES,0,3);}
  window.SpeciesAtlas3D={setSpecimen(contributor,palette,mode){if(!init())return false;state={contributor:{...contributor},palette,mode};if(mode==='mutated'&&Number.isFinite(Number(contributor.mutation_variant)))state.contributor.visual_variant=Math.max(0,Math.min(1,Number(contributor.mutation_variant)));const code=archetypeCode(state.contributor);canvas.dataset.topology=String(code);canvas.dataset.topologyName=topologyNames[code];canvas.dataset.material=materialNames[materialIndex(state.contributor,code)];if(!frame)frame=requestAnimationFrame(render);return true;},status(){const code=state?archetypeCode(state.contributor):null;return {renderer:software3d?'software-3d':(webglVersion?`webgl${webglVersion}`:'unavailable'),archetype:code,topology:code===null?null:topologyNames[code],material:code===null?null:materialNames[materialIndex(state.contributor,code)]};}};
})();
