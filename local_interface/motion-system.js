"use strict";
(() => {
  const selector = '.apply-button,.outline-button,.text-button,.composition-tabs button,.identity-options button,.layout-options button,.ingredient-option,.trace-choice';

  function prepare(button) {
    if (button.dataset.motionReady || button.classList.contains('live-album')) return;
    button.dataset.motionReady = 'true';
    button.classList.add('motion-button');
    button.addEventListener('pointermove', event => {
      if (button.disabled || event.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - .5) * 7;
      const y = ((event.clientY - rect.top) / rect.height - .5) * 6;
      button.style.setProperty('--motion-x', x.toFixed(2) + 'px');
      button.style.setProperty('--motion-y', y.toFixed(2) + 'px');
    });
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--motion-x', '0px');
      button.style.setProperty('--motion-y', '0px');
    });
    button.addEventListener('pointerdown', event => {
      if (button.disabled) return;
      button.style.setProperty('--motion-scale', '.955');
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'motion-ripple';
      ripple.style.left = (event.clientX - rect.left) + 'px';
      ripple.style.top = (event.clientY - rect.top) + 'px';
      button.append(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), {once:true});
    });
    const release = () => button.style.setProperty('--motion-scale', '1');
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
  }

  function scan(root = document) { root.querySelectorAll(selector).forEach(prepare); }
  scan();
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) prepare(node);
    scan(node);
  }))).observe(document.body, {childList:true,subtree:true});
})();

"use strict";
(() => {
  const photoSection=document.getElementById('composition-photo');
  const intro=photoSection?.querySelector('.composition-intro');
  if(intro){
    photoSection.classList.add('lifeform-only');
    intro.textContent='Begin with an unformed embryo. Introduce the five artist lineages in your own order: every genome changes its anatomy, membrane, light or movement before the mature personal species can enter TouchDesigner.';
    intro.insertAdjacentHTML('afterend',`<section class="lifeform-lab" aria-labelledby="lifeform-heading">
      <div class="lifeform-stage-wrap">
        <div class="lifeform-stage is-embryo">
          <canvas id="lifeform-model-canvas" class="lifeform-model-canvas" width="640" height="640" aria-hidden="true"></canvas>
          <canvas id="lifeform-canvas" class="lifeform-overlay-canvas" width="640" height="640" aria-label="Interactive three-dimensional gestation chamber showing the same species that will enter TouchDesigner" tabindex="0"></canvas>
          <div class="lifeform-stage-copy"><span class="tiny">GESTATION CHAMBER / SAME TD SPECIES</span><span id="lifeform-topology" class="lifeform-topology">TOPOLOGY -- / UNFORMED</span><h3 id="lifeform-heading">An unformed embryo is waiting</h3><p id="lifeform-copy">It has no artist identity yet. Choose a lineage on the right to introduce the first genome.</p></div>
          <div id="lifeform-system-activation" class="lifeform-system-activation" hidden><span>GENOME ENTERING</span><strong id="lifeform-activation-role"></strong><small id="lifeform-activation-source"></small></div>
          <div class="lifeform-status"><span id="lifeform-state">UNFORMED EMBRYO</span><span id="lifeform-fusion-count">0 / 5 GENOMES</span></div>
        </div>
        <div id="lifeform-gestation-progress" class="lifeform-gestation-progress" aria-label="Fusion progress"><i></i><i></i><i></i><i></i><i></i></div>
        <p class="lifeform-instruction"><strong>CHOOSE</strong> activate one body system <strong>WATCH</strong> the same 3D body mature <strong>AFTER 5</strong> enter its TouchDesigner habitat</p>
      </div>
      <aside class="lifeform-dna"><span class="tiny">FIVE BASE SPECIES / ONE EMBRYO</span><h3 id="species-name">Unformed personal embryo</h3><p id="species-method" class="hint">Each card is a traceable artist species. Select which genome enters the embryo next.</p><div id="lifeform-roles" class="lifeform-roles"></div><p id="lifeform-fusion-note" class="lifeform-fusion-note">No lineage has entered the chamber.</p><div class="lifeform-actions"><button id="lifeform-back" class="outline-button" type="button">Back to identity</button><button id="lifeform-reset" class="outline-button" type="button">Reset embryo</button><button id="lifeform-accept" class="apply-button" type="button" disabled>Fuse all five lineages first</button></div></aside>
    </section>`);
  }
  const tabLabels=[['composition-analysis-tab','02 / Decode DNA'],['composition-lineage-tab','03 / Lineages'],['composition-identity-tab','04 / Set weights'],['composition-photo-tab','05 / Grow species'],['composition-drawing-tab','06 / Enter habitat'],['composition-result-tab','07 / Archive']];
  tabLabels.forEach(([id,label])=>{const button=document.getElementById(id);if(button)button.textContent=label;});
  const coverTab=document.getElementById('composition-cover-tab');if(coverTab)coverTab.hidden=true;
  const identityEditor=document.querySelector('#composition-identity .identity-editor'),weightList=document.getElementById('composition-weights'),equalButton=document.getElementById('composition-equal');
  if(identityEditor&&weightList&&equalButton&&!document.getElementById('identity-weights')){const oldCopy=weightList.previousElementSibling,oldHeading=oldCopy?.previousElementSibling;if(oldCopy?.tagName==='P')oldCopy.remove();if(oldHeading?.tagName==='H3')oldHeading.remove();const panel=document.createElement('section');panel.className='species-weight-panel';panel.innerHTML='<span class="tiny">FIVE SOURCES / NORMALISED GENOME</span><h3>Choose how strongly each release shapes the species</h3><p class="hint">The strongest source preserves its body plan. Every other source still changes anatomy, surface, light and behaviour.</p>';panel.append(weightList,equalButton);identityEditor.append(panel);}
  const titleInput=document.getElementById('composition-title'),titleLabel=document.querySelector('label[for="composition-title"]'),nameLabel=document.querySelector('label[for="composition-name"]'),identityNext=document.getElementById('composition-identity-next');if(titleInput)titleInput.hidden=true;if(titleLabel)titleLabel.hidden=true;if(nameLabel)nameLabel.textContent='Name your personal species · 1–28 characters';if(identityNext)identityNext.textContent='Next / Grow my species';
  const identityIntro=document.querySelector('#composition-identity>.composition-intro'),drawingIntro=document.querySelector('#composition-drawing>.composition-intro'),drawingBack=document.getElementById('composition-back');if(identityIntro)identityIntro.textContent='Name the species, choose its style qualities and set how strongly each release contributes to the fused genome. Colour is calculated from the five weighted releases.';if(drawingIntro)drawingIntro.textContent='This is the living body formed during gestation. Its five-track sound profile becomes its breathing rhythm; your hand movement becomes its final spatial memory.';if(drawingBack)drawingBack.textContent='Back to gestation';
  const basket=document.querySelector('.dna-basket');
  if(basket){const eyebrow=basket.querySelector('.eyebrow'),heading=document.getElementById('dna-heading'),lead=basket.querySelector('.section-top+p'),connection=document.getElementById('dna-connection-status');if(eyebrow)eyebrow.textContent='FIVE RELEASES / ONE PERSONAL SPECIES';if(heading)heading.textContent='Build your species / start here';if(lead)lead.textContent='Choose five releases, decode each artist body plan and album/audio mutation, then fuse them into a weighted 3D species.';if(connection)connection.textContent='Personal Species v18 TouchDesigner project required';}
  const methods=[...document.querySelectorAll('.methods-grid article')];
  if(methods[4]){methods[4].querySelector('h3').textContent='Website ↔ TouchDesigner species habitat';methods[4].querySelector('p').textContent='A shared 16-parameter topology combines artist species presets, bounded album/audio mutations and user weights before MCP sends the fused genome into the 3D TouchDesigner habitat.';}
  const coverIntro=document.querySelector('#composition-cover>.composition-intro'),resultIntro=document.querySelector('#composition-result>.composition-intro');
  if(coverIntro)coverIntro.textContent='This retired album-cover stage is no longer part of the personal-species workflow.';
  if(resultIntro)resultIntro.textContent='The organism is no longer a poster. TouchDesigner has returned a living specimen whose anatomy records five lineages, sound behaviour, genome weights and your final force trace.';
  const coverStatus=document.getElementById('album-side-status');if(coverStatus)coverStatus.textContent='State A is your generated entity. Flip it to reveal the living TouchDesigner environment.';
  const resultLabel=document.querySelector('#composition-result .live-result-reading>.tiny');if(resultLabel)resultLabel.textContent='07 / PERSONAL SPECIES ARCHIVE';
  const canvas = document.getElementById('lifeform-canvas');
  const modelCanvas = document.getElementById('lifeform-model-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const parameterOrder=['body_mass','cavity_depth','symmetry','branch_count','branch_curvature','sharpness','softness','membrane','appendage_span','transparency','metalness','particle_density','emission','motion_speed','orbit','pulse'];
  const topologyNames=['GATEWAY','MAGNETIC SOFT BODY','ASCENDING FINS','CONTINUOUS RIBBON','COCOON WINGS','COORDINATED COLONY','ARMOURED ENGINE','REFRACTIVE PRISM','CELESTIAL ORBITS','MODULAR LATTICE','CROWN TOWER','RESONANCE WAVE','SHADOW MASK','TEMPORAL MECHANISM','BOTANICAL GROWTH','SIGNAL ORGANISM'];
  const embryoVector=[.18,.12,.48,.08,.55,.12,.88,.82,.12,.82,.05,.06,.12,.10,.10,.18];
  const parameterRole={body_mass:'core',cavity_depth:'core',symmetry:'core',softness:'membrane',membrane:'membrane',transparency:'membrane',branch_count:'appendages',branch_curvature:'appendages',sharpness:'appendages',appendage_span:'appendages',metalness:'luminosity',particle_density:'luminosity',emission:'luminosity',motion_speed:'motion',orbit:'motion',pulse:'motion'};
  const roleCopy={core:['CORE / BODY PLAN','body mass, cavity and symmetry'],membrane:['MEMBRANE / SKIN','soft layered skin and transparency'],appendages:['APPENDAGES / ORGANS','branches, sensory limbs and reach'],luminosity:['LIGHT / PARTICLES','emission, particles and metallic response'],motion:['MOTION / SOUND','breathing, orbit and rhythmic pulse']};
  const state = {data:null,pointer:[.5,.56],target:[.5,.56],active:false,lastMove:0,trace:[],seed:1,raf:0,lastPaint:0,inViewport:false,traceSaveTimer:0,fused:new Set(),fusionOrder:[],fusingIndex:-1,fusionStart:0,fusionKey:'',transitionFrom:null,transitionTo:null,transitionStart:0,modelRenderer:null,modelFailed:false};
  const groupConcepts={
    '2NE1':{label:'REBEL POP ARMOUR',spike:.78,soft:.18,orbit:.46},'BLACKPINK':{label:'CONTRAST PRISM',spike:.68,soft:.22,orbit:.62},'BIGBANG':{label:'ICONIC MONOLITH',spike:.72,soft:.14,orbit:.38},'BABYMONSTER':{label:'CHROME FLAME',spike:.75,soft:.20,orbit:.54},
    'aespa':{label:'CYBER PORTAL',spike:.64,soft:.24,orbit:.86},'Red Velvet':{label:'SURREAL DUALITY',spike:.42,soft:.66,orbit:.72},'NCT 127':{label:'NEO GRID',spike:.82,soft:.12,orbit:.68},'NCT DREAM':{label:'DREAM SIGNAL',spike:.38,soft:.58,orbit:.78},'RIIZE':{label:'RISING CHROME',spike:.48,soft:.42,orbit:.74},'Hearts2Hearts':{label:'IRIDESCENT HEART',spike:.30,soft:.82,orbit:.80},
    'TWICE':{label:'CANDY BLOOM',spike:.24,soft:.86,orbit:.70},'ITZY':{label:'CONFIDENT EDGE',spike:.72,soft:.28,orbit:.64},'NMIXX':{label:'MIXED PORTAL',spike:.62,soft:.42,orbit:.86},'Stray Kids':{label:'DISTORTED ENGINE',spike:.88,soft:.10,orbit:.52},'2PM':{label:'PERFORMANCE HEAT',spike:.62,soft:.20,orbit:.42},'miss A':{label:'EDITORIAL SHADOW',spike:.54,soft:.32,orbit:.48},
    'ILLIT':{label:'MAGNETIC DREAM',spike:.22,soft:.88,orbit:.84},'LE SSERAFIM':{label:'FEARLESS ARC',spike:.72,soft:.30,orbit:.66},'NewJeans':{label:'Y2K SOFT SIGNAL',spike:.18,soft:.82,orbit:.64},'ENHYPEN':{label:'DARK THRESHOLD',spike:.74,soft:.24,orbit:.76},'TOMORROW X TOGETHER':{label:'YOUTH PORTAL',spike:.38,soft:.60,orbit:.82},'SEVENTEEN':{label:'DIAMOND SYNCHRONY',spike:.48,soft:.46,orbit:.88},'TWS':{label:'YOUTH MOTION',spike:.34,soft:.62,orbit:.76},
    'IVE':{label:'CELESTIAL JEWEL',spike:.46,soft:.64,orbit:.82},'MONSTA X':{label:'DARK ENGINE',spike:.82,soft:.12,orbit:.44},'KISS OF LIFE':{label:'GLOSSY ATTITUDE',spike:.58,soft:.44,orbit:.60}
  };

  function hash(value) {let h=2166136261;for(const char of String(value)){h^=char.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)/4294967295;}
  function hex(value,fallback='#ff4f9a') {return /^#[0-9a-f]{6}$/i.test(value||'')?value:fallback;}
  function rgba(colour,alpha){const value=parseInt(hex(colour).slice(1),16);return `rgba(${value>>16},${(value>>8)&255},${value&255},${alpha})`;}
  function rgb(colour){const value=parseInt(hex(colour).slice(1),16);return [(value>>16)/255,((value>>8)&255)/255,(value&255)/255];}

  async function createGestationRenderer(){
    if(!modelCanvas)throw new Error('The gestation model canvas is missing.');
    const gl=modelCanvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
    if(!gl)throw new Error('WebGL 2 is unavailable for the gestation model.');
    const response=await fetch('/composition.frag');if(!response.ok)throw new Error('The shared TouchDesigner species shader could not be loaded.');
    // TouchDesigner supplies optional TOP inputs for title overlays. The web
    // renderer deliberately omits those presentation-only textures so the
    // exact organism shader can run without TD's implicit sampler array.
    const source=(await response.text())
      .split('\n').filter(line=>!line.includes('texture(sTD2DInputs')).join('\n')
      .replaceAll('uTDOutputInfo.res.z/uTDOutputInfo.res.w','1.0');
    const vertex='#version 300 es\nprecision highp float;\nout vec2 vUV;\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
    const fragment='#version 300 es\nprecision highp float;\nin vec2 vUV;\nvec4 TDOutputSwizzle(vec4 value){return value;}\n'+source;
    const compile=(type,code)=>{const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));return shader;};
    const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    const names=['uData','uControl','uSeed','uSpecies0','uSpecies1','uSpecies2','uSpecies3','uSpeciesMeta',...Array.from({length:5},(_,i)=>'uPalette'+i),...Array.from({length:25},(_,i)=>'uSculpt'+i)],locations=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
    const vector=(name,value)=>{const location=locations[name];if(location)gl.uniform4fv(location,value);};
    return (time,p,growth)=>{
      if(!state.data)return;gl.useProgram(program);gl.viewport(0,0,modelCanvas.width,modelCanvas.height);
      state.data.palette.forEach((colour,index)=>vector('uPalette'+index,[...rgb(colour),.2]));
      const features=state.data.features,seed=state.seed;
      vector('uData',[features.brightness??.5,features.energy??.5,.5,Math.min(1,(features.density??.5)*.55)]);
      vector('uControl',[.32,.44,.30,time*.001]);
      vector('uSeed',[seed,hash(seed+'b'),hash(seed+'c'),hash(seed+'d')]);
      vector('uSpecies0',p.slice(0,4));vector('uSpecies1',p.slice(4,8));vector('uSpecies2',p.slice(8,12));vector('uSpecies3',p.slice(12,16));
      const contributors=state.data.species.contributors||[],dominant=Math.max(.2,...contributors.map(item=>Number(item.weight||0))),variant=Number(state.data.species.visual_variant??.5);
      vector('uSpeciesMeta',[Number(state.data.species.morphology_code??.5),dominant,activeTopologyCode()/15,variant]);
      const samples=state.trace.slice(-90),now=performance.now();
      for(let index=0;index<25;index++){
        const gx=(index%5+.5)/5,gy=(Math.floor(index/5)+.5)/5;let dx=0,dy=0;
        for(const sample of samples){const age=Math.min(1,(now-sample.time)/16000),influence=Math.max(0,1-Math.hypot(gx-sample.x,gy-sample.y)/.32)*(1-age)*sample.force;dx+=(sample.x-.5)*influence*.12;dy+=(sample.y-.56)*influence*.12;}
        const length=Math.hypot(dx,dy),scale=length>.12?.12/length:1;vector('uSculpt'+index,[dx*scale,dy*scale,0,0]);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);modelCanvas.dataset.maturity=String(Math.round(growth*5));modelCanvas.dataset.topology=String(activeTopologyCode());
    };
  }
  function releaseVariant(title){
    const value=String(title||'').toUpperCase();
    const rules=[[/BLACK MAMBA/,'VENOM SCALE'],[/MAGNETIC/,'MAGNETIC CHARM'],[/RIIZING/,'ASCENDING CLOUD'],[/KISS KISS|SHY SHY/,'SHY HEARTBEAT'],[/FOCUS/,'IRIDESCENT LENS'],[/LONELY/,'EMPTY MOON'],[/I AM THE BEST/,'POWER CREST'],[/PRETTY U/,'PLAYFUL BLOOM'],[/BOOM BOOM BASS/,'BASS ENGINE'],[/HUG/,'SOFT EMBRACE']];
    const match=rules.find(([pattern])=>pattern.test(value));
    if(match)return match[1];
    const word=value.replace(/[^A-Z0-9 ]/g,' ').split(/\s+/).find(part=>part.length>3&&!['THE','SINGLE','ALBUM','REMIXES','MINI'].includes(part));
    return (word||'UNNAMED')+' MUTATION';
  }
  function conceptFor(source){
    const base=groupConcepts[source.artist]||{label:'ARCHIVE-BORN SIGNAL',spike:.46,soft:.48,orbit:.60};
    const variation=hash(source.artist+'|'+source.title),swing=(variation-.5)*.28;
    return {family:base.label,variant:releaseVariant(source.title),spike:Math.max(.08,Math.min(.94,base.spike+swing)),soft:Math.max(.08,Math.min(.94,base.soft-swing*.72)),orbit:Math.max(.18,Math.min(.96,base.orbit+(hash(source.title)-.5)*.18))};
  }
  function pointer(event){const bounds=canvas.getBoundingClientRect();return [(event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height];}
  function saveTraceSoon(){
    if(state.traceSaveTimer)return;
    state.traceSaveTimer=setTimeout(()=>{state.traceSaveTimer=0;try{localStorage.setItem('btc-lifeform-trace-v1',JSON.stringify(state.trace.slice(-120)));}catch{}},280);
  }
  function addTrace(point,force=.45){
    const now=performance.now();if(state.trace.length&&now-state.trace.at(-1).time<28)return;
    state.trace.push({x:point[0],y:point[1],force,time:now});if(state.trace.length>180)state.trace.shift();
    saveTraceSoon();
  }
  function contributorVector(item){return parameterOrder.map(name=>Number(item?.parameters?.[name]??.5));}
  function functionalRoleFor(item){return state.data?.species?.functional_roles?.find(role=>role.identity===item?.identity)||null;}
  function roleIndex(role){const assignment=state.data?.species?.functional_roles?.find(item=>item.role===role);return assignment?state.data.species.contributors.findIndex(item=>item.identity===assignment.identity):-1;}
  function roleActive(role){const index=roleIndex(role);return index>=0&&state.fused.has(index);}
  function topologyCode(item=state.data?.species){const value=Number(item?.topology_code??item?.concept_archetype_code??15);return Math.max(0,Math.min(15,Math.round(Number.isFinite(value)?value:15)));}
  function activeTopologyCode(){return roleActive('core')?topologyCode():1;}
  function topologyWarp(code,angle,time,p,growth){
    const motion=time*(.00004+p[13]*.00011),sharp=.04+p[5]*.12,soft=.04+p[6]*.08;
    let radius=1,sx=1,sy=1;
    if(code===0){radius+=Math.cos(angle*2)*(.16+sharp);sx=1.16;sy=.82;}
    else if(code===1){radius+=Math.sin(angle*5+motion)*(.08+soft);sx=.98;sy=1.06;}
    else if(code===2){radius+=Math.max(0,Math.cos(angle*6+motion))*(.16+sharp)+Math.sin(angle*3)*.07;sx=.70;sy=1.28;}
    else if(code===3){radius+=Math.sin(angle*2+motion*2)*(.13+soft)+Math.cos(angle*4-motion)*.05;sx=1.22;sy=.76;}
    else if(code===4){radius+=Math.max(0,-Math.cos(angle*2))*(.22+p[8]*.16);sx=1.12;sy=1.08;}
    else if(code===5){radius+=Math.sin(angle*(6+Math.round(p[3]*4))+motion)*(.12+soft);sx=1.04;sy=.96;}
    else if(code===6){radius+=Math.max(0,Math.cos(angle*8))*(.13+sharp);sx=1.02;sy=.96;}
    else if(code===7){radius+=Math.pow(Math.abs(Math.cos(angle*4)),3)*(.18+sharp);sx=.90;sy=1.16;}
    else if(code===8){radius+=Math.sin(angle*3+motion)*.09;sx=1.14;sy=.88;}
    else if(code===9){radius+=Math.sign(Math.cos(angle*4))*sharp*.42;sx=1.06;sy=.94;}
    else if(code===10){radius+=Math.max(0,Math.sin(angle*5-Math.PI*.5))*(.20+sharp);sx=.74;sy=1.30;}
    else if(code===11){radius+=Math.sin(angle*3+motion*3)*(.17+p[15]*.08);sx=1.28;sy=.72;}
    else if(code===12){radius+=Math.cos(angle*2)*.10+Math.max(0,Math.sin(angle*4))*.10;sx=.92;sy=1.14;}
    else if(code===13){radius+=Math.sin(angle*12+motion)*(.045+sharp*.35);sx=1.01;sy=1.01;}
    else if(code===14){radius+=Math.max(0,Math.cos(angle*(6+Math.round(p[3]*3))+motion))*(.16+soft);sx=1.08;sy=1.04;}
    else{radius+=Math.sin(angle*3+motion)*(.08+soft)+Math.cos(angle*2-motion)*.06;sx=1.06;sy=1.12;}
    const maturity=.72+growth*.28;
    return {radius:Math.max(.58,radius)*maturity,sx,sy};
  }
  function targetVector(){
    if(!state.data||state.fused.size===0)return embryoVector;
    const roles=state.data.species.functional_roles;
    if(Array.isArray(roles)&&roles.length===5){
      if(state.fused.size===5)return state.data.species.parameter_vector||embryoVector;
      return parameterOrder.map((name,index)=>{
        const owner=parameterRole[name]||'core',sourceIndex=roleIndex(owner);
        if(sourceIndex<0||!state.fused.has(sourceIndex))return embryoVector[index];
        const value=Number(state.data.species.contributors[sourceIndex]?.parameters?.[name]??embryoVector[index]);
        return embryoVector[index]*.12+value*.88;
      });
    }
    const included=[...state.fused].map(index=>state.data.species.contributors[index]).filter(Boolean),total=included.reduce((sum,item)=>sum+(item.weight||.2),0)||1;
    const mixed=parameterOrder.map((_,parameterIndex)=>included.reduce((sum,item)=>sum+contributorVector(item)[parameterIndex]*(item.weight||.2)/total,0));
    if(state.fused.size===5)return state.data.species.parameter_vector||mixed;
    const maturity=state.fused.size/5,influence=.18+maturity*.68;
    return mixed.map((value,index)=>embryoVector[index]*(1-influence)+value*influence);
  }
  function currentVector(time=performance.now()){
    const target=targetVector();
    if(!state.transitionFrom||!state.transitionTo)return target;
    const progress=Math.min(1,Math.max(0,(time-state.transitionStart)/1350));
    const eased=progress<.5?4*progress*progress*progress:1-Math.pow(-2*progress+2,3)/2;
    if(progress>=1){state.transitionFrom=null;state.transitionTo=null;return target;}
    return state.transitionFrom.map((value,index)=>value+(state.transitionTo[index]-value)*eased);
  }
  function pathFor(layer,time,features,p,growth,renderTrace,now){
    const points=68,cx=canvas.width*.5,cy=canvas.height*.56;
    const bass=features.bass??.5,density=features.density??.45,dynamics=features.dynamics??.4;
    const scale=.48+growth*.52,base=(62+p[0]*72+layer*(7+p[7]*10)+bass*12)*scale,lobes=2+Math.floor(p[3]*8),phase=state.seed*6.28+layer*(.16+p[4]*.29);
    const pulse=Math.sin(time*(.00025+p[13]*.00074)+layer*.33)*(3+p[15]*17+dynamics*4),path=new Path2D();
    for(let i=0;i<=points;i++){
      const a=i/points*Math.PI*2,organic=Math.sin(a*lobes+phase)*(.03+p[5]*.10+.018*Math.sin(layer))+Math.sin(a*(lobes+3)-phase*1.7)*(.012+p[4]*.060)+Math.sin(a*2+time*(.00008+p[13]*.00024)+layer)*(.012+p[6]*.055);
      const dx=Math.cos(a),dy=Math.sin(a),topology=topologyWarp(activeTopologyCode(),a,time,p,growth);let radius=(base+pulse)*(1+organic)*topology.radius;
      const px=.5+dx*radius*topology.sx/canvas.width,py=.56+dy*radius*topology.sy/canvas.height,pd=Math.hypot(px-state.pointer[0],py-state.pointer[1]);
      const pull=Math.max(0,1-pd/.28)*(state.active?.12:.045);
      let x=cx+dx*radius*topology.sx+(state.pointer[0]-.5)*canvas.width*pull,y=cy+dy*radius*topology.sy+(state.pointer[1]-.56)*canvas.height*pull;
      for(const sample of renderTrace){const age=Math.min(1,(now-sample.time)/16000),sx=sample.x*canvas.width,sy=sample.y*canvas.height;const influence=Math.max(0,1-Math.hypot(x-sx,y-sy)/190)*(1-age)*sample.force;x+=(sx-cx)*influence*.075;y+=(sy-cy)*influence*.075;}
      if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
    }
    path.closePath();return path;
  }
  function drawLineageGlyph(index,time,palette){
    const item=state.data.species.contributors[index],angle=index/5*Math.PI*2-Math.PI/2,radius=330,x=canvas.width*.5+Math.cos(angle)*radius,y=canvas.height*.54+Math.sin(angle)*radius*.72,colour=palette[index%palette.length],fused=state.fused.has(index),absorbing=state.fusingIndex===index;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);ctx.strokeStyle=rgba(colour,fused?.24:.86);ctx.fillStyle=rgba(colour,fused?.05:.16);ctx.shadowColor=colour;ctx.shadowBlur=fused?4:18;ctx.lineWidth=fused?1:2;
    const plan=item?.body_plan||'',points=plan.includes('crystal')||plan.includes('fin')?8:plan.includes('ribbon')||plan.includes('stream')?5:plan.includes('portal')?12:7;ctx.beginPath();
    for(let n=0;n<=points*2;n++){const a=n/(points*2)*Math.PI*2-Math.PI/2,r=n%2?(plan.includes('portal')?21:13):30+(index%3)*3;if(n===0)ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);else ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle=fused?'#7d6873':'#f9dbe8';ctx.font='700 11px Consolas';ctx.textAlign='center';ctx.fillText(String(index+1).padStart(2,'0'),0,4);ctx.restore();
    if(absorbing){const elapsed=Math.min(1,(time-state.fusionStart)/1100),eased=1-Math.pow(1-elapsed,3),px=x+(canvas.width*.5-x)*eased,py=y+(canvas.height*.56-y)*eased;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(px,py);ctx.strokeStyle=rgba(colour,.52);ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(px,py,5+Math.sin(time*.02)*2,0,Math.PI*2);ctx.fillStyle=colour;ctx.shadowColor=colour;ctx.shadowBlur=25;ctx.fill();ctx.shadowBlur=0;}
  }
  function drawLuminosity(time,palette,p){
    if(!roleActive('luminosity'))return;
    const amount=12+Math.round(p[11]*24),speed=roleActive('motion')?.000055:.000018;ctx.save();ctx.globalCompositeOperation='screen';
    for(let index=0;index<amount;index++){const seed=hash(state.seed+'|light|'+index),angle=seed*Math.PI*2+time*speed*(.4+hash(index+'v')),radius=90+hash(index+'r')*330,x=canvas.width*.5+Math.cos(angle)*radius,y=canvas.height*.54+Math.sin(angle)*radius*.72,size=.7+hash(index+'s')*(1.6+p[12]*2.2),colour=palette[index%palette.length];ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=rgba(colour,.18+p[12]*.42);ctx.shadowColor=colour;ctx.shadowBlur=5+p[12]*16;ctx.fill();}
    ctx.restore();
  }
  function drawAppendages(time,palette,p){
    if(!roleActive('appendages'))return;
    const count=3+Math.round(p[3]*5),motionTime=roleActive('motion')?time:time*.2;ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
    for(let index=0;index<count;index++){const angle=index/count*Math.PI*2+state.seed*2.4,reach=170+p[8]*165,wave=Math.sin(motionTime*(.00028+p[13]*.00055)+index)*(.08+p[4]*.20),start=105+p[0]*35,end=reach,colour=palette[index%palette.length];ctx.beginPath();ctx.moveTo(canvas.width*.5+Math.cos(angle)*start,canvas.height*.56+Math.sin(angle)*start*.82);ctx.quadraticCurveTo(canvas.width*.5+Math.cos(angle+wave)*(start+end)*.52,canvas.height*.56+Math.sin(angle+wave)*(start+end)*.42,canvas.width*.5+Math.cos(angle+wave*.7)*end,canvas.height*.56+Math.sin(angle+wave*.7)*end*.82);ctx.strokeStyle=rgba(colour,.18+p[5]*.34);ctx.lineWidth=1.2+p[6]*3.4;ctx.shadowColor=colour;ctx.shadowBlur=8+p[12]*14;ctx.stroke();ctx.beginPath();ctx.arc(canvas.width*.5+Math.cos(angle+wave*.7)*end,canvas.height*.56+Math.sin(angle+wave*.7)*end*.82,3+p[8]*6,0,Math.PI*2);ctx.fillStyle=rgba(colour,.32+p[12]*.38);ctx.fill();}
    ctx.restore();
  }
  function drawFusionPulse(time,palette){
    if(state.fusingIndex<0)return;
    const elapsed=Math.max(0,time-state.fusionStart),progress=Math.min(1,elapsed/1350),colour=palette[state.fusingIndex%palette.length],cx=canvas.width*.5,cy=canvas.height*.56;
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let ring=0;ring<3;ring++){
      const local=Math.max(0,Math.min(1,progress-ring*.12)),radius=35+local*(205+ring*28);
      ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.strokeStyle=rgba(colour,(1-local)*(.42-ring*.08));ctx.lineWidth=3-ring*.65;ctx.shadowColor=colour;ctx.shadowBlur=22;ctx.stroke();
    }
    const flash=Math.sin(Math.min(1,progress)*Math.PI),glow=ctx.createRadialGradient(cx,cy,0,cx,cy,150);glow.addColorStop(0,rgba(colour,.28*flash));glow.addColorStop(1,rgba(colour,0));ctx.fillStyle=glow;ctx.fillRect(cx-160,cy-160,320,320);ctx.restore();
  }
  function draw(time){
    state.raf=requestAnimationFrame(draw);
    if(document.hidden||!state.inViewport||canvas.closest('[hidden]')||!canvas.getClientRects().length)return;
    if(time-state.lastPaint<42)return;
    state.lastPaint=time;
    const data=state.data;if(!data)return;
    state.pointer[0]+=(state.target[0]-state.pointer[0])*.08;state.pointer[1]+=(state.target[1]-state.pointer[1])*.08;
    const palette=data.palette,features=data.features,p=currentVector(time),growth=state.fused.size/5,emission=p[12],motion=p[13],now=performance.now(),displayTime=roleActive('motion')?time:time*.18;
    const renderTrace=state.trace.length>60?state.trace.filter((_,index)=>index%3===0).slice(-60):state.trace;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(state.modelRenderer){
      state.modelRenderer(displayTime,p,growth);
      drawFusionPulse(time,palette);
      data.sources.forEach((_,index)=>drawLineageGlyph(index,time,palette));
    }else{
      const bg=ctx.createRadialGradient(canvas.width*.5,canvas.height*.53,20,canvas.width*.5,canvas.height*.53,canvas.width*.72);bg.addColorStop(0,rgba(palette[0],.16));bg.addColorStop(.38,'#0c0710');bg.addColorStop(1,'#020203');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
      drawLuminosity(displayTime,palette,p);drawAppendages(displayTime,palette,p);drawFusionPulse(time,palette);
      data.sources.forEach((_,index)=>drawLineageGlyph(index,time,palette));
      ctx.save();ctx.globalCompositeOperation='screen';
      const maxLayer=roleActive('membrane')?7:3;for(let layer=maxLayer;layer>=0;layer--){const colour=palette[(layer+Math.floor(emission*4))%palette.length],path=pathFor(layer,displayTime,features,p,growth,renderTrace,now);const grad=ctx.createRadialGradient(canvas.width*.43,canvas.height*.47,20,canvas.width*.5,canvas.height*.56,240+layer*10);grad.addColorStop(0,rgba(colour,.025+emission*.03));grad.addColorStop(.66,rgba(colour,.04+p[9]*.06));grad.addColorStop(1,rgba(colour,.012));ctx.fillStyle=grad;ctx.fill(path);ctx.strokeStyle=rgba(colour,.13+p[10]*.21+layer*.01);ctx.lineWidth=.8+(maxLayer-layer)*(.08+p[7]*.13);ctx.shadowColor=colour;ctx.shadowBlur=6+emission*22;ctx.stroke(path);}ctx.restore();
      const core=pathFor(0,displayTime,features,p,growth,renderTrace,now),coreGrad=ctx.createRadialGradient(canvas.width*.47,canvas.height*.52,15,canvas.width*.5,canvas.height*.56,150+growth*45);coreGrad.addColorStop(0,'#020203');coreGrad.addColorStop(.48,roleActive('core')?'#07040a':'#110b13');coreGrad.addColorStop(1,rgba(palette[Math.max(0,state.fusionOrder.at(-1)??0)]||palette[0],roleActive('core')?.38:.16));ctx.fillStyle=coreGrad;ctx.shadowColor=palette[Math.max(0,state.fusionOrder.at(-1)??0)]||palette[0];ctx.shadowBlur=roleActive('luminosity')?30+growth*30:10+growth*12;ctx.fill(core);ctx.shadowBlur=0;
    }
    if(state.fusingIndex>=0&&time-state.fusionStart>1100){state.fusingIndex=-1;updateGestationUI();}
    if(state.fused.size===5&&performance.now()-state.lastMove>1900&&state.trace.length){const label=document.getElementById('lifeform-state');if(label)label.textContent='MATURE / STABILISING';}
  }
  function renderRoles(data){const container=document.getElementById('lifeform-roles');if(!container)return;container.replaceChildren();data.species.contributors.forEach((item,index)=>{const assignment=functionalRoleFor(item),label=assignment?.label||'SHARED MUTATION',role=assignment?.role||'',itemTopology=topologyCode(item);const card=document.createElement('button');card.type='button';card.className='lifeform-role';card.dataset.index=String(index);card.dataset.role=role;card.style.setProperty('--role-colour',data.palette[index%data.palette.length]);card.setAttribute('aria-pressed',String(state.fused.has(index)));const icon=document.createElement('i');icon.textContent=String(index+1).padStart(2,'0');const copy=document.createElement('span'),roleLabel=document.createElement('b'),title=document.createElement('strong'),detail=document.createElement('small'),status=document.createElement('em');roleLabel.className='lifeform-role-label';roleLabel.textContent=label;title.textContent=item.artist+' · '+item.species;detail.textContent=item.title+' · T'+String(itemTopology+1).padStart(2,'0')+' '+topologyNames[itemTopology]+(roleCopy[role]?' · '+roleCopy[role][1]:'');status.textContent=state.fused.has(index)?(role?role.toUpperCase()+' ACTIVE':'FUSED'):(role?'ADD '+role.toUpperCase():'INTRODUCE');copy.append(roleLabel,title,detail);card.append(icon,copy,status);card.disabled=state.fused.has(index)||state.fusingIndex>=0;card.onclick=()=>introduceGenome(index);container.append(card);});}
  function updateGestationUI(){
    if(!state.data)return;const count=state.fused.size,complete=count===5,latest=state.fusionOrder.at(-1),item=latest===undefined?null:state.data.species.contributors[latest],assignment=item?functionalRoleFor(item):null,stage=document.querySelector('.lifeform-stage');stage?.classList.toggle('is-embryo',count===0);stage?.classList.toggle('is-mature',complete);stage?.classList.toggle('is-absorbing',state.fusingIndex>=0);if(stage){stage.dataset.system=assignment?.role||'';stage.style.setProperty('--fusion-colour',latest===undefined?'#ff5fa8':state.data.palette[latest%state.data.palette.length]);}
    document.querySelectorAll('#lifeform-gestation-progress i').forEach((dot,index)=>{const sourceIndex=state.fusionOrder[index],source=sourceIndex===undefined?null:state.data.species.contributors[sourceIndex],role=source?functionalRoleFor(source):null;dot.classList.toggle('is-filled',index<count);dot.style.setProperty('--step-colour',sourceIndex===undefined?'#2a2027':state.data.palette[sourceIndex%state.data.palette.length]);dot.title=source?(index+1)+' · '+source.artist+' · '+(role?.label||'SHARED MUTATION'):'Waiting for genome '+(index+1);});
    const heading=document.getElementById('lifeform-heading'),copy=document.getElementById('lifeform-copy'),status=document.getElementById('lifeform-state'),countLabel=document.getElementById('lifeform-fusion-count'),topology=document.getElementById('lifeform-topology'),name=document.getElementById('species-name'),method=document.getElementById('species-method'),note=document.getElementById('lifeform-fusion-note'),accept=document.getElementById('lifeform-accept'),activation=document.getElementById('lifeform-system-activation'),activationRole=document.getElementById('lifeform-activation-role'),activationSource=document.getElementById('lifeform-activation-source');
    if(activation){activation.hidden=state.fusingIndex<0;if(state.fusingIndex>=0&&item){activationRole.textContent=assignment?.label||'SHARED MUTATION';activationSource.textContent=item.artist+' / '+item.title;}}
    if(countLabel)countLabel.textContent=count+' / 5 GENOMES';
    const personalName=String(state.data.identity?.name||'').trim();
    if(count===0){if(topology)topology.textContent='TOPOLOGY -- / UNFORMED';heading.textContent='An unformed embryo is waiting';copy.textContent='It has no artist identity yet. Choose a lineage on the right to introduce the first genome.';status.textContent='UNFORMED EMBRYO';name.textContent=personalName?'Embryo of '+personalName:'Unformed personal embryo';method.textContent='No body plan is dominant. Its membrane is soft, translucent and biologically undecided.';note.textContent='No lineage has entered the chamber.';}
    else if(complete){const code=topologyCode();if(topology)topology.textContent='TOPOLOGY '+String(code+1).padStart(2,'0')+' / '+topologyNames[code];heading.textContent='Your personal species has emerged';copy.textContent='All five lineages are present. Move across the mature organism or drag to record a personal force trace before stabilising it.';status.textContent=state.fusingIndex>=0?'ABSORBING '+item.artist.toUpperCase():'MATURE / RESPONSIVE';name.textContent=personalName||state.data.species.name;method.textContent=topologyNames[code]+' · '+(state.data.species.morphology||'hybrid').toUpperCase()+' BODY PLAN · five artist species now share one 16-parameter anatomy.';note.textContent='Fusion order · '+state.fusionOrder.map(index=>state.data.species.contributors[index].artist).join(' → ');}
    else{const assigned=functionalRoleFor(item),role=assigned?.role,description=roleCopy[role]?.[1]||item.body_plan.replaceAll('_',' '),code=topologyCode();if(topology)topology.textContent=roleActive('core')?'TOPOLOGY '+String(code+1).padStart(2,'0')+' / '+topologyNames[code]:'TOPOLOGY PENDING / ADD BODY PLAN';heading.textContent='The embryo is acquiring an identity';copy.textContent=item.artist+' activated '+(assigned?.label||'a new body system')+'. Choose another lineage to continue the gestation.';status.textContent=state.fusingIndex>=0?'ABSORBING '+item.artist.toUpperCase():count+' SYSTEMS ACTIVE';name.textContent=(personalName||'Developing hybrid')+' · stage '+count;method.textContent=item.species+' now controls '+description+'. '+(5-count)+' systems remain inactive.';note.textContent='Latest activation · '+(assigned?.label||'SHARED MUTATION')+' / '+item.artist+' / '+item.title;}
    if(accept){accept.disabled=!complete;accept.textContent=complete?'Stabilise mature species':'Fuse '+(5-count)+' more '+(5-count===1?'lineage':'lineages');}
    renderRoles(state.data);
  }
  function introduceGenome(index){if(!state.data||state.fused.has(index)||state.fusingIndex>=0)return;const now=performance.now(),from=currentVector(now).slice();state.fused.add(index);state.fusionOrder.push(index);state.fusingIndex=index;state.fusionStart=now;state.transitionStart=now;state.transitionFrom=from;state.transitionTo=targetVector().slice();updateGestationUI();}
  function resetEmbryo(){state.fused.clear();state.fusionOrder=[];state.fusingIndex=-1;state.transitionFrom=null;state.transitionTo=null;state.trace=[];try{localStorage.removeItem('btc-lifeform-trace-v1');}catch{}updateGestationUI();}
  window.BTCLifeform={update(payload){
    const summary=payload.study.summary||{},audio=payload.study.audio_profile?.features||{};state.seed=hash(payload.selectionKey+JSON.stringify(payload.identity));
    const sources=payload.study.sources.map(source=>({...source,concept:conceptFor(source)}));
    const species=payload.study.species_model||{name:'Archive Signal Hybrid',morphology:'colony',parameter_vector:Array(16).fill(.5),contributors:sources.map(source=>({artist:source.artist,title:source.title,species:source.concept.family,body_plan:'archive_signal',weight:.2}))};
    state.data={sources,species,identity:{name:String(payload.identity?.name||'').trim(),keywords:Array.isArray(payload.identity?.keywords)?payload.identity.keywords.slice(0,3):[]},palette:(summary.palette||[]).slice(0,5).map(item=>hex(item.hex)),features:{brightness:summary.brightness??.5,energy:audio.energy??summary.saturation??.5,bass:audio.bass??.5,density:audio.density??((summary.edge_density||.08)*5),dynamics:audio.dynamics??summary.contrast??.4}};
    while(state.data.palette.length<5)state.data.palette.push(['#f69ac1','#6d82c8','#efe7ee','#8f647c','#4bd0db'][state.data.palette.length]);
    if(state.fusionKey!==payload.selectionKey){state.fusionKey=payload.selectionKey;state.fused.clear();state.fusionOrder=[];state.fusingIndex=-1;state.transitionFrom=null;state.transitionTo=null;state.trace=[];}
    updateGestationUI();
  },snapshot(){return {gesture_trace:state.trace.map(sample=>({x:+sample.x.toFixed(5),y:+sample.y.toFixed(5),force:+sample.force.toFixed(5)})),fusion_order:[...state.fusionOrder],species:state.data?.species||null};}};
  canvas.addEventListener('pointermove',event=>{state.target=pointer(event);state.lastMove=performance.now();if(state.fused.size===5){document.getElementById('lifeform-state').textContent=state.active?'RECORDING FORCE TRACE':'MATURE / RESPONDING';if(state.active)addTrace(state.target,.68);}});
  canvas.addEventListener('pointerdown',event=>{if(state.fused.size<5)return;state.active=true;canvas.setPointerCapture(event.pointerId);state.target=pointer(event);addTrace(state.target,.9);});
  const release=event=>{state.active=false;state.lastMove=performance.now();try{canvas.releasePointerCapture(event.pointerId);}catch{}if(state.fused.size===5)document.getElementById('lifeform-state').textContent='MATURE / BREATHING';};
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',()=>{if(!state.active)state.target=[.5,.56];});
  document.getElementById('lifeform-reset')?.addEventListener('click',resetEmbryo);
  document.getElementById('lifeform-back')?.addEventListener('click',()=>document.getElementById('composition-identity-tab')?.click());
  document.getElementById('lifeform-accept')?.addEventListener('click',()=>{if(state.fused.size<5)return;document.getElementById('lifeform-state').textContent='MATURE SPECIES STABILISED';if(typeof window.btcAcceptLifeform==='function')window.btcAcceptLifeform();});
  new IntersectionObserver(entries=>{state.inViewport=entries[0]?.isIntersecting===true;},{rootMargin:'80px'}).observe(canvas);
  if(modelCanvas)createGestationRenderer().then(renderer=>{state.modelRenderer=renderer;modelCanvas.dataset.renderer='shared-td-raymarch';}).catch(error=>{state.modelFailed=true;modelCanvas.hidden=true;console.warn('Gestation 3D fallback:',error.message);});
  state.raf=requestAnimationFrame(draw);
})();

