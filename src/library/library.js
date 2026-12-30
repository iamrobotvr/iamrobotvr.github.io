(function library(){
  'use strict';
  const host = document.getElementById('library');
  if (!host || host.closest('[hidden]')) return;
  const {tasks:{tasks}, results, replays:{replays}} = window.IARData;
  const items = new Map(tasks.map(t => [t.id,t]));
  const scores = new Map(results.tasks.filter(t => t.id).map(t => [t.id,t]));
  const in3D = new Set(replays.map(r => r.task_id));
  const hasReplay = t => in3D.has(t.task_id);
  const esc = x => String(x??'').replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);
  const fmt = x => x.toLocaleString('en-US');
  const sum = a => a.reduce((s,v) => s+v, 0);
  const mean = (a,per) => 100*sum(a)/(a.length*per);
  const rate = t => scores.has(t.id) ? mean(scores.get(t.id).vr.heldout,results.protocol.heldout_cases_per_task) : -1;
  const pct = n => +n.toFixed(1)+'%';
  const words = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const hay = new Map(tasks.map(t => [t, words([t.instruction,t.scene,t.suite_label,t.suite_note,t.task_id,t.id,t.dataset==='roboeval'?'dual arm two arms':'single arm'].join(' '))]));
  const path = {
    play:'<path fill="currentColor" stroke="none" d="M6 4v16l14-8z"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    close:'<path d="m5 5 14 14M5 19 19 5"/>',
    next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    prev:'<path d="M20 12H4m7-7-7 7 7 7"/>'
  };
  const svg = key => `<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path[key]}</svg>`;
  const suites = new Map([['all','All suites'], ...tasks.map(t=>[t.suite,t.suite_label])]);
  const pageSize = 12;
  let suite = 'all', matches = [], limit = pageSize, task, test='heldout';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = selector => host.querySelector(selector);
  host.innerHTML = `
    <div class="lib-tools">
      <label class="lib-search">${svg('search')}<input type="search" aria-label="Search tasks" placeholder="Search tasks or scenes" autocomplete="off" spellcheck="false"></label>
      <label class="lib-sort"><span>Sort by</span><select aria-label="Sort tasks"><option value="featured">Featured</option><option value="count">Most demos</option><option value="vr">VR success rate</option><option value="title">Name A–Z</option></select>${svg('down')}</label>
      <button class="lib-replay" type="button" aria-pressed="false">${svg('cube')} 3D replays <span>${tasks.filter(hasReplay).length}</span></button>
    </div>
    <div class="lib-suites" role="group" aria-label="Filter by task suite">${[...suites].map(([id,title])=>`
      <button type="button" data-suite="${id}" aria-pressed="${id===suite}">${esc(title)}<span>${id==='all'?tasks.length:tasks.filter(t=>t.suite===id).length}</span></button>`).join('')}</div>
    <div class="lib-summary"><span role="status"></span><button type="button" class="lib-clear" hidden>Clear filters ${svg('close')}</button></div>
    <div class="lib-grid"></div>
    <div class="lib-more"><button type="button" data-add></button><button type="button" data-all>Show all</button></div>
    <dialog id="task-detail" aria-labelledby="lib-title">
      <div class="lib-bar">
        <div class="lib-move"><button type="button" class="lib-round" data-move="-1" aria-label="Previous task">${svg('prev')}</button><button type="button" class="lib-round" data-move="1" aria-label="Next task">${svg('next')}</button><span></span></div>
        <button type="button" class="lib-round lib-x" autofocus aria-label="Close task details">${svg('close')}</button>
      </div>
      <div class="lib-content"></div>
    </dialog>`;
  const input = $('input'), sort = $('select'), toggle=$('.lib-replay'), grid=$('.lib-grid');
  const dialog=$('dialog'), content=$('.lib-content');
  const preview = t => `../assets/posters/${encodeURIComponent(t.id)}.jpg`;
  const category = t => `${esc(t.suite_label)} · ${esc(t.scene||t.suite_note)}`;
  const replayOnly = () => toggle.getAttribute('aria-pressed') === 'true';
  function card(t) {
    const value=rate(t);
    const stats = sort.value==='vr' && value>=0 ? `${pct(value)} VR success` : `${t.mean_seconds} s avg`;
    return `<button class="lib-card" type="button" data-task="${esc(t.id)}" aria-haspopup="dialog">
      <span class="lib-img"><img loading="lazy" decoding="async" src="${preview(t)}" width="512" height="512" alt="">
      ${hasReplay(t)?`<span class="lib-3d">${svg('cube')}3D</span>`:''}<span class="lib-play">${svg('play')}</span></span>
      <span class="lib-caption">${category(t)}</span>
      <strong>${esc(t.instruction)}</strong>
      <span class="lib-meta"><span>${fmt(t.episodes)} demos</span><span>${stats}</span></span>
    </button>`;
  }
  function fill(start=0){
    grid.insertAdjacentHTML('beforeend', matches.slice(start,limit).map(card).join(''));
    const left = matches.length-limit;
    $('.lib-more').hidden = left<=0;
    $('[data-add]').innerHTML=`Show ${Math.min(Math.max(0,left),pageSize)} more ${svg('down')}`;
    $('[data-all]').hidden=left<=pageSize;
    if(start>0)grid.children[start]?.focus({preventScroll:true});
  }
  // Rotate through suites so the first screen includes both robots and several scenes.
  const order = new Map();
  for(const id of suites.keys()){
    const entries = tasks.filter(t=>t.suite===id).sort((a,b)=>Number(hasReplay(b))-Number(hasReplay(a)));
    entries.forEach((t,i)=>order.set(t,i));
  }
  function filter() {
    const terms = words(input.value).split(' ');
    const only = replayOnly();
    matches = tasks.filter(t=>(suite==='all'||t.suite===suite)&&(!only||hasReplay(t))&&terms.every(q=>hay.get(t).includes(q)));
    matches.sort({
      count:(a,b)=>b.episodes-a.episodes, vr:(a,b)=>rate(b)-rate(a),
      title:(a,b)=>a.instruction.localeCompare(b.instruction), featured:(a,b)=>order.get(a)-order.get(b)
    }[sort.value]);
    for(const b of host.querySelectorAll('[data-suite]'))b.setAttribute('aria-pressed',String(suite===b.dataset.suite));
    const n = matches.length, demos = sum(matches.map(t=>t.episodes));
    $('[role="status"]').textContent=`${n} task${n===1?'':'s'} · ${fmt(demos)} demonstrations${sort.value==='vr'?' · VR-only ACT on held-out starts, scored tasks first':''}`;
    $('.lib-clear').hidden = !input.value && suite==='all' && !only && sort.value==='featured';
    grid.innerHTML=n?'':`<div class="lib-empty"><strong>No matching tasks</strong><p>Try another object or clear the filters.</p></div>`;
    limit=pageSize;
    fill();
  }
  input.oninput=sort.onchange=filter;
  $('.lib-suites').onclick=e=>{
    const b=e.target.closest('[data-suite]'); if(!b)return;
    suite=b.dataset.suite;filter();
  };
  toggle.onclick=()=>{toggle.setAttribute('aria-pressed',String(!replayOnly()));filter()};
  $('.lib-clear').onclick=()=>{
    input.value='';sort.value='featured';suite='all';toggle.setAttribute('aria-pressed','false');filter();input.focus();
  };
  $('[data-add]').onclick=()=>{const old=limit;limit+=pageSize;fill(old)};
  $('[data-all]').onclick=()=>{const old=limit;limit=matches.length;fill(old)};
  function benchmark(){
    const row=scores.get(task.id);
    if(!row)return;
    const per=results.protocol[test+'_cases_per_task'];
    const seeds=results.protocol.seeds;
    for(const b of dialog.querySelectorAll('[data-test]'))b.setAttribute('aria-pressed',String(b.dataset.test===test));
    $('.lib-scores').innerHTML=`
      <table aria-label="Policy success by recipe and training seed">
      <thead><tr><th scope="col">Training data</th>${seeds.map((s,i)=>`<th scope="col" title="Seed ${s}">S${i+1}</th>`).join('')}<th scope="col">Mean</th></tr></thead>
      <tbody>${results.arms.map(a=>{
        const counts=row[a.key][test];
        return `<tr ${a.key==='vr'?'class="lib-highlight"':''}><th scope="row">${esc(a.label)}</th>${counts.map((n,k)=>`<td title="Seed ${seeds[k]} · ${n} of ${per}">${n}</td>`).join('')}<td><b>${pct(mean(counts,per))}</b></td></tr>`;
      }).join('')}</tbody></table>
      <p>Each seed shows successes out of ${per} ${test==='heldout'?'held-out':'official'} starts. The mean is the success rate across all four seeds.</p>
      <details><summary>Training seed IDs</summary><span>${seeds.map((s,i)=>`S${i+1} · ${s}`).join(' &nbsp; ')}</span></details>`;
  }
  function stopClip(){
    const v=$('video');
    if(v){v.pause();v.removeAttribute('src');v.load()}
  }
  function show(t,write=true) {
    stopClip();
    task=t;
    if(write)history.replaceState(history.state,'','#task='+encodeURIComponent(t.id));
    const i=matches.indexOf(t);
    $('.lib-move').hidden=i<0||matches.length<2;
    $('.lib-move span').textContent=`${i+1} / ${matches.length}`;
    content.innerHTML=`
      <div class="lib-intro"><span class="lib-caption">${category(t)}</span><h2 id="lib-title">${esc(t.instruction)}</h2></div>
      <div class="lib-split">
        <div class="lib-player">
          <video controls muted playsinline loop preload="metadata" poster="${preview(t)}" src="../assets/clips/${encodeURIComponent(t.id)}.mp4" aria-label="Player demonstration of ${esc(t.instruction)}"></video>
          <p>Player demo · Episode ${t.clip.episode_index} · ${t.clip.seconds} s · ${t.clip.speed}× speed</p>
          <p>${t.clip.source==='vr-rerender'?'Re-rendered from a player’s recorded movements.':'Recorded player demonstration.'}${hasReplay(t)?' The 3D replay shows a different attempt at the same task.':''}</p>
          ${hasReplay(t)?`<a class="lib-open" href="../index.html#replay=${encodeURIComponent(t.id)}">${svg('cube')} View another run in 3D ${svg('next')}</a>`:''}
        </div>
        <div class="lib-numbers">
          <dl>${[['Demos',fmt(t.episodes)],['Frames',fmt(t.frames)],['Avg. length',`${t.mean_seconds} s`]].map(([name,v])=>`<div><dt>${name}</dt><dd>${v}</dd></div>`).join('')}</dl>
          ${scores.has(t.id)?`<div class="lib-result-title"><h3>ACT success</h3><div class="lib-tests" role="group" aria-label="Evaluation starts"><button type="button" data-test="heldout">Held-out</button><button type="button" data-test="official">Official</button></div></div>
          <div class="lib-scores" aria-live="polite"></div>
          <a class="lib-link" href="../results/index.html#task=${encodeURIComponent(t.id)}">Compare all policies ${svg('next')}</a>`:
          `<h3>Recorded at 20 Hz</h3><p>This task is part of the ${esc(t.suite_label)} collection. The ACT comparison covers LIBERO-90 tasks.</p>`}
          <details class="lib-code"><summary>Dataset and task ID</summary><code>${esc(t.repo)}<br>${esc(t.task_id)}</code></details>
        </div>
      </div>`;
    benchmark();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    if(!reduced.matches)$('video').play().catch(()=>{});
  }
  function move(by){
    const i=matches.indexOf(task);
    if(i>=0&&matches.length>1)show(matches[(i+by+matches.length)%matches.length]);
  }
  grid.onclick=e=>{const b=e.target.closest('[data-task]');if(b)show(items.get(b.dataset.task))};
  dialog.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.classList.contains('lib-x'))dialog.close();
    if(b?.dataset.move)move(Number(b.dataset.move));
    if(b?.dataset.test){test=b.dataset.test;benchmark()}
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }
  };
  dialog.onkeydown=e=>{
    if(e.target.tagName==='VIDEO'||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  };
  dialog.onclose=()=>{
    if(dialog.open)return;
    stopClip();content.replaceChildren();task=null;
    if(location.hash.startsWith('#task='))history.replaceState(history.state,'',location.href.split('#')[0]);
  };
  function syncHash(){
    const id=location.hash.match(/^#task=([a-z0-9-]+)$/i)?.[1];
    if(items.has(id))show(items.get(id),false);
    else if(dialog.open)dialog.close();
  }
  filter();syncHash();window.addEventListener('hashchange',syncHash);
})();
