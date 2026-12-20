(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const { t } = window.I18N;
  const mount = $('.mount');
  const manual = $('#manual');
  const examples = $('#examples');
  const base = '../';
  const media = [
    ['Drawer', 'Open the drawer.', 'Put the bowl in.'],
    ['Microwave', 'Put the mug in.', 'Shut the door.'],
    ['Groceries', 'Pack the soup', 'and cheese.'],
    ['Book', 'Pick up the book.', 'File it in front.'],
    ['Bowls', 'Stack the bowls.', 'Move to the tray.'],
    ['Cheese', 'Lift the cheese.', 'Fill the basket.'],
    ['Plate', 'Lift the bowl.', 'Set it on a plate.'],
    ['Wine rack', 'Pick up the bottle.', 'Place it on the rack.']
  ];
  const compact = matchMedia('(max-width:610px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const gl = document.createElement('canvas').getContext('webgl2');
  const supported = !!gl;
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  let replays, current = 0, slider, rows = [], state = 'loading', attempt = 0;
  $('#lang').append(I18N.button());

  const links = [...document.querySelectorAll('a[href^="../"]')];
  document.addEventListener('langchange', () => {
    describe();
    for (const link of links) {
      const url = new URL(link.href);
      url.searchParams.set('lang',I18N.lang());
      link.href = url;
    }
    const url = new URL(location.href);
    url.searchParams.set('lang',I18N.lang());
    history.replaceState(null,'',url);
  });

  function describe() {
    const [, line1, line2] = media[current];
    $('#instruction').textContent = t(line1) + (I18N.lang() === 'zh' ? '' : ' ') + t(line2);
    $('#signal').textContent = t({ loading:'Loading scene…', ready:'3D replay', fallback:'Still preview', error:'Replay unavailable' }[state]);
    const guide = compact.matches ? 'Drag to orbit · pinch to zoom' : 'Drag to orbit · scroll to zoom';
    $('#hint').textContent = t(state === 'fallback' ? 'Still preview · drag the player timeline' : guide);
    const frame = mount.firstElementChild;
    if (!frame) return;
    const doc = frame.contentDocument;
    for (const [selector, label] of [
      ['.mantine-Paper-root > button', 'Pause or resume'], ['.mantine-NumberInput-input', 'Time in seconds'],
      ['.mantine-Select-input', 'Playback speed'], ['[role=slider]', 'Explore the recording']
    ]) doc?.querySelector(selector)?.setAttribute('aria-label', t(label));
  }

  // Quest Touch samples share the simulation clock. No interpolation of the trigger state.
  const x = row => 400 * row[0] / replays[current].seconds;
  let heightY;
  function graph(data) {
    rows = data.rows;
    const heights = rows.map(r => r[16]);
    const lo = Math.min(...heights), span = Math.max(...heights) - lo || 1;
    heightY = r => 45 - 40 * (r[16] - lo) / span;
    const path = fn => rows.map((r, i) => (i ? 'L' : 'M') + x(r).toFixed(2) + ' ' + fn(r).toFixed(2)).join('');
    $('#height').setAttribute('d', path(heightY));
    $('#trigger').setAttribute('d', path(r => 80 - 24 * r[24]));
    manual.max = rows[rows.length - 1][0];
    manual.value = 0;
    update();
  }
  function update() {
    if (!rows.length) return;
    const clock = slider ? Number(slider.getAttribute('aria-valuenow')) : Number(manual.value);
    const sample = rows.findLast(r => r[0] <= clock) || rows[0];
    window.drawQuestPlayer(sample);
    const pos = x(sample);
    $('#timer').textContent = sample[0].toFixed(2) + ' s';
    $('#distance').textContent = sample[16].toFixed(3) + ' m';
    $('#pressure').textContent = Math.round(sample[24] * 100) + '%';
    $('#cursor').setAttribute('x1', pos);
    $('#cursor').setAttribute('x2', pos);
    $('#point').setAttribute('cx', pos);
    $('#point').setAttribute('cy', heightY(sample));
  }
  manual.addEventListener('input', update);
  const clockObserver = new MutationObserver(update);

  function fallback() {
    state = 'fallback';
    clockObserver.disconnect();
    slider = null;
    mount.replaceChildren();
    $('.viewport').classList.add('fallback');
    $('#reset').hidden = true;
    manual.hidden = false;
    update();
    describe();
  }
  function renderScene(r) {
    if (!supported) return fallback();
    $('.viewport').classList.remove('fallback');
    $('#reset').hidden = false;
    manual.hidden = true;
    state = 'loading';
    mount.classList.remove('ready');
    const frame = document.createElement('iframe');
    frame.title = 'I Am Robot · LIBERO';
    frame.setAttribute('aria-labelledby','instruction');
    // Bring the small tabletop scene closer while keeping the entire robot in view.
    const camera = current === 0 ? '&initialCameraPosition=0.425,0.352,1.42&initialCameraLookAt=-0.076,0.002,1.10' : r.camera;
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      doc.documentElement.classList.add('lab-view');
      const theme = doc.createElement('link');
      theme.rel = 'stylesheet';
      theme.href = new URL('../assets/v4/replay.css', location.href).href;
      doc.head.append(theme);
    });
    frame.src = base + 'assets/viser-client/index.html?playbackPath=' + encodeURIComponent('../3d/' + r.file) + camera;
    mount.replaceChildren(frame);
    const deadline = performance.now() + 12000;
    function ready() {
      if (!frame.isConnected) return;
      const doc = frame.contentDocument;
      const control = doc?.querySelector('[role=slider]');
      const canvas = doc?.querySelector('canvas[data-engine]');
      if (!control || !canvas) {
        if (performance.now() > deadline) return fallback();
        setTimeout(ready, 80);
        return;
      }
      if (reduce.matches) doc.querySelector('.tabler-icon-player-pause-filled')?.closest('button')?.click();
      canvas.addEventListener('webglcontextlost', () => { if (frame.isConnected) fallback(); });
      state = 'ready';
      slider = control;
      clockObserver.observe(slider, { attributes:true, attributeFilter:['aria-valuenow'] });
      mount.classList.add('ready');
      describe();
      update();
    }
    ready();
  }

  async function select(i) {
    current = i;
    const run = ++attempt;
    const r = replays[current];
    clockObserver.disconnect();
    slider = null;
    rows = [];
    window.drawQuestPlayer(null);
    for (const series of ['#height','#trigger']) $(series).setAttribute('d', '');
    for (const output of ['#timer','#distance','#pressure']) $(output).textContent = '—';
    $('#suite').textContent = r.task_id.split('/')[0].replace('libero_', 'LIBERO-').replace(/-(.)/, (_, c) => '-' + c.toUpperCase());
    $('#poster').src = base + r.poster;
    Array.from($('#switcher').children).forEach((b, n) => b.setAttribute('aria-pressed', i === n));
    renderScene(r);
    describe();
    try {
      const data = await fetch(base + r.operator).then(response => response.json());
      if (run === attempt) graph(data);
    } catch {
      if (run === attempt) $('#timer').textContent = t('Replay unavailable');
    }
  }
  $('#reset').addEventListener('click', () => select(current));
  function closeExamples() {
    examples.open = false;
    examples.querySelector('summary').focus({preventScroll:true});
  }
  examples.addEventListener('keydown', e => {
    if (e.key === 'Escape' && examples.open) closeExamples();
  });
  document.addEventListener('click', e => {
    if (!examples.contains(e.target)) examples.open = false;
  });
  examples.addEventListener('focusout', e => {
    if (e.relatedTarget && !examples.contains(e.relatedTarget)) examples.open = false;
  });
  compact.addEventListener('change', describe);

  async function init() {
    const data = await fetch(base + 'assets/data/replays.json').then(r => r.json());
    replays = data.replays;
    replays.forEach((r, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = '<img alt="" fetchpriority="low" src="' + base + r.poster + '"><span>' + media[i][0] + '</span>';
      button.addEventListener('click', () => {
        closeExamples();
        select(i);
        if (window.innerWidth <= 900) $('.viewport').scrollIntoView({ block:'center' });
      });
      $('#switcher').append(button);
    });
    const taskId = new URLSearchParams(location.search).get('task');
    select(Math.max(0, replays.findIndex(row => row.task_id === taskId)));
  }
  init().catch(() => {
    state = 'error'; $('#reset').hidden = true; describe();
  });
})();
