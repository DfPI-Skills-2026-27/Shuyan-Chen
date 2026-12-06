"use strict";
/* Built-in software 3D atlas. This guarantees a real rotating mesh even when the
   local server has not yet reloaded the standalone WebGL renderer route. */
(() => {
  if(window.SpeciesAtlas3D)return;
  const order=['body_mass','cavity_depth','symmetry','branch_count','branch_curvature','sharpness','softness','membrane','appendage_span','transparency','metalness','particle_density','emission','motion_speed','orbit','pulse'];
  let canvas,ctx,state,raf=0,drag=null,orbit=[-.25,.18],lastPaint=0,inViewport=false;
  const rgb=value=>{const v=(value||'#ff73b4').replace('#','');return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16));};
  const mix=(a,b,t,k)=>`rgb(${a.map((v,i)=>Math.max(0,Math.min(255,Math.round((v+(b[i]-v)*t)*k)))).join(',')})`;
function code(c){const p=(c.body_plan||'').toLowerCase();if(/dual_self|synk|portal|threshold|cavity|orbital/.test(p))return 0;if(/reality_fiction|parallax/.test(p))return 7;if(/gel|soft|capsule|bloom|seed/.test(p))return 1;if(/emotional_growth|strata|ascending|fin|blade|forward/.test(p))return 2;if(/boyhood_time|current|ribbon|stream|mobius|kinetic/.test(p))return 3;if(/youth_resistance|resistance_shell|cocoon|wing|flight/.test(p))return 4;if(/self_producing|polyphony|loom|colony|constellation|garden|node/.test(p))return 5;if(/armour|prism|crystal|engine|turbine|crown/.test(p))return 6;return 7;}
  function speciesVariant(c){const value=String(c.body_plan||c.species||c.artist||'archive_signal');let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}return ((hash>>>0)%10007)/10006;}
  function model(){return {v:[],f:[]};}
  function ellipsoid(m,rx,ry,rz,cx=0,cy=0,cz=0,turn=0,nu=11,nv=16){const start=m.v.length,ct=Math.cos(turn),st=Math.sin(turn);for(let i=0;i<=nu;i++){const th=i/nu*Math.PI,s=Math.sin(th),c=Math.cos(th);for(let j=0;j<nv;j++){const ph=j/nv*Math.PI*2,x=rx*s*Math.cos(ph),y=ry*c,z=rz*s*Math.sin(ph);m.v.push([x*ct-y*st+cx,x*st+y*ct+cy,z+cz]);}}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=start+i*nv+j,b=start+i*nv+(j+1)%nv,c=start+(i+1)*nv+(j+1)%nv,d=start+(i+1)*nv+j;m.f.push([a,b,c,d]);}}
  function torus(m,R,r,axis=0,nu=20,nv=9){const start=m.v.length;for(let i=0;i<nu;i++){const u=i/nu*Math.PI*2;for(let j=0;j<nv;j++){const v=j/nv*Math.PI*2,x=(R+r*Math.cos(v))*Math.cos(u),y=(R+r*Math.cos(v))*Math.sin(u),z=r*Math.sin(v);m.v.push(axis===0?[x,y,z]:axis===1?[x,z,y]:[z,y,x]);}}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=start+i*nv+j,b=start+i*nv+(j+1)%nv,c=start+((i+1)%nu)*nv+(j+1)%nv,d=start+((i+1)%nu)*nv+j;m.f.push([a,b,c,d]);}}
  function anatomy(kind,p,variant){const m=model(),mass=.62+.34*p[0],span=.75+.55*p[8],v=variant;
    if(kind===0){/* aespa: four physical/data-self pairs exchange signals across a permeable SYNK membrane. */
      torus(m,.52,.065+.035*p[7],0,32,10);torus(m,.38,.030,1,28,8);
      for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.38,x=Math.cos(a)*.66,y=Math.sin(a)*.52;
        ellipsoid(m,.10,.21,.09,x,y,.24,a,9,15);ellipsoid(m,.08,.17,.075,x*.72,y*.72,-.31,-a,8,14);
        ellipsoid(m,.035,.035,.035,x*.44,y*.44,0,0,6,9);
      }
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ellipsoid(m,.31,.045,.08,Math.cos(a)*.25,Math.sin(a)*.25,Math.sin(a*2)*.15,a,8,14);}
    }
    else if(kind===1){/* ILLIT: five real selves cross a shared membrane into five unstable imagined selves. */
      torus(m,.36,.035,1,30,9);torus(m,.63,.022,2,34,8);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.18,r=.47+.05*Math.sin(i*2.3),x=Math.cos(a)*r,y=Math.sin(a)*r*.82,z=Math.sin(a*2)*.16;
        ellipsoid(m,.18+.05*p[6],.42+.09*p[0],.16+.06*p[7],x,y,z,a-Math.PI/2,14,22);
        ellipsoid(m,.12,.30,.12,x*.72+.18*Math.cos(a+.9),y*.72+.18*Math.sin(a+.9),-z-.28,a+.48,12,18);
        ellipsoid(m,.055,.055,.055,x*1.48,y*1.34,z*.6,0,8,12);
      }}
    else if(kind===2){/* RIIZE: experience is recorded as an incomplete, continually re-layered emotional body. */
      for(let i=0;i<9;i++){const t=i/8,a=t*Math.PI*2.35-.8,y=-.82+t*1.64,r=.08+.19*t,x=Math.cos(a)*r,z=Math.sin(a)*r;
        ellipsoid(m,.23+.24*t,.07+.018*i,.18+.10*t,x,y,z,a*.35,11,20);
        if(i>1&&i%2===0){const side=i%4===0?1:-1,reach=.28+.075*i;ellipsoid(m,reach,.055,.12,x+side*reach*.46,y+.03,z,side*(.34+.03*i),9,17);}
      }
      torus(m,.30,.035,1,28,8);torus(m,.58,.026,1,30,8);
    }
    else if(kind===3){/* TWS: six presences move through an elastic day/week field with no fixed beginning. */
      torus(m,.72,.045,0,34,9);torus(m,.58,.035,1,32,8);torus(m,.46,.030,2,30,8);
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.25,x=Math.cos(a)*.68,y=Math.sin(a)*.50,z=Math.sin(a*2)*.34;
        ellipsoid(m,.25,.075,.105,x,y,z,a+.42,10,18);ellipsoid(m,.07,.15,.07,x*.58,y*.58,-z*.64,-a,9,15);
      }
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ellipsoid(m,.035,.035,.035,Math.cos(a)*.86,Math.sin(a)*.62,Math.sin(a*3)*.22,0,6,9);}
    }
    else if(kind===4){/* BTS: seven voices deform a broken pressure field from within. */
      torus(m,.49,.033,1,30,8);
      for(let i=0;i<7;i++){const t=i/6,a=t*Math.PI*2.7+.35,r=.18+.13*Math.sin(i*1.7),x=Math.cos(a)*r,y=-.50+t,z=Math.sin(a)*(.20+.08*(i%2));
        ellipsoid(m,.07+.018*(i%3),.27+.045*(i%2),.075,x,y,z,a*.38,9,16);
        ellipsoid(m,.035,.035,.035,x*1.45,y*.82,z*1.45,0,6,9);
      }
      for(let i=0;i<11;i++){const a=i/11*Math.PI*2+.18,r=.58+.08*Math.sin(i*2.4),x=Math.cos(a)*r,y=Math.sin(a)*r*.76,z=Math.sin(a*2.2)*.32;
        ellipsoid(m,.23+.045*(i%3),.045,.105,x,y,z,a+.25*Math.sin(i),8,14);
      }
      ellipsoid(m,.13,.20,.14,-.04,.02,.03,.62,9,14);
    }
    else if(kind===5){/* SEVENTEEN: 13 makers circulate through three specialist production chambers. */
      torus(m,.47,.055,0,30,9);torus(m,.47,.055,1,30,9);torus(m,.47,.055,2,30,9);
      for(let i=0;i<13;i++){const unit=i%3,phase=i/13*Math.PI*4+unit*.7,r=.40+.15*(i%4)/3,x=Math.cos(phase)*r,y=Math.sin(phase*.5)*.56,z=Math.sin(phase)*r;
        ellipsoid(m,.075,.16+.035*(i%3),.075,x,y,z,phase*.45,8,13);
      }
      ellipsoid(m,.18,.28,.18,0,0,0,.35,10,16);torus(m,.24,.026,0,24,7);
    }
    else if(kind===6){/* armoured energy: faceted shell fractured by outward force */ellipsoid(m,mass*.70,mass*.78,mass*.64,0,0,0,0,9,13);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ellipsoid(m,.44,.075,.095,Math.cos(a)*.54,Math.sin(a)*.54,Math.sin(a*3)*.12,a,7,12);}}
    else{/* archive signal: one seed organising two unstable orbits */ellipsoid(m,mass*.56,mass*.62,mass*.54,0,0,0,0,16,22);torus(m,.80,.045,1,28,9);torus(m,.66,.038,2,26,8);}
    /* Every researched body plan receives a deterministic structural mutation.
       This changes silhouette and spatial rhythm without adding per-frame cost. */
    const sx=.94+v*.38,sy=1.23-v*.24,sz=.86+(1-v)*.42,twist=(v-.5)*1.18,bend=(v-.5)*.22;
    m.v.forEach(point=>{const x=point[0],y=point[1],z=point[2],a=y*twist,ca=Math.cos(a),sa=Math.sin(a);point[0]=(x*ca-z*sa)*sx*1.16+Math.sin(y*(2.2+v*2.6)+v*6.28)*bend;point[1]=y*sy*1.16;point[2]=(x*sa+z*ca)*sz*1.16+Math.cos(y*(1.7+v*2.1))*bend*.55;});return m;}
  function rotate(v,ay,ax){let[x,y,z]=v,cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax),x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx;return[x1,y1,z2];}
  function draw(ms){raf=requestAnimationFrame(draw);if(!state||document.hidden)return;const parameters=state.mode==='base'?state.contributor.base_parameters:state.contributor.parameters,p=order.map(k=>Number(parameters?.[k]??.5)),variant=speciesVariant(state.contributor),kind=(code(state.contributor)+Math.floor(variant*8))%8,m=anatomy(kind,p,variant),ay=orbit[0]+Math.sin(ms*.00022*(.65+p[13]))*(.30+.25*variant),ax=orbit[1]+Math.sin(ms*.00013+kind+variant*3)*(.05+.08*variant),vertices=m.v.map(x=>rotate(x,ay,ax)),q=vertices.map(x=>{const s=640/(x[2]+4.25);return[canvas.width*.5+x[0]*s,canvas.height*.48-x[1]*s,x[2]];}),faces=[];for(const ids of m.f){const a=vertices[ids[0]],b=vertices[ids[1]],c=vertices[ids[2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...n)||1;if(n[2]>0)faces.push({ids,z:ids.reduce((s,i)=>s+vertices[i][2],0)/ids.length,l:Math.max(.08,(n[0]*-.28+n[1]*.58+n[2]*.76)/len)});}faces.sort((a,b)=>a.z-b.z);const palette=(state.palette||[]).concat(['#ff73b4','#75c8ff']),album=rgb(palette[0]),accents=[[84,202,255],[255,123,205],[176,204,255],[73,214,237],[187,129,255],[119,222,255],[255,76,157],[155,116,255]],accent=accents[kind],a=album.map((value,i)=>Math.round(value*.42+accent[i]*.58)),b=rgb(palette[1]);ctx.clearRect(0,0,canvas.width,canvas.height);const bg=ctx.createRadialGradient(360,320,18,360,360,440);bg.addColorStop(0,`rgba(${accent.join(',')},.16)`);bg.addColorStop(.48,'#0a0710');bg.addColorStop(1,'#020203');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);const aura=ctx.createRadialGradient(360,345,8,360,345,150+p[0]*70);aura.addColorStop(0,`rgba(${accent.join(',')},.18)`);aura.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=aura;ctx.fillRect(120,100,480,480);ctx.save();ctx.globalAlpha=.94;ctx.shadowColor=`rgb(${accent.join(',')})`;ctx.shadowBlur=12+18*p[12];for(const face of faces){ctx.beginPath();face.ids.forEach((i,k)=>k?ctx.lineTo(q[i][0],q[i][1]):ctx.moveTo(q[i][0],q[i][1]));ctx.closePath();const t=.5+.5*Math.sin(face.z*3.2+kind+variant*4),tone=.30+face.l*.78;ctx.fillStyle=mix(a,b,t,tone);ctx.fill();}ctx.globalAlpha=.20;ctx.strokeStyle='rgba(255,240,249,.38)';ctx.lineWidth=.32;for(const face of faces.filter((_,i)=>i%4===0)){ctx.beginPath();face.ids.forEach((id,k)=>k?ctx.lineTo(q[id][0],q[id][1]):ctx.moveTo(q[id][0],q[id][1]));ctx.closePath();ctx.stroke();}ctx.restore();ctx.fillStyle='#a98f9f';ctx.font='10px Consolas';ctx.fillText('UNIQUE BODY PLAN / DRAG TO ORBIT',25,canvas.height-26);}
  function init(){if(ctx)return true;canvas=document.getElementById('lineage-canvas');if(!canvas)return false;ctx=canvas.getContext('2d');if(!ctx)return false;new IntersectionObserver(entries=>{inViewport=entries[0]?.isIntersecting===true;},{rootMargin:'80px'}).observe(canvas);canvas.dataset.renderer='software-3d';const label=document.getElementById('lineage-canvas-label');if(label)label.dataset.renderer='TRUE 3D MESH';canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;orbit[0]+=(e.clientX-drag[0])*.007;orbit[1]=Math.max(-1,Math.min(1,orbit[1]+(e.clientY-drag[1])*.007));drag=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',()=>drag=null);return true;}
  const renderMeshFrame=draw;
  draw=function(ms){
    if(!state||document.hidden||!inViewport||canvas.closest('[hidden]')||!canvas.getClientRects().length||ms-lastPaint<50){raf=requestAnimationFrame(draw);return;}
    lastPaint=ms;
    renderMeshFrame(ms);
  };
  window.SpeciesAtlas3D={setSpecimen(contributor,palette,mode){if(!init())return false;state={contributor,palette,mode};if(!raf)raf=requestAnimationFrame(draw);return true;},status(){return{renderer:'software-3d',archetype:state?code(state.contributor):null};}};
})();
(() => {
  const workspace = $('composition-workspace');
  const canvas = $('composition-canvas');
  const topologyNames=['GATEWAY','MAGNETIC SOFT BODY','ASCENDING FINS','CONTINUOUS RIBBON','COCOON WINGS','COORDINATED COLONY','ARMOURED ENGINE','REFRACTIVE PRISM','CELESTIAL ORBITS','MODULAR LATTICE','CROWN TOWER','RESONANCE WAVE','SHADOW MASK','TEMPORAL MECHANISM','BOTANICAL GROWTH','SIGNAL ORGANISM'];
  const roadmap = document.querySelector('.creation-roadmap');
  roadmap.replaceChildren(...['Choose five releases','Decode visual + sound DNA','Discover five lineages','Set identity + weights','Grow a personal species','Enter the TD habitat','Archive the specimen'].map((label,index) => {
    const item = document.createElement('li'); item.append(text('b',String(index+1).padStart(2,'0')),text('span',label)); return item;
  }));
  let sourceKey = '';
  let weights = {};
  let sculpt = emptyGrid();
  let study = null;
  let pending = null;
  let revision = 0;
  let debounce;
  let renderer;
  let rendererFrame=0;
  let rendererLastPaint=0;
  let drag = null;
  let liveResult = null;
  let tdJumpBusy = false;
  let lineageEvidence = null;
  let lineageIndex = 0;
  let lineagesSeen = new Set();
  let lineagePreviewMode = 'base';
  let lineagePreviewFrame = 0;
  let lineagePreviewContributor = null;
  const lineageEvidenceFallback={schema:'btc-lineage-evidence-v1',artists:{
    'SEVENTEEN':{review_status:'verified_official_basis',concept_basis:'Thirteen members and three specialised units form one self-producing team.',translation_rationale:'Diamond Colony translates coordinated specialisation into crystalline nodes that synchronise as one body.',sources:[{url:'https://www.pledis.co.kr/artist/detail/seventeen/profile/'}]},
    'ILLIT':{review_status:'verified_official_basis',concept_basis:'SUPER REAL ME places ordinary teenage experience beside private imagination, candid feeling and self-directed possibility.',translation_rationale:'Parallax Dream Organism separates five real and five imagined selves across one shared membrane.',sources:[{url:'https://beliftlab.com/artist/discography/ILLIT/8?lang=en'}]},
    'TWS':{review_status:'verified_official_basis',concept_basis:'Twenty Four Seven With Us turns ordinary time into special youthful moments through Boyhood Pop.',translation_rationale:'Continuous Boyhood Current makes six presences circulate through overlapping day-to-week fields.',sources:[{url:'https://www.pledis.co.kr/artist/detail/TWS/profile/'}]},
    'RIIZE':{review_status:'verified_official_basis',concept_basis:'RIIZE documents shared growth and lived feeling through Rise + Realize and Emotional Pop.',translation_rationale:'Emotive Strata Organism deposits each experience as a layer that redirects later growth.',sources:[{url:'https://cdn2.smentertainment.com/wp-content/uploads/2024/02/2Q23_PPT_ENG_F_CEO-Message.pdf-2023.08.02-1.pdf#page=6'}]},
    'BTS':{review_status:'verified_official_basis',concept_basis:'The debut school trilogy voiced young people resisting imposed expectations and searching for dreams of their own.',translation_rationale:'Youth Resistance Organism turns seven voices pressing through a social-pressure field into a perforated living shell.',sources:[{url:'https://bts.ibighit.com/eng/discography/detail/2_cool_4_school.html'}]},
    'Hearts2Hearts':{review_status:'verified_official_basis',concept_basis:'Genuine emotions, heartfelt messages and a mystical musical identity create connection with fans.',translation_rationale:'Prismatic Symbiote is an authored metaphor for emotional exchange between two luminous cores.',sources:[{url:'https://cdn2.smentertainment.com/wp-content/uploads/2025/02/4Q24_ScriptENG_CEO-Message_20250210_vF-1.pdf#page=4'}]},
    'GOT7':{review_status:'partial_official_basis',concept_basis:'Flight Log repeatedly uses flight as a narrative frame, while 7 for 7 foregrounds the seven-member collective.',translation_rationale:'Flight Crystal turns those recurring references into a faceted airborne body with seven fins.',sources:[{url:'https://www.youtube.com/watch?v=Q4vFviZ4qw0'}]},
    'aespa':{review_status:'verified_official_basis',concept_basis:'aespa debuted around encounters between human members and data-born ae counterparts in a connected virtual world.',translation_rationale:'SYNK Parallax Organism places four physical/data-self pairs on opposite sides of a permeable signal membrane.',sources:[{url:'https://cdn2.smentertainment.com/wp-content/uploads/2024/02/2021_SM_ENTERTAINMENT_sustainability_report_EN.pdf#page=13'}]}
  }};
  /* LEGACY PHOTO-COLLAGE ASSETS DISABLED
  The project now grows a five-lineage digital species instead of assembling
  cover fragments. Keeping this source dormant for one migration cycle makes
  rollback possible without making the browser parse the obsolete asset map.
  const modelTraceOptions = {
    'A_2010-2017/1555389971':[
      {label:'Left performer',file:'model_traces/A_2010-2017_1555389971/01_performer_left.png',method:'YOLO box + SAM mask'},
      {label:'Central performer',file:'model_traces/A_2010-2017_1555389971/02_performer_center.png',method:'YOLO box + SAM mask'},
      {label:'Foreground performer',file:'model_traces/A_2010-2017_1555389971/03_performer_front.png',method:'YOLO box + SAM mask'}
    ],
    'A_2010-2017/1555401119':[
      {label:'Left portrait cluster',file:'model_traces/A_2010-2017_1555401119/01_portrait_left.png',method:'YOLO box + SAM mask'},
      {label:'Central portrait',file:'model_traces/A_2010-2017_1555401119/02_portrait_center.png',method:'YOLO box + SAM mask'},
      {label:'Right portrait cluster',file:'model_traces/A_2010-2017_1555401119/03_portrait_right.png',method:'YOLO box + SAM mask'}
    ],
    'A_2010-2017/1107471199':[
      {label:'Member huddle',file:'model_traces/A_2010-2017_1107471199/01_member_huddle.png',method:'SAM prompted mask'},
      {label:'Iridescent feather',file:'model_traces/A_2010-2017_1107471199/02_iridescent_feather.png',method:'SAM prompted mask'},
      {label:'Seventeen script',file:'model_traces/A_2010-2017_1107471199/03_seventeen_script.png',method:'SAM prompted mask'}
    ],
    'A_2010-2017/1698478178':[
      {label:'Stocking legs',file:'model_traces/A_2010-2017_1698478178/01_stocking_legs.png',method:'SAM prompted mask'},
      {label:'Bad But Good script',file:'model_traces/A_2010-2017_1698478178/02_bad_but_good_script.png',method:'SAM prompted mask'},
      {label:'miss A logo',file:'model_traces/A_2010-2017_1698478178/03_miss_a_logo.png',method:'SAM prompted mask'}
    ],
    'B_2018-2026/1551479990':[
      {label:'Black cube',file:'model_traces/B_2018-2026_1551479990/01_black_cube.png',method:'SAM prompted mask'},
      {label:'Folded plane',file:'model_traces/B_2018-2026_1551479990/02_folded_plane.png',method:'SAM prompted mask'},
      {label:'Cube shadow',file:'model_traces/B_2018-2026_1551479990/03_cube_shadow.png',method:'SAM prompted mask'}
    ],
    'B_2018-2026/1741605277':[
      {label:'Magnetic logo charm',file:'model_traces/B_2018-2026_1741605277/01_magnetic_logo.png',method:'SAM prompted mask'},
      {label:'Star charm',file:'model_traces/B_2018-2026_1741605277/02_star_charm.png',method:'SAM prompted mask'},
      {label:'Bead chain',file:'model_traces/B_2018-2026_1741605277/03_bead_chain.png',method:'SAM prompted mask'}
    ],
    'B_2018-2026/1826976186':[
      {label:'KISS title block',file:'model_traces/B_2018-2026_1826976186/01_kiss_type.png',method:'SAM prompted mask'},
      {label:'SHY title block',file:'model_traces/B_2018-2026_1826976186/02_shy_type.png',method:'SAM prompted mask'},
      {label:'Music-note drawing',file:'model_traces/B_2018-2026_1826976186/03_music_note.png',method:'SAM prompted mask'}
    ],
    'B_2018-2026/1779150243':[
      {label:'Last Bell wordmark',file:'model_traces/B_2018-2026_1779150243/01_last_bell_wordmark.png',method:'Colour-key cover mask'},
      {label:'Star-light cluster',file:'model_traces/B_2018-2026_1779150243/02_star_cluster.png',method:'Colour-key cover mask'},
      {label:'Silver light ribbon',file:'model_traces/B_2018-2026_1779150243/03_silver_light_ribbon.png',method:'Colour-key cover mask'}
    ],
    'B_2018-2026/1841828519':[
      {label:'Heart locket',file:'model_traces/B_2018-2026_1841828519/01_heart_locket.png',method:'SAM prompted mask'},
      {label:'Silver key',file:'model_traces/B_2018-2026_1841828519/02_silver_key.png',method:'SAM prompted mask'},
      {label:'Blonde doll',file:'model_traces/B_2018-2026_1841828519/03_blonde_doll.png',method:'SAM prompted mask'}
    ],
    'B_2018-2026/1540251303':[
      {label:'aespa chrome logo',file:'model_traces/B_2018-2026_1540251303/01_aespa_chrome_logo.png',method:'Colour-key cover mask'},
      {label:'Black Mamba title',file:'model_traces/B_2018-2026_1540251303/02_black_mamba_title.png',method:'Colour-key cover mask'},
      {label:'Purple scale glint',file:'model_traces/B_2018-2026_1540251303/03_purple_scale_glint.png',method:'Colour-key cover mask'}
    ],
    'B_2018-2026/1688299356':[
      {label:'BOY lettering',file:'model_traces/B_2018-2026_1688299356/01_boy_lettering.png',method:'Colour-key cover mask'},
      {label:'NEXT lettering',file:'model_traces/B_2018-2026_1688299356/02_next_lettering.png',method:'Colour-key cover mask'},
      {label:'DOOR lettering',file:'model_traces/B_2018-2026_1688299356/03_door_house_lockup.png',method:'Colour-key cover mask'}
    ],
    'B_2018-2026/1749589149':[
      {label:'RIIZING cloud wordmark',file:'model_traces/B_2018-2026_1749589149/01_cloud_wordmark.png',method:'Colour-key cover mask'},
      {label:'Cloud swoosh',file:'model_traces/B_2018-2026_1749589149/02_cloud_swoosh.png',method:'Colour-key cover mask'},
      {label:'Sunrise cloud',file:'model_traces/B_2018-2026_1749589149/03_sunrise_cloud.png',method:'Colour-key cover mask'}
    ]
  };
  const gesture = {pinched:false,started:0,armed:false,point:[.5,.5],scale:1,rotation:0,cooldown:0,activeIndex:-1,selectedIndex:-1,selectionLocked:false,selectionSource:'',hoverCandidate:-1,hoverStarted:0,switchCooldown:0,label:'',captureStarted:0};
  END LEGACY PHOTO-COLLAGE ASSETS */
  let identity = {name:'THIS FAN',keywords:['Dreamy','Futuristic']};
  const keywordChoices = ['Dreamy','Powerful','Playful','Futuristic','Romantic','Rebellious','Mysterious','Minimal'];

  function emptyGrid() { return Array.from({length:25}, () => [0,0]); }
  function covers() { return [...dnaSelection.values()].map(({dataset,id}) => ({dataset,id})); }
  function selectionKey() { return [...dnaSelection.keys()].sort().join('|'); }
  function status(message) { $('composition-status').textContent = message; }
  function sendFeedback(state,title,detail) {
    const feedback=$('composition-send-feedback');
    feedback.className='td-send-feedback'+(state?' is-'+state:'');
    feedback.replaceChildren(text('strong',title),text('span',detail));
  }
  async function restoreLiveResult() {
    try {
      const response=await fetch('/api/dna/status',{cache:'no-store'}),td=await response.json();
      if(!response.ok||!td.ready||!td.fingerprint||!Array.isArray(td.sources))return;
      const active=covers().map(item=>item.dataset+'/'+item.id).sort().join('|');
      const loaded=td.sources.map(item=>item.dataset+'/'+item.id).sort().join('|');
      if(active!==loaded)return;
      liveResult={td,fingerprint:td.fingerprint,job_id:td.job_id};
      try {
        const catalogResponse=await fetch('/api/specimens',{cache:'no-store'}),catalog=await catalogResponse.json();
        const specimen=Array.isArray(catalog.items)?catalog.items.find(item=>item.job_id===td.job_id):null;
        if(specimen)liveResult.specimen={id:specimen.specimen_id,record_url:specimen.record_url};
      } catch {}
      $('composition-result-tab').disabled=false;
    } catch {}
  }
  function totalWeight() { return Object.values(weights).reduce((sum,value) => sum+value,0); }

  function persist() {
    try { localStorage.setItem('btc-composition-v3',JSON.stringify({sourceKey,weights,sculpt,identity})); } catch {}
  }

  function resetSelection() {
    sourceKey = selectionKey();
    weights = Object.fromEntries([...dnaSelection.keys()].map(key => [key,20]));
    sculpt = emptyGrid();
    identity = {name:'THIS FAN',keywords:['Dreamy','Futuristic']};
    lineageIndex = 0; lineagesSeen = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem('btc-composition-v3') || localStorage.getItem('btc-composition-v2') || 'null');
      if (saved?.sourceKey !== sourceKey) return;
      const validWeights = Object.keys(saved.weights).sort().join('|') === sourceKey &&
        Object.values(saved.weights).every(value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100) &&
        Object.values(saved.weights).some(value => value > 0);
      const validSculpt = Array.isArray(saved.sculpt) && saved.sculpt.length === 25 && saved.sculpt.every(
        point => Array.isArray(point) && point.length === 2 && point.every(value => typeof value === 'number' && Number.isFinite(value)) && Math.hypot(...point) <= .120000001);
      const validIdentity = saved.identity && typeof saved.identity.name === 'string' && saved.identity.name.length <= 28 &&
        Array.isArray(saved.identity.keywords) && saved.identity.keywords.length >= 2 && saved.identity.keywords.length <= 3 &&
        saved.identity.keywords.every(value => keywordChoices.includes(value));
      if (validWeights && validSculpt) { weights = saved.weights; sculpt = saved.sculpt; }
      if (validIdentity) {
        identity = {name:saved.identity.name.trim()?saved.identity.name.trim().slice(0,28):'THIS FAN',keywords:[...saved.identity.keywords]};
      }
    } catch {}
  }

  function showStage(stage, scroll = true) {
    const order = ['analysis','lineage','identity','photo','drawing','result'];
    const headings = {analysis:'02 / Decode five visual and sound genomes',lineage:'03 / Discover five ancestral lineages',identity:'04 / Set identity and genome weights',photo:'05 / Grow your personal species',drawing:'06 / Enter the TouchDesigner habitat',result:'07 / Archive your living specimen'};
    const messages = {analysis:'Compare the measured colour, structure and sound signatures that mutate each artist species.',lineage:'Read each source as a base species, album mutation and sound behaviour before fusion.',identity:'Choose identity qualities and influence weights without replacing your authorship.',photo:'Fuse five artist species and album/audio mutations into one responsive organism.',drawing:'Awaken, shape and lock the living organism before sending its movement memory to TouchDesigner.',result:'Your personal 3D species and its responsive TouchDesigner state are ready.'};
    for (const name of order) $('composition-'+name).hidden = name !== stage;
    document.body.classList.toggle('result-focus-mode', stage === 'result');
    $('composition-heading').textContent = headings[stage];
    for (const name of order) {
      const id = 'composition-'+name+'-tab', active = name === stage;
      if (active) $(id).setAttribute('aria-current','step'); else $(id).removeAttribute('aria-current');
    }
    if (study) status(messages[stage]);
    if (stage === 'lineage') renderLineage();
    if (stage === 'identity') renderIdentity();
    if (stage === 'photo') syncLifeformPreview();
    if (stage === 'drawing') {
      renderFinalIdentity();
      const feedback=$('composition-send-feedback');
      if (/composition and five visual ingredients/i.test(feedback?.textContent||'')) {
        sendFeedback('', 'READY FOR TOUCHDESIGNER', 'The retired poster fields are no longer required. This transfer uses the species name, behavioural qualities, five genome weights and interaction memory.');
      }
    }
    if (stage === 'drawing') {
      paint().catch(error => status(error.message));
    }
    if (stage === 'result') renderLiveResult();
    const entering=$('composition-'+stage);entering.classList.remove('is-entering');
    requestAnimationFrame(()=>entering.classList.add('is-entering'));
    if (scroll) {
      workspace.scrollIntoView({block:'start'});
      $('composition-heading').focus({preventScroll:true});
    }
  }

  function paletteView(container, palette) {
    container.replaceChildren();
    const bar = document.createElement('div');
    bar.className = 'composition-palette-bar';
    const legend = document.createElement('div');
    legend.className = 'composition-swatch-list';
    palette.filter(color => color.proportion > .0001).forEach(color => {
      const strip = document.createElement('span');
      strip.style.backgroundColor = color.hex;
      strip.style.flexGrow = color.proportion;
      strip.title = color.hex+' / '+(color.proportion*100).toFixed(1)+'%';
      bar.append(strip);
      const label = text('span',(color.proportion*100).toFixed(1)+'%');
      const dot = document.createElement('i');
      dot.style.backgroundColor = color.hex;
      label.prepend(dot);
      label.title = strip.title;
      legend.append(label);
    });
    container.append(bar,legend);
  }

  function syncLifeformPreview() {
    if (!study || !window.BTCLifeform?.update) return;
    window.BTCLifeform.update({study,identity,weights,selectionKey:selectionKey()});
  }

  function renderAnalysis() {
    const list = $('composition-sources');
    list.replaceChildren();
    for (const [index,source] of study.sources.entries()) {
      const card = document.createElement('article');
      card.className = 'composition-source';
      const header = document.createElement('header');
      const image = document.createElement('img');
      image.src = source.image_url;
      image.alt = source.title;
      const copy = document.createElement('div');
      copy.append(text('span','COVER '+String(index+1).padStart(2,'0'),'tiny'),text('h3',source.title),text('p',source.artist));
      header.append(image,copy);
      const feature = source.features;
      const light = feature.brightness < .33 ? 'Dark' : feature.brightness > .67 ? 'Light' : 'Mid-tone';
      const detail = feature.edge_density > .08 ? 'Dense edges' : feature.edge_density < .03 ? 'Sparse edges' : 'Moderate edges';
      const traits = text('p',light+' · '+detail+'\nBrightness '+Math.round(feature.brightness*100)+'% · Saturation '+Math.round(feature.saturation*100)+'%\nContrast '+Math.round(feature.contrast*100)+'% · Edge density '+(feature.edge_density*100).toFixed(1)+'%','composition-traits');
      const yolo=source.saved_yolo_prediction||{},sam=source.segmentation_profile;
      const modelEvidence=text('p','YOLO · '+(yolo.status==='Known'?(yolo.box_count||0)+' objects / '+(yolo.person_count||0)+' people':'no matched record')+(sam?' · SAM · '+sam.trace_count+' reviewed masks / '+Math.round(sam.mean_mask_fraction*100)+'% mean area':' · SAM · no reviewed mask for this release'),'composition-model-evidence');
      const palette = document.createElement('div');
      paletteView(palette,source.palette);
      card.append(header,traits,modelEvidence,text('p','MAIN COLOURS / PIXEL AREA','tiny'),palette);
      list.append(card);
    }
    renderAudioProfile();
  }

  async function loadLineageEvidence() {
    if (lineageEvidence) return lineageEvidence;
    try { const response=await fetch('/api/species/lineages',{cache:'no-store'}); if(response.ok)lineageEvidence=await response.json(); } catch {}
    if(!lineageEvidence?.artists)lineageEvidence=lineageEvidenceFallback;
    else lineageEvidence={...lineageEvidenceFallback,...lineageEvidence,artists:{...lineageEvidenceFallback.artists,...lineageEvidence.artists}};
    return lineageEvidence;
  }

  function lineageSound(mutation) {
    const bass=audioPercent(mutation.bass),density=audioPercent(mutation.rhythmic_density),brightness=audioPercent(mutation.audio_brightness),dynamics=audioPercent(mutation.dynamics);
    const title=mutation.bass>=.58?'Deep pulse':mutation.rhythmic_density>=.55?'Rapid nervous motion':mutation.audio_brightness>=.58?'Luminous vibration':'Soft breathing drift';
    return {title,copy:`Bass ${bass}% sets pulse depth · attacks ${density}% set movement speed · brightness ${brightness}% sets emission · dynamics ${dynamics}% sets breathing range.`};
  }

  function lineageAlbum(mutation) {
    const title=mutation.edge_density>=.58?'Branching edge mutation':mutation.contrast>=.58?'Deep cavity mutation':mutation.saturation>=.58?'Chromatic membrane mutation':'Soft structural mutation';
    return {title,copy:`Light ${audioPercent(mutation.brightness)}% · saturation ${audioPercent(mutation.saturation)}% · contrast ${audioPercent(mutation.contrast)}% · edge signal ${audioPercent(mutation.edge_density)}%.`};
  }

  function specimenPath(plan,parameters,time,depth) {
    const path=new Path2D(),span=112+(parameters.appendage_span||.5)*142,mass=82+(parameters.body_mass||.5)*106,lobes=3+Math.round((parameters.branch_count||.5)*6),sharp=parameters.sharpness||.5,wave=Math.sin(time*1.1+depth*.7)*8;
    if(plan.includes('colony')||plan.includes('constellation')){for(let i=0;i<8;i++){const a=i/8*Math.PI*2+time*.03,r=span*.66+(i%2)*span*.16;path.ellipse(Math.cos(a)*r,Math.sin(a)*r*.72,18+mass*.08,28+mass*.10,a,0,Math.PI*2);}path.ellipse(0,0,mass*.25,mass*.25,0,0,Math.PI*2);}
    else if(plan.includes('gel')||plan.includes('soft')||plan.includes('twin_core')){path.ellipse(-mass*.43-wave*.18,0,mass*.63,mass*.88,Math.sin(time*.2)*.12,0,Math.PI*2);path.ellipse(mass*.43+wave*.18,0,mass*.63,mass*.88,-Math.sin(time*.2)*.12,0,Math.PI*2);path.ellipse(0,-mass*.42,mass*.48,mass*.58,0,0,Math.PI*2);}
    else if(plan.includes('portal')||plan.includes('threshold')||plan.includes('cavity')){path.ellipse(0,0,span,mass,Math.sin(time*.16)*.12,0,Math.PI*2);path.ellipse(0,0,span*(.34+.1*(parameters.cavity_depth||.5)),mass*(.38+.08*(parameters.cavity_depth||.5)),0,0,Math.PI*2);}
    else if(plan.includes('ascending')||plan.includes('fin')||plan.includes('blade')){path.ellipse(0,0,mass*.28,span*1.04,0,0,Math.PI*2);for(let i=0;i<5;i++){const y=-span*.66+i*span*.32,side=i%2?1:-1,reach=mass*(.62+.16*i);path.ellipse(side*reach*.44,y,reach,mass*(.12+.025*i),side*(.28+.06*i),0,Math.PI*2);}}
    else if(plan.includes('ribbon')||plan.includes('stream')||plan.includes('mobius')){path.moveTo(-span,-mass*.18);path.bezierCurveTo(-span*.52,-mass*(1.05+.08*Math.sin(time)),span*.26,mass*(1.08+.06*Math.cos(time)),span,mass*.1);path.bezierCurveTo(span*.32,mass*.75,-span*.44,-mass*.67,-span,-mass*.18);path.closePath();}
    else if(plan.includes('flight')||plan.includes('crystal')||plan.includes('prism')||plan.includes('armour')){for(let i=0;i<14;i++){const a=i/14*Math.PI*2-Math.PI/2,r=i%2?mass*(.26+.18*sharp):span*(.78+.18*Math.sin(time*.7+i));if(i===0)path.moveTo(Math.cos(a)*r,Math.sin(a)*r);else path.lineTo(Math.cos(a)*r,Math.sin(a)*r);}path.closePath();}
    else{for(let i=0;i<=128;i++){const a=i/128*Math.PI*2,r=mass*(1+Math.sin(a*lobes+time*.55)*(.07+sharp*.18)),x=Math.cos(a)*r*(1+(parameters.appendage_span||.5)*.34),y=Math.sin(a)*r;if(i===0)path.moveTo(x,y);else path.lineTo(x,y);}path.closePath();}
    return path;
  }

  function renderLineagePreview(time=0) {
    const contributor=lineagePreviewContributor;if(!contributor||!study)return;
    const palette3d=study.sources[lineageIndex].palette?.slice(0,4).map(item=>item.hex)||['#ff78b5','#88cfff','#f8eaf1','#6d3d88'];
    if(window.SpeciesAtlas3D?.setSpecimen(contributor,palette3d,lineagePreviewMode))return;
    const canvas=$('lineage-canvas'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,index=lineageIndex,base=contributor.base_parameters||{},mutated=contributor.parameters||base,parameters=lineagePreviewMode==='base'?base:mutated;
    const palette=study.sources[index].palette?.slice(0,4).map(item=>item.hex)||['#ff78b5','#88cfff','#f8eaf1','#6d3d88'],t=time*.001,plan=contributor.body_plan||'',cx=w*.5,cy=h*.49;
    ctx.clearRect(0,0,w,h);const bg=ctx.createRadialGradient(cx,cy,20,cx,cy,w*.7);bg.addColorStop(0,palette[0]+'30');bg.addColorStop(.35,'#160d18');bg.addColorStop(1,'#020203');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<54;i++){const seed=(i*73%101)/101,a=seed*Math.PI*2+t*(.018+(i%4)*.006),r=95+(i*47%260),x=cx+Math.cos(a)*r,y=cy+Math.sin(a*1.07)*r*.72,size=.7+(i%5)*.42;ctx.fillStyle=palette[i%palette.length]+(i%7===0?'88':'38');ctx.fillRect(x,y,size,size);}
    const pulse=1+Math.sin(t*(.7+(parameters.pulse||.5)))*(.018+.035*(parameters.pulse||.5));ctx.translate(cx,cy);ctx.scale(pulse,pulse);ctx.rotate(Math.sin(t*.18)*.08+(parameters.symmetry-.5)*.12);
    for(let depth=12;depth>=0;depth--){const p=specimenPath(plan,parameters,t,depth),ratio=depth/12,scale=1-depth*.016;ctx.save();ctx.scale(scale,scale);ctx.translate(Math.sin(t*.35+depth*.28)*depth*.42,Math.cos(t*.27+depth*.2)*depth*.23);const grad=ctx.createRadialGradient(-45,-70,12,0,0,250);grad.addColorStop(0,palette[1]+'72');grad.addColorStop(.32,palette[0]+(lineagePreviewMode==='base'?'30':'54'));grad.addColorStop(1,palette[3]+'12');ctx.fillStyle=grad;ctx.strokeStyle=depth===0?palette[1]+'d0':(depth%3===0?palette[0]+'6a':palette[3]+'34');ctx.lineWidth=depth===0?2.2:1;ctx.shadowColor=palette[1];ctx.shadowBlur=(1-ratio)*(10+22*(parameters.emission||.5));ctx.fill(p,'evenodd');ctx.stroke(p);ctx.restore();}
    if((parameters.cavity_depth||0)>.45){const cavity=ctx.createRadialGradient(0,0,8,0,0,88+(parameters.cavity_depth||.5)*66);cavity.addColorStop(0,'#000');cavity.addColorStop(.62,'#050307ee');cavity.addColorStop(1,palette[0]+'00');ctx.fillStyle=cavity;ctx.beginPath();ctx.arc(0,0,72+(parameters.cavity_depth||.5)*48,0,Math.PI*2);ctx.fill();}
    ctx.restore();ctx.restore();
    ctx.fillStyle='#fff3f8';ctx.font='700 16px Consolas';ctx.fillText(contributor.artist.toUpperCase(),34,h-60);ctx.fillStyle='#c6aaba';ctx.font='12px Consolas';ctx.fillText((lineagePreviewMode==='base'?'BASE / ':'MUTATED / ')+contributor.body_plan.replaceAll('_',' ').toUpperCase(),34,h-35);
  }

  function drawLineagePreview(contributor,index) {
    lineagePreviewContributor=contributor;lineageIndex=index;renderLineagePreview(performance.now());
  }

  function conceptAnatomy(contributor){
    const plan=(contributor.body_plan||'').toLowerCase(),preset=contributor.concept_archetype;
    if(/asymmetric_rebel_blade/.test(plan))return ['REBEL BLADE ARMOUR','Four unequal plates break away from a compressed centre and become directional blades. The body keeps armour as attitude, but replaces B.A.P’s heavy vessel with an unstable, outward-moving silhouette.'];
    if(preset==='synk_parallax'||/dual_self|synk/.test(plan))return ['SYNK PARALLAX MEMBRANE','Four physical selves and four data-born counterparts remain separated by depth but exchange signals through one permeable organ. The membrane can connect, misalign or rupture, translating aespa’s encounter with another self into anatomy.'];
    if(preset==='resistance_shell'||/youth_resistance|resistance_shell/.test(plan))return ['YOUTH RESISTANCE SHELL','Seven interior voices push unevenly through an inherited pressure field. The shell is neither armour nor a logo: it records where self-authored dreams have bent, perforated and reorganised the structure around them.'];
    if(preset==='parallax_dream'||/reality_fiction|parallax/.test(plan))return ['PARALLAX DREAM MEMBRANE','Five ordinary selves and five imagined selves occupy different depths of one organism. Their conflicting surfaces never merge completely, translating SUPER REAL ME into a body suspended between daily life and private fantasy.'];
    if(preset==='emotive_strata'||/emotional_growth|strata/.test(plan))return ['EMOTIVE GROWTH STRATA','Experience is deposited as uneven translucent layers around an unfinished spine. New emotions redirect later growth, translating RIIZE’s real-time development and Emotional Pop into anatomy rather than an upward arrow.'];
    if(preset==='boyhood_current'||/boyhood_time|current/.test(plan))return ['CONTINUOUS BOYHOOD FIELD','Six moving presences circulate through overlapping day-to-week currents. Small shared moments become temporary knots in a body with no beginning or end, translating 24/7 companionship and Boyhood Pop.'];
    if(preset==='production_loom'||/self_producing|polyphony|loom/.test(plan))return ['POLYPHONIC PRODUCTION LOOM','Thirteen autonomous makers travel through three specialised chambers—vocal, performance and hip-hop—while a central production organ continually recomposes them as one living system.'];
    if(preset==='gateway_body'||/portal|threshold|cavity|orbital/.test(plan))return ['GATEWAY BODY','A hollow core becomes the threshold between physical and virtual identities; lateral fins keep the portal spatial rather than logo-like.'];
    if(preset==='magnetic_softbody'||/gel|soft|capsule|bloom|seed/.test(plan))return ['MAGNETIC SOFTBODY','Separate translucent cells remain one organism through invisible attraction, translating connection and possibility into elastic anatomy.'];
    if(preset==='ascending_fins'||/ascending|fin|blade|forward/.test(plan))return ['ASCENDING FIN SYSTEM','A reflective spine continually grows upward; asymmetric fins turn rise and realisation into directional structure.'];
    if(preset==='continuous_ribbon'||/ribbon|stream|mobius|kinetic/.test(plan))return ['CONTINUOUS CURRENT','A body without a fixed front loops through time like an elastic current, carrying youthful motion through one uninterrupted surface.'];
    if(preset==='metamorphic_wing'||/cocoon|wing|flight/.test(plan))return ['METAMORPHIC WING','A protected central cocoon opens into an expandable bilateral flight system, making transformation the body’s primary action.'];
    if(preset==='synchronised_colony'||/colony|constellation|garden|node/.test(plan))return ['SYNCHRONISED COLONY','Independent nodes preserve their difference while coordinating around a shared centre, turning collective identity into living structure.'];
    if(preset==='armoured_core'||/armour|prism|crystal|engine|turbine|crown/.test(plan))return ['ARMOURED ENERGY CORE','A hard faceted shell protects saturated internal energy; fractures and appendages reveal controlled intensity rather than decoration.'];
    return ['SIGNAL ORBIT','A dense identity seed organises unstable signals into orbiting systems that can later fuse with the other four species.'];
  }

  function renderLineageDeltas(contributor){
    const target=$('lineage-deltas'),base=contributor.base_parameters||{},mutated=contributor.parameters||base;
    const labels={body_mass:'mass',cavity_depth:'cavity',branch_count:'branches',sharpness:'edge',membrane:'membrane',appendage_span:'span',emission:'light',motion_speed:'motion',pulse:'pulse'};
    const ranked=Object.keys(labels).map(key=>({key,delta:(mutated[key]||0)-(base[key]||0)})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)).slice(0,5);target.replaceChildren();
    ranked.forEach(item=>{const row=document.createElement('span'),name=document.createElement('b'),track=document.createElement('i'),fill=document.createElement('em'),value=document.createElement('small');name.textContent=labels[item.key];fill.style.setProperty('--delta',Math.min(100,Math.abs(item.delta)*450).toFixed(1)+'%');fill.dataset.direction=item.delta>=0?'up':'down';value.textContent=(item.delta>=0?'+':'')+Math.round(item.delta*100)+'%';track.append(fill);row.append(name,track,value);target.append(row);});
  }

  function renderLineageList() {
    const list=$('lineage-list');list.replaceChildren();study.sources.forEach((source,index)=>{const contributor=study.species_model.contributors[index],button=document.createElement('button'),img=document.createElement('img'),copy=document.createElement('span');button.type='button';button.dataset.seen=String(lineagesSeen.has(index));button.setAttribute('aria-current',String(index===lineageIndex));img.src=source.image_url;img.alt='';copy.append(text('strong',String(index+1).padStart(2,'0')+' · '+source.artist),text('small',contributor?.species||'Archive signal'));button.append(img,copy);button.onclick=()=>{lineageIndex=index;lineagesSeen.add(index);renderLineage();};list.append(button);});
  }

  function roleDescription(role){
    return ({
      core:'The highest-weight release anchors the skeleton and preserves the main artist body plan.',
      membrane:'This release controls softness, transparency and the responsive outer skin.',
      appendages:'This release grows the branches, sensory organs and directional extensions.',
      luminosity:'This release controls internal emission, particles and reflective energy.',
      motion:'This release controls orbit, pulse and the sound-responsive movement system.'
    })[role]||'This lineage contributes a bounded biological system to the final organism.';
  }

  function hydrateFunctionalRoles(model){
    const contributors=model?.contributors;
    if(!Array.isArray(contributors)||contributors.length!==5)return model;
    if(Array.isArray(model.functional_roles)&&model.functional_roles.length===5&&
      model.functional_roles.every(item=>item&&item.identity&&item.role&&Number.isFinite(Number(item.influence))))return model;
    const definitions=[
      ['core','CORE / BODY PLAN',{body_mass:.32,cavity_depth:.24,symmetry:.24,branch_count:.10,sharpness:.10}],
      ['membrane','MEMBRANE / SKIN',{softness:.26,membrane:.30,transparency:.26,body_mass:.08,emission:.10}],
      ['appendages','APPENDAGES / ORGANS',{branch_count:.24,branch_curvature:.22,appendage_span:.30,sharpness:.16,symmetry:.08}],
      ['luminosity','LIGHT / PARTICLES',{emission:.34,particle_density:.26,metalness:.20,transparency:.12,sharpness:.08}],
      ['motion','MOTION / SOUND',{motion_speed:.31,orbit:.24,pulse:.28,branch_curvature:.08,body_mass:.09}]
    ];
    const score=(item,signals)=>Object.entries(signals).reduce((sum,[key,factor])=>sum+(Number(item.parameters?.[key])||0)*factor,0);
    const dominant=contributors.reduce((best,item)=>item.weight>best.weight?item:best,contributors[0]),coreIndex=contributors.indexOf(dominant),remaining=[0,1,2,3,4].filter(index=>index!==coreIndex);
    let best=null,bestScore=-Infinity;
    const permute=(prefix,pool)=>{if(!pool.length){const value=prefix.reduce((sum,index,offset)=>sum+score(contributors[index],definitions[offset+1][2]),0);if(value>bestScore){bestScore=value;best=prefix.slice();}return;}pool.forEach((value,index)=>permute(prefix.concat(value),pool.slice(0,index).concat(pool.slice(index+1))));};
    permute([],remaining);const assignment=[coreIndex,...best];
    model.functional_roles=definitions.map(([role,label,signals],index)=>{const item=contributors[assignment[index]];return{role,label,identity:item.identity,artist:item.artist,title:item.title,score:Number(score(item,signals).toFixed(6))};});
    model.body_plan=dominant.body_plan;model.body_plan_source=dominant.artist;
    return model;
  }

  function renderLineage() {
    if(!study?.species_model?.contributors?.length)return;const source=study.sources[lineageIndex],contributor=study.species_model.contributors[lineageIndex],evidence=lineageEvidence?.artists?.[source.artist];contributor.material_variant=lineageIndex;lineagesSeen.add(lineageIndex);renderLineageList();drawLineagePreview(contributor,lineageIndex);renderLineageDeltas(contributor);
    const rawTopology=lineagePreviewMode==='mutated'&&Number.isFinite(Number(contributor.mutation_topology_code))?contributor.mutation_topology_code:(contributor.topology_code??contributor.concept_archetype_code??15),topologyCode=Math.max(0,Math.min(15,Math.round(Number(rawTopology)))),topologyLabel=topologyNames[topologyCode];
    $('lineage-number').textContent='LINEAGE '+String(lineageIndex+1).padStart(2,'0')+' / 05 · TOPOLOGY '+String(topologyCode+1).padStart(2,'0')+' / '+topologyLabel;$('lineage-species-name').textContent=contributor.species;$('lineage-release-name').textContent=source.artist+' · '+source.title;
    const anatomy=conceptAnatomy(contributor);$('lineage-concept-structure').textContent=anatomy[0];$('lineage-concept-function').textContent=anatomy[1];
    const review=evidence?.review_status||'pending_research';$('lineage-review-status').textContent=review.replaceAll('_',' ').toUpperCase();$('lineage-concept-basis').textContent=evidence?.concept_basis||contributor.concept;$('lineage-translation').textContent=evidence?.translation_rationale||'This geometry is a project design hypothesis pending reviewed concept evidence.';
    const sourceLink=$('lineage-source-link'),url=evidence?.sources?.[0]?.url||'';sourceLink.hidden=!url.startsWith('http');sourceLink.href=sourceLink.hidden?'#':url;
    const album=lineageAlbum(contributor.album_mutation),sound=lineageSound(contributor.album_mutation),assignedRole=study.species_model.functional_roles?.find(item=>item.identity===contributor.identity);$('lineage-album-mutation').textContent=album.title;$('lineage-album-copy').textContent=album.copy;$('lineage-sound-behaviour').textContent=sound.title;$('lineage-sound-copy').textContent=sound.copy;$('lineage-weight').textContent=(contributor.weight*100).toFixed(1)+'% · '+(assignedRole?.label||'SHARED MUTATION')+(assignedRole?.influence?' · '+Math.round(assignedRole.influence*100)+'% EFFECT':'');$('lineage-role-copy').textContent=assignedRole?roleDescription(assignedRole.role):'This lineage deforms the shared anatomy, surface, light and movement according to its normalized weight.';
    const materialNames=['IRIDESCENT GEL','GLASS MEMBRANE','CHROME EDGE','VELVET FIELD','PRISM SHELL'];
    $('lineage-morphology').textContent=anatomy[0]+' · TOPOLOGY '+String(topologyCode+1).padStart(2,'0');$('lineage-canvas-label').textContent=(lineagePreviewMode==='base'?'BASE ARTIST SPECIES':'SELECTED ALBUM MUTATION')+' · '+topologyLabel+' · '+materialNames[lineageIndex%materialNames.length];$('lineage-view-base').setAttribute('aria-pressed',String(lineagePreviewMode==='base'));$('lineage-view-mutated').setAttribute('aria-pressed',String(lineagePreviewMode==='mutated'));
    const complete=lineagesSeen.size===5;$('composition-identity-tab').disabled=!complete;$('lineage-progress').textContent=lineagesSeen.size+' / 5 lineages discovered';$('lineage-previous').disabled=lineageIndex===0;const next=$('lineage-next');next.textContent=lineageIndex===4&&complete?'Continue / Edit the genome':'Next lineage';
  }

  function audioPercent(value) {return Math.round(Math.max(0,Math.min(1,Number(value)||0))*100);}

  function buildAudioWave(container,profile,count=56) {
    container.replaceChildren();
    if(!profile?.ready){container.append(text('span','Audio analysis is incomplete for this selection.','hint'));return;}
    const f=profile.features;
    container.style.setProperty('--audio-speed',(2.8-f.density*1.45).toFixed(2)+'s');
    for(let index=0;index<count;index++){
      const position=index/(count-1),centre=1-Math.abs(position-.5)*2;
      const pulse=Math.abs(Math.sin(index*(.42+f.density*.58)+f.brightness*3.1));
      const secondary=Math.abs(Math.sin(index*.19+f.bass*5.2));
      const height=10+centre*(20+f.bass*54)+pulse*(10+f.density*34)+secondary*f.dynamics*20;
      const bar=document.createElement('i');bar.style.setProperty('--audio-height',Math.min(96,height).toFixed(1)+'%');bar.style.setProperty('--audio-delay',(-index*.045).toFixed(2)+'s');container.append(bar);
    }
  }

  function renderAudioProfile() {
    const profile=study?.audio_profile,state=$('composition-audio-state'),metrics=$('composition-audio-metrics'),dominant=$('composition-audio-dominant');
    metrics.replaceChildren();dominant.replaceChildren();
    if(!profile?.ready){
      state.textContent='INCOMPLETE · '+(profile?.count||0)+'/5';state.dataset.ready='false';
      $('composition-audio-description').textContent='Choose five audio-ready releases to create a shared listening identity.';
      buildAudioWave($('composition-audio-wave'),profile);buildAudioWave($('composition-td-audio-bars'),profile,28);
      $('composition-td-audio-copy').textContent='Audio analysis is incomplete for this selection.';return;
    }
    const f=profile.features,values=[['ENERGY',f.energy,'pulse speed'],['BASS',f.bass,'body mass'],['ATTACKS',f.density,'appendage peaks'],['BRIGHTNESS',f.brightness,'emission glow'],['DYNAMICS',f.dynamics,'breathing range']];
    state.textContent='READY · 5/5';state.dataset.ready='true';
    values.forEach(([label,value])=>{const item=document.createElement('span');item.append(text('b',audioPercent(value)+'%'),text('small',label));metrics.append(item);});
    values.slice().sort((a,b)=>b[1]-a[1]).slice(0,2).forEach(([label,value,effect],index)=>{const item=document.createElement('article');item.append(text('small','DOMINANT '+String(index+1).padStart(2,'0')),text('b',audioPercent(value)+'% '+label),text('span',effect));dominant.append(item);});
    const bass=f.bass>=.55?'bass-forward':'balanced low end',attacks=f.density>=.5?'dense rhythmic attacks':'spaced rhythmic attacks',dynamics=f.dynamics>=.3?'contrasting dynamics':'controlled dynamics';
    $('composition-audio-description').textContent=bass+' / '+attacks+' / '+dynamics+(profile.labels.length?' / YAMNet: '+profile.labels.join(', '):'');
    buildAudioWave($('composition-audio-wave'),profile);buildAudioWave($('composition-td-audio-bars'),profile,28);
    $('composition-td-audio-copy').textContent='Bass '+audioPercent(f.bass)+'% controls contour height · attacks '+audioPercent(f.density)+'% control peak density · brightness '+audioPercent(f.brightness)+'% controls glow.';
    const stage=$('composition-canvas-wrap');stage.style.setProperty('--audio-energy',f.energy);stage.style.setProperty('--audio-density',f.density);stage.style.setProperty('--audio-bass',f.bass);stage.style.setProperty('--audio-brightness',f.brightness);stage.style.setProperty('--species-breath-duration',(4.8-f.energy*2.4-f.density*.8).toFixed(2)+'s');
  }

  function coverName() { return identity.name.trim() || 'THIS FAN'; }

  function identitySentence() {
    const chosen = identity.keywords.join(' + ');
    return coverName()+' / '+chosen+' / weighted five-species genome.';
  }

  function identityReady() { return coverName().length <= 28 && identity.keywords.length >= 2 && identity.keywords.length <= 3 && totalWeight()>0; }

  function renderIdentity() {
    const name = $('composition-name'); name.value = identity.name;
    const keywords = $('composition-keywords'); keywords.replaceChildren();
    keywordChoices.forEach(word => {
      const button = text('button',word); button.type = 'button'; button.setAttribute('aria-pressed',String(identity.keywords.includes(word)));
      button.onclick = () => {
        if (identity.keywords.includes(word)) identity.keywords = identity.keywords.filter(item => item !== word);
        else if (identity.keywords.length < 3) identity.keywords.push(word);
        persist(); renderIdentity();
      };
      keywords.append(button);
    });
    $('composition-identity-reading').textContent=identitySentence();
    renderWeights();
    $('composition-identity-next').disabled=!identityReady();
  }

  function renderFinalIdentity() {
    $('composition-final-identity').textContent = identitySentence();
    const dominant = [...study.sources].sort((a,b) => (weights[keyOf(b)] || 0) - (weights[keyOf(a)] || 0))[0];
    $('composition-cover-caption').textContent = 'The fused anatomy stays intact: sound drives its breathing and glow, while your final force trace bends this same body in TouchDesigner.';
  }

  function renderLiveResult() {
    if (!study) return;
    const scene=$('live-result-scene');
    const inherited=study.summary?.palette?.[0]?.hex||'#ff73b4';
    const secondary=study.summary?.palette?.[1]?.hex||'#69d8ff';
    const tertiary=study.summary?.palette?.[2]?.hex||'#b78cff';
    const species=study.species_model||{};
    const topology=Math.max(0,Math.min(15,Math.round(Number(species.topology_code??15))));
    const variant=Number(species.visual_variant??0);
    // The final organism is a fusion, so preserve all three sampled channels
    // instead of collapsing the result to one arbitrary material preset.
    const material='fusion';
    scene.dataset.material=material;
    const frameLabel=scene.querySelector('.td-frame-label');
    if(frameLabel) frameLabel.textContent='LIVE TOUCHDESIGNER SPECIMEN / FUSED MATERIAL';
    scene.style.setProperty('--live-colour',inherited);
    scene.style.setProperty('--live-secondary',secondary);
    scene.style.setProperty('--live-tertiary',tertiary);
    scene.classList.remove('is-revealing');
    requestAnimationFrame(()=>scene.classList.add('is-revealing'));
    const cover=$('composition-result-cover');
    if(liveResult){
      cover.hidden=false;
      cover.onerror=()=>{cover.hidden=true;};
      cover.src='/api/dna/output.png?dna='+encodeURIComponent(liveResult.fingerprint);
    }else{cover.removeAttribute('src');cover.hidden=true;}
    $('composition-result-focus').textContent=species.name||identity.name.trim()||'Personal five-lineage species';
    $('composition-result-copy').textContent='Five artist lineages now share one body plan. Album analysis mutates its material and structure; sound drives its behaviour; your movement remains as spatial memory.';
    const systemList=$('composition-result-systems');systemList.replaceChildren();
    const roleCopy={core:'BODY PLAN',membrane:'SKIN / MEMBRANE',appendages:'ORGANS / APPENDAGES',luminosity:'LIGHT / PARTICLES',motion:'MOTION / SOUND'};
    (study.species_model?.functional_roles||[]).forEach((role,index)=>{
      const source=study.sources.find(item=>keyOf(item)===role.identity);
      const card=document.createElement('article');card.className='result-system-card';card.style.setProperty('--system-colour',source?.palette?.[0]?.hex||'#75c8ff');
      card.append(text('span',String(index+1).padStart(2,'0')+' / '+(roleCopy[role.role]||role.label),'tiny'),text('strong',role.artist),text('small',role.title),text('small',Math.round((role.influence||0)*100)+'% SYSTEM EFFECT'));
      systemList.append(card);
    });
    const audio=study.audio_profile?.features,audioNote=audio?' · SOUND '+audioPercent(audio.bass)+'% bass / '+audioPercent(audio.density)+'% attacks / '+audioPercent(audio.brightness)+'% brightness':'';
    const dnaReading=$('composition-result-dna');
    dnaReading.textContent=liveResult?'TouchDesigner confirmed · '+liveResult.td.project+' · DNA '+liveResult.fingerprint.slice(0,12).toUpperCase()+audioNote:'TouchDesigner confirmation ready.';
    let metrics=$('composition-result-metrics');
    if(!metrics){
      metrics=document.createElement('section');metrics.id='composition-result-metrics';metrics.className='result-specimen-metrics';
      dnaReading.after(metrics);
    }
    const activeNodes=sculpt.filter(point=>Math.hypot(point[0],point[1])>1e-4).length;
    const forceStrength=Math.min(100,Math.round(sculpt.reduce((sum,point)=>sum+Math.hypot(point[0],point[1]),0)/Math.max(1,sculpt.length)/.12*100));
    const metricData=[
      ['SPECIMEN',species.name||'Personal five-lineage hybrid'],
      ['BODY PLAN','T'+String(topology+1).padStart(2,'0')+' · '+topologyNames[topology]],
      ['DEFORMATION',activeNodes?activeNodes+'/25 nodes · '+forceStrength+'% force':'Unmodified force field'],
      ['PROVENANCE',study.sources.length+' releases · 16-parameter genome'],
      ['DATA ID',liveResult?.fingerprint?.slice(0,12).toUpperCase()||'Pending TouchDesigner']
    ];
    metrics.replaceChildren(...metricData.map(([label,value])=>{const item=document.createElement('article');item.append(text('span',label,'tiny'),text('strong',value));return item;}));
    const memory=$('composition-result-memory'),stage=$('composition-canvas-wrap');
    const systemIndex=habitatSystemIndex(Number(stage.dataset.system),.5),system=habitatSystems[systemIndex];
    const lifeform=window.BTCLifeform?.snapshot?.()||{},traceSamples=Array.isArray(lifeform.gesture_trace)?lifeform.gesture_trace.length:0;
    const memoryData=[
      ['SHAPED ORGAN',activeNodes?system.label:'ORIGINAL FUSED BODY',activeNodes?system.effect:'No manual force retained'],
      ['FORCE FIELD',activeNodes?activeNodes+'/25 NODES':'TRACE CLEAR',activeNodes?forceStrength+'% deformation strength':'Ready for a new interaction'],
      ['GESTURE DATA',traceSamples?traceSamples+' SAMPLES':'POINTER FIELD',traceSamples?'Normalised movement only; no camera frames stored':'The 5 × 5 deformation grid is stored'],
      ['SOUND BEHAVIOUR',audio?'BASS '+audioPercent(audio.bass)+'% · ATTACKS '+audioPercent(audio.density)+'%':'FIVE-TRACK PROFILE',audio?'Breathing and light remain audio-driven':'Audio profile controls pulse and glow']
    ];
    memory.replaceChildren(...memoryData.map(([label,value,note])=>{const item=document.createElement('article');item.append(text('span',label,'tiny'),text('strong',value),text('small',note));return item;}));
    let recordLink=$('composition-result-record');
    if(!recordLink){recordLink=document.createElement('a');recordLink.id='composition-result-record';recordLink.className='specimen-record-link';recordLink.target='_blank';recordLink.rel='noopener';dnaReading.after(recordLink);}
    if(liveResult?.specimen?.record_url){recordLink.hidden=false;recordLink.href=liveResult.specimen.record_url;recordLink.textContent='Open generated dataset record · '+liveResult.specimen.id;}
    else{recordLink.hidden=true;recordLink.removeAttribute('href');}
  }

  async function openTouchDesignerFromResult() {
    if(tdJumpBusy)return;
    tdJumpBusy=true;
    const card=$('composition-result-card'),message=$('composition-result-jump-status');
    card.classList.add('is-opening-td');message.textContent='Connecting to the current TouchDesigner project…';
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),55000);
    try{
      const response=await fetch('/api/dna/focus',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:controller.signal}),result=await response.json();
      if(!response.ok)throw new Error(result.error||'TouchDesigner could not be focused.');
      message.textContent=(result.launched?'TouchDesigner was closed, so '+result.project+' was reopened. ':'TouchDesigner is active. ')+
        'Perform Mode is visible; continue the interaction there.';
    }catch(error){message.textContent=error.name==='AbortError'?'TouchDesigner took too long to open. Click the TD side once more.':error.message;}
    finally{clearTimeout(timeout);tdJumpBusy=false;setTimeout(()=>card.classList.remove('is-opening-td'),900);}
  }

  window.btcAcceptLifeform = () => {
    $('composition-drawing-tab').disabled = false;
    persist();
    status('Your personal species has stabilised. Entering its TouchDesigner habitat.');
    showStage('drawing');
  };

  /* LEGACY PHOTO / POSTER INTERACTION DISABLED
  The gestation chamber in motion-system.js replaced this camera collage flow.
  function hexRgb(hex) {
    const value = String(hex || '#ff348e').replace('#','');
    return [0,2,4].map(index => parseInt(value.slice(index,index+2),16) || 0);
  }

  function traceOption(source,choice) {return modelTraceOptions[keyOf(source)]?.[choice] || null;}

  function loadTraceImage(source,choice=traceChoices[keyOf(source)] || 0) {
    const url=traceOption(source,choice)?.file || source.image_url;
    if (traceImages.has(url)) return traceImages.get(url);
    const image = new Image();
    image.decoding = 'async'; image.src = url;
    image.onload = () => { if (!mediaStream && !photoFrame && !$('composition-photo').hidden) drawPhotoFrame(performance.now()); };
    traceImages.set(url,image);
    return image;
  }

  function renderPhotoTraces() {
    const list = $('composition-photo-traces'); list.replaceChildren();
    study.sources.forEach((source,index) => {
      const key=keyOf(source);if (!Number.isInteger(traceChoices[key])) traceChoices[key]=0;
      const trace = document.createElement('article'); trace.className = 'photo-trace';
      trace.style.setProperty('--trace',source.palette[0]?.hex || '#ff348e');
      const copy = document.createElement('div');
      copy.append(text('strong',source.artist+' · '+source.title),text('small',gestureAlbums[index].label+' / model-derived trace'));
      const options=document.createElement('div');options.className='trace-options';options.setAttribute('aria-label','Choose a visual trace for '+source.title);
      (modelTraceOptions[key] || ['Cover subject','Title fragment','Colour texture'].map(label=>({label,file:source.image_url,method:'album-derived cover crop'}))).forEach((option,choice)=>{
        const label=option.label;
        const button=document.createElement('button');button.type='button';button.className='trace-choice trace-choice-'+choice;button.setAttribute('aria-pressed',String(traceChoices[key]===choice));button.setAttribute('aria-label',label+' from '+source.title);
        button.title=label+' · '+option.method;const image=document.createElement('img');image.src=option.file;image.alt='';button.append(image);
        button.onclick=()=>{traceChoices[key]=choice;gesture.selectedIndex=index;gesture.activeIndex=index;gesture.selectionLocked=true;gesture.selectionSource='manual';gesture.hoverCandidate=-1;gesture.label=gestureAlbums[index].label;const placement=placementValue(tracePlacements[key]);if(placement){gesture.scale=placement.scale;gesture.rotation=placement.rotation;}persist();renderPhotoTraces();if(!mediaStream&&!photoFrame)drawPhotoFrame(performance.now());$('composition-gesture-status').textContent=source.artist+' · '+source.title+' selected. Open your palm to move it, then close your fist to lock it.';status(label+' selected for '+source.title+'.');};options.append(button);
      });
      trace.append(copy,options); list.append(trace); loadTraceImage(source);
    });
    persist();
  }

  function traceLayout(index) {
    const layoutsById = {
      constellation:[[.18,.22],[.79,.20],[.14,.62],[.83,.61],[.52,.78]],
      poster:[[.12,.18],[.79,.13],[.18,.73],[.83,.67],[.61,.36]],
      orbit:[[.50,.13],[.82,.34],[.70,.77],[.28,.78],[.16,.36]]
    };
    return (layoutsById[identity.layout] || layoutsById.constellation)[index];
  }

  function drawTrace(ctx,source,index,time) {
    const choice=traceChoices[keyOf(source)] || 0;
    const option=traceOption(source,choice), image = loadTraceImage(source,choice), imageReady = image.complete && image.naturalWidth > 0;
    const total = totalWeight() || 1, share = (weights[keyOf(source)] || 0)/total, placed=placementValue(tracePlacements[keyOf(source)]);
    const waiting=[.13+index*.185,.86], float = Math.sin(time*.0012+index*1.7)*.012;
  const summoned=gesture.selectedIndex===index, manualActive=manualTraceDrag?.index===index||(['proximity','open-hand'].includes(gesture.selectionSource)&&summoned);
    const proximityTarget=gesture.hoverCandidate===index&&!summoned;
    const handX=Math.max(.10,Math.min(.90,manualActive?gesture.point[0]:gesture.point[0]+(gesture.point[0]>.5?-.12:.12))),handY=Math.max(.10,Math.min(.84,manualActive?gesture.point[1]:gesture.point[1]-.10));
    const target=manualActive?[handX,handY]:(placed?[placed.x,placed.y]:waiting), x=target[0]*720, y=(target[1]+(manualActive?0:float))*720;
    const transformScale=summoned?gesture.scale:(placed?.scale || 1), size=(placed||summoned?100+share*285:70)*transformScale;
    const angle=summoned?gesture.rotation:(placed?.rotation ?? ((index-2)*.13+Math.sin(time*.0007+index)*.05));
    const crop = [.50,.46,.48][choice], cropX=[.12,.68,.42][choice], cropY=[.16,.28,.66][choice];
    const sx = imageReady ? (image.naturalWidth-image.naturalWidth*crop)*cropX : 0, sy = imageReady ? (image.naturalHeight-image.naturalHeight*crop)*cropY : 0;
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
    if(option){
      ctx.globalAlpha=summoned ? .98 : (placed ? 1 : .38);
      let drawWidth=size*1.1,drawHeight=size*1.1;
      if(imageReady){const ratio=image.naturalWidth/image.naturalHeight;if(ratio>1)drawHeight=drawWidth/ratio;else drawWidth=drawHeight*ratio;ctx.shadowColor=identity.titleColor;ctx.shadowBlur=placed||summoned?20:8;ctx.drawImage(image,-drawWidth/2,-drawHeight/2,drawWidth,drawHeight);ctx.shadowBlur=0;}
      if(proximityTarget){ctx.globalCompositeOperation='source-over';ctx.beginPath();ctx.arc(0,0,Math.max(drawWidth,drawHeight)*.62+8+Math.sin(time*.012)*4,0,Math.PI*2);ctx.strokeStyle='rgba(255,222,239,.92)';ctx.lineWidth=3;ctx.setLineDash([8,7]);ctx.stroke();ctx.setLineDash([]);}
      ctx.restore();return;
    }
    ctx.beginPath();
    const points=11;
    for(let point=0;point<points;point++){
      const a=point*Math.PI*2/points;
      const radius=size*(.39+.085*Math.sin(point*(1.7+choice*.31)+index*1.13)+.035*Math.cos(point*3.1+choice));
      const stretchX=choice===1?1.18:(choice===2?.86:1),stretchY=choice===1?.82:(choice===2?1.16:1);
      const px=Math.cos(a)*radius*stretchX,py=Math.sin(a)*radius*stretchY;
      point?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.closePath(); ctx.clip(); ctx.globalAlpha=placed ? .80 : .34;
    if(summoned)ctx.globalAlpha=.98;
    const [r,g,b] = hexRgb(source.palette[0]?.hex),[mr,mg,mb]=hexRgb(identity.titleColor);
    ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.fillRect(-size*.52,-size*.52,size*1.04,size*1.04);
    if(imageReady)ctx.drawImage(image,sx,sy,image.naturalWidth*crop,image.naturalHeight*crop,-size*.5,-size*.5,size,size);
    ctx.globalCompositeOperation='color';ctx.fillStyle=`rgba(${mr},${mg},${mb},.30)`;ctx.fillRect(-size*.52,-size*.52,size*1.04,size*1.04);
    ctx.globalCompositeOperation='source-over';ctx.strokeStyle=identity.titleColor;ctx.shadowColor=identity.titleColor;ctx.shadowBlur=placed?12:5;ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }

  function drawPhotoFrame(time) {
    if (!study || photoFrame) return;
    const output = $('composition-photo-canvas'), ctx = output.getContext('2d');
    const [mr,mg,mb]=hexRgb(identity.titleColor);
    ctx.clearRect(0,0,output.width,output.height);
    if (mediaStream && $('composition-camera').readyState >= 2) {
      ctx.save();ctx.translate(output.width,0);ctx.scale(-1,1);ctx.drawImage($('composition-camera'),0,0,output.width,output.height);ctx.restore();
      ctx.globalCompositeOperation='color';ctx.fillStyle=`rgba(${mr},${mg},${mb},.20)`;ctx.fillRect(0,0,output.width,output.height);ctx.globalCompositeOperation='source-over';
      const cameraShade=ctx.createRadialGradient(360,300,80,360,350,520);cameraShade.addColorStop(0,'rgba(7,5,9,0)');cameraShade.addColorStop(1,'rgba(7,5,9,.58)');ctx.fillStyle=cameraShade;ctx.fillRect(0,0,720,720);
    } else {
      ctx.fillStyle='#070508';ctx.fillRect(0,0,720,720);
      const gradient=ctx.createRadialGradient(350,265,20,360,350,560);gradient.addColorStop(0,`rgba(${mr},${mg},${mb},.55)`);gradient.addColorStop(.48,`rgba(${mr},${mg},${mb},.22)`);gradient.addColorStop(1,'rgba(5,4,7,.98)');ctx.fillStyle=gradient;ctx.fillRect(0,0,720,720);
      ctx.fillStyle='rgba(255,245,250,.78)';ctx.font='15px Arial';ctx.textAlign='center';ctx.fillText('ENABLE CAMERA TO STEP INTO YOUR COVER',360,355);
    }
    const palette=study.summary.palette.slice(0,5);
    palette.forEach((colour,index)=>{const [r,g,b]=colour.rgb.map(value=>Math.round(value*255));const wash=ctx.createRadialGradient(index*165,80+index%2*510,10,index*165,80+index%2*510,300);wash.addColorStop(0,`rgba(${r},${g},${b},${.045+colour.proportion*.10})`);wash.addColorStop(1,`rgba(${r},${g},${b},0)`);ctx.fillStyle=wash;ctx.fillRect(0,0,720,720);});
    study.sources.forEach((source,index)=>drawTrace(ctx,source,index,time));
    const placedCount=Object.keys(tracePlacements).filter(key=>study.sources.some(source=>keyOf(source)===key)).length;
    ctx.fillStyle='rgba(8,5,9,.68)';ctx.fillRect(22,22,330,64);ctx.textAlign='left';ctx.fillStyle='#ff9bc8';ctx.font='12px Arial';ctx.fillText('PERSONAL COLLAGE / '+placedCount+' OF 5 PLACED',38,47);
    ctx.fillStyle='#fff0f7';ctx.font='15px Arial';ctx.fillText(gesture.selectedIndex>=0?'OPEN PALM · MOVE / CLOSED FIST · LOCK':'OPEN PALM NEAR AN ELEMENT TO PICK IT UP',38,72);
    const material=titleMaterials.find(item=>item.id===identity.titleMaterial)||titleMaterials[0],title=displayTitle(material);
    ctx.save();ctx.textAlign='center';ctx.letterSpacing='2px';let titleSize=38;
    do{ctx.font=`${material.weight} ${titleSize}px "${material.canvas}"`;titleSize-=1;}while(titleSize>20&&ctx.measureText(title).width>630);
    if(material.id==='chrome'){
      const chrome=ctx.createLinearGradient(0,598,0,646);chrome.addColorStop(0,'#fff');chrome.addColorStop(.14,'#e5cde2');chrome.addColorStop(.32,'#654868');chrome.addColorStop(.5,'#fff8ff');chrome.addColorStop(.68,identity.titleColor);chrome.addColorStop(.84,'#3a243e');chrome.addColorStop(1,'#fff');
      ctx.lineWidth=6;ctx.strokeStyle='#28172f';ctx.shadowColor=identity.titleColor;ctx.shadowBlur=18;ctx.strokeText(title,360,635);ctx.fillStyle=chrome;ctx.fillText(title,360,635);ctx.lineWidth=1;ctx.strokeStyle='#ffffffdd';ctx.shadowBlur=0;ctx.strokeText(title,360,633);
    }else if(material.id==='holo'){
      const holo=ctx.createLinearGradient(90,606,630,646);holo.addColorStop(0,'#fff');holo.addColorStop(.16,'#d8c3d9');holo.addColorStop(.34,'#5a385e');holo.addColorStop(.5,'#fff7ff');holo.addColorStop(.7,identity.titleColor);holo.addColorStop(.86,'#29142f');holo.addColorStop(1,'#fff');
      ctx.lineWidth=5;ctx.strokeStyle='#211226';ctx.shadowColor='#dca9e8';ctx.shadowBlur=16;ctx.strokeText(title,360,635);ctx.fillStyle=holo;ctx.fillText(title,360,635);ctx.lineWidth=1;ctx.strokeStyle='#ffffffee';ctx.shadowBlur=0;ctx.strokeText(title,360,633);
    }else if(material.id==='candy'){
      const silver=ctx.createLinearGradient(0,598,0,646);silver.addColorStop(0,'#ffffff');silver.addColorStop(.18,'#70757e');silver.addColorStop(.34,'#f9fbff');silver.addColorStop(.52,'#31343a');silver.addColorStop(.7,'#dfe3ea');silver.addColorStop(.86,'#565b63');silver.addColorStop(1,'#fff');
      ctx.lineWidth=5;ctx.strokeStyle='#16181c';ctx.shadowColor='#ffffffaa';ctx.shadowBlur=14;ctx.strokeText(title,360,635);ctx.fillStyle=silver;ctx.fillText(title,360,635);ctx.lineWidth=1;ctx.strokeStyle='#fff';ctx.shadowBlur=0;ctx.strokeText(title,360,633);
    }else{
      const cosmic=ctx.createLinearGradient(0,598,0,646);cosmic.addColorStop(0,'#fff');cosmic.addColorStop(.16,'#5a5f68');cosmic.addColorStop(.32,'#f7f9ff');cosmic.addColorStop(.5,'#1b1d22');cosmic.addColorStop(.68,'#c9cdd5');cosmic.addColorStop(.84,'#3e424a');cosmic.addColorStop(1,'#fff');
      ctx.lineWidth=6;ctx.strokeStyle='#090a0d';ctx.shadowColor=identity.titleColor;ctx.shadowBlur=20;ctx.strokeText(title,360,635);ctx.fillStyle=cosmic;ctx.fillText(title,360,635);ctx.shadowBlur=0;ctx.strokeStyle='#ffffffdd';ctx.lineWidth=1;ctx.strokeText(title,360,633);
    }
    ctx.restore();ctx.textAlign='center';ctx.fillStyle='rgba(255,240,248,.93)';ctx.font='13px Arial';ctx.letterSpacing='4px';ctx.fillText((identity.name.trim() || 'YOUR NAME').toUpperCase(),360,670);ctx.letterSpacing='0px';
    ctx.strokeStyle=`rgba(${mr},${mg},${mb},.86)`;ctx.lineWidth=2;ctx.strokeRect(13,13,694,694);ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;ctx.strokeRect(20,20,680,680);
    if (gesture.pinched) {ctx.beginPath();ctx.arc(gesture.point[0]*720,gesture.point[1]*720,gesture.armed?32:22,0,Math.PI*2);ctx.strokeStyle=gesture.armed?'#fff':'#ff7db6';ctx.lineWidth=3;ctx.stroke();}
  }

  function placedTraceCount() {return study?study.sources.filter(source=>validPlacement(tracePlacements[keyOf(source)])).length:0;}
  function updatePhotoCaptureReady() {$('composition-photo-capture').disabled=!mediaStream||placedTraceCount()<5||photoCountdown;}
  window.btcAcceptLifeform = () => {
    $('composition-drawing-tab').disabled = false;
    persist();
    status('Your personal species has stabilised. Entering its TouchDesigner habitat.');
    showStage('drawing');
  };
  function useSuggestedLayout() {
    if(!study)return;study.sources.forEach((source,index)=>{const [x,y]=traceLayout(index);tracePlacements[keyOf(source)]={x,y,scale:[1.02,.92,1.08,.88,1][index],rotation:[-.16,.13,-.10,.18,.04][index]};});persist();updatePhotoCaptureReady();drawPhotoFrame(performance.now());
    $('composition-gesture-status').textContent='Suggested layout applied. Open your palm near an element to move it; close your fist to lock it.';
  }
  function clearTraceLayout() {
    tracePlacements={};manualTraceDrag=null;persist();gesture.selectedIndex=-1;gesture.activeIndex=-1;gesture.selectionLocked=false;gesture.selectionSource='';gesture.hoverCandidate=-1;gesture.hoverStarted=0;updatePhotoCaptureReady();drawPhotoFrame(performance.now());
    $('composition-gesture-status').textContent='Layout cleared. Choose an element below, open your palm to move it, then close your fist to lock it.';
  }

  function photoPointer(event) {
    const bounds=$('composition-photo-canvas').getBoundingClientRect();
    return [Math.max(.06,Math.min(.94,(event.clientX-bounds.left)/bounds.width)),Math.max(.06,Math.min(.94,(event.clientY-bounds.top)/bounds.height))];
  }

  function nearestTraceIndex(point,maxDistance=.23,excludedIndex=-1) {
    if(!study)return -1;
    let best=-1,bestDistance=maxDistance;
    study.sources.forEach((source,index)=>{if(index===excludedIndex)return;const placement=placementValue(tracePlacements[keyOf(source)]);if(!placement)return;const distance=Math.hypot(placement.x-point[0],placement.y-point[1]);if(distance<bestDistance){best=index;bestDistance=distance;}});
    return best;
  }

  function beginManualTrace(event) {
    if(!study||photoFrame||event.button!==0)return;
    const point=photoPointer(event);let index=gesture.selectionLocked&&gesture.selectedIndex>=0?gesture.selectedIndex:nearestTraceIndex(point);
    if(index<0)return;
    const source=study.sources[index],placement=placementValue(tracePlacements[keyOf(source)]);
    gesture.selectedIndex=index;gesture.activeIndex=index;gesture.selectionLocked=true;gesture.selectionSource='mouse';gesture.point=point;gesture.scale=placement?.scale||1;gesture.rotation=placement?.rotation||0;gesture.label=gestureAlbums[index].label;
    manualTraceDrag={index,pointer:event.pointerId};$('composition-photo-canvas').setPointerCapture(event.pointerId);drawPhotoFrame(performance.now());
    $('composition-gesture-status').textContent='Dragging '+source.artist+' · '+source.title+'. Release to place; Ctrl + wheel changes size, Shift + wheel rotates.';
  }

  function moveManualTrace(event) {
    if(!manualTraceDrag||manualTraceDrag.pointer!==event.pointerId)return;
    gesture.point=photoPointer(event);drawPhotoFrame(performance.now());
  }

  function endManualTrace(event) {
    if(!manualTraceDrag||manualTraceDrag.pointer!==event.pointerId)return;
    if(event.type==='pointerup')gesture.point=photoPointer(event);
    const index=manualTraceDrag.index,source=study.sources[index];
    tracePlacements[keyOf(source)]={x:gesture.point[0],y:gesture.point[1],scale:gesture.scale,rotation:gesture.rotation};
    manualTraceDrag=null;gesture.selectedIndex=-1;gesture.activeIndex=-1;gesture.selectionLocked=false;gesture.selectionSource='';persist();updatePhotoCaptureReady();drawPhotoFrame(performance.now());
    $('composition-gesture-status').textContent=source.artist+' · '+source.title+' placed. Drag it again, or use Ctrl + wheel for size and Shift + wheel for rotation.';
  }

  function transformManualTrace(event) {
    if(!study||photoFrame||(!event.ctrlKey&&!event.shiftKey))return;
    const point=photoPointer(event),index=gesture.selectionLocked&&gesture.selectedIndex>=0?gesture.selectedIndex:nearestTraceIndex(point,.28);
    if(index<0)return;
    event.preventDefault();const source=study.sources[index],placement=placementValue(tracePlacements[keyOf(source)])||{x:point[0],y:point[1],scale:1,rotation:0};
    if(event.shiftKey)placement.rotation=Math.max(-Math.PI,Math.min(Math.PI,placement.rotation+event.deltaY*.0025));
    else placement.scale=Math.max(.55,Math.min(1.8,placement.scale*Math.exp(-event.deltaY*.0012)));
    tracePlacements[keyOf(source)]=placement;gesture.scale=placement.scale;gesture.rotation=placement.rotation;persist();drawPhotoFrame(performance.now());
    $('composition-gesture-status').textContent=event.shiftKey?'Rotating '+source.artist+' element.':'Resizing '+source.artist+' element.';
  }

  function stopCamera() {
    cancelAnimationFrame(photoLoop); photoLoop=0;
    if (mediaStream) mediaStream.getTracks().forEach(track=>track.stop());
    mediaStream=null; $('composition-camera').srcObject=null;
    manualTraceDrag=null;gesture.pinched=false;gesture.armed=false;gesture.started=0;gesture.activeIndex=-1;gesture.selectedIndex=-1;gesture.selectionLocked=false;gesture.selectionSource='';gesture.hoverCandidate=-1;gesture.hoverStarted=0;gesture.label='';gesture.captureStarted=0;
    $('composition-photo-capture').disabled=true;
  }

  async function loadHandTracking() {
    if (gestureRecognizer) return gestureRecognizer;
    if (handLoad) return handLoad;
    handLoad=(async()=>{
      const visionModule=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/+esm');
      const files=await visionModule.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm');
      gestureRecognizer=await visionModule.GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1});
      return gestureRecognizer;
    })().catch(error=>{handLoad=null;throw error;});
    return handLoad;
  }

  function inferLandmarkGesture(hand) {
    if (!hand) return '';
    const extended=(tip,pip,mcp)=>hand[tip].y < hand[pip].y-.018 && hand[pip].y < hand[mcp].y+.035;
    const index=extended(8,6,5), middle=extended(12,10,9), ring=extended(16,14,13), pinky=extended(20,18,17);
    const raised=[index,middle,ring,pinky].filter(Boolean).length;
    const thumbUp=hand[4].y < hand[3].y-.045 && hand[3].y < hand[2].y;
    const thumbDown=hand[4].y > hand[3].y+.045 && hand[3].y > hand[2].y;
    if (thumbUp && raised===0) return 'Thumb_Up';
    if (thumbDown && raised===0) return 'Thumb_Down';
    if (index && middle && !ring && !pinky) return 'Victory';
    if (index && !middle && !ring && !pinky) return 'Pointing_Up';
    if (raised>=3) return 'Open_Palm';
    if (raised===0) return 'Closed_Fist';
    return '';
  }

  function trackPinch(time) {
    if (!gestureRecognizer || !mediaStream || $('composition-camera').readyState<2 || $('composition-camera').currentTime===lastVideoTime) return;
    lastVideoTime=$('composition-camera').currentTime;
    const result=gestureRecognizer.recognizeForVideo($('composition-camera'),time), hand=result.landmarks?.[0];
    if (hand) {
      const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), scale=Math.max(.03,distance(hand[0],hand[9]));
      gesture.point=[1-hand[9].x,hand[9].y];
      gesture.scale=Math.max(.58,Math.min(1.7,scale/.18));
      const palmDx=-(hand[9].x-hand[0].x),palmDy=hand[9].y-hand[0].y;
      gesture.rotation=Math.max(-1.15,Math.min(1.15,Math.atan2(palmDy,palmDx)+Math.PI/2));
    }
    const recognised=result.gestures?.[0]?.[0], modelName=recognised?.score>.42?recognised.categoryName:'', modelIsUseful=modelName==='Thumb_Down', inferredName=inferLandmarkGesture(hand);
    const recognisedName=inferredName||(modelIsUseful?modelName:''), openHand=recognisedName==='Open_Palm', closedFist=recognisedName==='Closed_Fist';
    let lockedMessage='';
    if(openHand&&gesture.selectedIndex>=0&&gesture.selectionSource==='manual')gesture.selectionSource='open-hand';
    const canChoose=openHand&&gesture.selectionSource!=='open-hand';
    const proximityIndex=canChoose?nearestTraceIndex(gesture.point,.20):-1;
    if(canChoose&&proximityIndex>=0&&proximityIndex!==gesture.selectedIndex){
      if(gesture.hoverCandidate!==proximityIndex){gesture.hoverCandidate=proximityIndex;gesture.hoverStarted=time;}
      else if(time-gesture.hoverStarted>=140&&time>=gesture.switchCooldown){
        const placement=placementValue(tracePlacements[keyOf(study.sources[proximityIndex])]);
        gesture.activeIndex=proximityIndex;gesture.selectedIndex=proximityIndex;gesture.selectionLocked=true;gesture.selectionSource='open-hand';gesture.label=gestureAlbums[proximityIndex].label;
        gesture.scale=placement?.scale||1;gesture.rotation=placement?.rotation||0;gesture.switchCooldown=time+280;gesture.hoverCandidate=-1;gesture.hoverStarted=0;
      }
    } else {gesture.hoverCandidate=-1;gesture.hoverStarted=0;}
    if(closedFist&&gesture.selectedIndex>=0&&gesture.selectionSource==='open-hand'&&time>=gesture.switchCooldown){
      const source=study.sources[gesture.selectedIndex];tracePlacements[keyOf(source)]={x:Math.max(.08,Math.min(.92,gesture.point[0])),y:Math.max(.08,Math.min(.84,gesture.point[1])),scale:gesture.scale,rotation:gesture.rotation};persist();
      lockedMessage=source.artist+' · '+source.title+' locked in place. Open your palm near another element to move it.';
      gesture.selectedIndex=-1;gesture.activeIndex=-1;gesture.selectionLocked=false;gesture.selectionSource='';gesture.hoverCandidate=-1;gesture.hoverStarted=0;gesture.switchCooldown=time+320;updatePhotoCaptureReady();
    }
    if(recognisedName==='Thumb_Down'&&placedTraceCount()===5){if(!gesture.captureStarted)gesture.captureStarted=time;else if(time-gesture.captureStarted>800&&time>gesture.cooldown){gesture.cooldown=time+4500;gesture.captureStarted=0;startPhotoCountdown();}}
    else gesture.captureStarted=0;
    gesture.pinched=openHand&&gesture.selectedIndex>=0;
    $('composition-photo').querySelector('.photo-stage').classList.toggle('is-pinched',gesture.pinched);
    if(lockedMessage)$('composition-gesture-status').textContent=lockedMessage;
    else if(!photoCountdown&&mediaStream&&gesture.hoverCandidate>=0)$('composition-gesture-status').textContent='Keep your palm open near '+study.sources[gesture.hoverCandidate].artist+' · '+study.sources[gesture.hoverCandidate].title+' to pick it up…';
    else if(!photoCountdown&&mediaStream&&openHand&&gesture.selectedIndex>=0)$('composition-gesture-status').textContent='Open palm: moving '+study.sources[gesture.selectedIndex].artist+' · '+study.sources[gesture.selectedIndex].title+'. Close your fist to lock it.';
    else if(!photoCountdown&&mediaStream&&closedFist)$('composition-gesture-status').textContent='Fist detected. Open your palm near an element to pick it up.';
    else if (!photoCountdown&&recognisedName==='Thumb_Down'&&placedTraceCount()===5)$('composition-gesture-status').textContent='Hold thumbs down to take the photograph…';
    else if (!photoCountdown && mediaStream) $('composition-gesture-status').textContent=hand?'Open your palm near an element to move it; close your fist to lock it.':'Show one hand, or use Suggested layout.';
  }

  function cameraLoop(time) {
    if (!mediaStream || photoFrame) return;
    try { trackPinch(time); } catch {}
    drawPhotoFrame(time); photoLoop=requestAnimationFrame(cameraLoop);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {status('This browser does not provide camera access.');return;}
    photoFrame=''; $('composition-photo-next').disabled=true;$('composition-photo-retake').hidden=true;$('composition-camera-start').hidden=true;
    $('composition-gesture-status').textContent='Requesting camera permission…';
    try {
      mediaStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:960}},audio:false});
      const video=$('composition-camera');video.srcObject=mediaStream;await video.play();updatePhotoCaptureReady();
      $('composition-gesture-status').textContent='Loading five hand poses. You can already use the Take photo button.';
      loadHandTracking().then(()=>{$('composition-gesture-status').textContent='Open your palm near an element to pick it up and move it. Close your fist to lock it; thumbs down takes the photo.';}).catch(()=>{$('composition-gesture-status').textContent='Gesture model unavailable. Use Suggested layout, the mouse controls and the Take photo button.';});
      cancelAnimationFrame(photoLoop);photoLoop=requestAnimationFrame(cameraLoop);
    } catch (error) {
      mediaStream=null;$('composition-camera-start').hidden=false;$('composition-photo-capture').disabled=true;
      $('composition-gesture-status').textContent=error.name==='NotAllowedError'?'Camera permission was not granted. You can enable it in Chrome and try again.':'The camera could not start. Try again or check that another app is not using it.';
    }
  }

  async function startPhotoCountdown() {
    if (photoCountdown || !mediaStream || photoFrame || placedTraceCount()<5) return;
    photoCountdown=true;$('composition-photo-capture').disabled=true;
    for (const value of ['3','2','1']) {$('composition-photo-countdown').textContent=value;await new Promise(resolve=>setTimeout(resolve,650));}
    $('composition-photo-countdown').textContent='';drawPhotoFrame(performance.now());
    photoFrame=$('composition-photo-canvas').toDataURL('image/jpeg',.94);stopCamera();
    $('composition-photo').querySelector('.photo-stage').classList.add('is-captured');$('composition-photo-retake').hidden=false;$('composition-photo-next').disabled=false;
    $('composition-gesture-status').textContent='Portrait captured with five cover-derived traces. Continue or retake it.';
    photoCountdown=false;
  }

  function renderPhotoStudio() {
    renderPhotoTraces();paletteView($('composition-photo-palette'),study.summary.palette);
    $('composition-photo-next').disabled=!photoFrame;$('composition-photo-retake').hidden=!photoFrame;$('composition-camera-start').hidden=!!mediaStream || !!photoFrame;
    $('composition-photo').querySelector('.photo-stage').classList.toggle('is-captured',!!photoFrame);
    if (photoFrame) {const image=new Image();image.onload=()=>$('composition-photo-canvas').getContext('2d').drawImage(image,0,0,720,720);image.src=photoFrame;$('composition-gesture-status').textContent='Portrait captured with five cover-derived traces. Continue or retake it.';}
    else drawPhotoFrame(performance.now());
  }

  END LEGACY PHOTO / POSTER INTERACTION */

  function updateShares() {
    const total = totalWeight();
    for (const output of document.querySelectorAll('.genome-weight-list output')) {
      output.textContent = total ? (weights[output.dataset.key]/total*100).toFixed(1)+'%' : '0%';
    }
  }

  function updateFunctionalRoleLabels(){
    const roles=study?.species_model?.functional_roles||[];
    for(const element of document.querySelectorAll('.genome-weight-list .composition-role')){
      const role=roles.find(item=>item.identity===element.dataset.key);
      element.textContent=role?(role.label+' · '+Math.round((role.influence||0)*100)+'% EFFECT'):'SHARED MUTATION';
      element.title=role?roleDescription(role.role):'';
    }
  }

  function renderWeightList(list,prefix) {
    if(!list)return;
    list.replaceChildren();
    study.sources.forEach((source,index) => {
      const key = keyOf(source);
      const row = document.createElement('div');
      row.className = 'composition-weight';
      const label = document.createElement('label');
      label.htmlFor = prefix+'-'+index;
      label.append(text('span',source.artist+' · '+source.title));
      const output = document.createElement('output');
      output.dataset.key = key;
      label.append(output);
      const role=document.createElement('small');role.className='composition-role';role.dataset.key=key;
      const input = document.createElement('input');
      input.type = 'range'; input.min = '0'; input.max = '100'; input.step = '1';
      input.value = weights[key]; input.id = label.htmlFor;
      input.dataset.weightKey=key;
      input.setAttribute('aria-label','Visual influence / '+source.artist+' / '+source.title);
      input.oninput = () => {
        weights[key] = Number(input.value);
        document.querySelectorAll('.genome-weight-list input').forEach(peer=>{if(peer!==input&&peer.dataset.weightKey===key)peer.value=input.value;});
        updateShares();
        persist();
        ++revision;
        if (pending) pending.abort();
        clearTimeout(debounce);
        $('composition-send').disabled = true;
        if (!totalWeight()) { status('Raise at least one release’s influence to grow the species.'); return; }
        status('Updating the fused genome and species preview…');
        debounce = setTimeout(() => refresh(false),180);
      };
      row.append(label,role,input);
      list.append(row);
    });
  }

  function renderWeights() {
    renderWeightList($('identity-weights'),'identity-weight');
    renderWeightList($('composition-weights'),'composition-weight');
    updateShares();updateFunctionalRoleLabels();
  }

  function equaliseWeights(){
    if (dnaBusy || !study) return;
    weights = Object.fromEntries([...dnaSelection.keys()].map(key => [key,20]));
    renderWeights();persist();refresh(false);
  }

  async function refresh(initial) {
    const currentRevision = ++revision;
    if (pending) pending.abort();
    pending = new AbortController();
    $('composition-next').disabled = true;
    if (initial) { $('composition-lineage-tab').disabled = true; $('composition-identity-tab').disabled = true; }
    $('composition-send').disabled = true;
    try {
      const response = await fetch('/api/dna/preview',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({covers:covers(),weights}),signal:pending.signal});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'The composition could not be loaded.');
      if (currentRevision !== revision || workspace.hidden) return;
      hydrateFunctionalRoles(result.species_model);study = result;
      if (initial) { await loadLineageEvidence(); renderAnalysis(); renderWeights(); renderLineage(); }
      else updateFunctionalRoleLabels();
      paletteView($('composition-palette'),study.summary.palette);
      const f = study.summary;
      $('composition-measures').textContent = 'Light '+Math.round(f.brightness*100)+'% · Saturation '+Math.round(f.saturation*100)+'% · Edge density '+(f.edge_density*100).toFixed(1)+'%';
      if (!$('composition-drawing').hidden) await paint();
      if (currentRevision !== revision || workspace.hidden) return;
      $('composition-next').disabled = false;
      $('composition-lineage-tab').disabled = false;
      $('composition-identity-tab').disabled = lineagesSeen.size !== 5;
      $('composition-send').disabled = false;
      syncLifeformPreview();
      status($('composition-drawing').hidden ? 'Decode the five visual, sound and model-derived genomes before discovering their artist lineages.' :
        'Adjust each release influence or drag the force field to deform the species behaviour.');
    } catch (error) {
      if (error.name !== 'AbortError' && currentRevision === revision) status(error.message);
    }
  }

  async function createRenderer() {
    const gl = canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true});
    if (!gl) throw new Error('This browser needs WebGL 2 to display the drawing preview.');
    const response = await fetch('/composition.frag');
    if (!response.ok) throw new Error('The drawing shader could not be loaded.');
    const source = (await response.text())
      .split('\n').filter(line => !line.includes('texture(sTD2DInputs')).join('\n')
      .replaceAll('uTDOutputInfo.res.z/uTDOutputInfo.res.w','1.0');
    const vertex = '#version 300 es\nprecision highp float;\nout vec2 vUV;\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
    const fragment = '#version 300 es\nprecision highp float;\nin vec2 vUV;\nvec4 TDOutputSwizzle(vec4 value){return value;}\n'+source;
    function compile(type,code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,code); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error('The drawing preview could not compile. '+gl.getShaderInfoLog(shader));
      return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('The drawing preview could not start.');
    const names = ['uData','uControl','uSeed','uCore','uSkin','uLight','uMotion','uVoice','uSpecies0','uSpecies1','uSpecies2','uSpecies3','uSpeciesMeta',...Array.from({length:5},(_,i) => 'uPalette'+i),...Array.from({length:25},(_,i) => 'uSculpt'+i)];
    const locations = Object.fromEntries(names.map(name => [name,gl.getUniformLocation(program,name)]));
    return (data,time=performance.now()) => {
      gl.useProgram(program); gl.viewport(0,0,canvas.width,canvas.height);
      const vector = (name,value) => gl.uniform4fv(locations[name],value);
      const softPaper = [.84,.75,.79];
      data.summary.palette.forEach((color,index) => {
        const softened = color.rgb.map((channel,component) => channel*.56+softPaper[component]*.44);
        vector('uPalette'+index,[...softened,color.proportion]);
      });
      vector('uData',[data.summary.brightness,data.summary.saturation*.44,data.summary.contrast*.84,data.summary.edge_density*.78]);
      vector('uControl',[.32,.44,.30,time*.001]);
      const seed = data.geometry_fingerprint;
      vector('uSeed',Array.from({length:4},(_,index) => parseInt(seed.slice(index*8,index*8+8),16)/4294967295));
      const species=data.species_model||{},parameters=species.parameters||{},value=name=>Number(parameters[name]??.5),audio=data.audio_profile?.features||{};
      const species0=[value('body_mass'),value('cavity_depth'),value('symmetry'),value('branch_count')],species1=[value('branch_curvature'),value('sharpness'),value('softness'),value('membrane')],species2=[value('appendage_span'),value('transparency'),value('metalness'),value('particle_density')],species3=[value('emission'),value('motion_speed'),value('orbit'),value('pulse')];
      const topology=Math.max(0,Math.min(15,Math.round(Number(species.topology_code??15)))),variant=Number(species.visual_variant??.5),dominant=Math.max(...Object.values(weights).map(Number),20)/100;
      vector('uSpecies0',species0);vector('uSpecies1',species1);vector('uSpecies2',species2);vector('uSpecies3',species3);vector('uSpeciesMeta',[Number(species.morphology_code??.5),dominant,topology/15,variant]);
      vector('uCore',[species0[0],species0[3],species0[1],species1[1]]);vector('uSkin',[species1[2],species1[0],species1[3],species2[1]]);vector('uLight',[data.summary.brightness,data.summary.saturation,data.summary.contrast,species3[0]]);vector('uMotion',[species3[1],species2[3],species3[2],species3[3]]);vector('uVoice',[Number(audio.bass??.5),Number(audio.brightness??.5),Number(audio.density??.5),Number(audio.dynamics??.4)]);
      sculpt.forEach((point,index) => vector('uSculpt'+index,[...point,0,0]));
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.dataset.fingerprint = data.fingerprint;
      canvas.dataset.topology=String(topology);
      canvas.dataset.topologyName=topologyNames[topology];
      canvas.setAttribute('aria-label','TouchDesigner habitat preview · topology '+String(topology+1).padStart(2,'0')+' · '+topologyNames[topology]+'. Drag the field to add a force trace.');
      const stageLabel=document.querySelector('#composition-canvas-wrap .aura-stage-label');
      if(stageLabel)stageLabel.textContent='LIVE SPECIES / T'+String(topology+1).padStart(2,'0')+' / '+topologyNames[topology]+' / INTERACTION LAYER';
      const stage=$('composition-canvas-wrap');
      let traceReadout=stage.querySelector('.force-trace-readout');
      if(!traceReadout){
        traceReadout=document.createElement('div');traceReadout.className='force-trace-readout';
        traceReadout.append(text('span','3D DEFORMATION','tiny'),text('strong','TRACE CLEAR'),text('small','Drag the field to bend the final anatomy.'));
        stage.append(traceReadout);
      }
      const active=sculpt.filter(point=>Math.hypot(point[0],point[1])>1e-4).length;
      const strength=Math.min(100,Math.round(sculpt.reduce((sum,point)=>sum+Math.hypot(point[0],point[1]),0)/sculpt.length/.12*100));
      traceReadout.dataset.active=String(active>0);
      traceReadout.querySelector('strong').textContent=active?active+'/25 NODES · '+strength+'% FORCE':'TRACE CLEAR';
      traceReadout.querySelector('small').textContent=active?'This field will bend the TouchDesigner 3D body.':'Drag the field to bend the final anatomy.';
    };
  }

  async function paint() {
    if (!study) return;
    if (!renderer) renderer = createRenderer().catch(error => { renderer = null; throw error; });
    const draw = await renderer;
    draw(study,performance.now());
    if(!rendererFrame){const animate=time=>{rendererFrame=requestAnimationFrame(animate);if(document.hidden||$('composition-drawing').hidden||!study||time-rendererLastPaint<50)return;rendererLastPaint=time;draw(study,time);};rendererFrame=requestAnimationFrame(animate);}
  }

  function limited(x,y,max) {
    const length = Math.hypot(x,y);
    const scale = length ? Math.min(1,max/length) : 1;
    return [x*scale,y*scale];
  }

  const habitatSystems=[
    {label:'CORE / BODY PLAN',effect:'centre cavity + body mass'},
    {label:'MEMBRANE / SKIN',effect:'outer skin + layered ripples'},
    {label:'APPENDAGES / ORGANS',effect:'directional limbs + reach'},
    {label:'LIGHT / PARTICLES',effect:'radiant peaks + particle halo'},
    {label:'MOTION / SOUND',effect:'vortex + breathing rhythm'}
  ];
  function habitatSystemIndex(value,fallback=.5){
    if(Number.isInteger(value))return Math.max(0,Math.min(4,value));
    const textValue=String(value||'').toUpperCase();
    const found=habitatSystems.findIndex(item=>textValue.includes(item.label.split(' / ')[0]));
    return found<0?Math.max(0,Math.min(4,Math.floor(fallback*5))):found;
  }
  function smoothFalloff(value){const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);}
  function setActiveHabitatSystem(index,locked=false){
    const stage=$('composition-canvas-wrap'),system=habitatSystems[index]||habitatSystems[0];
    stage.dataset.system=String(index);stage.dataset.locked=String(locked);
    let badge=stage.querySelector('.habitat-system-badge');
    if(!badge){badge=document.createElement('div');badge.className='habitat-system-badge';badge.append(text('span','ACTIVE ORGAN','tiny'),text('strong',''),text('small',''));stage.append(badge);}
    badge.querySelector('span').textContent=locked?'LOCKED ORGAN':'ACTIVE ORGAN';
    badge.querySelector('strong').textContent=system.label;
    badge.querySelector('small').textContent=system.effect;
    window.dispatchEvent(new CustomEvent('btc-system-active',{detail:{index,locked,label:system.label,effect:system.effect}}));
  }

  function deformBySystem(base,originU,originV,u,v,systemIndex){
    const rawX=u-originU,rawY=v-originV;
    const [dx,dy]=limited(rawX,rawY,.22);
    const magnitude=Math.min(.12,Math.hypot(dx,dy)*1.75);
    const movementLength=Math.max(.001,Math.hypot(dx,dy));
    const moveX=dx/movementLength,moveY=dy/movementLength;
    const phase=Math.atan2(dy,dx);
    return base.map((point,index)=>{
      const x=(index%5+.5)/5,y=(Math.floor(index/5)+.5)/5;
      const cx=x-.5,cy=y-.54,r=Math.max(.001,Math.hypot(cx,cy));
      const nx=cx/r,ny=cy/r,theta=Math.atan2(cy,cx);
      let ox=0,oy=0;
      if(systemIndex===0){
        // Core expands or compresses the centre cavity and changes total mass.
        const polarity=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx||1):-Math.sign(dy||-1);
        const body=smoothFalloff(1-Math.min(1,r/.72));
        ox=nx*magnitude*polarity*(.45+.55*body);oy=ny*magnitude*polarity*(.45+.55*body);
      }else if(systemIndex===1){
        // Membrane produces a travelling, tangential ripple around the skin.
        const rim=smoothFalloff(Math.min(1,r/.58));
        const wave=Math.sin(theta*5+phase*2.4)*magnitude*(.42+.58*rim);
        ox=(-ny*magnitude*.72+nx*wave)*rim;oy=(nx*magnitude*.72+ny*wave)*rim;
      }else if(systemIndex===2){
        // Appendages extend strongly in the movement direction and split sideways.
        const alignment=Math.max(0,nx*moveX+ny*moveY);
        const branch=Math.pow(alignment,3)*smoothFalloff(Math.min(1,r/.48));
        const split=.32*Math.sin(theta*4+phase);
        ox=(moveX+(-moveY)*split)*magnitude*branch*1.45;
        oy=(moveY+( moveX)*split)*magnitude*branch*1.45;
      }else if(systemIndex===3){
        // Light creates alternating radial peaks, read visually as a radiant halo.
        const star=.35+.65*Math.max(0,Math.cos(theta*8-phase*2));
        const halo=smoothFalloff(Math.min(1,r/.62));
        ox=nx*magnitude*star*halo*1.3;oy=ny*magnitude*star*halo*1.3;
      }else{
        // Motion twists the entire anatomy and adds a travelling acoustic wave.
        const vortex=.38+.62*smoothFalloff(Math.min(1,r/.68));
        const wave=Math.sin((x+y)*7+phase*2)*magnitude*.42;
        ox=(-ny*magnitude*vortex+moveX*wave);oy=(nx*magnitude*vortex+moveY*wave);
      }
      const localDistance=Math.hypot(x-originU,y-originV);
      const local=smoothFalloff(1-Math.min(1,localDistance/.42));
      ox+=dx*local*.34;oy+=dy*local*.34;
      return limited(point[0]+ox,point[1]+oy,.12);
    });
  }

  function pointer(event) {
    const bounds = canvas.getBoundingClientRect();
    return [Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width)),
      Math.max(0,Math.min(1,1-(event.clientY-bounds.top)/bounds.height))];
  }

  function deformFromDrag(u,v) {
    if (!drag) return;
    sculpt=deformBySystem(drag.base,drag.u,drag.v,u,v,drag.system);
    setActiveHabitatSystem(drag.system,false);
    paint().catch(error => status(error.message));
  }

  canvas.onpointerdown = event => {
    if (dnaBusy || !study || event.button !== 0) return;
    const [u,v] = pointer(event);
    if (v < .26) return;
    const system=habitatSystemIndex(null,u);
    drag = {u,v,base:sculpt.map(point => [...point]),pointer:event.pointerId,system};
    setActiveHabitatSystem(system,false);
    canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove = event => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const [u,v] = pointer(event);
    deformFromDrag(u,v);
    status('Shaping '+habitatSystems[drag.system].label.toLowerCase()+' · '+habitatSystems[drag.system].effect+'.');
  };
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    if (event.type === 'pointerup') canvas.onpointermove(event);
    const lockedSystem=drag.system;drag = null;
    setActiveHabitatSystem(lockedSystem,true);
    persist();
    scheduleForceSync();
    status('Shape retained. Your visual contribution and shaping will be sent to TouchDesigner.');
  }
  canvas.onpointerup = endDrag;
  canvas.onpointercancel = endDrag;
  canvas.onlostpointercapture = endDrag;

  // Camera gestures and pointer dragging share one bounded deformation path.
  // Only normalised coordinates enter the saved dataset; camera frames never do.
  let forceSyncTimer=0,forceSyncBusy=false,forceSyncQueued=false,forceSyncReset=false;
  function forceSyncState(state,message,kind='shape'){
    window.dispatchEvent(new CustomEvent('btc-force-sync',{detail:{state,message,kind}}));
  }
  async function syncForceField(){
    if(!liveResult?.job_id){
      forceSyncState('waiting','Generate the species in TouchDesigner once; this locked shape is already saved for that transfer.');
      return false;
    }
    if(forceSyncBusy){forceSyncQueued=true;return false;}
    const resetting=forceSyncReset;forceSyncReset=false;
    forceSyncBusy=true;forceSyncState('syncing',resetting?'Clearing the body memory in TouchDesigner…':'Sending the locked force field to TouchDesigner…',resetting?'reset':'shape');
    try{
      const response=await fetch('/api/dna/sculpt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({job_id:liveResult.job_id,sculpt})});
      const result=await response.json();
      if(!response.ok||!result.ok)throw new Error(result.error||'TouchDesigner did not confirm the force field.');
      forceSyncState('synced',(resetting?'Body reset in TouchDesigner · ':'TouchDesigner updated · ')+result.project,resetting?'reset':'shape');
      status(resetting?'Body memory cleared in the website and TouchDesigner.':'Closed fist · live TouchDesigner deformation confirmed.');
      return true;
    }catch(error){
      forceSyncState('error',error.message);
      status(error.message);
      return false;
    }finally{
      forceSyncBusy=false;
      if(forceSyncQueued){forceSyncQueued=false;scheduleForceSync(120);}
    }
  }
  function scheduleForceSync(delay=220){
    clearTimeout(forceSyncTimer);
    forceSyncTimer=setTimeout(syncForceField,delay);
  }
  window.BTCForceField = {
    gesture(x,y,moving,systemLabel='BODY SYSTEM') {
      if (dnaBusy || !study || $('composition-drawing').hidden) return false;
      const u=Math.max(.03,Math.min(.97,Number(x)||.5));
      const v=Math.max(.28,Math.min(.97,1-(Number(y)||.5)));
      const system=habitatSystemIndex(systemLabel,u);
      if (moving) {
        if (drag && drag.pointer !== 'gesture') return false;
        if (!drag) drag={u,v,base:sculpt.map(point=>[...point]),pointer:'gesture',system};
        else if(drag.system!==system)drag={u,v,base:sculpt.map(point=>[...point]),pointer:'gesture',system};
        deformFromDrag(u,v);
        status('Open palm · '+habitatSystems[system].effect+'. Close your fist to lock it.');
      } else if (drag?.pointer === 'gesture') {
        const lockedSystem=drag.system;drag=null;persist();setActiveHabitatSystem(lockedSystem,true);
        status('Closed fist · '+habitatSystems[lockedSystem].label.toLowerCase()+' transformation locked.');
        scheduleForceSync();
      }
      return true;
    },
    release() {
      if (drag?.pointer !== 'gesture') return;
      drag=null;persist();scheduleForceSync();status('Camera gesture released. The last deformation is retained.');
    }
  };

  async function openStudio(scroll = true) {
    if (dnaSelection.size !== 5 || dnaBusy) return;
    if (sourceKey !== selectionKey()) {
      resetSelection();
      study = null;
      $('composition-sources').replaceChildren();
      $('composition-lineage-tab').disabled = true;
      $('composition-identity-tab').disabled = true;
      $('composition-photo-tab').disabled = true;
      $('composition-drawing-tab').disabled = true;
      $('composition-result-tab').disabled = true;
      liveResult = null;
    }
    workspace.hidden = false;
    showStage('analysis',scroll);
    status('Analysing colours and visual features from your five covers…');
    await refresh(true);
    await restoreLiveResult();
  }

  $('dna-create').onclick = () => openStudio();
  $('composition-close').onclick = () => {
    if (dnaBusy) return;
    document.body.classList.remove('result-focus-mode');
    workspace.hidden = true; ++revision;
    if (pending) pending.abort();
    clearTimeout(debounce);
  };
  $('composition-next').onclick = () => showStage('lineage');
  $('composition-analysis-tab').onclick = () => showStage('analysis');
  $('composition-lineage-tab').onclick = () => showStage('lineage');
  $('composition-identity-tab').onclick = () => { if (lineagesSeen.size === 5) showStage('identity'); };
  $('composition-photo-tab').onclick = () => { if (study && identityReady()) showStage('photo'); };
  $('composition-drawing-tab').onclick = () => { if (study) showStage('drawing'); };
  $('composition-result-tab').onclick = () => { if (study && liveResult) showStage('result'); };
  $('composition-identity-back').onclick = () => showStage('lineage');
  $('lineage-back-analysis').onclick = () => showStage('analysis');
  $('lineage-previous').onclick = () => {if(lineageIndex>0){lineageIndex--;lineagesSeen.add(lineageIndex);renderLineage();}};
  $('lineage-next').onclick = () => {if(lineageIndex<4){lineageIndex++;lineagesSeen.add(lineageIndex);renderLineage();return;}if(lineagesSeen.size===5)showStage('identity');};
  $('lineage-view-base').onclick=()=>{lineagePreviewMode='base';renderLineage();};
  $('lineage-view-mutated').onclick=()=>{lineagePreviewMode='mutated';renderLineage();};
  $('composition-identity-next').onclick = () => {
    if (!identityReady()) return;
    $('composition-photo-tab').disabled = false; persist(); showStage('photo');
  };
  $('composition-back').onclick = () => showStage('photo');
  $('composition-result-back').onclick = () => showStage('drawing');
  $('composition-result-card').onclick = openTouchDesignerFromResult;
  $('composition-result-download').onclick = () => {
    if(!liveResult)return;
    const link=document.createElement('a');
    link.href='/api/dna/output.png?dna='+encodeURIComponent(liveResult.fingerprint);
    link.download=(study?.species_model?.name||identity.name.trim()||'personal-kpop-species').replace(/[^a-z0-9_-]+/gi,'-')+'-touchdesigner.png';
    link.click();
  };
  $('composition-name').oninput = event => {
    identity.name = event.target.value.slice(0,28);persist();
    $('composition-identity-reading').textContent=identitySentence();
    $('composition-identity-next').disabled=!identityReady();
  };
  $('composition-reset-shape').onclick = () => {
    if (dnaBusy) return;
    sculpt = emptyGrid(); persist(); paint().catch(error => status(error.message));
    const stage=$('composition-canvas-wrap');stage.querySelector('.habitat-system-badge')?.remove();delete stage.dataset.system;delete stage.dataset.locked;
    forceSyncReset=true;scheduleForceSync(80);
    status('Body memory cleared. The original fused anatomy is restored.');
  };
  $('identity-equal').onclick = equaliseWeights;
  $('composition-equal').onclick = equaliseWeights;
  $('composition-send').onclick = async () => {
    if (dnaBusy) {sendFeedback('working','PLEASE WAIT','The current TouchDesigner transfer is still running.');return;}
    if (!study || !totalWeight()) {sendFeedback('error','NOT READY','Return to the album influence controls and keep at least one album above 0%.');return;}
    dnaBusy = true; updateDNA();
    const sendButton=$('composition-send'),idleLabel=sendButton.textContent;
    sendButton.disabled = true;sendButton.textContent='Connecting to TouchDesigner…';sendButton.setAttribute('aria-busy','true');
    $('td-control-state').textContent='CONNECTING THROUGH MCP';
    document.querySelectorAll('#composition-weights input').forEach(input => { input.disabled = true; });
    status('Building your personal species inside TouchDesigner…');
    sendFeedback('working','GROWING YOUR PERSONAL SPECIES','TouchDesigner is processing the fused five-release genome. Stay on this page.');
    try {
      const expectedContract='personal-species-v18.16-no-layout-20261205';
      const statusResponse=await fetch('/api/dna/status',{cache:'no-store'}),tdStatus=await statusResponse.json();
      if(!statusResponse.ok)throw new Error(tdStatus.error||'TouchDesigner MCP is not available.');
      if(tdStatus.contract!==expectedContract)throw new Error('OUTDATED LOCAL SERVER · Restart the Beyond the Cover website service, then reload this page.');
      sendButton.textContent='Sending species genome…';
      sendFeedback('working','CONNECTED · '+tdStatus.project,'Transferring five artist species, album/audio mutations, weights and gesture trace.');
      identity.name=coverName();persist();
      const lifeform=window.BTCLifeform?.snapshot?.()||{};
      // Personalisation now describes the living species only. Poster layout,
      // title material and collage-fragment choices belonged to the retired
      // cover-compositing workflow and no longer enter the TD genome.
      const coreIdentity={name:identity.name,keywords:identity.keywords};
      if(Array.isArray(lifeform.gesture_trace))coreIdentity.gesture_trace=lifeform.gesture_trace;
      const sendAura=personalization=>fetch('/api/dna/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({covers:covers(),weights,sculpt,personalization})});
      const response=await sendAura(coreIdentity),result=await response.json();
      if (!response.ok) throw new Error(result.error || 'TouchDesigner did not confirm the species genome.');
      if(!result.td?.ready||result.td?.job_id!==result.job_id)throw new Error('TouchDesigner did not confirm the new personal species.');
      $('dna-connection-status').textContent = 'Connected via MCP · '+result.td.project+' · DNA '+result.fingerprint.slice(0,12);
      $('dna-message').textContent = 'Your five artist species, mutations, weights and gesture data were sent to TouchDesigner.';
      liveResult=result;$('composition-result-tab').disabled=false;
      $('td-control-state').textContent='TD FRAME RETURNED';
      status('Your personal 3D species is ready inside the website.');
      sendFeedback('success','PERSONAL SPECIES READY','Processed by '+result.td.project+' · DNA '+result.fingerprint.slice(0,12).toUpperCase()+'.');
      window.btcRefreshSpecimens?.();
      showStage('result');
    } catch (error) {
      $('td-control-state').textContent='CONNECTION NEEDS ATTENTION';
      const retiredContract=/composition and five visual ingredients|outdated local server/i.test(error.message);
      const message=retiredContract?'The browser loaded an outdated species-transfer script. Reload this page once, then enter the habitat again.':error.message;
      status(message);
      const identityIssue=!retiredContract&&/species name|fan name|behavioural qualities|style words/i.test(error.message);
      sendFeedback('error',retiredContract?'OUTDATED PAGE CACHE':identityIssue?'IDENTITY NEEDS ATTENTION':'TOUCHDESIGNER WAS NOT UPDATED',identityIssue?message+' Return to Identity, correct the highlighted personal details, then try again.':message+(retiredContract?'':' Keep the Personal Species v18 project open, check MCP permission, then try again.'));
    }
    finally {
      dnaBusy = false; updateDNA(); sendButton.disabled = false;sendButton.textContent=idleLabel;sendButton.removeAttribute('aria-busy');
      document.querySelectorAll('#composition-weights input').forEach(input => { input.disabled = false; });
    }
  };

  document.addEventListener('btc-selection-change',() => {
    if (sourceKey === selectionKey()) return;
    ++revision;
    if (pending) pending.abort();
    clearTimeout(debounce);
    study = null;
    if (dnaSelection.size === 5) openStudio(false); else {
      document.body.classList.remove('result-focus-mode');
      workspace.hidden = true;
    }
  });
  if (dnaSelection.size === 5) openStudio(false);
})();
