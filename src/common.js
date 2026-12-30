(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.body.dataset.root;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('.menu-toggle'),menu=$('#menu'),modal=$('#film'),player=$('#film video'),still=$('#film img');
function toggle(on){
 nav.setAttribute('aria-expanded',on);nav.setAttribute('aria-label',on?'Close navigation':'Open navigation');
 menu.classList.toggle('open',on);
}
nav.onclick=()=>toggle(nav.getAttribute('aria-expanded')!=='true');
window.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.addEventListener('click',e=>{
 if(!nav.contains(e.target))toggle(false);
 const film=e.target.closest('[data-film],[data-still]');
 if(!film)return;
 e.preventDefault();
 const image=film.dataset.still;
 player.hidden=!!image;still.hidden=!image;
 document.querySelectorAll('video').forEach(v=>v.pause());
 if(image){
   still.src=image;still.alt=film.querySelector('img').alt;
 }else{
   player.setAttribute("aria-label",film.getAttribute("aria-label")||film.textContent.trim()||"Video");
   const movie=film.dataset.film;
   const folder=['ai','workshop','certificate','control','ducky'].includes(movie)?'assets/game/store/':/^v0/.test(movie)?'assets/v4/films/':'media/';
   player.src=root+folder+movie+'.mp4';
   player.poster=film.querySelector('video')?.poster || film.querySelector('img')?.src || (film.dataset.film==='trailer'?root+'assets/video/trailer-gameplay-poster.jpg':'');
 }
 modal.showModal();
 if(!image){player.loop=!!film.dataset.slot||film.dataset.film==='drawer-sync';player.play().catch(()=>{})}
});
modal.onclick=e=>{if(e.target===modal||e.target.closest('.close'))modal.close()};
modal.onclose=()=>{player.pause();player.removeAttribute('src');player.load();still.removeAttribute('src')};
// Keep motion opt-in under reduced motion and data saver. Load only visible clips.
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
all('[data-play-group]').forEach(btn=>{
 const group=document.getElementById(btn.dataset.playGroup);
 const clips=[...group.querySelectorAll('video[data-loop]')],visible=new Set();
 let enabled=!motionPref.matches&&!navigator.connection?.saveData;
 const refresh=()=>{
  const playing=enabled&&!document.hidden&&!document.querySelector('dialog[open]');
  btn.dataset.active=String(enabled);
  btn.querySelector('span').textContent=(enabled?'Pause clips':'Play clips');
  for(const v of clips){
   if(!playing||!visible.has(v)){v.pause();continue}
   if(!v.getAttribute('src')){v.muted=true;v.src=v.dataset.loop}
   if(v.paused)v.play().catch(err=>{
    if(err.name==='NotAllowedError'){enabled=false;refresh()}
   });
  }
 };
 const inView=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(e.intersectionRatio>.12)visible.add(e.target);else visible.delete(e.target)
   }
   refresh()
 },{threshold:[0,.14]});
 clips.forEach(v=>inView.observe(v));
 btn.onclick=()=>{enabled=!enabled;refresh()};
 motionPref.addEventListener('change',()=>{enabled=!motionPref.matches;refresh()});
 document.addEventListener('visibilitychange',refresh);
 const watch=new MutationObserver(refresh);
 all('dialog').forEach(el=>watch.observe(el,{attributeFilter:['open']}));
 refresh();
});
const chapters=all('.chapter');
chapters.forEach((btn,i)=>btn.onclick=()=>{
 chapters.forEach((el,n)=>el.setAttribute('aria-pressed',i===n));
 all('.story').forEach((el,n)=>el.hidden=i!==n);
 if(innerWidth<=760&&$('.story-wall').getBoundingClientRect().top<0)$('.story-wall').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
});
function locateStill(){
 const n=location.hash.match(/^#(?:still|clip)-0([1-7])$/);
 if(!n)return;
 const slot=$('#still-0'+n[1]);
 if(!slot)return;
 if(+n[1]<=5)chapters[+n[1]-1]?.click();
 requestAnimationFrame(()=>{
   const frame=slot.closest('.showcase')||slot.closest('figure');
   frame.scrollIntoView({block:'center',behavior:'instant'});
 });
}
window.addEventListener('hashchange',locateStill);
window.addEventListener('load',locateStill);
all('[data-copy],[data-target]').forEach(btn=>btn.onclick=async()=>{
 const data=document.getElementById(btn.dataset.copy||btn.dataset.target);if(!data)return;
 const label=btn.textContent;
 try{await navigator.clipboard.writeText(data.textContent);btn.textContent='Copied'}catch{
   const range=document.createRange();range.selectNodeContents(data);
   const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
   btn.textContent=document.execCommand('copy')?'Copied':'Selected';
 }
 setTimeout(()=>btn.textContent=label,1800);
});
all('.sample-grid video').forEach(v=>{
 v.src=v.dataset.src;v.controls=true;
 v.onplay=()=>all('.sample-grid video').forEach(x=>{if(v!==x)x.pause()});
});
const rail=$('.rail');
if(rail){
 const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 const count=()=>Math.max(1,Math.round(rail.clientWidth/step()));
 const current=()=>Math.round(rail.scrollLeft/step());
 const end=()=>rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3;
 const update=()=>{
   const start=current()+1;$('.rail-count').textContent=String(start).padStart(2,'0')+'–'+String(Math.min(12,start+count()-1)).padStart(2,'0')+' / 12';
   $('.rail-back').disabled=rail.scrollLeft<2;$('.rail-next').disabled=end();
 };
 const move=dir=>rail.scrollBy({left:dir*step()*count(),behavior:reduced?'instant':'smooth'});
 $('.rail-back').onclick=()=>move(-1);$('.rail-next').onclick=()=>move(1);
 rail.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(rail);update();
}
if($('#height')&&window.controller){
 let rows=[],last=-1,duration=0,dual=false;
 window.traceStart=(i,d,carry=false)=>{
  dual=carry;
  $('#distance').parentNode.firstChild.textContent=carry?'Tray tilt ':'Hand height ';
  $('#pressure').parentNode.firstChild.textContent=carry?'Water tilt ':'Trigger ';
  rows=Array.isArray(i)?i:window.controller[i];last=-1;duration=d;const heights=rows.map(r=>r[16]);
  const lo=Math.min(...heights),hi=Math.max(...heights);
  const line=fn=>rows.map((r,i)=>(i?'L':'M')+(r[0]/d*400).toFixed(2)+' '+fn(r).toFixed(2)).join('');
  if(dual){
    $('#height').setAttribute('d',line(r=>49-r[26]*3.35));
    $('#trigger').setAttribute('d',line(r=>49-r[27]*3.35));
    return;
  }
  $('#height').setAttribute('d',line(r=>90-82*(r[16]-lo)/(hi-lo||1)));
  $('#trigger').setAttribute('d',line(r=>90-82*r[24]));
 };
 window.traceAt=(t,simulated)=>{
  const i=rows.findLastIndex(row=>row[0]<=t);
  if(i<0||(!simulated&&i===last))return;last=i;
  const r=simulated||rows[i];window.drawQuestPlayer?.(r);
  $('#distance').textContent=dual?r[26].toFixed(1)+'°':r[16].toFixed(3)+' m';
  $('#pressure').textContent=dual?r[27].toFixed(1)+'°':Math.round(r[24]*100)+'%';
  all('.scan').forEach(mark=>{for(const k of ['x1','x2'])mark.setAttribute(k,400*r[0]/duration)});
 };
}
if($('#cloud-field')){
 const el=$('#cloud-field'),ctx=el.getContext('2d'),tasks=window.IARData.tasks.tasks;
 const suites=[...new Set(tasks.map(t=>t.suite_label))],colors=['#e4491e','#ff9867','#1d433f','#4d7e72','#b3852d','#385e8e'];
 let code='',flat=[],gap,cols;
 function draw(){
  flat=tasks.filter(t=>!code||t.suite_label===code).flatMap(t=>Array(t.episodes).fill(t));
  const w=el.clientWidth;gap=w<600?6:10;cols=Math.max(2,Math.floor(w/gap));gap=w/cols;
  const h=Math.ceil(flat.length/cols)*gap;
  const ratio=Math.min(devicePixelRatio,2);
  el.width=w*ratio;el.height=h*ratio;el.style.height=h+'px';ctx.scale(ratio,ratio);
  flat.forEach((t,i)=>{ctx.fillStyle=colors[suites.indexOf(t.suite_label)];ctx.fillRect(i%cols*gap,Math.floor(i/cols)*gap,gap-1.6,gap-1.6)});
  $('.field-n').textContent=flat.length.toLocaleString('en-US')+' demonstrations';
  $('.field-info').textContent='Select a square to view the task.';
 }
 for(const name of ['',...suites]){
  const btn=document.createElement('button');btn.textContent=name||'All suites';btn.setAttribute('aria-pressed',!name);
  btn.style.setProperty('--spot',colors[suites.indexOf(name)]||'#161718');
  btn.onclick=()=>{code=name;all('.suite-bar button').forEach(b=>b.setAttribute('aria-pressed',btn===b));draw()};
  $('.suite-bar').appendChild(btn);
 }
 function task(e){return flat[Math.floor(e.offsetY/gap)*cols+Math.floor(e.offsetX/gap)]}
 el.onpointermove=e=>{const t=task(e);if(t)$('.field-info').textContent=t.suite_label+' · '+t.instruction+' · '+t.episodes+' demos'};
 el.onclick=e=>{const t=task(e);if(t)location.assign(root+'tasks/index.html#task='+t.id)};
 new ResizeObserver(draw).observe(el.parentElement);draw();
}
})();

/* Keep bookmarks from previous editions working. */
(function preserveLinks(){
 const legacyTask=new URLSearchParams(location.search).get('task');
 if(legacyTask && document.body.classList.contains('lab') && !location.hash){
   const row=window.IARData.replays.replays.find(t=>t.task_id===legacyTask);
   if(row)history.replaceState(null,'',location.pathname+location.search+'#replay='+encodeURIComponent(row.file.replace(/\.viser$/,'')));
 }
 const oldAnchors=document.body.classList.contains('home')?
   {play:'gameplay',get:'quest',trailer:'trailer',game:'gameplay',tasks:'levels',data:'datasets',results:'research'}:
   document.body.classList.contains('study-page')?{board:'benchmark',results:'benchmark'}:
   document.body.classList.contains('results')?{board:'benchmark',heat:'by-task'}:{};
 const move=()=>{
  const key=location.hash.slice(1);
  if(!Object.hasOwn(oldAnchors,key))return;
  const el=document.getElementById(oldAnchors[key]);if(el)el.scrollIntoView({block:oldAnchors[key]==='gameplay'?'start':'center',behavior:'instant'});
 };
 window.addEventListener('load',move);window.addEventListener('hashchange',move);
})();
