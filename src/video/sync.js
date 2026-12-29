(()=>{
 const wrap=document.querySelector('.dual');
 if(!wrap)return;
 const $=s=>wrap.querySelector(s),zh=wrap.lang==='zh-CN',src=$('video'),main=zh?document.querySelector('#main'):null;
 const panes=[...wrap.querySelectorAll('canvas')].map(canvas=>canvas.getContext('2d',{alpha:false}));
 const button=$('#sync'),track=$('input'),clock=$('output'),rate=$('.duo-rate');
 const prefers=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!prefers.matches&&!navigator.connection?.saveData&&(!zh||location.hash==='#compare'),visible=false;
 let lastFrame=0,goal=null,rateValue=1;
 function display(frame){
   lastFrame=Math.min(218,Math.max(0,frame));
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
   if(!src.hasAttribute('src'))src.src=src.dataset.src;
   src.muted=true;src.playbackRate=rateValue;
 }
 function refresh(){
   const go=enabled&&visible&&!document.hidden&&!document.querySelector('dialog[open]');
   const label=enabled?(zh?'暂停':'Pause both'):(zh?'同步播放':'Play both');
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
 if(zh)src.onclick=toggle;
 wrap.pauseBoth=()=>{enabled=false;refresh()};
 rate.onclick=()=>{rateValue=rateValue===1?.5:rateValue===.5?.25:1;src.playbackRate=rateValue;rate.textContent=rateValue+'×'};
 track.oninput=()=>seek(+track.value);
 wrap.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>seek(lastFrame+Number(b.dataset.delta)));
 wrap.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.at)));
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()},{threshold:0});
 io.observe($('#drawer-cuts'));
 const watcher=new MutationObserver(refresh);
 document.querySelectorAll('dialog').forEach(d=>watcher.observe(d,{attributeFilter:['open']}));
 document.addEventListener('visibilitychange',refresh);
 prefers.addEventListener('change',()=>{enabled=!prefers.matches&&!zh;refresh()});
 if(zh)window.addEventListener('hashchange',()=>{if(location.hash==='#compare'&&!prefers.matches){enabled=true;refresh()}});
 refresh();
})();
