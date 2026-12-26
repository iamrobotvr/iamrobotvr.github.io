/* I Am Robot game homepage behaviour (2026-12-26). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Lazy-load looping clips; play only while visible. */
  const clips = [...document.querySelectorAll('video[data-src]')];
  const load = v => { if (!v.src) { v.src = v.dataset.src; } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) { load(v); if (!reduce) v.play().catch(() => {}); }
        else if (!v.paused) v.pause();
      }
    }, { rootMargin: '200px 0px' });
    clips.forEach(v => io.observe(v));
  } else clips.forEach(v => { load(v); });
  if (reduce) clips.forEach(v => { v.controls = true; v.removeAttribute('autoplay'); v.removeAttribute('aria-hidden'); });

  /* Mobile menu. */
  const top = document.querySelector('.top'), menu = top && top.querySelector('.menu');
  if (menu) {
    const set = open => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
    menu.addEventListener('click', () => set(!top.classList.contains('open')));
    top.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); menu.focus(); } });
    document.addEventListener('click', e => { if (!top.contains(e.target)) set(false); });
  }

  /* 2. Teaser: click to play with sound and native controls. */
  document.querySelectorAll('.player').forEach(p => {
    const v = p.querySelector('video'), b = p.querySelector('.play');
    if (!v || !b) return;
    b.addEventListener('click', () => {
      if (!v.src) v.src = v.dataset.full;
      v.muted = false; v.controls = true; p.classList.add('playing');
      v.play().catch(() => {});
    });
  });

  /* 3. Hero "Watch the trailer": scroll to the player and start it. */
  document.querySelectorAll('[data-play]').forEach(a => a.addEventListener('click', ev => {
    const sec = document.getElementById(a.dataset.play), btn = sec && sec.querySelector('.play');
    if (!btn) return;
    ev.preventDefault();
    sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    btn.click();
  }));

  /* 4. Hero: real gameplay footage drawn as a halftone dot field. */
  const cv = document.querySelector('canvas.dots');
  const src = cv && document.getElementById(cv.dataset.video);
  if (cv && src && cv.offsetWidth > 0) {  /* hidden on phones: skip the video entirely */
    const ctx = cv.getContext('2d');
    const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d', { willReadFrequently: true });
    const step = 7; let w = 0, h = 0, cols = 0, rows = 0, running = false, last = 0;
    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / step); rows = Math.ceil(h / step); tmp.width = cols; tmp.height = rows;
    };
    const draw = () => {
      if (src.readyState < 2 || !cols || !rows) return;
      // cover-fit the video into the dot grid
      const vr = src.videoWidth / src.videoHeight, cr = cols / rows;
      let sw = src.videoWidth, sh = src.videoHeight, sx = 0, sy = 0;
      if (vr > cr) { sw = sh * cr; sx = (src.videoWidth - sw) / 2; } else { sh = sw / cr; sy = (src.videoHeight - sh) / 2; }
      tctx.drawImage(src, sx, sy, sw, sh, 0, 0, cols, rows);
      const px = tctx.getImageData(0, 0, cols, rows).data;
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const dark = 1 - lum;
        const rad = Math.pow(dark, 1.4) * step * 0.6;
        if (rad < 0.6) continue;
        ctx.fillStyle = `rgba(38,36,30,${0.12 + dark * 0.45})`;
        ctx.beginPath(); ctx.arc(x * step + step / 2, y * step + step / 2, rad, 0, 6.2832); ctx.fill();
      }
    };
    const loop = t => { if (!running) return; if (t - last > 66) { draw(); last = t; } requestAnimationFrame(loop); };
    const start = () => { if (running || reduce) return; running = true; src.play().catch(() => {}); requestAnimationFrame(loop); };
    const stop = () => { running = false; src.pause(); };
    size(); addEventListener('resize', () => { size(); draw(); });
    src.addEventListener('loadeddata', () => { draw(); if (!reduce) start(); }, { once: true });
    src.src = src.dataset.src; src.load();
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(cv);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  }
})();
