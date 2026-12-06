"use strict";
const $ = id => document.getElementById(id);
const form = $("filters");
let page = 1, pages = 1, selected = "", request = null, detailRequest = null, timer, tdRecord = null;
const dnaSelection=new Map();let dnaBusy=false;let dnaSelectionRevision=0;
const labels = {detected:"Person detected",no_person:"No person detected",unknown:"Unknown analysis"};
const keyOf = record => record.dataset + "/" + record.id;
let audioReadyKeys = null;
function systemIndicator(id, ready, readyText, missingText) {
  const indicator=$(id);indicator.dataset.state=ready?'ready':'missing';indicator.querySelector('b').textContent=ready?readyText:missingText;
}
async function refreshSystemStatus() {
  const refresh=$('system-refresh');refresh.disabled=true;$('system-status-note').textContent='Checking local systems…';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4000);
  try {
    const response=await fetch('/api/system/status',{cache:'no-store',signal:controller.signal}),data=await response.json();
    if(!response.ok)throw new Error(data.error||'System status is unavailable.');
    const canonical=String(data.site.canonical_port),correctPort=location.port===canonical;
    systemIndicator('system-site',correctPort,'Website '+canonical,'Wrong port '+location.port);
    systemIndicator('system-ollama',data.ollama.ready,'Ollama / '+data.ollama.model,'Ollama unavailable');
    systemIndicator('system-td',data.touchdesigner.ready,'TouchDesigner MCP','TouchDesigner offline');
    systemIndicator('system-audio',data.audio.ready,'Audio / '+data.audio.count,'Audio unavailable');
    $('system-status-note').textContent=correctPort?'All data remains on this computer.':('Open http://127.0.0.1:'+canonical+'/ for the canonical project service.');
  } catch(error) {
    ['system-site','system-ollama','system-td','system-audio'].forEach(id=>systemIndicator(id,false,'',id.replace('system-','')+' unavailable'));
    $('system-status-note').textContent=error.name==='AbortError'?'Connection check timed out. The website remains usable.':error.message;
  } finally {clearTimeout(timeout);refresh.disabled=false;}
}
function setAudioCatalog(tracks) {
  audioReadyKeys = new Set(tracks.map(track => track.cover.dataset + '/' + track.cover.id));
  updateDNA();
}
function text(tag, value, className) { const node=document.createElement(tag); node.textContent=value; if(className)node.className=className; return node; }
function cohortLabel(id) { return id.replace("A_","A · ").replace("B_","B · ").replace("-","–"); }
function values() { return Object.fromEntries(new FormData(form)); }
function parameters() { const params=new URLSearchParams(values()); params.set("page",page); params.set("page_size",$("page_size").value); return params; }
function chips() {
  const data=values(); const container=$("active-filters");container.replaceChildren();
  const items=[];
  if(data.q.trim())items.push("Metadata: "+data.q.trim());
  if(data.cohort)items.push(cohortLabel(data.cohort));
  if(data.artist)items.push(data.artist);
  if(data.year)items.push(data.year);
  if(data.audio === 'ready')items.push('Audio-ready covers');
  if(data.colour)items.push("Colour: "+data.colour+" / tolerance "+data.tolerance);
  if(data.person!=="any")items.push("YOLO: "+labels[data.person]);
  if(data.count_min!=="")items.push("YOLO count ≥ "+data.count_min);
  if(data.count_max!=="")items.push("YOLO count ≤ "+data.count_max);
  items.forEach(value=>container.append(text("span",value,"chip")));
}
function setEmptyDetails(message) {selected="";$("detail").hidden=true;$("detail-empty").hidden=false;$("detail-empty").textContent=message;$("detail-index").textContent="SELECT A COVER";}
async function details(record) {
  const key=keyOf(record);selected=key;
  document.querySelectorAll(".cover-card").forEach(card=>{const active=card.dataset.key===key;card.classList.toggle("selected",active);card.setAttribute("aria-pressed",String(active));});
  if(detailRequest)detailRequest.abort();detailRequest=new AbortController();
  try {
    const response=await fetch("/api/record/"+encodeURIComponent(record.dataset)+"/"+encodeURIComponent(record.id),{signal:detailRequest.signal});
    if(!response.ok)throw new Error("Could not load this cover's details.");
    const r=await response.json(); if(selected!==key)return;
    $("detail").hidden=false;$("detail-empty").hidden=true;$("detail-index").textContent=r.year+" / "+r.id;
    const image=$("detail-image");image.hidden=false;$("detail-image-error").hidden=true;image.alt=r.title+" — "+r.artist;image.onerror=()=>{image.hidden=true;$("detail-image-error").hidden=false;};image.src=r.image_url;
    $("detail-artist").textContent=r.artist;$("detail-title").textContent=r.title;
    tdRecord=r.touchdesigner_available?r:null;$("td-explore").hidden=!tdRecord;$("td-explore-status").textContent="";
    const fields=$("detail-fields");fields.replaceChildren();
    const metadata=r.metadata;
    for(const [label,value] of [["Release date",r.date],["Cohort",cohortLabel(r.dataset)],["Image ID",r.id],["Genre",metadata.genre||"Not available"],["Dimensions",metadata.width+" × "+metadata.height],["Colour tags",(metadata.colors||[]).join(", ")||"Not available"]]){fields.append(text("dt",label),text("dd",value));}
    const a=r.analysis;
    const palette=$("detail-palette");palette.replaceChildren();
    $("palette-value").textContent="Hover or focus a swatch to read its HEX colour and sampled area.";
    (r.colour_palette||[]).forEach(p=>{const swatch=text("span","","palette-swatch");swatch.style.backgroundColor=p.hex;swatch.style.flexGrow=p.proportion;swatch.tabIndex=0;swatch.title=p.hex+" / "+(p.proportion*100).toFixed(1)+"% / "+p.category;swatch.setAttribute("aria-label",swatch.title);const describe=()=>{$("palette-value").textContent=swatch.title;};swatch.onfocus=describe;swatch.onpointerenter=describe;palette.append(swatch);});
    $("analysis-person").textContent=a.status==="Unknown"?"Unknown analysis":a.person_count>0?"Person detected · "+a.person_count:"No person detected · 0";
    $("analysis-extra").textContent=a.status==="Unknown"?a.reason:(a.has_detection?a.box_count+" saved object detections.":"No object detections in the saved record.");
    $("analysis-classes").textContent=a.status==="Known"&&a.class_names.length?"Saved classes: "+a.class_names.join(", "):"";
    const links=$("source-links");links.replaceChildren();
    for(const [field,label] of [["source","Release source ↗"],["image_source","Artwork source ↗"]]){
      try {const url=new URL(metadata[field]);if(!["http:","https:"].includes(url.protocol))continue;const link=text("a",label);link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";links.append(link);}catch{}
    }
    $("raw-metadata").textContent=JSON.stringify(metadata,null,2);
  }catch(error){if(error.name!=="AbortError"){setEmptyDetails(error.message);}}
}
function render(items) {
  const grid=$("grid");grid.replaceChildren();
  items.forEach(record=>{
    const card=document.createElement("button");card.type="button";card.className="cover-card";card.dataset.key=keyOf(record);card.setAttribute("aria-label",record.artist+" — "+record.title);card.setAttribute("aria-pressed","false");
    const wrap=document.createElement("div");wrap.className="thumb-wrap";
    const image=document.createElement("img");image.src=record.image_url;image.alt=record.title+" — "+record.artist;image.loading="lazy";image.decoding="async";
    const fallback=text("span","Image unavailable","thumb-fallback");image.onerror=()=>{image.style.visibility="hidden";fallback.style.display="flex";};wrap.append(image,fallback);
    const body=document.createElement("div");body.className="card-body";body.append(text("p",record.artist,"card-artist"),text("p",record.title,"card-title"));
    if(record.colour_match)body.append(text("p",(record.colour_match.area*100).toFixed(1)+"% matching colour area","hint"));
    const meta=document.createElement("div");meta.className="card-meta";meta.append(text("span",record.year+" / "+record.dataset.charAt(0)));
    meta.append(text("span",record.analysis.status==="Unknown"?"YOLO: Unknown":"People: "+record.analysis.person_count,"person-badge"));body.append(meta);card.append(wrap,body);card.onclick=()=>details(record);
    const tile=document.createElement('article');tile.className='cover-tile';tile.append(card);
    const select=text('button','Add to species genome','dna-select');select.type='button';select.dataset.key=keyOf(record);select.onclick=()=>toggleDNA(record);tile.append(select);grid.append(tile);
  });
  if(items.length)details(items.find(r=>keyOf(r)===selected)||items[0]);else setEmptyDetails("No selected cover. Clear or adjust the filters to continue.");
  updateDNA();
}
async function search() {
  if(request)request.abort();request=new AbortController();$("grid").setAttribute("aria-busy","true");$("error").hidden=true;chips();
  $("colour-status").textContent=$("colour").value?"Finding colour matches…":"No colour selected";
  try {
    const response=await fetch("/api/search?"+parameters(),{signal:request.signal});const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Could not load the collection.");
    page=data.page;pages=data.pages;$("result-count").textContent=data.total.toLocaleString()+" / "+data.catalog_total.toLocaleString()+" covers";
    $("colour-status").textContent=data.colour_active?data.total+" colour matches with current filters · ranked by colour match":"No colour selected";
    $("colour-order").hidden=!data.colour_active;
    $("empty-colour-actions").hidden=!data.colour_active;
    const atLimit=Number($("tolerance").value)>=60;
    $("broaden-colour").hidden=atLimit;$("colour-limit").hidden=!atLimit;
    $("broaden-colour").textContent="Broaden colour match to "+Math.min(60,Number($("tolerance").value)+10);
    $("empty").hidden=data.total!==0;$("previous").disabled=page<=1;$("next").disabled=page>=pages||data.total===0;$("page-label").textContent="Page "+page+" of "+pages;render(data.items);
    $("grid").setAttribute("aria-busy","false");
  }catch(error){
    if(error.name==="AbortError")return;
    $("colour-status").textContent=$("colour").value?"Colour results unavailable. Check the message above the covers.":"No colour selected";
    $("error").textContent=error.message;$("error").hidden=false;$("result-count").textContent="Check your filters";$("grid").replaceChildren();$("grid").setAttribute("aria-busy","false");$("empty").hidden=true;$("previous").disabled=true;$("next").disabled=true;
    if(detailRequest)detailRequest.abort();setEmptyDetails("Correct the filters to view cover details.");
  }
}
function clearFilters(){clearTimeout(timer);form.reset();$("colour").value="";$("tolerance-value").value="25";syncColourControls();$("page_size").value="24";page=1;selected="";search();}
form.addEventListener("submit",event=>{event.preventDefault();clearTimeout(timer);page=1;search();});
form.addEventListener("change",event=>{if(["q","colour-hex"].includes(event.target.id))return;clearTimeout(timer);page=1;search();});
$("q").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(()=>{page=1;search();},250);});
$("clear").onclick=clearFilters;$("clear-empty").onclick=clearFilters;
$("page_size").onchange=()=>{page=1;search();};$("previous").onclick=()=>{if(page>1){page--;search();}};$("next").onclick=()=>{if(page<pages){page++;search();}};
async function start(){
  refreshSystemStatus();
  try {
    const health=await (await fetch('/api/health')).json();if(!['visual-dna-v14','visual-dna-v15','visual-dna-v16','visual-dna-v17'].includes(health.feature))throw new Error('This is an older archive service. Open http://127.0.0.1:8773/ using START_VISUAL_DNA.cmd.');
    const response=await fetch("/api/options");if(!response.ok)throw new Error("The local data audit could not be loaded.");
    const data=await response.json();
    data.cohorts.forEach(c=>$("cohort").append(new Option(cohortLabel(c.id)+" ("+c.count+")",c.id)));
    data.artists.forEach(a=>$("artist").append(new Option(a,a)));data.years.forEach(y=>$("year").append(new Option(y,y)));
    $("count_min").max=data.max_person_count;$("count_max").max=data.max_person_count;
    const audit=$("audit");audit.replaceChildren();
    const a=data.audit;
    audit.append(text("p",a.colour_covered+" / "+data.total+" covers with cached pixel colour palettes."));
    [a.unique_keys+" unique cohort / image IDs.",a.known_analysis+" matched, valid YOLO records.",a.unknown_analysis+" Unknown analysis records.",a.unmatched_yolo_keys.length+" unmatched YOLO keys.",a.duplicate_yolo_keys.length+" duplicate YOLO keys.",a.missing_images.length+" missing image files."].forEach(line=>audit.append(text("p",line)));
    if(a.unknown_analysis||a.unmatched_yolo_keys.length||a.duplicate_yolo_keys.length||a.missing_images.length){$("error").textContent="Some data needs review. Open Data integrity for the counts. Unknown analysis remains distinct from zero.";$("error").hidden=false;}
    await restoreDNA();await search();
  }catch(error){$("error").hidden=false;$("error").textContent=error.message;$("result-count").textContent="Collection unavailable";$("audit").textContent="Could not load data."; }
}
$('system-refresh').onclick=refreshSystemStatus;
$("td-explore-button").onclick=async()=>{
  if(!tdRecord)return;
  const r=tdRecord,key=keyOf(r),button=$("td-explore-button");button.disabled=true;
  $("td-explore-status").textContent="Connecting to TouchDesigner…";
  try {
    const response=await fetch('/api/touchdesigner/explore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dataset:r.dataset,id:r.id})});
    const result=await response.json();if(!response.ok)throw new Error(result.error||'TouchDesigner connection failed.');
    if(selected===key)$("td-explore-status").textContent="Opened in TouchDesigner. Manual controls are ready.";
  }catch(error){if(selected===key)$("td-explore-status").textContent=error.message;}
  finally{button.disabled=false;}
};
function syncColourControls(){
  const value=$("colour").value;
  if(value)$("colour-analysis").open=true;
  document.querySelectorAll(".colour-presets button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.colour===value)));
  $("colour-hex").value=value;$("hex-error").hidden=true;$("colour-hex").removeAttribute("aria-invalid");
  $("colour-state").textContent=value?"Colour filter on · "+value.toUpperCase():"Colour filter off";
  $("colour-state").classList.toggle("is-active",Boolean(value));$("clear-colour").disabled=!value;
}
function chooseColour(value){clearTimeout(timer);$("colour").value=value;$("colour-picker").value=value;syncColourControls();page=1;search();}
function applyHexColour(){
  let value=$("colour-hex").value.trim();if(!value.startsWith("#"))value="#"+value;
  if(!/^#[0-9a-f]{6}$/i.test(value)){$("hex-error").hidden=false;$("colour-hex").setAttribute("aria-invalid","true");return;}
  chooseColour(value.toLowerCase());
}
function clearColour(){clearTimeout(timer);$("colour").value="";syncColourControls();page=1;search();}
[["Pink","#ff348e"],["Red","#e53935"],["Orange","#ff8800"],["Yellow","#ffdd00"],["Green","#39a852"],["Blue","#2864dc"],["Purple","#8c42c7"],["Black","#101010"],["White","#f5f5f5"],["Grey","#808080"]].forEach(([name,hex])=>{const button=text("button",name);button.type="button";button.dataset.colour=hex;button.style.borderBottomColor=hex;button.setAttribute("aria-pressed","false");button.onclick=()=>chooseColour(hex);$("colour-presets").append(button);});
$("colour-picker").addEventListener("input",()=>{ $("colour").value=$("colour-picker").value;syncColourControls();clearTimeout(timer);timer=setTimeout(()=>{page=1;search();},150);});
$("tolerance").addEventListener("input",()=>{$("tolerance-value").value=$("tolerance").value;clearTimeout(timer);timer=setTimeout(()=>{page=1;search();},150);});
$("apply-colour").onclick=applyHexColour;
$("colour-hex").addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();applyHexColour();}});
$("colour-hex").addEventListener("input",()=>{$("hex-error").hidden=true;$("colour-hex").removeAttribute("aria-invalid");});
$("clear-colour").onclick=clearColour;$("clear-colour-empty").onclick=clearColour;
$("broaden-colour").onclick=()=>{if(!$("colour").value)return;clearTimeout(timer);$("tolerance").value=Math.min(60,Number($("tolerance").value)+10);$("tolerance-value").value=$("tolerance").value;page=1;search();};
syncColourControls();
function saveDNASelection(){dnaSelectionRevision++;try{localStorage.setItem('btc-visual-dna-selection-v1',JSON.stringify([...dnaSelection.values()].map(r=>({dataset:r.dataset,id:r.id}))));}catch{}}
function updateDNA(){
  const count=dnaSelection.size;$("dna-count").textContent=count+' / 5 selected';$("dna-create").disabled=count!==5||dnaBusy;$("dna-clear").disabled=count===0||dnaBusy;
  const list=$("dna-selected");list.replaceChildren();
  for(const r of dnaSelection.values()){const item=document.createElement('li');const img=document.createElement('img');img.src=r.image_url;img.alt=r.title;const label=text('span',r.artist+' · '+r.title);const remove=text('button','×','dna-remove');remove.type='button';remove.disabled=dnaBusy;remove.setAttribute('aria-label','Remove '+r.title);remove.onclick=()=>toggleDNA(r);const copy=document.createElement('div');copy.className='dna-selection-copy';copy.append(label);if(audioReadyKeys){const ready=audioReadyKeys.has(keyOf(r));copy.append(text('small',ready?'Audio ready':'Needs audio analysis',ready?'audio-is-ready':'audio-is-missing'));}item.append(img,copy,remove);list.append(item);}
  document.querySelectorAll('.dna-select').forEach(b=>{const chosen=dnaSelection.has(b.dataset.key);b.textContent=chosen?'Selected · remove':'Add to species genome';b.setAttribute('aria-pressed',String(chosen));b.disabled=dnaBusy||(!chosen&&count>=5);});
  const audioBrowse = $('dna-audio-ready');
  audioBrowse.hidden = !audioReadyKeys || count === 0 || [...dnaSelection.values()].every(record => audioReadyKeys.has(keyOf(record)));
  const coverage = $('dna-audio-status');
  if (coverage && audioReadyKeys) {
    const missing = [...dnaSelection.values()].filter(record => !audioReadyKeys.has(keyOf(record)));
    const ready = count - missing.length;
    coverage.textContent = `Listening profile / ${ready} of 5 releases analysed.` +
      (missing.length ? ' Missing audio analysis — ' + missing.map(record => record.artist + ' · ' + record.title).join(', ') + '. Choose audio-ready releases in the Audio availability filter.' : ready === 5 ? ' All five visual and sound genomes are ready to decode.' : ' Choose five audio-ready releases for the species genome.');
  }
  document.dispatchEvent(new Event('btc-selection-change'));
}
function toggleDNA(record){if(dnaBusy)return;const key=keyOf(record);if(dnaSelection.has(key))dnaSelection.delete(key);else if(dnaSelection.size<5)dnaSelection.set(key,record);else return;saveDNASelection();updateDNA();$("dna-summary").replaceChildren();$("dna-message").textContent=dnaSelection.size===5?'Five releases ready. Decode their visual and sound genomes.':'Select exactly five distinct releases. Selection stays when filters change.';}
async function restoreDNA() {
  const revision = dnaSelectionRevision;
  try {
    const keys = JSON.parse(localStorage.getItem('btc-visual-dna-selection-v1') || '[]');
    if (!Array.isArray(keys) || keys.length > 5) return;
    const restored = await Promise.all(keys.map(async key => {
      if (typeof key.dataset !== 'string' || typeof key.id !== 'string') return null;
      const response = await fetch('/api/record/' + encodeURIComponent(key.dataset) + '/' + encodeURIComponent(key.id));
      return response.ok ? response.json() : null;
    }));
    if (revision !== dnaSelectionRevision) return;
    dnaSelection.clear();
    restored.filter(Boolean).forEach(record => dnaSelection.set(keyOf(record), record));
  } catch {}
  finally {
    updateDNA();
    $("dna-message").textContent=dnaSelection.size===5
      ? 'Five saved covers restored. Continue from the analysis below.'
      : dnaSelection.size
        ? dnaSelection.size+' saved cover'+(dnaSelection.size===1?'':'s')+' restored. Choose '+(5-dnaSelection.size)+' more.'
        : 'Select exactly five distinct covers. Your choices will be restored after a refresh.';
  }
}
$("dna-clear").onclick=()=>{if(dnaBusy)return;dnaSelection.clear();saveDNASelection();updateDNA();$("dna-summary").replaceChildren();$("dna-message").textContent='Selection cleared. Your archive filters are unchanged.';};
$("dna-check").onclick=async()=>{try{const response=await fetch('/api/dna/status');const data=await response.json();if(!response.ok)throw new Error(data.error);$("dna-connection-status").textContent='Connected via MCP · '+data.project+' · '+(data.ready?'DNA '+data.fingerprint.slice(0,12):'choose five covers');}catch(error){$("dna-connection-status").textContent=error.message;}};
$('dna-audio-ready').onclick=()=>{
  clearTimeout(timer);
  form.reset();
  $('colour').value='';
  $('tolerance-value').value='25';
  syncColourControls();
  $('audio').value='ready';
  page=1;
  search();
};
if(new URLSearchParams(window.location.search).get('audio')==='ready')$('audio').value='ready';
start();


(() => {
  let works = [];
  let currentPage = 0;
  let loaded = false;
  function renderCreations() {
    const list = $('creations-list');
    list.replaceChildren();
    for (const work of works.slice(currentPage * 4, currentPage * 4 + 4)) {
      const card = document.createElement('article');card.className='saved-specimen-card';
      const head=document.createElement('header');
      head.append(text('span',work.specimen_id,'tiny'),text('time',new Date(work.created_utc).toLocaleString('en-GB')));
      const bodyPlan=String(work.body_plan||'hybrid organism').replaceAll('_',' ');
      const summary=text('p',(work.dominant_artist||'Five-source hybrid')+' supplies the dominant body plan · '+bodyPlan,'saved-specimen-summary');
      const lineages=document.createElement('ol');lineages.className='saved-specimen-lineages';lineages.setAttribute('aria-label','Five source lineages');
      for(const source of work.lineages||[]){
        const item=document.createElement('li'),share=Math.round(Number(source.weight||0)*100);
        item.style.setProperty('--share',Math.max(2,share)+'%');
        item.append(text('strong',source.artist),text('span',source.title),text('b',share+'%'));
        lineages.append(item);
      }
      const footer=document.createElement('footer');
      const forceNodes=Number(work.force_active_node_count||0),forceStrength=Math.round(Number(work.force_strength||0)*100);
      footer.append(text('span',forceNodes+'/25 force nodes · '+forceStrength+'% field · '+(work.gesture_sample_count||0)+' gesture samples','hint'));
      const record = text('a','Open dataset record');
      record.href = work.record_url;
      record.target = '_blank';
      record.rel = 'noopener';
      footer.append(record);
      card.append(head,text('h3',work.name),summary,lineages,footer);
      list.append(card);
    }
    const pages = Math.max(1,Math.ceil(works.length/4));
    $('creations-page').textContent = `Page ${currentPage+1} of ${pages}`;
    $('creations-previous').disabled = currentPage === 0;
    $('creations-next').disabled = currentPage+1 >= pages;
    $('creations-status').textContent = `${works.length} generated species / five-source provenance and interaction data stored with each record.`;
  }
  async function refreshCreations() {
    $('creations-status').textContent = 'Loading archived specimens…';
    try {
      const response = await fetch('/api/specimens',{cache:'no-store'});
      if (!response.ok) throw new Error('Species records could not be loaded.');
      const data = await response.json();
      works = [...data.items].sort((a,b)=>Date.parse(b.created_utc)-Date.parse(a.created_utc));
      currentPage = 0;
      loaded = true;
      renderCreations();
    } catch (error) { $('creations-status').textContent = error.message; }
  }
  $('saved-creations').addEventListener('toggle', () => {
    if ($('saved-creations').open && !loaded) refreshCreations();
  });
  $('creations-refresh').onclick = refreshCreations;
  $('creations-previous').onclick = () => { currentPage--; renderCreations(); };
  $('creations-next').onclick = () => { currentPage++; renderCreations(); };
  window.btcRefreshSpecimens=refreshCreations;
})();
