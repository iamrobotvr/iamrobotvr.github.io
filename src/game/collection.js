(()=>{
  'use strict';
  const root=document.querySelector('#scene-collection');
  if(!root)return;
  const rows=window.GameLibrary.records;
  const byCode=new Map(rows.map(t=>[t.id,t]));
  const groups=[
    ['Featured','','E209 R02 E17 E52 E20'],
    ['Single arm','Arms','L000 L011 D003 E49 A021'],
    ['Dual arm','Two arms','E52 E01 RE05 E43 A008'],
    ['Hands','Hands','E80 E58 E103 E35 E24'],
    ['Humanoids','Humanoids','E219 B19 E54 E27 E233'],
    ['Mobile','Mobile','R04 R02 E03 R24 E45'],
    ['Quadrupeds','Quadrupeds','E17 E15 E19 E104 E16']
  ];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
  const glyph='<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
  root.innerHTML=`<div class="gc-categories" role="group" aria-label="Featured scenes by robot type">${groups.map(([title],i)=>`<button type="button" data-kind="${i}">${title}</button>`).join('')}</div>
    <div class="gc-montage"></div>
    <div class="gc-bottom"><a class="gc-more"></a><a href="tasks/?view=recordings">Player recordings ${glyph}</a><a href="tasks/#scores=EFE">Model results ${glyph}</a></div>`;
  const gallery=root.querySelector('.gc-montage');
  const more=root.querySelector('.gc-more');
  const buttons=[...root.querySelectorAll('[data-kind]')];
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const base='assets/task-scenes/';
  function show(n){
    const [name,type,codes]=groups[n];
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===buttons[n]));
    const size=type?rows.filter(r=>r.kinds.includes(type)).length:rows.length;
    more.href='tasks/'+(type?'?type='+encodeURIComponent(type):'?media=picks');
    more.textContent=type?'View '+size+' task variants →':'Explore 14 highlights →';
    gallery.innerHTML=codes.split(' ').map(id=>{
      const t=byCode.get(id);
      const href='tasks/'+(type?'?type='+encodeURIComponent(type):'')+'#task='+t.id;
      return `<a class="gc-shot" href="${href}" data-id="${id}">
       <img loading="lazy" decoding="async" src="${base+t.image}" alt="">
       ${t.demo?'<video muted playsinline loop preload="none" aria-hidden="true" data-motion="'+base+t.id+'.mp4"></video>':''}
       <span class="gc-shot-text"><small>${esc(t.robot)}</small><strong>${esc(t.title)}</strong></span>
       <span class="gc-out">${glyph}</span></a>`;
    }).join('');
    for(const clip of gallery.querySelectorAll('video')){
      const link=clip.parentElement;
      function start(){
        if(!motion.matches||navigator.connection?.saveData)return;
        if(!clip.src)clip.src=clip.dataset.motion;
        clip.muted=true;
        clip.play().catch(()=>{});
      }
      clip.onplaying=()=>clip.classList.add('show');
      const stop=()=>{clip.pause();clip.classList.remove('show')};
      link.onpointerenter=start;link.onfocus=start;link.onpointerleave=stop;link.onblur=stop;
    }
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  show(0);
})();
