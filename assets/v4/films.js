// The public player and the inline reels share a single list of local films.
window.IARFilms = (() => {
  'use strict';
  const { t, lang } = window.I18N;
  const byId = {
    V01: [12, 'The player’s view', 'Open the drawer and guide the object inside using hand tracking.'],
    V02: [10, 'From movement to action data', 'LIBERO #590 · Follow the recorded actions as the gripper closes.'],
    V03: [10, 'Two cameras, one grasp', 'LIBERO #590 · Main and wrist cameras, in sync.'],
    V04: [8, 'Put the mug in the microwave', 'LIBERO · #33'],
    V05: [8, 'Stack the bowls in the tray', 'LIBERO · #995'],
    V06: [8, 'Pack the grocery basket', 'LIBERO · #65'],
    V07: [6, 'Lift the pot', 'RoboEval · #469'],
    V08: [6, 'Lift the tray', 'RoboEval · #618'],
    V09: [6, 'Fold the box flaps', 'RoboEval · #822'],
    V10: [8, 'Hand controls', 'Use your hand to guide the robot gripper.'],
    V11: [8, 'Meet Coach Ducky', 'Give Ducky an energy orb.'],
    V12: [8, 'Compare scores with AI', ''],
    V13: [8, 'Customize Ducky', 'Spend in-game coins on new parts for Ducky.'],
    V14: [6, 'In-game certificate preview', ''],
    V15: [50, 'Game trailer', ''],
    V16: [16, 'Platform film', 'One task, two runs. See it as a Quest challenge and a robot training demonstration.']
  };
  function clip(id) {
    if (!Object.hasOwn(byId, id)) return null;
    const [seconds,title,description] = byId[id];
    const translated = ['V01','V02','V03','V16'].includes(id);
    const square = id >= 'V04' && id <= 'V09';
    const version = id === 'V16' ? '?v=goal1' : id === 'V12' ? '?v=score1' : '';
    const base = id === 'V16' ? 'assets/v4/v16/platform-' + lang() :
      id === 'V15' ? 'assets/video/trailer-v2' :
      'assets/v4/films/' + id.toLowerCase() + (translated ? '-' + lang() : '');
    return {
      id, seconds, title:t(title), description: square ? description + ' · ' + t('Player demonstration') + ' · ' + (id < 'V07' ? '1×' : id === 'V08' ? '0.5×' : '0.75×') : description && t(description),
      square, translated, sound:id === 'V15',
      url:base + '.mp4' + version, poster:base + (id === 'V15' ? '-poster.webp' : '.webp') + version
    };
  }

  // Local http.server lacks byte ranges. Use a temporary blob for scrubbing
  // on localhost, and keep native streaming for hosts such as GitHub Pages.
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const loads = new WeakMap();
  // A language switch can happen while the previous translation is still
  // loading. The browser reports time zero until it can seek to the cue.
  const playhead = video => loads.get(video)?.pendingPosition ?? video.currentTime;
  function release(video) {
    const job = loads.get(video);
    job?.controller.abort();
    if (job?.blob) URL.revokeObjectURL(job.blob);
    loads.delete(video);
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  function load(video, media, position = 0) {
    const active = loads.get(video);
    if (active?.url === media.url && !video.error) return active.ready;
    release(video);
    video.poster = media.poster;
    const controller = new AbortController();
    const {signal} = controller;
    const job = {url:media.url,controller,pendingPosition:position > 0 ? position : null};
    loads.set(video,job);
    job.ready = (async () => {
      try {
        if (local) {
          const response = await fetch(media.url,{signal});
          if (!response.ok) throw new Error('Missing file');
          const blob = await response.blob();
          if (signal.aborted) return false;
          job.blob = URL.createObjectURL(blob);
        }
        video.src = job.blob || media.url;
        if (position > 0) video.addEventListener('loadedmetadata', () => {
          video.currentTime = Math.min(position, video.duration);
          job.pendingPosition = null;
        },{once:true,signal});
        video.preload = 'auto';
        return true;
      } catch {
        if (!signal.aborted) {
          loads.delete(video);
          video.dispatchEvent(new Event('error'));
        }
        return false;
      }
    })();
    return job.ready;
  }
  const clock = x => '0:' + String(Math.floor(x || 0)).padStart(2,'0');
  const label = (b,s) => { b.setAttribute('aria-label',s); b.title=s; };
  function playback(button,video) {
    label(button,t(video.paused ? 'Play clip' : 'Pause clip'));
    button.querySelector('use').setAttribute('href',video.paused ? '#play-icon' : '#pause-icon');
  }

  const dialog = document.getElementById('cinema');
  const $ = selector => dialog.querySelector(selector);
  const video = $('video'), seek = $('input'), pause = $('.pause'), full = $('.full');
  const language = $('.film-language'), info = $('.film-info'), request = $('a');
  let current = null, resume = false;
  function progress() {
    const duration = video.duration || current?.seconds || 0;
    seek.max = duration;
    seek.value = video.currentTime;
    $('.clock').textContent = clock(video.currentTime) + ' / ' + clock(duration);
  }
  function describe() {
    $('#film-title').textContent = current.title;
    label($('.close'),t('Close'));
    label(full,t('Full screen'));
    label(seek,t('Playback position'));
    language.hidden = !current.translated;
    language.textContent = lang() === 'zh' ? 'EN' : '中文';
    label(language,lang() === 'zh' ? 'Switch to English' : '切换到中文');
    $('.film-error').textContent = t('Unable to play this clip. Please close it and try again.');
    info.hidden = !current.description;
    $('.film-info p').textContent = current.description;
    request.hidden = !current.square;
    request.textContent = t('Request data for a similar task') + ' ↗';
    request.dataset.task = current.title;
    playback(pause,video);
    progress();
  }
  function play() {
    if (dialog.open && video.hasAttribute('src')) video.play().catch(()=>playback(pause,video));
  }
  async function present(media, position, auto) {
    current = media;
    dialog.classList.toggle('square', !!media.square);
    dialog.dataset.current = media.id;
    $('.film-error').hidden = true;
    $('.transport').hidden = !!media.sound;
    video.controls = !!media.sound;
    video.muted = video.defaultMuted = video.loop = !media.sound;
    describe();
    if (!await load(video,media,position) || current !== media || !dialog.open) return;
    if (auto && !document.hidden) play();
    else resume = auto;
  }
  function watch(source,position = 0) {
    const media = typeof source === 'string' ? clip(source) : source;
    if (!media || dialog.open) return;
    dialog.showModal();
    // Deep links to the trailer must wait for the viewer to opt in to audio.
    present(media,position,!media.sound || navigator.userActivation?.isActive);
  }
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-watch]');
    if (!trigger) return;
    const inline = trigger.closest('.screen')?.querySelector('video');
    watch(trigger.dataset.watch,inline ? playhead(inline) : 0);
  });
  $('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{
    release(video);
    current = null;
    resume = false;
    const url = new URL(location.href);
    if (url.searchParams.has('shot')) {
      url.searchParams.delete('shot');
      history.replaceState(null,'',url);
    }
  });
  function toggle() {
    if (video.paused) play();
    else video.pause();
  }
  video.addEventListener('error',()=>{ if(dialog.open) $('.film-error').hidden=false; });
  video.addEventListener('click',()=>{if(!video.controls)toggle()});
  pause.addEventListener('click',toggle);
  for(const event of ['play','pause']) video.addEventListener(event,()=>playback(pause,video));
  for(const event of ['timeupdate','durationchange']) video.addEventListener(event,progress);
  seek.addEventListener('input',()=>{ if(video.readyState)video.currentTime=seek.valueAsNumber; });
  full.hidden = !(document.fullscreenEnabled || video.webkitEnterFullscreen);
  full.addEventListener('click', async () => {
    video.controls = true;
    try {
      if (document.fullscreenEnabled) await video.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch { video.controls = false; }
  });
  function restoreControls(){ video.controls = !!current?.sound || document.fullscreenElement===video; }
  video.addEventListener('fullscreenchange',restoreControls);
  video.addEventListener('webkitendfullscreen',restoreControls);
  language.addEventListener('click',()=>I18N.set(lang()==='zh'?'en':'zh'));
  document.addEventListener('langchange',()=>{
    if (dialog.open && current?.translated) present(clip(current.id),playhead(video),!video.paused);
  });
  // A task request can open on top of a replay. Keep playback suspended
  // until the replay is the active dialog again.
  function syncForeground() {
    if (!dialog.open) return;
    if (document.hidden || document.querySelector('#task-brief[open]')) {
      resume ||= !video.paused;
      video.pause();
    } else if (resume) { resume = false; play(); }
  }
  document.addEventListener('visibilitychange',syncForeground);
  new MutationObserver(syncForeground).observe(document.body,{childList:true});
  return {clip,watch,clock,load,playback,playhead};
})();
