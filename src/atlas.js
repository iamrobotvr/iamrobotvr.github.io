(() => {
  'use strict';
  const host = document.getElementById('atlas');
  const tasks = window.IARData?.tasks?.tasks;
  if (!host || !tasks?.length) return;

  const prefix = document.body.dataset.root || '';
  const pageSize = 39;
  const $ = s => host.querySelector(s);
  const suites = new Map([['all','All'], ...tasks.map(t => [t.suite,t.suite_label])]);
  const escape = s => String(s).replace(/[&<>"']/g,c => '&#'+c.charCodeAt(0)+';');
  const icon = d => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
  const arrow = icon('<path d="M4 12h15m-7-7 7 7-7 7"/>');
  const clean = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const searchText = new Map(tasks.map(t => [t,clean([
    t.instruction,t.scene,t.suite_label,t.suite_note,t.id,t.task_id,
    t.dataset === 'roboeval' ? 'dual arm two arms' : 'single arm'
  ].join(' '))]));

  // Interleave rooms inside each suite and distribute the smaller suites across pages.
  function mix(rows,key,inside) {
    const groups = new Map();
    for (const row of rows) {
      const name = key(row);
      if (!groups.has(name)) groups.set(name,[]);
      groups.get(name).push(row);
    }
    return [...groups.values()].flatMap(group =>
      (inside ? inside(group) : group).map((row,i) => ({row,rank:i/group.length}))
    ).sort((a,b) => a.rank-b.rank).map(entry => entry.row);
  }
  const order = mix(tasks,t => t.suite,group =>
    mix(group,t => t.scene || t.instruction.split(' ')[0]));
  const path = t => prefix+'tasks/index.html#task='+encodeURIComponent(t.id);
  let suite = 'all', page = 0, matches = order, visible = [], selected = null;

  host.innerHTML = `
    <div class="atlas-tools">
      <div class="atlas-search">
        ${icon('<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>')}
        <input type="search" autocomplete="off" spellcheck="false" placeholder="Search tasks or objects" aria-label="Search tasks, scenes or objects">
        <button class="atlas-clear" type="button" aria-label="Clear search" hidden>${icon('<path d="m6 6 12 12M6 18 18 6"/>')}</button>
      </div>
      <div class="atlas-suites" role="group" aria-label="Filter by task suite">
        ${[...suites].map(([key,name]) => `<button type="button" data-suite="${escape(key)}" aria-pressed="${key==='all'}">${escape(name)}</button>`).join('')}
      </div>
    </div>
    <div class="atlas-grid" role="group" aria-label="Task replays. Use arrow keys to move, Enter to open."></div>
    <div class="atlas-empty" hidden>No matching tasks. <button type="button" class="atlas-reset">Clear filters</button></div>
    <div class="atlas-line">
      <a class="atlas-selected"><span class="atlas-meta"></span><span class="atlas-title"></span></a>
      <div class="atlas-pages">
        <span class="atlas-count" role="status" aria-atomic="true"></span>
        <button type="button" class="atlas-prev" aria-label="Previous tasks">${arrow}</button>
        <button type="button" class="atlas-next" aria-label="Next tasks">${arrow}</button>
      </div>
    </div>`;
  const input = $('.atlas-search input'), grid = $('.atlas-grid'), detail = $('.atlas-selected');
  const next = $('.atlas-next'), prev = $('.atlas-prev');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const player = document.createElement('video');
  player.muted = player.loop = player.playsInline = true;
  player.setAttribute('aria-hidden','true');
  let timer;
  function stop() {
    clearTimeout(timer);
    if (!player.parentElement) return;
    player.pause();
    player.remove();
    player.removeAttribute('src');
    player.load();
  }
  function select(cell,preview = true) {
    const task = visible[Number(cell.dataset.index)];
    if (!task) return;
    if (cell !== selected) {
      stop();
      selected?.classList.remove('is-current');
      selected = cell;
      cell.classList.add('is-current');
      detail.href = path(task);
      $('.atlas-meta').textContent = [task.suite_label, task.scene || task.suite_note, task.episodes+(' demos')].join('  ·  ');
      $('.atlas-title').textContent = task.instruction;
    }
    if (!preview || reduced.matches || navigator.connection?.saveData || player.parentElement === cell) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (selected !== cell || !cell.isConnected || document.hidden || document.querySelector('dialog[open]')) return;
      player.poster = cell.querySelector('img').src;
      player.src = prefix+'assets/clips/'+encodeURIComponent(task.id)+'.mp4';
      cell.append(player);
      player.play().catch(() => { if (player.parentElement === cell) stop(); });
    },240);
  }

  function draw() {
    stop();
    selected = null;
    const start = page*pageSize;
    visible = matches.slice(start,start+pageSize);
    grid.hidden = $('.atlas-line').hidden = !visible.length;
    $('.atlas-empty').hidden = !!visible.length;
    grid.innerHTML = visible.map((task,i) => `
      <a class="atlas-cell" data-index="${i}" data-task="${escape(task.id)}" href="${path(task)}"
        aria-label="${escape(task.instruction)}, ${escape(task.suite_label)}, ${task.episodes} demonstrations" tabindex="${i?-1:0}">
        <img loading="lazy" decoding="async" src="${prefix}assets/posters/${encodeURIComponent(task.id)}.jpg" alt="" width="512" height="512">
      </a>`).join('');
    if (!visible.length) return;
    prev.disabled = page === 0;
    next.disabled = start + visible.length >= matches.length;
    prev.hidden = next.hidden = matches.length <= pageSize;
    $('.atlas-count').textContent = matches.length <= pageSize
      ? matches.length + (matches.length === 1 ? ' match' : ' matches')
      : (start+1)+'–'+(start+visible.length)+' / '+matches.length;
    select(grid.firstElementChild,false);
  }
  function filter() {
    const terms = clean(input.value).split(' ');
    matches = order.filter(t => (suite === 'all' || t.suite === suite) &&
      terms.every(term => searchText.get(t).includes(term)));
    page = 0;
    $('.atlas-clear').hidden = !input.value;
    for (const b of host.querySelectorAll('[data-suite]')) b.setAttribute('aria-pressed',String(b.dataset.suite === suite));
    draw();
  }

  input.oninput = filter;
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) grid.firstElementChild?.focus();
  };
  $('.atlas-suites').onclick = e => {
    const b = e.target.closest('[data-suite]');
    if (b) { suite = b.dataset.suite; filter(); }
  };
  $('.atlas-clear').onclick = () => { input.value = ''; filter(); input.focus(); };
  $('.atlas-reset').onclick = () => { suite = 'all'; $('.atlas-clear').click(); };
  prev.onclick = () => { if (page > 0) { page--; draw(); } };
  next.onclick = () => { if ((page+1)*pageSize < matches.length) { page++; draw(); } };
  grid.onpointerover = e => {
    const cell = e.target.closest('.atlas-cell');
    if (cell && e.pointerType !== 'touch') select(cell);
  };
  grid.onpointerleave = stop;
  grid.addEventListener('focusin',e => {
    const cell = e.target.closest('.atlas-cell');
    if (!cell) return;
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    cell.tabIndex = 0;
    select(cell);
  });
  grid.addEventListener('focusout',stop);
  grid.onkeydown = e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const i = Number(e.target.dataset.index);
    const position = {ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:visible.length-1}[e.key];
    if (!Number.isInteger(position)) return;
    e.preventDefault();
    grid.children[position]?.focus();
  };
  document.addEventListener('visibilitychange',() => { if (document.hidden) stop(); });
  reduced.addEventListener('change',stop);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(grid);
  draw();
})();
