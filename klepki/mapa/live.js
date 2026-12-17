// Live conditions for a station that asks for them (station.json: live). Loaded only then; no page elements here, so build/live_test.mjs can test it.
//  - opening hours and closures: the station's own news (WordPress public API, open to other sites) and, when the map sits on
//    the station's own domain, the hours and "season open" tiles of its home page;
//  - weather: MET Norway's Locationforecast (free also for commercial sites, CC BY 4.0), asked again only after its Expires time.
const DAY = 864e5;
const pad = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const utc = s => Date.parse(s + 'T00:00:00Z');
export const addDays = (s, n) => new Date(utc(s) + n * DAY).toISOString().slice(0, 10);
const between = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
const FMT = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
// the station's clock, whatever the visitor's phone is set to: { d: '2026-12-15', min: minutes since midnight, at: '2026-12-15T17:20' }
export function clock(t = Date.now()) { const [d, h] = FMT.format(new Date(t)).split(' '); return { d, min: +h.slice(0, 2) * 60 + +h.slice(3, 5), at: d + 'T' + h.slice(0, 5) }; }
const mins = h => { const [a, b] = h.split(':'); return +a * 60 + +b; };

// ---------------- the station's news ----------------
const MON = { stycznia: 1, lutego: 2, marca: 3, kwietnia: 4, maja: 5, czerwca: 6, lipca: 7, sierpnia: 8, września: 9, października: 10, listopada: 11, grudnia: 12 };
const WD = [['niedziel'], ['poniedział'], ['wtor'], ['środ'], ['czwart'], ['piąt'], ['sobot']];
const DATE = new RegExp(`(\\d{1,2})\\.(0?[1-9]|1[0-2])(?!\\d|:)(?:\\.(\\d{4}))?|(\\d{1,2})\\s+(${Object.keys(MON).join('|')})`, 'gi');
const HRS = /^(?:[^\d]{0,6}|[^\d.!?]{0,40}w\s+godzinach\s+)(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})/;
const hm = s => s.replace('.', ':').replace(/^0(?=\d)/, '');
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

function datesIn(s, posted) {   // every date of a sentence, "24.03 – 28.03" and "od 24.03 do 28.03" as whole ranges; hours written right after a date go with it
  const out = [], py = +posted.slice(0, 4), pm = +posted.slice(5, 7); let last = null;
  for (const m of s.matchAll(DATE)) {
    const d = +(m[1] || m[4]), mo = m[2] ? +m[2] : MON[m[5].toLowerCase()]; if (d < 1 || d > 31) continue;
    const y = m[3] ? +m[3] : mo < pm - 6 ? py + 1 : mo > pm + 6 ? py - 1 : py, day = iso(y, mo, d), end = m.index + m[0].length;
    const gap = last && s.slice(last.end, m.index);
    if (last && /^[.\s)]*([-–—]|do\b)[^\d,]*$/i.test(gap) && between(last.day, day) > 0 && between(last.day, day) < 60) for (let x = addDays(last.day, 1); x < day; x = addDays(x, 1)) out.push({ day: x });
    const h = HRS.exec(s.slice(end)); last = { day, end }; out.push({ day, hours: h ? hm(h[1]) + '–' + hm(h[2]) : null });
  }
  return out;
}
function startDay(s, posted) {   // "od piątku", "już jutro", "od soboty (15.03)": the first day a change applies to
  const ds = datesIn(s, posted); if (ds.length) return ds[0].day;
  if (/\bjutr[oa]\b/i.test(s)) return addDays(posted, 1);
  const m = /(?:^|\s)(?:od|w|we|w najbliższ\S+|w nadchodząc\S+)\s+(niedziel|poniedział|wtor|środ|czwart|piąt|sobot)/i.exec(s);
  if (m) { const want = WD.findIndex(w => w[0] === m[1].toLowerCase()), now = new Date(utc(posted)).getUTCDay(); return addDays(posted, (want - now + 7) % 7); }
  return posted;
}
/* News -> { days: {date: {shut} | {hours} | {until}}, gen: [{from, open}], unclear: date of a closing notice without readable dates, news } */
export function readPosts(posts) {
  const days = {}, gen = []; let unclear = null;
  const list = posts.map(p => ({ at: p.date, posted: p.date.slice(0, 10), link: p.link, title: plain(p.title.rendered), text: plain(p.content.rendered) })).sort((a, b) => a.at < b.at ? -1 : 1);
  for (const p of list) {
    let shutWord = false, shutRead = false;
    for (const raw of [p.title, ...p.text.replace(/([.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])/g, '$1\n').split('\n')]) {
      const s = raw.replace(/przerw\S*\s+na\s+ratrak\S*/gi, ''), ds = datesIn(s, p.posted);
      const one = /talerzyk|taśm|orczyk|kolej/i.test(s) && !/ośrod/i.test(s);   // about a single lift, not the station
      ds.filter(x => x.hours).forEach(x => { days[x.day] = { hours: x.hours, at: p.at }; });
      if (one) continue;
      const till = /(?:^|[^e])czynn\S*\s+(?:będzie\s+)?do\s+godz\S*\s+(\d{1,2})(?:[:.](\d{2}))?/i.exec(s);
      if (till) { days[ds.length ? ds[0].day : startDay(s, p.posted)] = { until: `${+till[1]}:${till[2] || '00'}`, at: p.at }; continue; }
      if (/dobiegł\S*\s+końca|zakończeni\S+\s+sezonu|kończymy\s+sezon|koniec\s+sezonu/i.test(s)) { gen.push({ from: p.posted, open: false, at: p.at }); shutRead = true; continue; }
      if (/nieczynn|zamkni[ęe]t|przerw/i.test(s)) {
        shutWord = true;
        if (/do\s+odwołania/i.test(s)) { gen.push({ from: startDay(s, p.posted), open: false, at: p.at }); shutRead = true; continue; }
        const free = ds.filter(x => !x.hours).map(x => x.day);
        if (!free.length && /dzisiaj|dziś|dzisiejsz/i.test(s)) free.push(p.posted);
        if (free.length) { shutRead = true; free.forEach(d => { days[d] = { shut: true, at: p.at }; }); }
        continue;
      }
      if (/(?:^|[^e])czynn|otwart|otwarcie\s+sezonu|wznawia|zapraszamy\s+w\s/i.test(s) && /ośrod|stok|stacj|codziennie|sezon|weekend|wyciąg/i.test(s)) gen.push({ from: startDay(s, p.posted), open: true, at: p.at });
    }
    if (shutWord && !shutRead) unclear = p.posted;
    else if (gen.some(g => g.at === p.at && g.open)) unclear = null;   // a later "we are open" settles it
  }
  return { days, gen, unclear, news: list[list.length - 1] || null };
}
/* One day: base = {open, hours, live (read from the home page just now), age (days since it was read)}; sure = the station itself says so */
export function dayState(d, base, P) {
  const shut = { d, open: false, hours: null, sure: true }, [from] = base.hours.split('–');
  if (base.live && !base.open) return shut;
  const g = P && P.gen.filter(x => x.from <= d).sort((a, b) => a.at < b.at ? 1 : -1)[0];
  const x = P && P.days[d], over = x && x.shut && g && g.open && g.at > x.at;   // closed, but a later notice opens it again
  if (x && x.shut && !over) return shut;
  const gAge = g ? between(g.from, d) : 1e9;
  if (g && !g.open && !(base.live && gAge > 60)) return shut;
  const hours = x && x.hours ? x.hours : x && x.until ? from + '–' + x.until : base.hours;
  const unclear = P && P.unclear && between(P.unclear, d) >= 0 && between(P.unclear, d) < 7 && !(x && x.hours);
  const said = !!(x && (x.hours || x.until)) || (g && g.open && gAge < 150);
  if (!said && !base.live && !(base.age < 2)) return { d, open: true, hours, sure: false };
  if (!said && !base.open) return shut;
  return { d, open: true, hours, sure: !unclear };
}
/* What to say right now: before | open | groom | after | shut | unsure */
export function phase(day, min, groom) {
  if (!day.sure) return { p: 'unsure', h: day.hours };
  if (!day.open) return { p: 'shut' };
  const [a, b] = day.hours.split('–'), g = groom && mins(groom[0]) > mins(a) && mins(groom[1]) < mins(b) ? groom : null;
  if (min < mins(a)) return { p: 'before', h: a };
  if (min >= mins(b)) return { p: 'after' };
  if (g && min >= mins(g[0]) && min < mins(g[1])) return { p: 'groom', h: g[1] };
  return { p: 'open', h: b };
}
// the home page's tiles: "08:00 - 21:00" and "Sezon otwarty"
export function readHome(html) {
  const m = /(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})\s+Sezon\s+(\S+)/i.exec(plain(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')));
  return m ? { open: /^otwart/i.test(m[3]), hours: hm(m[1]) + '–' + hm(m[2]), live: true, age: 0 } : null;
}
/* A station whose home page lists its days, lifts and runs (station.json: live.page = that page in the WordPress public API):
   "15/02/2026 Niedziela CZYNNE w godz. 08.00-15.30 i 17.00-21.00", "H0 kanapa 4-os. 815 m Czynny", "1 CZERWONA 900 m Otwarta" */
export function readPage(html) {
  const s = plain(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')), days = {}, lifts = {}, pistes = {}, at = [...s.matchAll(/(\d{2})\/(\d{2})\/(\d{4})\s/g)];
  at.forEach((m, i) => {
    const b = m.index + m[0].length, t = s.slice(b, Math.min(i + 1 < at.length ? at[i + 1].index : 1e9, b + 110)).split(/\[|CENNIK/)[0];
    const r = [...t.matchAll(/(\d{1,2})[.:](\d{2})\s*[-–—]\s*(\d{1,2})[.:](\d{2})/g)].map(q => [+q[1] + ':' + q[2], +q[3] + ':' + q[4]]);
    const open = !/nieczynn/i.test(t) && (r.length > 0 || /czynn/i.test(t));
    if (open || /nieczynn/i.test(t)) days[`${m[3]}-${m[2]}-${m[1]}`] = { open, hours: open && r.length ? r[0][0] + '–' + r[r.length - 1][1] : null, groom: open && r.length > 1 ? [r[0][1], r[1][0]] : null };
  });
  for (const m of s.matchAll(/\b(H\d)\s[^[]{0,50}?\sm\s+(Nieczynn|Czynn)/gi)) lifts[m[1].toUpperCase()] = /^cz/i.test(m[2]);
  for (const m of (s.split(/Trasy zjazdowe/i)[1] || '').slice(0, 900).matchAll(/(?:^|\s)(\d)\s+[A-ZĄĆĘŁŃÓŚŹŻ-]{4,}\s+[\d\s]+m\s+(Otwart|Zamkni)/gi)) pistes[m[1]] = /^otw/i.test(m[2]);
  return Object.keys(days).length || Object.keys(lifts).length ? { days, lifts, pistes } : null;
}
/* a day as that page tells it; a day it does not list yet is left open ("none"), never called closed;
   but today, when the page's dates are old and every lift on it is out of service, is closed (before the season) */
export function pageDay(pg, d, usual, today) {
  const L = Object.values(pg.lifts), x = pg.days[d] || (today && L.length && !L.some(Boolean) ? { open: false } : null); if (!x) return { d, open: true, hours: usual, sure: false, none: true, groom: null };
  return { d, open: x.open, hours: x.open ? x.hours || usual : null, sure: true, groom: x.groom || null };
}
const get = async (url, ms = 9000) => {
  const c = new AbortController(), id = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return r; } finally { clearTimeout(id); }
};
export async function loadStation(cfg, snap) {   // snap: {open, hours, d} from the build's status.json
  const base = { open: snap.open, hours: snap.hours, live: false, age: snap.d ? between(snap.d, clock().d) : 99 };
  const same = !cfg.page && new URL(cfg.home).origin === location.origin;
  const [home, posts, page] = await Promise.all([
    same ? get(cfg.home).then(r => r.text()).then(readHome).catch(() => null) : null,
    get(cfg.posts).then(r => r.json()).then(readPosts).catch(() => null),
    cfg.page ? get(cfg.page).then(r => r.json()).then(j => readPage(j.content.rendered)).catch(() => null) : null]);
  return { base: home || base, posts, page, ok: !!(cfg.page ? page : home || posts), at: clock().at };
}

// ---------------- weather ----------------
const symbol = s => /thunder/.test(s) ? 95 : /sleet/.test(s) ? 68 : /snow/.test(s) ? 73 : /rain/.test(s) ? 63 : /^fog/.test(s) ? 45 : /^cloudy/.test(s) ? 3 : /^partly/.test(s) ? 2 : /^fair/.test(s) ? 1 : 0;
const CM = 0.7;   // fresh snow: about 7 cm for 10 mm of water
export function readMet(base, top, t = Date.now()) {
  const row = j => j.properties.timeseries, now = rows => rows.reduce((a, r) => Date.parse(r.time) <= t + 18e5 ? r : a, rows[0]);
  const step = r => { const n = r.data.next_1_hours || r.data.next_6_hours; return n && { h: r.data.next_1_hours ? 1 : 6, code: symbol(n.summary.symbol_code), mm: (n.details && n.details.precipitation_amount) || 0 }; };
  const rows = row(top), cur = now(rows), b = now(row(base)), today = clock(t).d, T = r => r.data.instant.details.air_temperature;
  const days = [0, 1, 2].map(k => {
    const d = addDays(today, k), rs = rows.filter(r => clock(Date.parse(r.time)).d === d && Date.parse(r.time) > t - 36e5); if (!rs.length) return null;
    let snow = 0, rain = 0; const seen = {};
    for (const r of rs) { const s = step(r); if (!s) continue; if (s.code >= 70 && s.code < 80) snow += s.mm * CM; else rain += s.mm; const h = clock(Date.parse(r.time)).min / 60; if (h >= 7 && h < 21 || rs.length < 6) seen[s.code] = (seen[s.code] || 0) + s.h; }
    const wet = Object.keys(seen).map(Number).filter(c => c > 50), dry = Object.keys(seen).map(Number).filter(c => c <= 50);
    const pick = a => a.sort((x, y) => seen[y] - seen[x] || y - x)[0];
    return { d, code: snow + rain >= 0.3 && wet.length ? pick(wet) : dry.length ? pick(dry) : pick(wet) ?? 3, tmax: Math.max(...rs.map(T)), tmin: Math.min(...rs.map(T)), snow, rain };
  }).filter(Boolean);
  let snow24 = 0, rain24 = 0;
  for (const r of rows) { const dt = Date.parse(r.time) - t, s = step(r); if (s && dt > -36e5 && dt < 23 * 36e5) { if (s.code >= 70 && s.code < 80) snow24 += s.mm * CM; else rain24 += s.mm; } }
  return { base: { t: T(b), code: step(b).code }, top: { t: T(cur), code: step(cur).code }, wind: cur.data.instant.details.wind_speed * 3.6, days, snow24, rain24 };
}
export async function loadWeather(cfg) {   // { w, at, exp } or null; a copy stays on the phone for the next visit without a signal
  const KEY = 'c3d-wx-' + cfg.id; let old = null;
  try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (old && old.exp > Date.now()) return old;
  try {
    const rs = await Promise.all(['base', 'top'].map(k => get(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${cfg.wx[k][0]}&lon=${cfg.wx[k][1]}&altitude=${cfg.wx[k][2]}`)));
    const exp = Math.max(Date.parse(rs[0].headers.get('expires')) || 0, Date.now() + 18e5), js = await Promise.all(rs.map(r => r.json()));
    const out = { w: readMet(js[0], js[1]), at: Date.now(), exp };
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
    return out;
  } catch (e) { return old; }
}
