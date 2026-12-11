/* Cieńków — interakcje strony (premium-site-design: theme, header, reveal, perf guard) + warunki, cennik, trasy, mapa 3D */
(function () {
  'use strict';
  var html = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function store() { try { return window.sessionStorage; } catch (e) { return null; } }

  /* ---------- theme ---------- */
  $$('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = (html.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });

  /* ---------- header & drawer ---------- */
  var header = $('.header'), scrollTimer = 0;
  function shrink() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', function () {
    shrink();
    if (scrollTimer) clearTimeout(scrollTimer); else html.classList.add('is-scrolling');
    scrollTimer = setTimeout(function () { scrollTimer = 0; html.classList.remove('is-scrolling'); }, 150);
  }, { passive: true });
  shrink();
  var drawer = $('.drawer'), burger = $('.burger');
  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
  $$('[data-drawer-close]').forEach(function (el) { el.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });

  /* ---------- reveal & counters ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.hasAttribute('data-count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  $$('[data-reveal], [data-count]').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (el.getAttribute('data-suffix') || '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* active section in the nav */
  if (io) {
    var navIo = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('.nav a').forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { navIo.observe(s); });
  }

  /* ---------- scroll performance (template) ---------- */
  if ('IntersectionObserver' in window) {
    if (document.getAnimations) {
      var loopIo = new IntersectionObserver(function (en) {
        en.forEach(function (e) { e.target.classList.toggle('is-off', !e.isIntersecting); });
      }, { rootMargin: '200px' });
      document.getAnimations().forEach(function (a) {
        var fx = a.effect;
        if (fx && fx.target && fx.getTiming().iterations === Infinity) loopIo.observe(fx.target);
      });
    }
    var decodeIo = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        decodeIo.unobserve(e.target);
        var im = e.target, go = function () { if (im.decode) im.decode().catch(function () {}); };
        if (im.complete) go(); else im.addEventListener('load', go, { once: true });
      });
    }, { rootMargin: '1400px 0px' });
    $$('img[loading="lazy"]').forEach(function (im) { decodeIo.observe(im); });
  }
  (function () {
    var forced = /[?&]fx=(full|lite)\b/.exec(location.search), s = store();
    var mode = forced ? forced[1] : (s && s.getItem('fx'));
    if (mode === 'lite') html.classList.add('fx-lite');
    if (mode) return;
    var n = 0, slow = 0, spent = 0, last = 0, raf = 0;
    function tick(t) {
      raf = 0;
      if (!scrollTimer) { last = 0; return; }
      if (last) { n++; spent += t - last; if (t - last > 38) slow++; }
      last = t;
      if (n < 120 && spent < 4000) { raf = requestAnimationFrame(tick); return; }
      var lite = slow / n > .3;
      if (lite) html.classList.add('fx-lite');
      if (s) s.setItem('fx', lite ? 'lite' : 'full');
      window.removeEventListener('scroll', start);
    }
    function start() { if (!raf) raf = requestAnimationFrame(tick); }
    window.addEventListener('scroll', start, { passive: true });
  })();

  /* ---------- conditions ---------- */
  var S = window.STATUS || null, sample = false;
  var DAYS = ['Dziś', 'Jutro', 'Pojutrze'];
  var WD = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
  var COLORS = { 1: 'red', 2: 'red', 3: 'blue', 4: 'blue', 5: 'blue', 6: 'green', 7: 'green', 8: 'green' };
  function fmtT(v) { if (v == null) return '—'; var r = Math.round(v); return (r < 0 ? '−' + (-r) : r) + '°'; }
  function fmtStamp(s) { if (!s) return ''; var d = new Date(s); return d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0') + ', ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function kind(c) {
    if (c == null) return ['cloud', 'pochmurno'];
    if (c === 0) return ['clear', 'bezchmurnie'];
    if (c <= 2) return ['part', 'częściowe zachmurzenie'];
    if (c === 3) return ['cloud', 'pochmurno'];
    if (c === 45 || c === 48) return ['fog', 'mgła'];
    if (c >= 51 && c <= 57) return ['rain', 'mżawka'];
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return ['rain', 'deszcz'];
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['snow', 'śnieg'];
    return ['storm', 'burza'];
  }
  var CLOUD = '<path d="M14 34h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2 9 9 0 0 0-1 18z" fill="#cfdbe8"/>';
  var WXI = {
    clear: '<circle cx="24" cy="24" r="9" fill="#ffc23d"/><g stroke="#ffc23d" stroke-width="3" stroke-linecap="round"><path d="M24 6v4M24 38v4M6 24h4M38 24h4M11 11l3 3M34 34l3 3M11 37l3-3M34 14l3-3"/></g>',
    part: '<circle cx="18" cy="18" r="8" fill="#ffc23d"/>' + CLOUD,
    cloud: CLOUD,
    fog: CLOUD + '<g stroke="#9fb0c4" stroke-width="3" stroke-linecap="round"><path d="M10 40h28M14 45h20"/></g>',
    rain: CLOUD + '<g stroke="#4aa3ff" stroke-width="3" stroke-linecap="round"><path d="M18 39l-2 5M26 39l-2 5M34 39l-2 5"/></g>',
    snow: CLOUD + '<g fill="#7cc0ff"><circle cx="17" cy="41" r="2.4"/><circle cx="25" cy="44" r="2.4"/><circle cx="33" cy="41" r="2.4"/></g>',
    storm: CLOUD + '<path d="M25 36l-5 8h5l-3 6 8-10h-5l3-4z" fill="#ffc23d"/>'
  };
  function wxSvg(c) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + WXI[kind(c)[0]] + '</svg>'; }
  function st() { return S ? (sample ? S.sample : S.station) : null; }
  function setText(sel, v) { $$(sel).forEach(function (el) { el.textContent = v; }); }

  function renderStatus() {
    if (!S) return;
    var s = st(), w = S.weather || {}, open = s && s.open;
    var nOpen = 0, pistes = (s && s.pistes) || {};
    Object.keys(pistes).forEach(function (k) { if (open && pistes[k].open) nOpen++; });
    var title = open ? 'Dziś otwarte ' + (s.days[0].hours || s.hours) : 'Dziś nieczynne';
    // hero card + header chip
    setText('[data-live-title]', title);
    $$('[data-live-dot]').forEach(function (d) { d.className = 'dot ' + (open ? 'is-open' : 'is-shut'); });
    setText('[data-live-temp]', fmtT(w.top && w.top.t));
    setText('[data-live-snow]', w.snowDepth != null ? (sample ? '40–60 cm' : w.snowDepth + ' cm') : '—');
    setText('[data-live-wind]', w.wind != null ? Math.round(w.wind) + ' km/h' : '—');
    setText('[data-live-open]', nOpen + ' z 8');
    $$('[data-status-chip]').forEach(function (c) {
      c.classList.toggle('is-open', !!open); c.classList.toggle('is-shut', !open);
      c.querySelector('span').textContent = open ? 'Otwarte do 21:00' : 'Dziś nieczynne';
    });
    // conditions section
    setText('[data-w-title]', title);
    setText('[data-w-sub]', (sample ? 'Przykładowy dzień w sezonie — tak wygląda ta sekcja, gdy stacja działa.' : 'Stan na ' + fmtStamp(S.updated) + '. Godziny, trasy, śnieg i pogoda w jednym miejscu.'));
    var days = (s && s.days) || [];
    $('[data-w-days]').innerHTML = days.map(function (d, i) {
      return '<div class="day"><b>' + DAYS[i] + '</b><span class="' + (d.open ? 'ok' : 'no') + '">' + (d.open ? (d.hours || s.hours) : 'nieczynne') + '</span></div>';
    }).join('');
    setText('[data-w-top]', fmtT(w.top && w.top.t));
    setText('[data-w-base]', fmtT(w.base && w.base.t));
    setText('[data-w-wind]', w.wind != null ? Math.round(w.wind) + ' km/h' : '—');
    setText('[data-w-gust]', w.gust != null ? 'wiatr · porywy ' + Math.round(w.gust) : 'wiatr');
    setText('[data-w-snow]', w.snowDepth != null ? (sample ? '40–60 cm' : w.snowDepth + ' cm') : '—');
    $('[data-w-fc]').innerHTML = (w.days || []).map(function (d, i) {
      var dt = new Date(d.d + 'T12:00:00');
      return '<div class="fc">' + wxSvg(d.code) + '<div><b>' + DAYS[i] + ' · ' + WD[dt.getDay()] + '</b><small>' + fmtT(d.tmax) + ' / ' + fmtT(d.tmin) + ' · ' + (d.snow >= .5 ? 'śnieg, ok. ' + Math.round(d.snow) + ' cm' : kind(d.code)[1]) + '</small></div></div>';
    }).join('');
    $('[data-w-runs]').innerHTML = Object.keys(pistes).map(function (k) {
      var p = pistes[k], ok = open && p.open;
      return '<span class="st ' + (ok ? 'is-ok' : 'is-no') + '"><span class="n n--' + COLORS[k] + '">' + k + '</span>' + (ok ? 'otwarta' + (p.snow ? ' · ' + p.snow + ' cm' : '') : 'zamknięta') + '</span>';
    }).join('');
    var lifts = (s && s.lifts) || {};
    $('[data-w-lifts]').innerHTML = Object.keys(lifts).map(function (k) {
      var ok = open && lifts[k].open;
      return '<span class="st ' + (ok ? 'is-ok' : 'is-no') + '"><span class="n n--L">' + k + '</span>' + (ok ? 'czynny' : 'nieczynny') + '</span>';
    }).join('');
    var note = $('[data-w-note]');
    note.innerHTML = 'Stan tras i godziny: strona stacji. Pogoda: Open-Meteo dla wysokości stacji (model, nie pomiar na stoku). ' +
      '<button type="button" data-w-toggle>' + (sample ? 'Wróć do dzisiejszego stanu' : 'Pokaż przykładowy dzień w sezonie') + '</button>';
    // piste cards & lift rows
    $$('[data-piste]').forEach(function (el) {
      var p = pistes[el.getAttribute('data-piste')], ok = open && p && p.open;
      el.className = 'piste__st' + (ok ? ' is-ok' : '');
      el.textContent = !open ? 'nieczynna' : ok ? 'otwarta' + (p.snow ? ' · ' + p.snow + ' cm' : '') : 'zamknięta';
    });
    $$('[data-lift]').forEach(function (el) {
      var L = lifts[el.getAttribute('data-lift')], ok = open && L && L.open;
      el.className = 'lift__st' + (ok ? ' is-ok' : '');
      el.textContent = ok ? 'czynny' : 'nieczynny';
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-w-toggle]')) { sample = !sample; renderStatus(); }
  });
  renderStatus();

  // live weather where the page may call other hosts (the station's own domain); the snapshot stays if it fails
  (function () {
    if (!S || !window.fetch || location.protocol === 'file:') return;
    var q = function (lat, lon, el) {
      return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&elevation=' + el +
        '&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m&timezone=Europe%2FWarsaw').then(function (r) { return r.ok ? r.json() : null; });
    };
    Promise.all([q(49.62408, 18.9316, 720), q(49.6318, 18.93041, 525)]).then(function (r) {
      if (!r[0] || !r[1] || !r[0].current) return;
      var w = S.weather;
      w.top = { t: r[0].current.temperature_2m, code: r[0].current.weather_code };
      w.base = { t: r[1].current.temperature_2m, code: r[1].current.weather_code };
      w.wind = r[0].current.wind_speed_10m; w.gust = r[0].current.wind_gusts_10m;
      renderStatus();
    }).catch(function () {});
  })();

  /* ---------- price tabs ---------- */
  var tabs = $$('.tabs__nav [role="tab"]');
  function selectTab(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      $('#' + b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); selectTab(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- piste filters ---------- */
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.piste').forEach(function (p) { p.hidden = f !== 'all' && (' ' + p.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') < 0; });
    });
  });

  /* ---------- 3D map: loads on demand; on a phone it opens over the whole screen; it stops drawing when nobody sees it ---------- */
  var stage = $('[data-map-stage]'), frame = null, full = false, seen = false;
  var phone = window.matchMedia('(max-width: 760px)');
  function cw() { try { return frame && frame.contentWindow; } catch (e) { return null; } }
  function pause() { var w = cw(); if (w) w.__c3dPause = !(seen || full); }
  function whenReady(fn) {
    var n = 0;
    (function poll() {
      var w = cw();
      if (w && w.__c3d && w.__c3d.setMood) { fn(w); return; }
      if (++n < 80) setTimeout(poll, 250);
    })();
  }
  function setFull(on) {
    if (full === on) return;
    full = on;
    html.classList.toggle('map-open', on);
    stage.classList.toggle('is-full', on);
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) { history.pushState({ mapx: 1 }, ''); $('[data-map-close]').focus({ preventScroll: true }); }
    else if (phone.matches && frame) { frame.remove(); frame = null; stage.classList.remove('is-live'); }
    pause();
  }
  function closeFull() { if (history.state && history.state.mapx) history.back(); else setFull(false); }
  window.addEventListener('popstate', function () { if (full && !(history.state && history.state.mapx)) setFull(false); });
  function openMap(hash, opts) {
    opts = opts || {};
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'Mapa 3D stacji Cieńków';
      frame.allow = 'fullscreen; geolocation; clipboard-write';
      frame.src = 'mapa/index.html' + (opts.mood ? '?mood=' + opts.mood : '') + (hash ? '#' + hash : '');
      frame.addEventListener('load', pause);
      stage.appendChild(frame);
      stage.classList.add('is-live');
      if (opts.easy) whenReady(function (w) { w.__c3d.setEasy(true); });
    } else {
      whenReady(function (w) {
        if (opts.mood) w.__c3d.setMood(opts.mood);
        if (opts.easy) w.__c3d.setEasy(true);
        if (hash) w.location.replace('#' + hash);
      });
    }
    if (opts.full || phone.matches) setFull(true);
  }
  if (stage) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; pause(); }).observe(stage);
    else seen = true;
    $('[data-map-start]').addEventListener('click', function () { openMap(''); });
    $('[data-map-full]').addEventListener('click', function () { openMap('', { full: true }); });
    $('[data-map-close]').addEventListener('click', closeFull);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && full) closeFull(); });
    $$('[data-map]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (phone.matches) e.preventDefault();
        openMap(a.getAttribute('data-map'), { mood: a.getAttribute('data-mood'), easy: a.hasAttribute('data-easy') });
      });
    });
  }
})();
