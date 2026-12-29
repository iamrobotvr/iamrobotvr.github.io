(()=>{
const video=document.querySelector('.loop-shot');
let shown=false,playing=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sync=()=>{
 if(!reduced.matches&&shown&&playing&&!document.querySelector('dialog[open]')&&!document.hidden)video.play().catch(()=>{});
 else video.pause();
};
new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;sync()},{threshold:.28}).observe(video);
document.addEventListener('visibilitychange',sync);
const observer=new MutationObserver(sync);
document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributeFilter:['open']}));
const transport=document.querySelector('.transport');
new MutationObserver(()=>{playing=!transport.classList.contains('paused');sync()}).observe(transport,{attributeFilter:['class']});
reduced.addEventListener('change',sync);
const heat=document.getElementById('task-heat'),readout=document.getElementById('cell-info'),board=document.getElementById('benchmark');
const data=window.IARData.results;
function show(){
 const scope=board.querySelector('[data-bm-scope][aria-pressed="true"]').dataset.bmScope;
 const split=board.querySelector('[data-bm-test][aria-pressed="true"]').dataset.bmTest;
 const tasks=data.tasks.filter(t=>scope==='all90'||t.covered);
 heat.replaceChildren();
 heat.style.setProperty('--cols',tasks.length);
 readout.textContent=`${tasks.length} tasks · ${split==='heldout'?'Held-out':'Official'} starts`;
 for(const arm of data.arms.slice(0,4)){
  const row=document.createElement('div'),label=document.createElement('span');
  label.textContent=arm.label.replace(' (joint)','');row.append(label);
  for(const t of tasks){
   const rates=t[arm.key][split],n=rates.reduce((x,y)=>x+y,0)/(data.protocol[split+'_cases_per_task']*rates.length);
   const a=document.createElement('a'),caption=`${t.instruction} · ${label.textContent} · ${+(n*100).toFixed(1)}%`;
   a.tabIndex=(arm===data.arms[0]&&t===tasks[0])?0:-1;
   a.title=caption;a.setAttribute('aria-label',caption);a.style.setProperty('--heat',`${n*100}%`);
   a.href=`results/index.html?scope=${scope}&test=${split}&arm=${arm.key}#task=${encodeURIComponent(t.id||t.name)}`;
   a.onpointerenter=a.onfocus=()=>{readout.textContent=caption};
   row.append(a);
  }
  heat.append(row);
 }
}
heat.addEventListener('keydown',e=>{
 const cell=e.target.closest('a');
 if(!cell||e.altKey||e.ctrlKey||e.metaKey)return;
 const cols=Number(heat.style.getPropertyValue('--cols'));
 const links=[...heat.querySelectorAll('a')], pos=links.indexOf(cell),col=pos%cols,base=pos-col;
 const j={ArrowRight:col===cols-1?pos:pos+1,ArrowLeft:col?pos-1:pos,ArrowUp:pos-cols,ArrowDown:pos+cols,Home:base,End:base+cols-1}[e.key];
 if(!Number.isInteger(j))return;
 e.preventDefault();
 if(links[j])links[j].focus();
});
heat.addEventListener('focusin',e=>{
 const next=e.target.closest('a'); if(!next)return;
 heat.querySelector('a[tabindex="0"]')?.setAttribute('tabindex','-1');
 next.tabIndex=0;
});
board.addEventListener('click',e=>{if(e.target.closest('[data-bm-scope],[data-bm-test]'))show()});
show();
})();
