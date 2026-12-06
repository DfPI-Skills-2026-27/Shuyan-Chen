"use strict";
(() => {
  function init(){
  const drawing=document.getElementById('composition-drawing');
  const mix=drawing?.querySelector('.composition-mix');
  if(!drawing||!mix)return false;
  if(mix.querySelector('.gesture-control'))return true;

  const systems=['CORE / BODY PLAN','MEMBRANE / SKIN','APPENDAGES / ORGANS','LIGHT / PARTICLES','MOTION / SOUND'];
  const panel=document.createElement('section');
  panel.className='gesture-control habitat-console';
  panel.innerHTML=`<div class="gesture-control-head"><div><span class="tiny">LIVE ORGANISM CONTROL / MEDIAPIPE</span><h3>Awaken your species</h3><p>One continuous gesture becomes a force trace inside this body.</p></div></div>
    <div class="gesture-camera" hidden><video id="gesture-video" playsinline muted></video><div class="gesture-cursor" aria-hidden="true"></div><div class="gesture-camera-label">LOCAL CAMERA / NOT SAVED</div></div>
    <div class="gesture-readout"><strong id="gesture-state">CAMERA OFF</strong><span id="gesture-system">Waiting for a living signal</span></div>
    <div class="gesture-system-map" aria-label="Move horizontally to choose a body system"><span>HAND POSITION / CHOOSE ORGAN</span><div>${['CORE','SKIN','LIMBS','LIGHT','MOTION'].map((label,index)=>`<i data-organ="${index}"><b>${label}</b></i>`).join('')}</div></div>
    <ol class="gesture-sequence" aria-label="Three-step gesture sequence">
      <li data-gesture-step="awaken"><b>01</b><span><strong>OPEN PALM</strong><small>awaken + shape</small></span></li>
      <li data-gesture-step="move"><b>02</b><span><strong>MOVE</strong><small>bend + expand</small></span></li>
      <li data-gesture-step="lock"><b>03</b><span><strong>CLOSE FIST</strong><small>lock + send to TD</small></span></li>
    </ol>
    <button id="gesture-toggle" class="apply-button gesture-toggle" type="button">Enable camera control</button>
    <p class="gesture-privacy">Camera frames remain in this browser. Prefer a mouse? Drag directly across the organism.</p>
    <div id="gesture-sync" class="gesture-sync" role="status" aria-live="polite">TOUCHDESIGNER WAITS FOR A LOCKED POSE</div>`;
  mix.prepend(panel);

  const toggle=panel.querySelector('#gesture-toggle'),video=panel.querySelector('#gesture-video'),camera=panel.querySelector('.gesture-camera'),cursor=panel.querySelector('.gesture-cursor'),stateLabel=panel.querySelector('#gesture-state'),systemLabel=panel.querySelector('#gesture-system'),syncLabel=panel.querySelector('#gesture-sync');
  const stepNodes=[...panel.querySelectorAll('[data-gesture-step]')];
  const organNodes=[...panel.querySelectorAll('[data-organ]')];
  let stream=null,recognizer=null,raf=0,lastVideoTime=-1,lastGesture='',lastSystem=2,loading=false;

  function setSystem(index){
    lastSystem=Math.max(0,Math.min(4,index));
    panel.dataset.system=String(lastSystem);
    organNodes.forEach((node,i)=>node.toggleAttribute('aria-current',i===lastSystem));
    systemLabel.textContent='ACTIVE SYSTEM / '+systems[lastSystem];
  }
  function setState(label,mode=''){
    stateLabel.textContent=label;panel.dataset.state=mode;
    const active=mode==='locked'?'lock':mode==='moving'?'move':mode==='waiting'&&stream?'awaken':'';
    stepNodes.forEach(node=>node.toggleAttribute('aria-current',node.dataset.gestureStep===active));
  }
  function release(){window.BTCForceField?.release?.();lastGesture='';}

  async function loadRecognizer(){
    if(recognizer)return recognizer;
    setState('LOADING HAND MODEL','loading');
    const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/+esm');
    const files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm');
    recognizer=await vision.GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1});
    return recognizer;
  }

  function loop(time){
    if(!stream)return;
    raf=requestAnimationFrame(loop);
    if(document.hidden||drawing.hidden||video.readyState<2||video.currentTime===lastVideoTime||!recognizer)return;
    lastVideoTime=video.currentTime;
    let result;
    try{result=recognizer.recognizeForVideo(video,time);}catch{return;}
    const hand=result.landmarks?.[0],gesture=result.gestures?.[0]?.[0]?.categoryName||'None';
    if(!hand){cursor.hidden=true;setState('SHOW ONE HAND','waiting');release();return;}
    const palm=hand[9]||hand[0],x=Math.max(0,Math.min(1,1-palm.x)),y=Math.max(0,Math.min(1,palm.y));
    cursor.hidden=false;cursor.style.left=(x*100)+'%';cursor.style.top=(y*100)+'%';setSystem(Math.min(4,Math.floor(x*5)));
    if(gesture==='Open_Palm'){
      setState('SPECIES AWAKE / SHAPING','moving');
      window.BTCForceField?.gesture?.(x,y,true,systems[lastSystem]);
    }else if(gesture==='Closed_Fist'){
      setState('SPECIES LOCKED','locked');
      if(lastGesture!=='Closed_Fist')window.BTCForceField?.gesture?.(x,y,false,systems[lastSystem]);
    }else{
      setState('OPEN PALM TO AWAKEN','waiting');
      if(lastGesture==='Open_Palm')window.BTCForceField?.gesture?.(x,y,false,systems[lastSystem]);
    }
    lastGesture=gesture;
  }

  function stop(){
    cancelAnimationFrame(raf);raf=0;release();
    stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null;camera.hidden=true;
    toggle.textContent='Enable camera control';toggle.disabled=false;loading=false;setState('CAMERA OFF');systemLabel.textContent='Waiting for a living signal';
  }

  async function start(){
    if(loading||stream)return;loading=true;toggle.disabled=true;setState('REQUESTING CAMERA','loading');
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera access is not available in this browser.');
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
      video.srcObject=stream;await video.play();camera.hidden=false;
      await loadRecognizer();
      toggle.disabled=false;toggle.textContent='Stop camera control';loading=false;setState('OPEN PALM TO AWAKEN','waiting');setSystem(2);raf=requestAnimationFrame(loop);
    }catch(error){stop();setState('GESTURE UNAVAILABLE','error');systemLabel.textContent=error.name==='NotAllowedError'?'Camera permission was not granted.':error.message;}
  }

  toggle.addEventListener('click',()=>stream?stop():start());
  window.addEventListener('btc-force-sync',event=>{
    const detail=event.detail||{};
    syncLabel.textContent=(detail.message||'TouchDesigner waits for a locked pose.').toUpperCase();
    syncLabel.dataset.state=detail.state||'';
    if(detail.state==='synced'&&detail.kind==='reset'){
      setState('BODY RESET / READY','');systemLabel.textContent='Waiting for a living signal';delete panel.dataset.system;organNodes.forEach(node=>node.removeAttribute('aria-current'));
    }else if(detail.state==='synced')setState('SPECIES LOCKED / TD UPDATED','locked');
  });
  window.addEventListener('btc-system-active',event=>{
    const detail=event.detail||{};setSystem(Number(detail.index)||0);
    if(detail.locked)setState('SPECIES LOCKED','locked');
    else if(!stream)setState('MOUSE SHAPING / '+String(detail.effect||'LIVE ORGAN').toUpperCase(),'moving');
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  window.addEventListener('beforeunload',stop,{once:true});
  return true;
  }

  init();
  const observer=new MutationObserver(()=>init());
  observer.observe(document.documentElement,{childList:true,subtree:true});
})();
