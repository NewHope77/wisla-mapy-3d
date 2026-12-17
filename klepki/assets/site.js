// Klepki demo: menu, quiet reveal, hero film, today's hours and temperature (same sources as the 3D map), the map page
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
window.__site = true;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// menu
const drawer = $('#menu'), burger = $('.hdr .burger');
const menu = on => { root.classList.toggle('menu-open', on); drawer.inert = !on; burger.setAttribute('aria-expanded', on); (on ? $('.drawer .burger') : burger).focus({ preventScroll: true }); };
burger.onclick = () => menu(true);
$$('[data-close]').forEach(b => b.addEventListener('click', () => menu(false)));
$$('.has-sub > button').forEach(b => b.onclick = () => { const on = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', on); });
addEventListener('click', e => { if (!e.target.closest('.has-sub')) $$('.has-sub.open').forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', false); }); });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (root.classList.contains('menu-open')) menu(false); $$('.has-sub.open').forEach(x => x.classList.remove('open')); });

// reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = [...e.target.parentNode.children].filter(x => x.hasAttribute('data-r')).indexOf(e.target); e.target.style.setProperty('--d', Math.min(k % 3, 2) * .07 + 's'); e.target.classList.add('in'); io.unobserve(e.target); }), { rootMargin: '0px 0px -6% 0px' });
$$('[data-r]').forEach(e => io.observe(e));

// hero film: after the page itself, not on a saving connection; it rests off screen
const film = $('video.hero__bg');
if (film && !calm && !(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')))) {
  const go = () => { film.src = innerWidth / innerHeight < 1 && innerWidth < 900 ? film.dataset.tall : film.dataset.wide; film.addEventListener('playing', () => film.classList.add('on'), { once: true }); film.play().catch(() => {});
    new IntersectionObserver(([e]) => e.isIntersecting ? film.play().catch(() => {}) : film.pause()).observe(film); };
  document.readyState === 'complete' ? go() : addEventListener('load', go);
}
const line = $('.marquee div');
if (line) new IntersectionObserver(([e]) => { line.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }).observe(line);

// the map inside the site: #kasa, #wyciag-a … are passed on
const frame = $('#mapa3d');
if (frame) {
  frame.src = 'mapa/index.html' + location.hash;
  addEventListener('hashchange', () => frame.contentWindow.location.replace(new URL('mapa/index.html' + (location.hash || '#'), location.href).href));
}

// today on the slope
const LIVE = {"id": "klepki", "home": "https://klepki.wisla.pl/", "posts": "https://klepki.wisla.pl/wp-json/wp/v2/posts?per_page=12&_fields=date,link,title,content", "groom": ["16:00", "17:00"], "wx": {"base": [49.6322, 18.9261, 513], "top": [49.6361, 18.9218, 601]}, "tel": "+48 504 102 979"}, SNAP = {"open": true, "hours": "8:00–21:00", "d": "2026-12-15"};
if ($('[data-hours]')) import('../mapa/live.js').then(async L => {
  const st = await L.loadStation(LIVE, SNAP), show = () => {
    const now = L.clock(), base = st.base.live ? st.base : { ...st.base, age: 99 }, day = L.dayState(now.d, base, st.posts), p = L.phase(day, now.min, LIVE.groom);
    const say = { open: 'Otwarte do\u00a0' + p.h, before: 'Dziś od\u00a0' + p.h, groom: 'Ratrakowanie do\u00a0' + p.h, after: 'Już zamknięte', shut: 'Dziś zamknięte' }[p.p];
    if (!say) return;   // the station has said nothing recent: the tiles stay as on their page
    $('[data-state]').textContent = say; $('[data-hours]').textContent = day.open ? 'Dziś ' + day.hours.replace('–', '\u2060–\u2060') : 'Sprawdź aktualności';
  };
  show(); setInterval(show, 60000);
  const w = await L.loadWeather(LIVE);
  if (w && w.w) $('[data-temp]').textContent = Math.round(w.w.top.t) + '°C na szczycie';
}).catch(() => {});
