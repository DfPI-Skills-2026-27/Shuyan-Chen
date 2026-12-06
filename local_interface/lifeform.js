"use strict";
(() => {
  const photoSection=document.getElementById('composition-photo');
  const intro=photoSection?.querySelector('.composition-intro');
  if(intro){
    intro.textContent="Your five releases are no longer treated as five separate stickers. Their colour, structure and sound are translated into one responsive fan entity. Move across the field to deform it; each movement becomes part of this session's emerging gesture dataset.";
    photoSection.classList.add('lifeform-only');
    intro.textContent='The five selected releases are no longer placed on the cover as visible fragments. Their colour, sound, structure and group-concept signals are translated into one new responsive organism.';
    intro.insertAdjacentHTML('afterend','<section class="lifeform-lab" aria-labelledby="lifeform-heading"><div class="lifeform-stage-wrap"><div class="lifeform-stage"><canvas id="lifeform-canvas" width="900" height="900" aria-label="Interactive virtual fan lifeform generated from five selected albums" tabindex="0"></canvas><div class="lifeform-stage-copy"><span class="tiny">TRANSLATED ALBUM DNA / LIVING OUTPUT</span><h3 id="lifeform-heading">Your fan entity is waking up</h3><p>Move or drag across the organism to bend its membrane. Nothing is copied from a cover: the selected releases become forces that shape one new visual body.</p></div><div class="lifeform-status"><span id="lifeform-state">BREATHING</span><span id="lifeform-trace-count">0 gesture samples</span></div></div><p class="lifeform-instruction"><strong>MOVE</strong> attract the membrane <strong>DRAG</strong> leave a personal force trace <strong>PAUSE</strong> let the form crystallise</p></div><aside class="lifeform-dna"><span class="tiny">FIVE RELEASES / FIVE INVISIBLE FORCES</span><h3>How the source data is translated</h3><div id="lifeform-roles" class="lifeform-roles"></div><p class="hint">The source albums remain traceable as data, but their covers and extracted objects do not appear in the final image.</p><div class="lifeform-actions"><button id="lifeform-back" class="outline-button" type="button">Back to identity</button><button id="lifeform-reset" class="outline-button" type="button">Reset gesture</button><button id="lifeform-accept" class="apply-button" type="button">Crystallise this entity</button></div></aside></section>');
  }
  const tabLabels=[['composition-analysis-tab','02 / Decode'],['composition-identity-tab','03 / Direct'],['composition-photo-tab','04 / Awaken'],['composition-cover-tab','05 / Reveal'],['composition-drawing-tab','06 / Enter'],['composition-result-tab','07 / Archive']];
  tabLabels.forEach(([id,label])=>{const button=document.getElementById(id);if(button)button.textContent=label;});
  const coverIntro=document.querySelector('#composition-cover>.composition-intro'),resultIntro=document.querySelector('#composition-result>.composition-intro');
  if(coverIntro)coverIntro.textContent='Your five source selections now exist as one two-state digital organism. State A is the fused personal entity; State B opens its responsive light and sound environment in TouchDesigner.';
  if(resultIntro)resultIntro.textContent='The result is one digital organism with two connected states: a form generated from five concept variants and your gesture, and the responsive TouchDesigner environment where it continues to change.';
  const coverStatus=document.getElementById('album-side-status');if(coverStatus)coverStatus.textContent='State A is your generated entity. Flip it to reveal the living TouchDesigner environment.';
  const resultLabel=document.querySelector('#composition-result .live-result-reading>.tiny');if(resultLabel)resultLabel.textContent='GENERATED FORM ↔ RESPONSIVE SPACE';
  const canvas = document.getElementById('lifeform-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const roles = ['CORE','SKIN','LIGHT','MOTION','VOICE'];
  const state = {data:null,pointer:[.5,.56],target:[.5,.56],active:false,lastMove:0,trace:[],seed:1,raf:0};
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
  function addTrace(point,force=.45){
    const now=performance.now();if(state.trace.length&&now-state.trace.at(-1).time<28)return;
    state.trace.push({x:point[0],y:point[1],force,time:now});if(state.trace.length>180)state.trace.shift();
    try{localStorage.setItem('btc-lifeform-trace-v1',JSON.stringify(state.trace.slice(-120)));}catch{}
    const count=document.getElementById('lifeform-trace-count');if(count)count.textContent=state.trace.length+' gesture samples';
  }
  function pathFor(layer,time,features){
    const points=150,cx=canvas.width*.5,cy=canvas.height*.56;
    const bass=features.bass??.5,density=features.density??.45,dynamics=features.dynamics??.4;
    const concept=state.data.concept,base=112+layer*17+bass*42,lobes=4+Math.floor(state.seed*3+concept.spike*4),phase=state.seed*6.28+layer*.31;
    const pulse=Math.sin(time*(.00055+density*.00045)+layer*.33)*(5+dynamics*12),path=new Path2D();
    for(let i=0;i<=points;i++){
      const a=i/points*Math.PI*2,organic=Math.sin(a*lobes+phase)*(.065+concept.spike*.075+.025*Math.sin(layer))+Math.sin(a*(lobes+3)-phase*1.7)*(.025+concept.spike*.035)+Math.sin(a*2+time*.00019+layer)*(.018+concept.soft*.028);
      const dx=Math.cos(a),dy=Math.sin(a);let radius=(base+pulse)*(1+organic);
      const px=.5+dx*radius/canvas.width,py=.56+dy*radius/canvas.height,pd=Math.hypot(px-state.pointer[0],py-state.pointer[1]);
      const pull=Math.max(0,1-pd/.28)*(state.active?.12:.045);
      let x=cx+dx*radius+(state.pointer[0]-.5)*canvas.width*pull,y=cy+dy*radius+(state.pointer[1]-.56)*canvas.height*pull;
      for(const sample of state.trace){const age=Math.min(1,(performance.now()-sample.time)/16000),sx=sample.x*canvas.width,sy=sample.y*canvas.height;const influence=Math.max(0,1-Math.hypot(x-sx,y-sy)/190)*(1-age)*sample.force;x+=(sx-cx)*influence*.075;y+=(sy-cy)*influence*.075;}
      if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
    }
    path.closePath();return path;
  }
  function draw(time){
    const data=state.data;if(!data){state.raf=requestAnimationFrame(draw);return;}
    state.pointer[0]+=(state.target[0]-state.pointer[0])*.08;state.pointer[1]+=(state.target[1]-state.pointer[1])*.08;
    const palette=data.palette,features=data.features;ctx.clearRect(0,0,canvas.width,canvas.height);
    const bg=ctx.createRadialGradient(canvas.width*.5,canvas.height*.53,20,canvas.width*.5,canvas.height*.53,canvas.width*.72);bg.addColorStop(0,rgba(palette[0],.16));bg.addColorStop(.38,'#0c0710');bg.addColorStop(1,'#020203');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let layer=12;layer>=0;layer--){const colour=palette[layer%palette.length],path=pathFor(layer,time,features);const grad=ctx.createRadialGradient(canvas.width*.43,canvas.height*.47,20,canvas.width*.5,canvas.height*.56,310+layer*10);grad.addColorStop(0,rgba(colour,.035));grad.addColorStop(.66,rgba(colour,.07));grad.addColorStop(1,rgba(colour,.015));ctx.fillStyle=grad;ctx.fill(path);ctx.strokeStyle=rgba(colour,.20+layer*.012);ctx.lineWidth=1.2+(12-layer)*.16;ctx.shadowColor=colour;ctx.shadowBlur=10+features.brightness*20;ctx.stroke(path);}ctx.restore();
    const core=pathFor(0,time,features),coreGrad=ctx.createRadialGradient(canvas.width*.47,canvas.height*.52,15,canvas.width*.5,canvas.height*.56,180);coreGrad.addColorStop(0,'#020203');coreGrad.addColorStop(.48,'#07040a');coreGrad.addColorStop(1,rgba(palette[1]||palette[0],.32));ctx.fillStyle=coreGrad;ctx.shadowColor=palette[0];ctx.shadowBlur=32;ctx.fill(core);ctx.shadowBlur=0;
    data.sources.forEach((source,index)=>{const a=time*(.00010+data.concept.orbit*.00013)*(index%2?1:-1)+index/5*Math.PI*2+state.seed*2,radius=245+index*18+(features.energy||.5)*28,x=canvas.width*.5+Math.cos(a)*radius,y=canvas.height*.56+Math.sin(a)*radius*(.48+data.concept.orbit*.24);ctx.beginPath();ctx.arc(x,y,3.5+index*.45,0,Math.PI*2);ctx.fillStyle=palette[index%palette.length];ctx.shadowColor=palette[index%palette.length];ctx.shadowBlur=18;ctx.fill();});ctx.shadowBlur=0;
    if(performance.now()-state.lastMove>1900&&state.trace.length){const label=document.getElementById('lifeform-state');if(label)label.textContent='CRYSTALLISING';}
    state.raf=requestAnimationFrame(draw);
  }
  function renderRoles(data){const container=document.getElementById('lifeform-roles');if(!container)return;container.replaceChildren();data.sources.forEach((source,index)=>{const card=document.createElement('article');card.className='lifeform-role';card.style.setProperty('--role-colour',data.palette[index%data.palette.length]);const icon=document.createElement('i');icon.textContent=String(index+1).padStart(2,'0');const copy=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('small');title.textContent=roles[index]+' · '+source.artist;detail.textContent=source.concept.family+' → '+source.concept.variant;copy.append(title,detail);card.append(icon,copy);container.append(card);});}
  window.BTCLifeform={update(payload){
    const summary=payload.study.summary||{},audio=payload.study.audio_profile?.features||{};state.seed=hash(payload.selectionKey+JSON.stringify(payload.identity));
    const sources=payload.study.sources.map(source=>({...source,concept:conceptFor(source)}));
    const concept=sources.reduce((all,source)=>({spike:all.spike+source.concept.spike/5,soft:all.soft+source.concept.soft/5,orbit:all.orbit+source.concept.orbit/5}),{spike:0,soft:0,orbit:0});
    state.data={sources,concept,palette:(summary.palette||[]).slice(0,5).map(item=>hex(item.hex)),features:{brightness:summary.brightness??.5,energy:audio.energy??summary.saturation??.5,bass:audio.bass??.5,density:audio.density??((summary.edge_density||.08)*5),dynamics:audio.dynamics??summary.contrast??.4}};
    while(state.data.palette.length<5)state.data.palette.push(['#f69ac1','#6d82c8','#efe7ee','#8f647c','#4bd0db'][state.data.palette.length]);renderRoles(state.data);
  }};
  canvas.addEventListener('pointermove',event=>{state.target=pointer(event);state.lastMove=performance.now();document.getElementById('lifeform-state').textContent=state.active?'RECORDING FORCE TRACE':'RESPONDING';if(state.active)addTrace(state.target,.68);});
  canvas.addEventListener('pointerdown',event=>{state.active=true;canvas.setPointerCapture(event.pointerId);state.target=pointer(event);addTrace(state.target,.9);});
  const release=event=>{state.active=false;state.lastMove=performance.now();try{canvas.releasePointerCapture(event.pointerId);}catch{}document.getElementById('lifeform-state').textContent='BREATHING';};
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',()=>{if(!state.active)state.target=[.5,.56];});
  document.getElementById('lifeform-reset')?.addEventListener('click',()=>{state.trace=[];try{localStorage.removeItem('btc-lifeform-trace-v1');}catch{}document.getElementById('lifeform-trace-count').textContent='0 gesture samples';document.getElementById('lifeform-state').textContent='RESET / BREATHING';});
  document.getElementById('lifeform-back')?.addEventListener('click',()=>document.getElementById('composition-photo-back')?.click());
  document.getElementById('lifeform-accept')?.addEventListener('click',()=>{document.getElementById('lifeform-state').textContent='CRYSTALLISED';if(typeof window.btcAcceptLifeform==='function')window.btcAcceptLifeform(canvas.toDataURL('image/png'));});
  try{const saved=JSON.parse(localStorage.getItem('btc-lifeform-trace-v1')||'[]');if(Array.isArray(saved))state.trace=saved.slice(-120);}catch{}
  document.getElementById('lifeform-trace-count').textContent=state.trace.length+' gesture samples';state.raf=requestAnimationFrame(draw);
})();
