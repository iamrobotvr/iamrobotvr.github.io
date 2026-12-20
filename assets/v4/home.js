(() => {
  'use strict';
  const { t } = window.I18N;
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu');
  const nav = $('#navigation');
  const choices = {
    libero: ['V04', 'V05', 'V06'],
    roboeval: ['V07', 'V08', 'V09']
  };
  $('#language').append(I18N.button());

  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    toggleMenu(open);
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.header')) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', () => toggleMenu(false));

  // The player and miniature leaderboard are illustrations. The scoreboard and workshop use local Quest store clips.
  const hero = $('.hero');
  const copy = $('#story-copy');
  const views = [
    ['I Am Robot · VR training platform', 'You compete.', 'Robots learn.',
      'I Am Robot turns your robot task into a Quest challenge. Medals and rankings give players a reason to try again. Your team can train on successful demonstrations from the research build.', 'See the scores'],
    ['Global leaderboard · Gameplay', 'One more try.', 'Can you beat AI?',
      'Compare your score with AI and players around the world. A spot higher on the leaderboard gives you a goal for the next round.', 'Visit the workshop'],
    ['Ducky’s workshop · Gameplay', 'Earn coins.', 'Style Ducky.',
      'Spend the coins you earn in the game on parts for Ducky. Try a new look in the workshop, then head back for another round.', 'How it works']
  ];
  const lens = $('#reveal');
  const scene = $('.scene');
  const peek = $('.peek');
  const canPeek = matchMedia('(min-width: 941px) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  const selectors = Array.from(document.querySelectorAll('.directions button'));
  let current = 0;
  const fields = [$('.intro .eyebrow span'), ...document.querySelectorAll('#headline span'), $('.lead'), $('#lens-hint')];
  copy.setAttribute('data-i18n-skip', '');
  $('#lens-hint').setAttribute('data-i18n-skip', '');
  function setView(index) {
    const prev = current;
    current = (index + views.length) % views.length;
    hero.dataset.view = current;
    scene.classList.remove('looking');
    peek.replaceChildren();
    if (current < 2) {
      const poster = new Image();
      poster.alt = '';
      poster.className = current === 0 ? 'in-game' : 'workshop';
      poster.src = scene.querySelector('.' + poster.className).poster;
      peek.append(poster);
    }
    selectors.forEach((el,i) => el.setAttribute('aria-pressed', current === i));
    fields.forEach((el,i) => { el.textContent = t(views[current][i]); });
    if (prev !== current && !document.body.classList.contains('motion-off')) {
      copy.animate([{opacity:0, transform:'translateY(12px)'},{opacity:1, transform:'none'}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  }
  selectors.forEach((button,i) => {
    button.addEventListener('click', () => setView(i));
    button.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      setView(i + (e.key === 'ArrowRight' ? 1 : -1));
      selectors[current].focus({preventScroll:true});
    });
  });
  lens.addEventListener('click', () => {
    if (current === 2) location.hash = 'platform';
    else setView(current + 1);
  });
  // Preview the next still in a circular window, away from the interactive controls.
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !canPeek.matches || current === 2 || document.body.classList.contains('motion-off')) return;
    const bounds = scene.getBoundingClientRect();
    const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
    const inside = !event.target.closest('button,a') && x > bounds.width * .54 && y > bounds.height * .17 && y < bounds.height * .71;
    scene.classList.toggle('looking', inside);
    if (!inside) return;
    scene.style.setProperty('--px', x + 'px');
    scene.style.setProperty('--py', y + 'px');
  });
  hero.addEventListener('pointerleave', () => scene.classList.remove('looking'));
  hero.addEventListener('click', event => {
    if (scene.classList.contains('looking') && !event.target.closest('button, a')) setView(current + 1);
  });
  let touch;
  hero.addEventListener('touchstart', e => { touch = e.touches[0]; }, {passive:true});
  hero.addEventListener('touchend', e => {
    if (!touch || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX, dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) setView(current + (dx < 0 ? 1 : -1));
    touch = null;
  }, {passive:true});
  document.addEventListener('langchange', () => setView(current));


  const { clip, watch } = window.IARFilms;
  function addPreview(id, container) {
    const item = document.createElement('button');
    item.type = 'button';
    item.dataset.watch = id;
    item.setAttribute('aria-haspopup','dialog');
    item.setAttribute('data-i18n-skip','');
    item.innerHTML = `
      <span class="thumb">
        <img alt="" loading="lazy"><span></span>
        <svg aria-hidden="true"><use href="#play-icon"/></svg>
      </span>
      <span class="task-name"></span>`;
    function update() {
      const media = clip(id);
      item.querySelector('.thumb img').src = media.poster;
      item.querySelector('.thumb span').textContent = '0:' + String(media.seconds).padStart(2,'0');
      item.querySelector('.task-name').textContent = media.title;
    }
    document.addEventListener('langchange',update);
    container.append(item);
    return item;
  }
  const examples = $('#examples');
  for (const id of ['V01','V02','V03']) addPreview(id, $('#recordings'));
  for (const id of Object.values(choices).flat()) addPreview(id,examples);
  const tabs = [...document.querySelectorAll('[data-dataset]')];
  const hub = $('#hub');
  hub.setAttribute('data-i18n-skip','');
  function chooseDataset(dataset) {
    tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.dataset === dataset));
    hub.href = 'https://huggingface.co/datasets/RoboTrainerXR/iamrobot-' + dataset + '-vr';
    hub.querySelector('span').textContent = t(dataset === 'libero' ?
      'Get LIBERO on Hugging Face' : 'Get RoboEval on Hugging Face');
    for (const item of examples.children) item.hidden = !choices[dataset].includes(item.dataset.watch);
  }
  tabs.forEach(tab => tab.addEventListener('click', () => chooseDataset(tab.dataset.dataset)));
  document.addEventListener('langchange', () => {
    chooseDataset(tabs.find(tab => tab.getAttribute('aria-pressed') === 'true').dataset.dataset);
    const lang = I18N.lang();
    for (const link of document.querySelectorAll('a[href^="data/"],a[href^="press/"],a[href^="download/"]')) {
      // The translated FAQ includes its own localized link in the sentence.
      if (link.closest('#faq')) continue;
      const [path,hash] = link.getAttribute('href').split('#');
      link.setAttribute('href',path.split('?')[0] + '?lang=' + lang + (hash ? '#' + hash : ''));
    }
    $('#open-replay').href = 'lab/?lang=' + lang;
    $('#request a').dataset.task = t('Place a bottle upright on a cabinet.');
    const description = $('meta[name="description"]');
    description.content = lang === 'zh'
      ? 'I Am Robot 把企业任务做成 Quest 挑战，鼓励玩家争奖牌、冲排名。机器人团队用研究版的示范训练模型。'
      : 'I Am Robot turns robotics tasks into Quest challenges. Players compete for medals and rankings. Robot teams train on demonstrations recorded in the research build.';
    const url = new URL(location.href);
    if (url.searchParams.has('lang') && url.searchParams.get('lang') !== lang) {
      url.searchParams.set('lang',lang);
      history.replaceState(null,'',url);
    }
  });
  // Incoming bookmarks and the navigation on older research pages.
  const sections = new Map([
    ['#showcase','play'], ['#game','play'], ['#why','platform'], ['#how','platform'],
    ['#network','platform'], ['#explainer','platform'], ['#glance','data'], ['#labs','data'],
    ['#missions','data'], ['#research','results'], ['#progress','results']
  ]);
  function route() {
    if ($('dialog[open]')) return;
    const section = sections.get(location.hash);
    if (section) document.getElementById(section).scrollIntoView({behavior:'instant'});
    const id = new URLSearchParams(location.search).get('shot');
    if (location.hash === '#request') $('#request a').click();
    else if (location.hash === '#tasks') {
      $('#data').scrollIntoView({behavior:'instant'});
      $('#open-catalog').click();
    } else if (clip(id)) {
      const dataset = Object.keys(choices).find(key => choices[key].includes(id));
      if (dataset) chooseDataset(dataset);
      const target = $(`#platform [data-watch="${id}"], .examples [data-watch="${id}"], #play [data-watch="${id}"], [data-slot="${id}"]`);
      target?.scrollIntoView({ block:'center', behavior:'instant' });
      target?.focus({ preventScroll:true });
      watch(id);
    }
  }
  document.addEventListener('DOMContentLoaded',route,{once:true});
  window.addEventListener('hashchange',route);
})();
