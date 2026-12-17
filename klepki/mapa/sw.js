// Offline copy of the map for the station's own site: terrain and libraries come from the cache,
// the page, its code, the list of places and houses (map.json), texts and today's status are fetched fresh when there is a signal.
// build/dist.py adds a fingerprint of the terrain and libraries to this name, so a build with new data replaces the old copy.
const C = 'c3d-v6-26a73ea7';
const CORE = ['./', 'index.html', 'app.js', 'live.js', 'lib/three.module.min.js', 'lib/three.core.js', 'lib/addons/OrbitControls.js', 'lib/addons/Line2.js',
  'lib/addons/LineGeometry.js', 'lib/addons/LineMaterial.js', 'lib/addons/LineSegments2.js', 'lib/addons/LineSegmentsGeometry.js',
  'data/map.json', 'data/core_h.png', 'data/outer_h.png', 'data/trees.png', 'data/core_albedo.webp', 'data/core_normal.webp',
  'data/core_shadow.webp', 'data/outer_albedo.webp', 'data/status.json'];   // + station.json, optional: cached at install when it exists
const fresh = u => new Request(u, { cache: 'no-cache' });   // ask the server whether the browser's own copy is still current
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(fresh)).then(() => c.add(fresh('data/station.json')).catch(() => {}))).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;   // the map's own files only: the station's site around it is none of our business
  const heavy = /\/(data|lib)\//.test(u.pathname) && !/(status|station|map)\.json$/.test(u.pathname);   // places, texts, prices and status: fresh first
  const save = res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return res; };
  e.respondWith(heavy
    ? caches.match(e.request).then(r => r || fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(() => caches.match(e.request).then(r => r
      // offline and not cached: a page gets the cached map page, a data file an honest "offline" (never HTML in place of JSON)
      || (e.request.mode === 'navigate' ? caches.match('index.html') : new Response('', { status: 504, statusText: 'offline' })))));
});
