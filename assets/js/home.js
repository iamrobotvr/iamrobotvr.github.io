(function () {
  'use strict';
  var I = window.IAR;

  /* click-to-play: our own copy of each video (YouTube is blocked in mainland China).
     Subtitles follow the page language; a YouTube link stays as an alternative. */
  document.querySelectorAll('.media-card[data-video]').forEach(function (card) {
    var btn = card.querySelector('.play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var v = document.createElement('video');
      v.className = 'media-fill'; v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
      v.src = I.ROOT + card.dataset.video;
      if (card.dataset.poster) v.poster = I.ROOT + card.dataset.poster;
      v.setAttribute('aria-label', card.dataset.title || 'Video');
      if (card.dataset.captions) {
        [['en', 'English'], ['zh', '中文']].forEach(function (l) {
          var t = document.createElement('track');
          t.kind = 'subtitles'; t.srclang = l[0]; t.label = l[1]; t.src = I.ROOT + card.dataset.captions + '.' + l[0] + '.vtt';
          v.appendChild(t);
        });
        var pick = function () {
          var lang = window.I18N ? window.I18N.lang() : 'en';
          for (var i = 0; i < v.textTracks.length; i++) v.textTracks[i].mode = v.textTracks[i].language === lang ? 'showing' : 'hidden';
        };
        v.addEventListener('loadedmetadata', pick);
        document.addEventListener('langchange', pick);
      }
      var yt = null;
      if (card.dataset.yt) {
        yt = document.createElement('a');
        yt.className = 'yt-alt'; yt.href = 'https://www.youtube.com/watch?v=' + card.dataset.yt; yt.target = '_blank'; yt.rel = 'noopener';
        yt.textContent = 'YouTube ↗';
      }
      if (card.classList.contains('split')) { openModal(card, v, yt, btn); return; }
      card.innerHTML = '';
      card.appendChild(v);
      if (yt) card.appendChild(yt);
      card.classList.add('playing');
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus();
    });
  });

  /* the hero card holds the interactive comparison, so its trailer plays in an overlay and the card stays as it was */
  function openModal(card, v, yt, opener) {
    var bg = card.querySelectorAll('video');
    var was = [];
    bg.forEach(function (x) { was.push(!x.paused); x.pause(); });
    var m = document.createElement('div');
    m.className = 'vmodal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', card.dataset.title || 'Video');
    var box = document.createElement('div'); box.className = 'vmodal-box';
    var close = document.createElement('button'); close.type = 'button'; close.className = 'vmodal-close'; close.textContent = 'Close ✕';
    box.appendChild(v); box.appendChild(close); if (yt) box.appendChild(yt);
    m.appendChild(box); document.body.appendChild(m);
    document.body.style.overflow = 'hidden';
    function shut() {
      v.pause(); m.remove(); document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      bg.forEach(function (x, i) { if (was[i]) { var p = x.play(); if (p && p.catch) p.catch(function () {}); } });
      if (opener) opener.focus({ preventScroll: true });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); shut(); return; }
      if (e.key !== 'Tab') return;
      var f = [v, close].concat(yt ? [yt] : []), i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
    close.addEventListener('click', shut);
    m.addEventListener('click', function (e) { if (e.target === m) shut(); });
    v.addEventListener('ended', shut);
    document.addEventListener('keydown', onKey);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    v.focus();
  }

  /* feature tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#ftabs [role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === 'Home') n = tabs[0];
      else if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  /* store clips in the player section: load and play only while on screen */
  var clips = document.querySelectorAll('.gf-media video[data-src]');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function arm(v) { if (!v.src) v.src = I.ROOT + v.dataset.src; }
  if (still) {
    clips.forEach(function (v) { v.controls = true; v.preload = 'none'; v.addEventListener('play', function () { arm(v); }, { once: true }); arm(v); });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { arm(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '120px 0px', threshold: 0.25 });
    clips.forEach(function (v) { io.observe(v); });
  } else {
    clips.forEach(function (v) { arm(v); v.autoplay = true; });
  }

  /* hero loop: pause control; start paused under reduced motion */
  var hv = document.querySelector('#trailer video'), lt = document.querySelector('#trailer .loop-toggle');
  function setLoop(play) {
    if (!hv) return;
    if (play) { var p = hv.play(); if (p && p.catch) p.catch(function () {}); } else hv.pause();
    if (lt) { lt.setAttribute('aria-pressed', play ? 'false' : 'true'); lt.setAttribute('aria-label', play ? 'Pause gameplay video' : 'Play gameplay video'); lt.classList.toggle('paused', !play); }
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (hv) hv.removeAttribute('autoplay'); setLoop(false); }
  if (lt) lt.addEventListener('click', function () { setLoop(hv.paused); });

  Promise.all([I.load('tasks'), I.load('results')]).then(function (d) {
    var tasks = d[0].tasks, res = d[1];

    /* video wall in the "for teams" card: columns duplicated for a seamless vertical loop */
    var pick = tasks.filter(function (t, i) { return i % 3 === 0 || t.suite === 'roboeval'; });
    var n = 4;
    var cols = []; for (var c = 0; c < n; c++) cols.push([]);
    pick.forEach(function (t, i) { cols[i % n].push(t); });
    var mosaic = document.getElementById('mosaic');
    if (mosaic) mosaic.innerHTML = cols.map(function (c) {
      var tiles = c.slice(0, 6).map(function (t) {
        return '<div class="tile"><img src="' + I.ROOT + 'assets/posters/' + t.id + '.jpg" alt="" loading="lazy" width="256" height="256"></div>';
      }).join('');
      return '<div class="mosaic-col">' + tiles + tiles + '</div>';
    }).join('');

    if (document.getElementById('board')) I.leaderboard(document.getElementById('board'), res);
  }).catch(function (e) {
    console.error(e);
    var b = document.getElementById('board'); if (b) b.innerHTML = '<p class="empty">The results chart could not be loaded. See the <a href="' + I.ROOT + 'results/">results page</a> or the <a href="https://arxiv.org/abs/2611.33731">preprint</a>.</p>';
  });
})();
/* 2026-12-17: lazy-play the illustrated loop behind the contact call to action */
(function () { var v = document.querySelector('.cta-video'); if (v && window.IAR) IAR.lazyVideo(v); })();
/* 2026-12-17 v3: hero video source by orientation, trailer button, reveal on scroll */
(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hv = document.querySelector('.v3-hero-bg');
  if (hv && !reduced) {
    var narrow = window.matchMedia('(max-width: 760px)').matches;
    hv.src = narrow ? hv.getAttribute('data-portrait') : hv.getAttribute('data-landscape');
    var p = hv.play(); if (p && p.catch) p.catch(function () {});
  }
  document.querySelectorAll('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.querySelector(b.getAttribute('data-open') + ' .play');
      if (t) t.click();
    });
  });
  if (!('IntersectionObserver' in window) || reduced) return;
  document.querySelectorAll('.v3 .pain, .v3 .glance-step, .v3 .labs, .v3 .net, .v3-proof > *, .v3 .ftabs, .v3 .cta, .v3 .wheel, .v3 .explainer-solo, .v3-two > div').forEach(function (el) { el.classList.add('reveal'); });
  document.documentElement.classList.add('js-reveal');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target, sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0;
        el.style.transitionDelay = Math.min(sib, 4) * 80 + 'ms';
        el.classList.add('in'); io.unobserve(el);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
