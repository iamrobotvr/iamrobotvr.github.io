// LIBERO episode 590. The action channels and grip signal are recorded.
// The arm is a schematic driven by these signals, not a reconstruction of joint poses.
(() => {
  'use strict';
  const host = document.getElementById('training');
  if (!host) return;
  const asset = path => new URL('../' + path, document.currentScript.src).href;
  const sample = asset('data/hero-episode.json');
  const {t} = window.I18N;
  Object.assign(window.I18N_ZH.strings, {
    'VR demonstration': 'VR 示范',
    'Training sample': '训练样本',
    'Gripper motion': '夹爪运动图',
    'Camera still': '相机静帧',
    'Robot state': '机器人状态',
    'Joints and fingers': '关节与夹指',
    'Gripper': '夹爪',
    'Open grip': '张开',
    'Closed grip': '闭合',
    'Recorded actions': '实测动作',
    'Pause demonstration': '暂停示范',
    'Play demonstration': '播放示范',
    'Motion paused sitewide': '已暂停全站动画',
    'Explore recorded actions by frame': '拖动查看每一帧动作',
    'Open sample data': '查看示范样本'
  });
  const axes = ['x','y','z'];
  const colors = ['#87b5ff','#ffbb79','#83f6d0'];
  host.innerHTML = `
    <div class="tr-head">
      <span><b data-tr="VR demonstration"></b><em>20 Hz</em></span>
      <i></i>
      <span>LeRobot v3 <b data-tr="Training sample"></b></span>
    </div>
    <div class="tr-scene">
      <div class="tr-model">
        <svg viewBox="0 0 396 242" aria-hidden="true">
          <defs>
            <linearGradient id="tr-ceramic" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="#fbffff"/><stop offset=".25" stop-color="#d8edff"/>
              <stop offset=".72" stop-color="#95a6bf"/><stop offset="1" stop-color="#536380"/>
            </linearGradient>
            <linearGradient id="tr-pillar">
              <stop stop-color="#536580"/><stop offset=".38" stop-color="white"/>
              <stop offset=".76" stop-color="#bbcfeb"/><stop offset="1" stop-color="#6a7e96"/>
            </linearGradient>
            <linearGradient id="tr-glass">
              <stop stop-color="#154c4e"/><stop offset=".3" stop-color="#7bdec0"/>
              <stop offset=".54" stop-color="#28756b"/><stop offset="1" stop-color="#153c40"/>
            </linearGradient>
            <radialGradient id="tr-focus">
              <stop stop-color="#65fcd9" stop-opacity=".34"/><stop offset="1" stop-color="#65fcd9" stop-opacity="0"/>
            </radialGradient>
            <g id="tr-axis">
              <circle r="22" fill="#0d1c2a"/><circle r="20" fill="url(#tr-ceramic)"/>
              <circle r="14" fill="#21354a" stroke="#73869e" stroke-width="2"/>
              <circle r="10" fill="#101e2f" stroke="#7efad6" stroke-width="1.5"/>
              <circle r="4" fill="#42546a"/>
            </g>
          </defs>
          <g stroke="#294055" stroke-width=".9">
            ${[182,190,202,219,241].map(y => `<path d="M0 ${y}H396"/>`).join('')}
            ${Array.from({length:15},(_,i) => `<path d="M${198+30*(i-7)} 182l${18*(i-7)} 59"/>`).join('')}
          </g>
          <ellipse cx="79" cy="213" rx="72" ry="12" fill="#050c18" opacity=".58"/>
          <path d="M35 208l5-21h78l5 21q-44 15-88 0" fill="url(#tr-pillar)"/>
          <path d="M40 188q39 9 78 0M36 207q43 13 86 0" stroke="#16253a" stroke-width="5"/>
          <path d="M38 201q41 12 82 0" stroke="#7dffce" stroke-width="3"/>
          <path d="M51 186v-14a28 28 0 0 1 56 0v14q-28 7-56 0" fill="url(#tr-pillar)"/>
          <path id="tr-path" stroke="#71e5c9" opacity=".52" stroke-width="2" stroke-dasharray="3 6"/>
          <path id="tr-trail" stroke="#7dffce" stroke-width="3"/>
          <g id="tr-target">
            <ellipse cy="34" rx="20" ry="4" fill="#06131f" opacity=".6"/>
            <path d="M-5 -17h10V-5Q12 3 12 9v21q-12 6-24 0V9Q-12 3-5-5Z" fill="url(#tr-glass)" stroke="#83e2cb"/>
            <rect x="-5" y="-20" width="10" height="5" rx="2" fill="#ffbb79"/>
            <path d="M-11 12Q0 15 11 12V24Q0 27-11 24Z" fill="#dcf7d6"/>
          </g>
          <g id="tr-upper">
            <path d="M0-22Q30-24 80-16L132-21v42L38 17 0 22Z" fill="url(#tr-ceramic)"/>
            <path d="M34-17L56-16 54 17 32 18Z" fill="#273a52"/>
            <path d="M38-18L36 17" stroke="#7cf7d4" stroke-width="3"/>
            <path d="M69-4H90" stroke="#466079" stroke-width="4"/>
          </g>
          <g id="tr-lower">
            <path d="M0-19L49-15 130-17 148-13V16L57 13 0 19Z" fill="url(#tr-ceramic)"/>
            <path d="M64-15L74-15 73 14H63ZM124-17H130V15H124Z" fill="#182c42"/>
            <path d="M91-8H113" stroke="#fff" stroke-width="2"/>
          </g>
          <use href="#tr-axis" x="79" y="169"/>
          <use id="tr-elbow" href="#tr-axis"/>
          <g id="tr-wrist">
            <circle r="50" fill="url(#tr-focus)"/>
            <path d="M-26-25L0-16" stroke="#253c50" stroke-width="23"/>
            <path d="M-26-27L0-18" stroke="url(#tr-ceramic)" stroke-width="15"/>
            <use href="#tr-axis" transform="translate(-26 -25) scale(.7)"/>
            <g id="tr-jaws" stroke="#c2d6eb" stroke-width="5" stroke-linejoin="round">
              <path d="M0-16H-17V5h5M0-16H17V5h-5"/>
            </g>
            <rect x="-21" y="-27" width="42" height="14" rx="5" fill="url(#tr-ceramic)"/>
            <rect x="-11" y="-23" width="22" height="6" rx="2" fill="#193147"/>
            <rect x="-7" y="-21" width="14" height="2" fill="#82ffcb"/>
          </g>
        </svg>
        <small data-tr="Gripper motion"></small>
      </div>
      <div class="tr-values">
        <div class="tr-camera">
          <img src="${asset('product/hero-robot.webp')}" alt="" loading="lazy">
          <small data-tr="Camera still"></small>
        </div>
        <div><span data-tr="Robot state"></span><strong data-tr="Joints and fingers"></strong></div>
        <div><span data-tr="Gripper"></span><strong id="tr-grip"></strong></div>
      </div>
    </div>
    <div class="tr-series">
      <div class="tr-values-head"><b data-tr="Recorded actions"></b>
        ${axes.map((axis,i) => `<span style="color:${colors[i]}">Δ${axis} <b id="tr-${axis}"></b></span>`).join('')}
      </div>
      <div class="tr-timeline">
        <svg viewBox="0 0 600 72" preserveAspectRatio="none" aria-hidden="true">
          <g id="tr-traces"></g>
          <rect id="tr-shade" width="600" height="72" fill="#0d1a2b" opacity=".68"/>
          <path id="tr-needle" d="M0 0V72" stroke="#d8f8ff" stroke-width="1.5"/>
        </svg>
        <input id="tr-frame" type="range" min="0" step="1" value="0"/>
      </div>
      <div class="tr-controls">
        <button type="button" id="tr-toggle"></button>
        <span id="tr-counter"></span>
        <span id="tr-source"></span>
      </div>
    </div>`;
  const $ = selector => host.querySelector(selector);
  const btn = $('#tr-toggle');
  const range = $('#tr-frame');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, playing = !reduced.matches, enabled = true;
  let episode, positions, frame = -1, raf = 0, elapsed = 0, previous, lastGrip;

  // Project integrated action inputs onto a diagram; these are not measured positions.
  function trajectory(actions) {
    let x = 0, y = 0, z = 0;
    return actions.map(([dx,dy,dz]) => {
      x += dx; y += dy; z += dz;
      return [212 + 19*(x + .18*y), 80 - 19*z];
    });
  }
  function pose(i) {
    const [x,y] = positions[i];
    // Planar inverse kinematics for the two fixed-length illustrated links.
    const dx = x - 26 - 79, dy = y - 25 - 169, d = Math.hypot(dx,dy);
    const a = (132**2 - 148**2 + d*d)/(2*d);
    const b = Math.sqrt(Math.max(0,132**2 - a*a));
    const ex = (a*dx + b*dy)/d, ey = (a*dy - b*dx)/d;
    const angle = (x,y) => Math.atan2(y,x) * 180/Math.PI;
    const move = (id,transform) => $(id).setAttribute('transform',transform);
    move('#tr-upper',`translate(79 169) rotate(${angle(ex,ey)})`);
    move('#tr-elbow',`translate(${ex+79} ${ey+169})`);
    move('#tr-lower',`translate(${ex+79} ${ey+169}) rotate(${angle(dx-ex,dy-ey)})`);
    move('#tr-wrist',`translate(${x} ${y})`);
    const closed = episode.closed[i];
    move('#tr-jaws',`scale(${closed ? .55 : 1} 1)`);
    const [bx,by] = closed ? positions[i] : positions[episode.closed.indexOf(true)];
    move('#tr-target',`translate(${bx} ${by})`);
    $('#tr-trail').setAttribute('d','M' + positions.slice(0,i+1).join(' L'));
    if (lastGrip !== closed) $('#tr-grip').textContent = t(closed ? 'Closed grip' : 'Open grip');
    lastGrip = closed;
  }
  function draw(i) {
    if (i === frame) return;
    frame = i;
    pose(i);
    range.value = i;
    $('#tr-counter').textContent = String(i+1).padStart(2,'0') + ' / ' + episode.frames;
    axes.forEach((axis,k) => {
      const v = episode.action[i][k];
      $('#tr-'+axis).textContent = (v < 0 ? '−' : '+') + Math.abs(v).toFixed(3);
    });
    const x = 600*i/(episode.frames-1);
    $('#tr-shade').setAttribute('x',x);
    $('#tr-needle').setAttribute('transform','translate(' + x + ' 0)');
  }
  function animate(now) {
    elapsed += previous ? Math.min(200,now-previous) : 0;
    previous = now;
    draw(Math.floor(elapsed*episode.hz/1000) % episode.frames);
    raf = requestAnimationFrame(animate);
  }
  function sync() {
    const run = enabled && playing;
    const label = t(!enabled ? 'Motion paused sitewide' : run ? 'Pause demonstration' : 'Play demonstration');
    btn.setAttribute('aria-label',label);
    btn.title = label;
    btn.disabled = !enabled;
    btn.dataset.running = String(run);
    if (run && visible && episode && !document.hidden) {
      if (!raf) raf = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(raf);
      previous = raf = 0;
    }
  }
  function translate() {
    host.querySelectorAll('[data-tr]').forEach(el => { el.textContent = t(el.dataset.tr); });
    range.setAttribute('aria-label',t('Explore recorded actions by frame'));
    if (episode) $('#tr-grip').textContent = t(lastGrip ? 'Closed grip' : 'Open grip');
    sync();
  }
  btn.addEventListener('click', () => { playing = !playing; sync(); });
  range.addEventListener('input', () => {
    if (!episode) return;
    playing = false;
    sync();
    elapsed = Number(range.value)*1000/episode.hz;
    draw(Number(range.value));
  });
  window.addEventListener('v4-motion', e => { enabled = e.detail; sync(); });
  reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
  document.addEventListener('langchange', translate);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(host);
  } else visible = true;
  translate();
  fetch(sample).then(response => response.json()).then(data => {
    episode = data;
    positions = trajectory(data.action);
    range.max = data.frames - 1;
    $('#tr-source').textContent = `LIBERO #${data.episode} · ${data.speed}×`;
    $('#tr-path').setAttribute('d','M' + positions.join(' L'));
    $('#tr-traces').innerHTML = colors.map((color,k) => {
      const points = data.action.map((v,i) => [600*i/(data.frames-1),36-34*v[k]]);
      return `<path stroke="${color}" d="M${points.join(' L')}"/>`;
    }).join('');
    // Start at the grasp for the still illustration, otherwise play from frame one.
    const start = playing && enabled ? 0 : data.closed.indexOf(true);
    elapsed = start*1000/data.hz;
    draw(start);
    host.classList.add('tr-ready');
    sync();
  }).catch(() => {
    const link = document.createElement('a');
    link.href = 'data/?lang=' + I18N.lang() + '#samples';
    link.dataset.tr = 'Open sample data';
    link.textContent = t('Open sample data');
    host.replaceChildren(link);
  });
})();
