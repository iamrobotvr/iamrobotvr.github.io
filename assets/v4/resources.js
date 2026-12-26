(() => {
  'use strict';
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  header.innerHTML = `
    <a class="res-skip" href="#main">Skip to content</a>
    <div class="wrap res-bar">
      <a class="res-brand" href="../" data-i18n-skip>
        <img src="../assets/brand/icon-64.png" alt="" width="38" height="38">
        <img src="../assets/brand/wordmark-ink.png" alt="I Am Robot" width="165" height="15">
      </a>
      <nav id="res-nav" aria-label="Main">
        <a href="../">Game</a>
        <a href="../tasks/">Task library</a>
        <a href="../research/robojackvr/">Research</a>
        <a href="../data/" data-page="data">Data</a>
        <a href="../press/" data-page="press">Media kit</a>
        <a href="../download/" data-page="download" class="res-cta">Play on Quest</a>
      </nav>
      <div class="res-controls">
        <div id="res-language" data-i18n-skip></div>
        <button type="button" id="res-menu" aria-label="Menu" aria-controls="res-nav" aria-expanded="false"></button>
      </div>
    </div>`;
  footer.innerHTML = `
    <div class="wrap res-bar">
      <span data-i18n-skip>© CosmicFlow Technology</span>
      <a href="mailto:hi@cosmicflow.world" data-i18n-skip>hi@cosmicflow.world</a>
      <a href="../data/" data-page="data">Data</a>
      <a href="../press/" data-page="press">Media kit</a>
      <a href="../download/" data-page="download">Quest demo</a>
      <a href="#top" aria-label="Back to top">↑</a>
    </div>`;
  header.querySelector('#res-language').append(I18N.button());
  const menu = header.querySelector('#res-menu');
  const nav = header.querySelector('#res-nav');
  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    if (open) nav.querySelector('a').focus({preventScroll: true});
  }
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); }
  });
  matchMedia('(min-width: 921px)').addEventListener('change', () => toggle(false));
  document.querySelectorAll('.res-bar a[data-page]').forEach(link => {
    if (link.dataset.page === document.body.dataset.page) link.setAttribute('aria-current', 'page');
  });

  // Keep the current language when following internal links, including in a new tab.
  function localize() {
    for (const link of document.querySelectorAll('a[href^="../"]')) {
      const path = link.getAttribute('href').split(/[?#]/)[0];
      if (/^\.\.\/(?:(?:data|press|download)\/)?$/.test(path)) {
        const query = new URLSearchParams(link.search);
        query.set('lang', I18N.lang());
        link.setAttribute('href', path + '?' + query + link.hash);
      }
    }
    for (const link of document.querySelectorAll('a[data-film]')) {
      link.setAttribute('href', `../assets/v4/films/${link.dataset.film}-${I18N.lang()}.mp4`);
    }
    for (const poster of document.querySelectorAll('img[data-localized-poster]')) {
      const src = poster.getAttribute('src');
      poster.setAttribute('src', src.replace(/-(en|zh)\.webp$/, '-' + I18N.lang() + '.webp'));
    }
    const meta = document.querySelector('meta[name="description"][data-zh]');
    if (meta) {
      meta.dataset.en ||= meta.content;
      meta.content = I18N.lang() === 'zh' ? meta.dataset.zh : meta.dataset.en;
    }
  }
  document.addEventListener('langchange', () => {
    localize();
    const url = new URL(location.href);
    if (url.searchParams.has('lang') && url.searchParams.get('lang') !== I18N.lang()) {
      url.searchParams.set('lang',I18N.lang());
      history.replaceState(null,'',url);
    }
  });

  // Keep existing links to the install checksum and Python example usable.
  function revealSection() {
    const target = location.hash === '#qs' ? 'quickstart' :
      ['#sha','#zip-hash'].includes(location.hash) ? 'zip-hash' : null;
    const element = target && document.getElementById(target);
    if (!element) return;
    const details = element.closest('details');
    if (details) details.open = true;
    element.scrollIntoView({block:'center',behavior:'instant'});
  }
  window.addEventListener('hashchange',revealSection);
  document.addEventListener('DOMContentLoaded',revealSection);

  document.querySelectorAll('button[data-copy]').forEach(button => {
    const text = document.getElementById(button.dataset.copy);
    const label = button.textContent;
    let timer;
    button.setAttribute('data-i18n-skip', '');
    button.setAttribute('aria-live', 'polite');
    const reset = () => { button.textContent = I18N.t(label); };
    document.addEventListener('langchange', reset);
    reset();
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(text.innerText.trim());
        button.textContent = I18N.t('Copied');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(text);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        button.textContent = I18N.t('Selected. Copy manually.');
      }
      timer = setTimeout(reset, 2600);
    });
  });

  // Data films play in place instead of leaving the page.
  for (const view of document.querySelectorAll('a.demo-view[data-film]')) {
    view.addEventListener('click', e => {
      e.preventDefault();
      const v = document.createElement('video');
      v.src = view.getAttribute('href'); v.controls = true; v.autoplay = true; v.playsInline = true;
      v.style.cssText = 'display:block;width:100%;height:auto';
      const box = document.createElement('div'); box.className = 'demo-view'; box.append(v);
      view.replaceWith(box); v.play().catch(() => {});
    });
  }
})();
