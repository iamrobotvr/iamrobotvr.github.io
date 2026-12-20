(() => {
  'use strict';
  const opener = document.getElementById('open-catalog');
  const { t, lookup } = window.I18N;
  Object.assign(window.I18N_ZH.strings, {
    'Close task library': '关闭任务库',
    'All datasets': '全部',
    'Reset filters': '重置筛选',
    'Loading tasks…': '正在加载任务…',
    'Could not load tasks. Close and reopen to retry.': '任务没加载出来，请关闭任务库再打开试试。',
    'No matches. Try another search or reset the filters.': '没找到匹配的任务，换个关键词或重置筛选试试。',
    'Watch replay': '看回放',
    '1 task': '1 个任务'
  });

  const dialog = document.createElement('dialog');
  dialog.id = 'task-catalog';
  dialog.setAttribute('data-i18n-skip', '');
  dialog.setAttribute('aria-labelledby', 'catalog-title');
  dialog.innerHTML = `
    <div class="catalog-head">
      <h2 id="catalog-title"></h2>
      <button type="button" class="catalog-close">×</button>
    </div>
    <input type="search" autofocus>
    <div class="catalog-options">
      <button type="button" data-set=""></button>
      <button type="button" data-set="libero">LIBERO</button>
      <button type="button" data-set="roboeval">RoboEval</button>
      <button type="button" class="catalog-reset"></button>
    </div>
    <p role="status"></p>
    <ul></ul>`;
  document.body.append(dialog);
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-controls', dialog.id);
  const search = dialog.querySelector('input');
  const close = dialog.querySelector('.catalog-close');
  const filters = dialog.querySelectorAll('[data-set]');
  const reset = dialog.querySelector('.catalog-reset');
  const status = dialog.querySelector('[role="status"]');
  const list = dialog.querySelector('ul');
  let tasks, loading = false, dataset = '';

  function filter() {
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.set === dataset));
    if (!tasks) {
      status.textContent = t(loading ? 'Loading tasks…' : 'Could not load tasks. Close and reopen to retry.');
      return;
    }
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let count = 0, demos = 0;
    for (const task of tasks) {
      task.row.hidden = (dataset && dataset !== task.dataset) || !terms.every(q => task.key.includes(q));
      if (task.row.hidden) continue;
      count++;
      demos += task.episodes;
    }
    const total = demos.toLocaleString('en-US');
    if (!count) status.textContent = t('No matches. Try another search or reset the filters.');
    else if (count === 1) status.textContent = t('1 task') + ' · ' + t(`${total} demos`);
    else status.textContent = t(`${count} tasks · ${total} demos`);
    list.scrollTop = 0;
  }

  function localize() {
    dialog.querySelector('h2').textContent = t('Task library');
    close.setAttribute('aria-label', t('Close task library'));
    search.placeholder = t('Search tasks, objects, scenes');
    search.setAttribute('aria-label', search.placeholder);
    filters[0].textContent = t('All datasets');
    reset.textContent = t('Reset filters');
    for (const task of tasks || []) {
      const { row, scene, suite_label, instruction, episodes } = task;
      row.querySelector('.catalog-play').textContent = '▶ ' + t('Watch replay');
      row.querySelector('strong').textContent = t(instruction);
      row.querySelector('small').textContent = [suite_label, scene && t(scene), t(`${episodes} demos`)].filter(Boolean).join(' · ');
    }
    filter();
  }

  function createRow(task) {
    const row = document.createElement('li');
    row.innerHTML = `<button type="button" aria-haspopup="dialog">
      <img loading="lazy" alt="" width="70" height="70">
      <span><strong></strong><small></small></span>
      <span class="catalog-play"></span>
    </button><a target="_blank" rel="noopener" class="catalog-link">Hugging Face ↗</a>`;
    row.querySelector('a').href = 'https://huggingface.co/datasets/' + task.repo;
    const poster = 'assets/posters/' + task.id + '.jpg';
    row.querySelector('img').src = poster;
    row.querySelector('button').addEventListener('click', () => {
      window.IARFilms.watch({
        id:task.id, title:t(task.instruction), poster, square:true, seconds:task.clip.seconds,
        description:task.suite_label + ' · #' + task.clip.episode_index + ' · ' + t('Player demonstration') + ' · ' + task.clip.speed + '×',
        url:'assets/clips/' + task.id + '.mp4'
      });
    });
    // lookup() returns Chinese even when the surrounding page is in English.
    const zh = lookup(task.instruction) || '';
    task.key = [task.task_id, task.suite_label, task.instruction, zh, zh.replaceAll('柜子顶上','柜顶'),
      task.scene, task.scene && lookup(task.scene)].join(' ').toLowerCase();
    task.row = row;
    return row;
  }

  opener.addEventListener('click', async () => {
    dialog.showModal();
    if (tasks || loading) return;
    loading = true;
    localize();
    try {
      const response = await fetch('assets/data/tasks.json');
      if (!response.ok) throw new Error(response.statusText);
      const data = await response.json();
      list.replaceChildren(...data.tasks.map(createRow));
      tasks = data.tasks;
    } catch {
      tasks = null;
    }
    loading = false;
    localize();
  });
  filters.forEach(b => b.addEventListener('click', () => { dataset = b.dataset.set; filter(); }));
  search.addEventListener('input', filter);
  // Some browsers consume the first Escape to clear a nonempty search field.
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      dialog.close();
    }
  });
  reset.addEventListener('click', () => {
    dataset = search.value = '';
    filter();
    search.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (location.hash === '#tasks') history.replaceState(null,'',location.pathname + location.search);
    opener.focus({ preventScroll:true });
  });
  document.addEventListener('langchange', () => { if (tasks || dialog.open) localize(); });
})();
