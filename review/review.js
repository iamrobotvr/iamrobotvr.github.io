const $=s=>document.querySelector(s),main=$('#main'),rows=[...document.querySelectorAll('.jump')];
let selected=-1,playing=-1,rate=1;
function mark(i){
 if(i===playing)return;
 playing=i;
 const c=clips[i];
 $('#title').textContent=c.n+'  '+c.title;
 $('#desc').textContent=c.desc;
 rows.forEach((e,j)=>{e.closest('li').classList.toggle('here',j===i);e.setAttribute('aria-pressed',String(i===j&&selected!==-1))});
}
function load(i){
 pauseSide();
 selected=i;
 const single=i>=0,src=single?'../media/cuts/'+clips[i].name:'Seven';
 main.classList.toggle('single',single);main.loop=single;
 main.setAttribute('aria-label',single?clips[i].title:'Seven-clip reel');
 main.poster=src+'.jpg';main.src=src+'.mp4';main.playbackRate=rate;
 playing=-1;mark(single?i:0);
 main.play().catch(()=>{});
 const pos=main.getBoundingClientRect();
 if(pos.top<0||pos.bottom>innerHeight) main.scrollIntoView({block:'center'});
}
const track=()=>{
 if(selected>=0)return;
 const pos=main.currentTime;
 mark(Math.max(0,clips.filter(c=>pos>=c.start-.001).length-1));
};
main.addEventListener('timeupdate',track);
main.addEventListener('seeked',track);
main.onplay=()=>pauseSide();
function choose(i){
 const hash=i>=0?'#clip-'+clips[i].n:'';
 history.replaceState(null,'',location.pathname+location.search+hash);
 load(i);
}
rows.forEach((e,i)=>e.onclick=()=>choose(i));
$('#all').onclick=()=>choose(-1);
$('#rate').onclick=e=>{
 rate=rate===1?.5:rate===.5?.25:1;main.playbackRate=rate;
 e.currentTarget.textContent=rate+'×';
};
function pauseSide(){document.querySelector('.dual')?.pauseBoth?.()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)main.pause()});
mark(0);
function restore(){
 const m=location.hash.match(/^#clip-0([1-7])$/);
 if(m)load(+m[1]-1);
}
window.addEventListener('hashchange',restore);
window.addEventListener('DOMContentLoaded',restore);
