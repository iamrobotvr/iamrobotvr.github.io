(() => {
  'use strict';
  const app=document.querySelector('#game-catalog');
  if(!app)return;
  const {records,highlights}=window.GameLibrary;
  const items=new Map(records.map(t=>[t.id,t]));
  const old=new Map(window.IARData.tasks.tasks.map(t=>[t.id,t]));
  const route=()=>new URLSearchParams(location.hash.slice(1));
  const params=new URLSearchParams(location.search);
  const recordingView=old.has(route().get('task')) || (params.get('view')==='recordings' && !items.has(route().get('task')));
  if(recordingView){
    app.hidden=true;
    document.querySelector('#public-runs').hidden=false;
    document.title='VR recordings · I Am Robot';
    if(!params.has('view'))history.replaceState(history.state,'','?view=recordings'+location.hash);
    addEventListener('hashchange',()=>{if(items.has(route().get('task'))||route().has('scores'))location.reload()});
    return;
  }
  document.body.classList.add('game-index');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
  const icon={
    arrow:'<path d="M5 19 19 5M5 5h14v14"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>',
    play:'<path fill="currentColor" stroke="none" d="M6 4v16l14-8z"/>',
    grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
    list:'<path d="M3 5h18M3 12h18M3 19h18"/>',
    link:'<path d="M9 15l6-6m-3-2 2-2a4.25 4.25 0 1 1 6 6l-3 3m-5 3-2 2a4.25 4.25 0 1 1-6-6l3-3"/>',
    cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5"/>'
  };
  const svg=(name,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icon[name]}</svg>`;
  const groupNames={LIBERO:'LIBERO',RoboEval:'RoboEval',BiGym2:'BiGym 2.0',RoboCasa365:'RoboCasa365','LIBERO-Dynamic':'LIBERO-Dynamic',RoboARC:'RoboARC',EFE:'EFE Core',RoboDojo:'RoboDojo'};
  const folders=Object.keys(groupNames);
  const groupOf=t=>groupNames[t.group];
  const caption=t=>t.suite===groupOf(t)?groupOf(t):groupOf(t)+'  /  '+t.suite;
  const file=name=>'../assets/task-scenes/'+name;
  const $=q=>app.querySelector(q);
  const all=q=>Array.from(app.querySelectorAll(q));
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const corpus=new Map(records.map(t=>[t.id,clean([t.id,t.title,t.robot,t.group,caption(t),...t.kinds,
    t.kinds.includes('Two arms')?'bimanual dual arm':'',t.kinds.includes('Hands')?'dexterity dexterous finger':'',
    t.kinds.includes('Arms')?'single arm':'',t.kinds.includes('Quadrupeds')?'dog':'',t.run||''].join(' '))]));
  const choices=(list,val)=>list.map(([key,label])=>`<option value="${esc(key)}"${key===val?' selected':''}>${esc(label)}</option>`).join('');
  const select=(key,label,list)=>`<label class="gc-select"><select aria-label="${label}" data-param="${key}">${choices(list,params.get(key))}</select>${svg('down',16)}</label>`;
  const robots=Array.from(new Set(records.map(t=>t.robot))).sort((a,b)=>a.localeCompare(b));
  const categories=[['Arms','Single arm'],['Two arms','Dual arm'],['Hands','Hands'],['Humanoids','Humanoids'],['Mobile','Mobile'],['Quadrupeds','Quadrupeds'],['Musculoskeletal','Musculoskeletal'],['Tabletop sport','Tabletop sport']];
  const groups=['',...folders.filter(f=>records.some(t=>t.group===f))];
  let group=groups.includes(params.get('benchmark'))?params.get('benchmark'):'';
  let style=params.get('layout')==='list'?'list':'grid';
  const modes=[['','All media'],['demo','With video'],['3d','3D replay'],['wide','Two views'],['picks','Highlights']];
  const suites=[...new Set(records.filter(t=>t.group==='EFE').map(t=>t.suite))].sort();
  $('#game-tools').innerHTML=`<div class="gc-categories gc-groups" role="group" aria-label="Filter by benchmark">${groups.map(k=>`<button type="button" data-bench="${k}">${esc(groupNames[k]||'All tasks')} <sup>${k?records.filter(t=>t.group===k).length:records.length}</sup></button>`).join('')}</div>
  <label class="gc-picker">Benchmark <select aria-label="Filter by benchmark">${choices(groups.map(k=>[k,(groupNames[k]||'All tasks')+'  ·  '+(k?records.filter(t=>t.group===k).length:records.length)]),group)}</select>${svg('down',16)}</label>
  <div class="gc-tools">
    <label class="gc-search">${svg('search',21)}<input type="search" autocomplete="off" spellcheck="false" placeholder="Search tasks, robots or IDs" aria-label="Search tasks" value="${esc(params.get('q'))}"></label>
    ${select('type','Robot type',[['','Robot type'],...categories])}
    ${select('robot','Robot configuration',[['','All robots'],...robots.map(x=>[x,x])])}
    ${select('media','Media and highlights',modes)}
  </div>
  <div class="gc-report">
    <span role="status"></span>
    <button type="button" data-clear hidden>Clear filters ${svg('close',14)}</button>
    <div class="gc-views">
      ${select('suite','EFE suite',[['','All EFE suites'],...suites.map(x=>[x,x])])}
      <button type="button" data-style="grid" aria-label="Grid view">${svg('grid',17)}</button>
      <button type="button" data-style="list" aria-label="List view">${svg('list',19)}</button>
    </div>
  </div>`;
  $('#game-list').innerHTML=`<div class="gc-grid"></div>
    <div class="gc-pages"><button type="button" data-more>Show more ${svg('down')}</button><button data-all type="button">Show all</button></div>
    <dialog class="gc-modal" aria-labelledby="gc-title"><div class="gc-modal-nav"></div><div class="gc-detail"></div></dialog>`;
  const search=$('input'),type=$('[data-param=type]'),robot=$('[data-param=robot]'),media=$('[data-param=media]'),suite=$('[data-param=suite]');
  const grid=$('.gc-grid'),dialog=$('.gc-modal'),body=$('.gc-detail'),bar=$('.gc-modal-nav');
  let matches=[],limit=24,current=null;
  const first='E209 R02 E17 E52 L000 E58 B19 RE05 E80 A008 R04 D003 E103 E219 E01 L006 E24 E35 E90 E49 L002 RE01 A021 E104'.split(' ');
  const rest=records.filter(t=>!first.includes(t.id));
  // Interleave the benchmark folders and EFE suites so adjacent scenes vary.
  const rank=new Map(),counts=new Map();
  for(const row of rest){
    const key=row.group==='EFE'?row.suite:row.group;
    rank.set(row.id,counts.get(key)||0);counts.set(key,rank.get(row.id)+1);
  }
  const order=[...first.map(id=>items.get(id)), ...rest.sort((a,b)=>rank.get(a.id)-rank.get(b.id))];
  const hasMovie=t=>t.demo||t.run;
  function urlParams(){
    const p=new URLSearchParams();
    if(group)p.set('benchmark',group);
    for(const s of [type,robot,media,suite])if(s.value)p.set(s.dataset.param,s.value);
    if(search.value)p.set('q',search.value);
    if(style==='list')p.set('layout','list');
    const qs=p.toString();
    return location.pathname+(qs?'?'+qs:'');
  }
  function card(t) {
    const label=t.replay?'3D':hasMovie(t)?'Video':'';
    const glyph=label?`<span class="gc-badge">${t.replay?svg('cube',14)+' 3D':svg('play',14)}</span>`:'';
    return `<a class="gc-entry" data-entry="${t.id}" href="#task=${t.id}" aria-haspopup="dialog">
      <div class="gc-picture"><img loading="lazy" decoding="async" alt="" src="${file(t.image)}">${glyph}</div>
      <div class="gc-entry-meta"><span>${esc(groupOf(t))}</span><small>${t.id}</small></div>
      <strong>${esc(t.title)}</strong><div class="gc-robot">${esc(t.robot)}</div><span class="gc-open">${svg('arrow',17)}</span>
    </a>`;
  }
  function fill(start=0){
    grid.insertAdjacentHTML('beforeend',matches.slice(start,limit).map(card).join(''));
    const n=matches.length-limit;
    $('.gc-pages').hidden=n<=0;
    $('[data-all]').hidden=n<=24;
    $('[data-more]').innerHTML=`Show ${Math.max(0,Math.min(n,24))} more ${svg('down',17)}`;
    if(start)grid.children[start]?.focus({preventScroll:true});
  }
  function layout(){
    grid.dataset.view=style;
    all('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===style)));
  }
  function refresh(persist=true){
    const words=clean(search.value).split(' ');
    $('.gc-picker select').value=group;
    if(group!=='EFE')suite.value='';
    suite.parentElement.hidden=group!=='EFE';
    all('[data-bench]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bench===group)));
    all('.gc-tools select').forEach(s=>s.parentElement.classList.toggle('gc-set',!!s.value));
    const ok=t=>(!group||t.group===group)&&(!suite.value||suite.value===t.suite)&&(!type.value||t.kinds.includes(type.value))&&(!robot.value||t.robot===robot.value)&&words.every(w=>corpus.get(t.id).includes(w));
    const filtered=order.filter(t=>ok(t));
    for(const o of robot.options){
      if(!o.value)continue;
      o.disabled=!records.some(t=>t.robot===o.value&&(!group||group===t.group)&&(!suite.value||suite.value===t.suite)&&(!type.value||t.kinds.includes(type.value)));
    }
    if(robot.selectedOptions[0]?.disabled){robot.value='';return refresh(persist)}
    matches=filtered.filter(t=>!media.value||({demo:hasMovie(t),'3d':t.replay,wide:t.wide,picks:highlights.includes(t.id)})[media.value]);
    const n=matches.length,config=new Set(matches.map(t=>t.robot)).size;
    $('[role=status]').textContent=`${n} task variant${n===1?'':'s'} available · ${config} robot configuration${config===1?'':'s'}`;
    $('[data-clear]').hidden=!(group||type.value||robot.value||media.value||search.value);
    grid.innerHTML=n?'':'<div class="gc-empty"><strong>No matching tasks</strong><p>Try a shorter search or clear the filters.</p></div>';
    limit=24;layout();fill();
    if(persist)history.replaceState(null,'',urlParams());
  }
  function clear(){
    group='';for(const el of [type,robot,media,suite,search])el.value='';
    refresh();search.focus();
  }
  search.oninput=()=>refresh();
  $('.gc-picker select').onchange=e=>{group=e.target.value;refresh()};
  for(const s of [robot,type,suite,media])s.onchange=()=>refresh();
  for(const b of all('[data-bench]'))b.onclick=()=>{group=b.dataset.bench;refresh()};
  for(const b of all('[data-style]'))b.onclick=()=>{style=b.dataset.style;layout();history.replaceState(null,'',urlParams())};
  $('[data-clear]').onclick=clear;
  $('[data-more]').onclick=()=>{const n=limit;limit+=24;fill(n)};
  $('[data-all]').onclick=()=>{const n=limit;limit=matches.length;fill(n)};
  function stop(){
    const v=body.querySelector('video');
    if(v){v.pause();v.removeAttribute('src');v.load()}
  }
  const closeButton=`<button data-dismiss aria-label="Close" type="button">${svg('close',22)}</button>`;
  function reveal(){
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;body.scrollTop=0;
    bar.querySelector('[data-dismiss]').focus({preventScroll:true});
  }
  const cleanHash=()=>history.replaceState(null,'',urlParams());
  function setHash(key,value){history.replaceState(null,'',urlParams()+'#'+key+'='+encodeURIComponent(value))}
  function scoreboard(folder){
    current=null;
    stop();setHash('scores',folder);
    dialog.classList.add('gc-scoreview');
    bar.innerHTML=`<h2 id="gc-title">Model results</h2>${closeButton}`;
    body.innerHTML=`<div class="gc-bench-choice"><label>Benchmark <select aria-label="Choose model benchmark">${choices(folders.map(k=>[k,groupNames[k]]),folder)}</select></label>
      <a class="gc-go-tasks"></a></div><div class="gc-board"></div>`;
    const pick=body.querySelector('select');
    function update(){
      const key=pick.value,number=records.filter(r=>r.group===key).length;
      const go=body.querySelector('a');
      go.hidden=!number;go.href='?benchmark='+key;go.textContent='View '+number+' tasks →';
      setHash('scores',key);
      window.renderGameScores(body.querySelector('.gc-board'),key,null);
    }
    pick.onchange=update;update();reveal();
  }
  function inspect(t){
    if(!t)return;
    stop();current=t;setHash('task',t.id);
    dialog.classList.remove('gc-scoreview');
    const i=matches.indexOf(t);
    bar.innerHTML=`<div class="gc-position">${i>=0&&matches.length>1?`<button type="button" data-delta="-1" aria-label="Previous task">${svg('left')}</button><button type="button" data-delta="1" aria-label="Next task">${svg('right')}</button><small>${i+1} / ${matches.length}</small>`:''}</div><button class="gc-copy" data-copy>${svg('link',16)} <span>Copy link</span></button>${closeButton}`;
    const takes=[['Scene',file(t.image),false]];
    if(t.wide)takes.push(['Wide view',file(t.wide),false]);
    if(t.demo)takes.push(['Action preview',file(t.id+'.mp4'),true]);
    if(t.run)takes.push(['VR recording','../assets/clips/'+t.run+'.mp4',true]);
    const selection=`<div class="gc-takes" role="group" aria-label="Task views">${takes.map(([label,,motion],k)=>`<button type="button" data-take="${k}">${motion?svg('play',15):''}${label}</button>`).join('')}</div>`;
    const linked=t.run||t.related;
    const alternate=t.peer?items.get(t.peer):null;
    body.innerHTML=`<div class="gc-inspect">
      <div class="gc-visual"><div class="gc-screen"></div>${takes.length>1?selection:''}</div>
      <div class="gc-about">
        <div class="gc-kicker">${esc(t.id)} &nbsp; / &nbsp; ${esc(groupOf(t))}</div>
        <h2 id="gc-title">${esc(t.title)}</h2>
        <dl>
          <div><dt>Robot</dt><dd>${esc(t.robot)}</dd></div>
          <div><dt>${t.suite!==groupOf(t)?'Suite':'Benchmark'}</dt><dd>${esc(t.suite)}</dd></div>
        </dl>
        <div class="gc-actions">
          ${t.replay?`<a href="../#replay=${t.replay}">${svg('cube',17)} 3D replay ↗</a>`:''}
          ${linked?`<a href="?view=recordings#task=${linked}">${t.run?old.get(linked).episodes+' VR demonstrations':'Related VR recording'} ↗</a>`:''}
          ${alternate?`<button type="button" data-peer="${alternate.id}">${esc(groupOf(alternate))} version · ${alternate.id} →</button>`:''}
          ${t.source?`<a target="_blank" rel="noopener noreferrer" href="${esc(t.source)}">Benchmark source ↗</a>`:''}
        </div>
        <button type="button" class="gc-show-results" aria-expanded="false" aria-controls="gc-task-results">Model results ${svg('down')}</button>
      </div></div>
      <div id="gc-task-results" hidden>
        <button class="gc-return" type="button">${svg('left',17)} Back to scene</button>
        <h3 class="gc-score-title">${esc(t.title)}</h3><div class="gc-board"></div></div>`;
    const screen=$('.gc-screen');
    function choose(k){
      stop();
      const [label,src,motion]=takes[k];
      all('[data-take]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.take===k)));
      if(motion){
        screen.innerHTML=`<video playsinline muted loop controls preload="metadata" aria-label="${esc(label+' · '+t.title)}" src="${src}" poster="${file(t.image)}"></video>`;
        screen.querySelector('video').play().catch(()=>{});
      }else screen.innerHTML=`<img src="${src}" alt="${esc(label+' · '+t.title)}">`;
    }
    for(const b of all('[data-take]'))b.onclick=()=>choose(+b.dataset.take);
    choose(0);
    const revealScores=$('.gc-show-results'),sheet=$('#gc-task-results');
    revealScores.onclick=()=>{
      screen.querySelector('video')?.pause();
      sheet.hidden=false;$('.gc-inspect').hidden=true;revealScores.setAttribute('aria-expanded','true');
      const chart=sheet.querySelector('.gc-board');
      if(!chart.firstElementChild)window.renderGameScores(chart,t.group,t.id);
      body.scrollTop=0;sheet.querySelector('button').focus({preventScroll:true});
    };
    sheet.querySelector('.gc-return').onclick=()=>{
      sheet.hidden=true;$('.gc-inspect').hidden=false;revealScores.setAttribute('aria-expanded','false');
      body.scrollTop=0;revealScores.focus({preventScroll:true});
    };
    const peer=$('[data-peer]');if(peer)peer.onclick=()=>inspect(alternate);
    reveal();
  }
  function move(n){
    const i=matches.indexOf(current);
    if(i>=0&&matches.length>1)inspect(matches[(i+n+matches.length)%matches.length]);
  }
  dialog.addEventListener('click',async e=>{
    const btn=e.target.closest('button');
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }
    if(!btn)return;
    if(btn.hasAttribute('data-dismiss'))dialog.close();
    if(btn.dataset.delta)move(+btn.dataset.delta);
    if(btn.hasAttribute('data-copy')){
      try{
        await navigator.clipboard.writeText(location.href);
        btn.querySelector('span').textContent='Copied';
        setTimeout(()=>{btn.querySelector('span').textContent='Copy link'},1500);
      }catch{window.prompt('Copy task link',location.href)}
    }
  });
  dialog.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('video,select,input,.gc-board'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  };
  dialog.onclose=()=>{
    if(dialog.open)return;stop();body.replaceChildren();current=null;
    if(route().has('task')||route().has('scores'))cleanHash();
  };
  grid.onclick=e=>{
    const a=e.target.closest('[data-entry]');
    if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();inspect(items.get(a.dataset.entry));
  };
  $('[data-results]').onclick=()=>scoreboard(group||'EFE');
  function sync(){
    const hash=route(),id=hash.get('task'),key=hash.get('scores');
    if(old.has(id))location.reload();
    else if(items.has(id))inspect(items.get(id));
    else if(folders.includes(key))scoreboard(key);
    else if(dialog.open)dialog.close();
  }
  refresh(false);sync();addEventListener('hashchange',sync);
})();
