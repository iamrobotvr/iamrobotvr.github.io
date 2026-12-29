(()=>{
 const wrap=document.querySelector('.dual');
 if(!wrap)return;
 const $=s=>wrap.querySelector(s),review=!!wrap.closest('#compare'),src=$('video'),main=review?document.querySelector('#main'):null;
 const panes=[...wrap.querySelectorAll('canvas')].map(canvas=>canvas.getContext('2d',{alpha:false}));
 const button=$('#sync'),track=$('input'),clock=$('output'),rate=$('.duo-rate');
 const prefers=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!prefers.matches&&!navigator.connection?.saveData&&(!review||location.hash==='#compare'),visible=false;
 let lastFrame=0,goal=null,rateValue=1;
 const events = [...wrap.querySelectorAll('[data-at]')].reverse();
 let currentStep = null;
 function display(frame){
   lastFrame=Math.min(218,Math.max(0,frame));
   const step = events.find(el => +el.dataset.at <= lastFrame);
   if (step !== currentStep) {
     currentStep?.removeAttribute('aria-current');
     step?.setAttribute('aria-current','step');
     currentStep = step;
   }
   track.value=lastFrame;
   clock.textContent=(lastFrame/30).toFixed(2)+' / 7.30 s';
   track.setAttribute('aria-valuetext',clock.textContent);
 }
 function paint(time){
   if(src.readyState<2||src.seeking||goal!==null)return;
   // Both halves are drawn from one decoded frame in the same task, including after seeking.
   const frame=Math.max(0,Math.min(218,Math.floor(time*30+.0005)));
   panes.forEach((ctx,i)=>{
     ctx.drawImage(src,i*960,0,960,540,0,0,960,540);
     ctx.canvas.dataset.frame=String(frame);
   });
   wrap.classList.add('has-frame');display(frame);
 }
 if(src.requestVideoFrameCallback){
   const present=(_,metadata)=>{
     if(!src.paused)paint(metadata.mediaTime);
     src.requestVideoFrameCallback(present);
   };
   src.requestVideoFrameCallback(present);
 }else{
   const raf=()=>{if(!src.paused){paint(src.currentTime);requestAnimationFrame(raf)}};
   src.addEventListener('playing',raf)
 }
 function request(){
   src.preload='auto';
   if(!src.hasAttribute('src'))src.src=src.dataset.pairSrc||src.dataset.src;
   src.muted=true;src.playbackRate=rateValue;
 }
 function refresh(){
   const go=enabled&&visible&&!document.hidden&&!document.querySelector('dialog[open]');
   const label=enabled?'Pause both':'Play both';
   button.setAttribute('aria-label',label);button.title=label;
   button.querySelector('span').textContent=enabled?'Ⅱ':'▶';
   if(!go){src.pause();return}
   request();main?.pause();
   if(src.paused)src.play().catch(e=>{if(e.name!=='AbortError'){enabled=false;refresh()}});
 }
 function seekIfReady(){
   if(src.readyState<1||goal===null)return;
   // Seek inside the requested frame instead of exactly on a fractional timestamp boundary.
   const t=(goal+.12)/30;
   if(!src.seeking&&Math.abs(src.currentTime-t)<.0005&&src.readyState>=2){goal=null;paint(t);return}
   src.currentTime=t;
 }
 function seek(n){
   enabled=false;refresh();main?.pause();request();
   goal=Math.min(218,Math.max(0,n));display(goal);seekIfReady();
 }
 src.addEventListener('loadedmetadata',seekIfReady);
 src.addEventListener('seeked',()=>{
   if(goal!==null&&Math.abs(src.currentTime-(goal+.12)/30)>.002){seekIfReady();return}
   goal=null;paint(src.currentTime)
 });
 src.addEventListener('pause',()=>{if(src.paused&&goal===null)paint(src.currentTime)});
 function toggle(){enabled=!enabled;refresh()}
 button.onclick=toggle;
 if(review)src.onclick=toggle;
 wrap.pauseBoth=()=>{enabled=false;refresh()};
 rate.onclick=()=>{rateValue=rateValue===1?.5:rateValue===.5?.25:1;src.playbackRate=rateValue;rate.textContent=rateValue+'×'};
 track.oninput=()=>seek(+track.value);
 wrap.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>seek(lastFrame+Number(b.dataset.delta)));
 events.forEach(b=>b.onclick=()=>seek(Number(b.dataset.at)));
 // These three renders share 219 frames at 30 fps. Keep a single frame and
 // playback state across angle changes, including while the next file loads.
 const viewer = document.getElementById('run-viewer');
 if (viewer) {
   const video = viewer.querySelector('video');
   const buttons = [...viewer.querySelectorAll('[data-angle]')];
   const time = viewer.querySelector('output');
   const base = new URL(src.dataset.pairSrc || src.dataset.src, document.baseURI);
   let resume = false, frame = 0, speed = 1, loading = false;
   function readPosition() {
     if (loading || video.readyState < 1) return;
     frame = Math.min(218, Math.floor(video.currentTime * 30 + .0005));
     speed = video.playbackRate;
     resume = !video.paused;
   }
   function updateClock() {
     if (loading || !viewer.open) return;
     readPosition();
     time.textContent = (frame / 30).toFixed(2) + ' / 7.30 s';
   }
   function switchTo(angle) {
     const active = buttons.find(b => b.dataset.angle === angle);
     if (!active) return;
     for (const b of buttons) b.setAttribute('aria-pressed', String(b === active));
     loading = true;
     video.pause();
     video.setAttribute('aria-label', active.textContent);
     time.textContent = (frame / 30).toFixed(2) + ' / 7.30 s';
     video.preload = 'auto';
     video.src = new URL(angle + '.mp4', base).href;
     video.playbackRate = speed;
     video.currentTime = (frame + .12) / 30;
     if (resume) video.play().catch(() => {});
   }
   video.addEventListener('loadedmetadata', () => {
     if (!viewer.open || !loading || video.readyState < 1) return;
     video.playbackRate = speed;
     const target = (frame + .12) / 30;
     if (Math.abs(video.currentTime - target) > .025) video.currentTime = target;
     loading = false;
   });
   for (const event of ['seeked','timeupdate','ratechange','pause','play']) {
     video.addEventListener(event, updateClock);
   }
   wrap.querySelectorAll('[data-view]').forEach(open => {
     open.addEventListener('click', () => {
       frame = goal ?? lastFrame;
       resume = enabled;
       speed = rateValue;
       enabled = false;
       viewer.showModal();
       refresh();
       switchTo(open.dataset.view);
     });
   });
   for (const b of buttons) b.addEventListener('click', () => {
     if (b.getAttribute('aria-pressed') === 'true') return;
     readPosition();
     switchTo(b.dataset.angle);
   });
   viewer.querySelector('.run-close').onclick = () => viewer.close();
   viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
   viewer.addEventListener('close', () => {
     readPosition();
     video.pause();
     video.removeAttribute('src');
     video.load();
     loading = false;
     rateValue = speed;
     rate.textContent = rateValue + '×';
     seek(frame);
     enabled = resume;
     refresh();
   });
 }
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()},{threshold:0});
 io.observe($('#drawer-cuts'));
 const watcher=new MutationObserver(refresh);
 document.querySelectorAll('dialog').forEach(d=>watcher.observe(d,{attributeFilter:['open']}));
 document.addEventListener('visibilitychange',refresh);
 prefers.addEventListener('change',()=>{enabled=!prefers.matches&&!review;refresh()});
 if(review)window.addEventListener('hashchange',()=>{if(location.hash==='#compare'&&!prefers.matches){enabled=true;refresh()}});
 refresh();
})();
