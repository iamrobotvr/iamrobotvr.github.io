(() => {
  'use strict';
  const {t} = window.I18N;
  const {clip, clock, playback, load, playhead} = window.IARFilms;
  const $ = s => document.querySelector(s);
  const hero = $('.hero'), motionButton = $('[data-motion]');
  const promo = $('#platform-film'), sequence = $('#sequence-toggle');
  const scrub = $('.sequence input'), chapters = [...document.querySelectorAll('.chapters button')];
  const game = $('#game-stage'), toggle = $('#clip-toggle');
  const options = [...document.querySelectorAll('#game-selector button')];
  const loops = [...document.querySelectorAll('video[data-loop]')];
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => preferences.matches || !!navigator.connection?.saveData;
  let motion = !reduced(), lastMotion;
  const enabled = new Map([[promo,motion],[game,motion]]);
  const visible = new Set();
  let current, platform, chapter;
  const foreground = () => !document.hidden && !document.querySelector('dialog[open]');
  const playable = video => enabled.get(video) && foreground() && visible.has(video);
  function play(video) {
    if (video.paused && !video.error) video.play().catch(() => updateBar(video));
  }
  function updateBar(video) {
    if (video === promo) {
      playback(sequence, promo);
      scrub.value = promo.currentTime;
      $('.sequence .clock').textContent = clock(promo.currentTime) + ' / 0:16';
      let index = 0;
      chapters.forEach((button,i) => { if (promo.currentTime >= +button.dataset.start) index = i; });
      if (index !== chapter) {
        chapter = index;
        chapters.forEach((button,i)=>button.setAttribute('aria-pressed',index===i));
      }
    } else if (video === game) {
      playback(toggle, game);
      const end = game.duration || current?.seconds || 0;
      $('.playback-track i').style.transform = 'scaleX(' + game.currentTime/end + ')';
      $('#clip-time').textContent = clock(game.currentTime) + ' / ' + clock(end);
    }
  }
  function sync() {
    const moving = motion && foreground();
    document.body.classList.toggle('motion-off',!moving);
    hero.classList.toggle('offscreen',!visible.has(hero));
    if (!moving) $('.scene').classList.remove('looking');
    for (const video of loops) {
      const view = video.classList.contains('in-game') ? '1' : video.classList.contains('workshop') ? '2' : null;
      if (!(moving && visible.has(video) && (!view || hero.dataset.view === view))) {
        video.pause();
        continue;
      }
      if (!video.hasAttribute('src')) video.src = video.dataset.loop;
      play(video);
    }
    if (platform && playable(promo)) {
      load(promo,platform).then(ready => { if (ready && playable(promo)) play(promo); });
    } else promo.pause();
    if (current && playable(game)) {
      if (!game.hasAttribute('src')) game.src = current.url;
      play(game);
    } else game.pause();
    if (moving !== lastMotion) {
      lastMotion = moving;
      window.dispatchEvent(new CustomEvent('v4-motion',{detail:moving}));
    }
  }
  function describe() {
    const title = t(motion ? 'Pause page motion' : 'Resume page motion');
    motionButton.title = title;
    motionButton.setAttribute('aria-label',title);
    motionButton.querySelector('use').setAttribute('href',motion ? '#pause-icon' : '#play-icon');
    scrub.setAttribute('aria-label',t('Playback position'));
    $('#clip-title').textContent = current.title;
    updateBar(promo);
    updateBar(game);
  }
  function setMotion(value) {
    motion = value;
    enabled.set(game,value);
    enabled.set(promo,value);
    describe();
    sync();
  }
  motionButton.addEventListener('click',()=>setMotion(!motion));
  preferences.addEventListener('change',()=>setMotion(!reduced()));
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting && e.intersectionRatio >= (e.target === hero ? 0 : .25)) visible.add(e.target);
      else visible.delete(e.target);
    }
    sync();
  },{threshold:[0,.25]});
  [hero,...loops,promo,game].forEach(item=>observer.observe(item));
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-view']});
  const modals = new MutationObserver(sync);
  for (const dialog of document.querySelectorAll('dialog')) modals.observe(dialog,{attributes:true,attributeFilter:['open']});
  modals.observe(document.body,{childList:true});
  document.addEventListener('visibilitychange',sync);

  function select(id) {
    game.pause();
    current = clip(id);
    game.removeAttribute('src');
    game.poster = current.poster;
    game.load();
    $('#play .open-clip').dataset.watch = current.id;
    options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.slot===id));
    describe();
    sync();
  }
  for (const [index,button] of options.entries()) {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = clip(button.dataset.slot).poster;
    button.prepend(img);
    button.addEventListener('click',()=>{
      enabled.set(game,true);
      if (button.dataset.slot === current.id) {
        game.currentTime = 0;
        sync();
      } else select(button.dataset.slot);
    });
    button.addEventListener('keydown',e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = options[(index + (e.key==='ArrowRight'?1:-1) + options.length) % options.length];
      next.focus({preventScroll:true});
      next.click();
    });
  }
  game.addEventListener('ended',()=>{
    if (motion && enabled.get(game)) {
      const index = options.findIndex(b=>b.dataset.slot===current.id);
      select(options[(index+1) % options.length].dataset.slot);
    } else enabled.set(game,false);
  });
  for (const [video,button] of [[game,toggle],[promo,sequence]]) {
    for (const event of ['play','pause','timeupdate']) video.addEventListener(event,()=>updateBar(video));
    button.addEventListener('click',()=>{
      enabled.set(video,video.paused);
      sync();
    });
  }
  async function seek(position, start) {
    const target = platform;
    if (!await load(promo,target) || target !== platform) return;
    promo.currentTime = position;
    if (start) enabled.set(promo,true);
    sync();
  }
  scrub.addEventListener('input',()=>seek(scrub.valueAsNumber,false));
  chapters.forEach(b=>b.addEventListener('click',()=>seek(+b.dataset.start,true)));
  document.addEventListener('langchange',()=>{
    platform = clip('V16');
    promo.poster = platform.poster;
    const position = playhead(promo);
    if (promo.hasAttribute('src') || position > 0) load(promo,platform,position).then(sync);
    if (!current) {
      const shot = new URLSearchParams(location.search).get('shot');
      select((options.find(b=>b.dataset.slot===shot) || options[0]).dataset.slot);
    } else current = clip(current.id);
    describe();
    sync();
  });
})();
