/* Starter UI: plain and working on purpose. Every trip replaces this file and style.css with its own design
   (skill/technical.md, section 6) and keeps the features: lock, today and now, days, route map, places with filters,
   bookings with their documents, open tasks. All data text goes through T.h(). */
'use strict';
const $ = document.getElementById('app'), { h, esc } = T;
const a = (label, url, cls = '') => url ? `<a class="${cls}" href="${esc(T.safeUrl(url))}" target="_blank" rel="noopener">${h(label)}</a>` : '';
let D, view, kind = '';

window.UI = {
  lock(msg, submit) {
    $.innerHTML = `<form class="lock"><h1>${esc(document.title)}</h1><input name="code" placeholder="קוד" autocomplete="off" autocapitalize="off" spellcheck="false"><p>${esc(msg)}</p><button>פתיחה</button></form>`;
    $.firstChild.onsubmit = e => { e.preventDefault(); submit(e.target.code.value); };
  },
  start() {   // called on open and when coming back after a while: go to today
    D = T.data; document.title = D.trip.title;
    const L = T.live(); view = L.day ? L.date : L.phase === 'after' ? D.days.at(-1).date : D.days[0].date;
    draw(); const el = document.querySelector('.now,.next'); if (el) el.scrollIntoView({ block: 'center' });
  },
  refresh() { if (D) { const opened = [...$.querySelectorAll('details')].map((el,i) => el.open ? i : -1).filter(i => i >= 0); draw(); const details = $.querySelectorAll('details'); opened.forEach(i => { if (details[i]) details[i].open = true; }); } }
};

function placePhoto(p) {
  const src = T.blob(p.photo), credit = (p.links || []).find(l => l[0].includes('התמונה') || l[0].includes('תמונת פרסומי'));
  if (!src) return '';
  return `<figure class="place-photo"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${esc(p.name)}" src="${esc(src)}" onerror="this.hidden=true;this.parentElement.classList.add('photo-failed')"><figcaption><span class="photo-fallback">התמונה אינה זמינה כרגע. </span>${credit ? a(credit[0],credit[1]) : ''}</figcaption></figure>`;
}
function card(p) {   // one place: used inside a stop and in the places list
  const s = T.score(p), b = p.book || {};
  return `<div class="card">${placePhoto(p)}
    <p>${h(p.why)}</p><p class="meta">${[p.kind, p.area, p.price, p.hours].filter(Boolean).map(h).join(' · ')}</p>
    ${p.kids ? `<p class="meta">ילדים: ${h(p.kids)}</p>` : ''}
    ${s == null ? '' : `<details><summary>התאמה ${s}/100</summary><p class="meta">${Object.entries(p.score).map(([k, v]) => h(k) + ' ' + v).join(' · ')}</p></details>`}
    <p class="links">${a('ניווט', T.goUrl(p, 'driving'), 'go')}${a('במפה', T.mapUrl(p))}${a(b.status || 'הזמנה', b.url)}${a('למה ויראלי', p.viral)}${(p.links || []).filter(l => !l[0].includes('התמונה') && !l[0].includes('תמונת פרסומי')).map(l => a(l[0], l[1])).join('')}</p></div>`;
}

/* Tile coordinates are projected from the decrypted stops only while the app is open.
   OpenStreetMap tiles use the browser's normal HTTP cache, not the app's offline cache.
   The numbered schematic remains available offline or when the tile service is unavailable. */
const mapPoint = ([lat, lon], z) => {
  const n = 256 * 2 ** z, r = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180;
  return [(lon + 180) / 360 * n, (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * n];
};
function routeMap(pins, placeFor) {
  if (!pins.length) return '';
  const coords = pins.map(s => placeFor(s).coords), W = 360, H = 264, M = 38;
  const lo = (p, i) => Math.min(...p.map(x => x[i])), hi = (p, i) => Math.max(...p.map(x => x[i]));
  let z = 14, points;
  for (; z >= 2; z--) {
    points = coords.map(c => mapPoint(c, z));
    if (hi(points, 0) - lo(points, 0) <= W - 2 * M && hi(points, 1) - lo(points, 1) <= H - 2 * M) break;
  }
  const left = (lo(points, 0) + hi(points, 0) - W) / 2, top = (lo(points, 1) + hi(points, 1) - H) / 2;
  const xy = points.map(([x, y]) => [Math.round(x - left), Math.round(y - top)]);
  const fallback = T.plot(coords).map(([x, y]) => [Math.round(W / 2 + (x - 50) * 2.25), Math.round(H / 2 + (y - 50) * 2.25)]);
  const overlay = pts => `<svg class="map-overlay" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <polyline points="${pts.map(p => p.join(',')).join(' ')}"/>
    ${pts.map(([x,y],i) => `<g><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y}" dy=".35em">${i+1}</text></g>`).join('')}</svg>`;
  let tiles = '';
  if (navigator.onLine) {
    const count = 2 ** z;
    for (let x = Math.floor(left / 256); x <= Math.floor((left + W - 1) / 256); x++) {
      for (let y = Math.floor(top / 256); y <= Math.floor((top + H - 1) / 256); y++) {
        if (y < 0 || y >= count) continue;
        const tx = ((x % count) + count) % count;
        tiles += `<img class="map-tile" alt="" referrerpolicy="strict-origin-when-cross-origin" src="https://tile.openstreetmap.org/${z}/${tx}/${y}.png" style="left:${(x * 256 - left) / W * 100}%;top:${(y * 256 - top) / H * 100}%;width:${256 / W * 100}%;height:${256 / H * 100}%">`;
      }
    }
  }
  const q = p => encodeURIComponent(p.coords.join(','));
  const route = pins.length > 1 ? `https://www.google.com/maps/dir/?api=1&origin=${q(placeFor(pins[0]))}&destination=${q(placeFor(pins.at(-1)))}&travelmode=driving${pins.length > 2 ? '&waypoints=' + pins.slice(1,-1).map(s => q(placeFor(s))).join('%7C') : ''}` : T.mapUrl(placeFor(pins[0]));
  return `<section class="route-map" aria-label="מפת המסלול">
    <div class="map-viewport" role="group" aria-label="מפת עצירות היום לפי הסדר">
      <div class="map-schematic">${overlay(fallback)}</div>
      ${tiles ? `<div class="map-online">${tiles}${overlay(xy)}<a class="map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>` : ''}
    </div>
    <div class="map-caption"><span data-map-status>${tiles ? 'מפה סכמטית עד לטעינת מפת הכבישים' : 'מפה סכמטית במצב לא מקוון'}</span><span>קו מקווקו: סדר העצירות</span></div>
    <ol class="map-legend">${pins.map((s,i) => `<li><i class="pin">${i+1}</i>${h(placeFor(s).name)}</li>`).join('')}</ol>
    <div class="map-actions">${a('מסלול נהיגה בגוגל מפות', route, 'go')}</div>
  </section>`;
}
function finishMap() {
  const map = $.querySelector('.route-map'), online = map?.querySelector('.map-online');
  if (!online) return;
  const tiles = [...online.querySelectorAll('.map-tile')], caption = map.querySelector('[data-map-status]');
  let pending = tiles.length, failed = false;
  const done = (image, ok) => {
    if (image.dataset.checked) return;
    image.dataset.checked = '1'; pending--; failed ||= !ok;
    if (!pending && map.isConnected) {
      if (!failed) {
        map.classList.add('map-ready'); caption.textContent = 'מפת כבישים';
      } else caption.textContent = 'מפה סכמטית (מפת הכבישים אינה זמינה כרגע)';
    }
  };
  tiles.forEach(image => {
    image.addEventListener('load', () => done(image, true), {once:true});
    image.addEventListener('error', () => done(image, false), {once:true});
    if (image.complete) done(image, image.naturalWidth > 0);
  });
}

function dayView(day) {
  const L = T.live(), wx = T.weather(day.date), P = s => D.places[s.place] || {};
  const pins = day.stops.filter(s => P(s).coords?.length === 2);
  const state = i => L.day !== day ? '' : i === L.cur ? 'now' : i === L.next ? 'next' : i < (L.cur >= 0 ? L.cur : L.next >= 0 ? L.next : 1e9) ? 'past' : '';
  return `<header><h2>${h(day.title)}</h2><p>${h(day.summary)}</p>${wx ? `<p class="meta">תחזית באזור החווה: ${h(`${wx.min}°–${wx.max}°`)} · גשם ${h(wx.rain + '%')}</p>` : ''}</header>
    ${routeMap(pins, P)}
    <ol class="line">${day.stops.map((s, i) => {
      const p = P(s), st = state(i), n = pins.indexOf(s) + 1;
      return `<li class="${st}"><details ${st === 'now' ? 'open' : ''}><summary><time>${h(s.t + (s.end ? '–' + s.end : ''))}</time>${n ? `<i class="pin">${n}</i>` : ''}
        <b>${h(s.title || p.name)}</b>${st === 'now' ? ' <i class="tag">עכשיו</i>' : st === 'next' ? ' <i class="tag">הבא</i>' : ''}${s.tag ? ` <i class="tag">${h(s.tag)}</i>` : ''}
        ${s.route ? `<small>${h(s.route)}</small>` : ''}</summary>${s.note ? `<p>${h(s.note)}</p>` : ''}${s.place ? card(p) : ''}${s.options?.length ? `<section class="alternatives"><h3>אפשרויות נוספות</h3>${s.options.filter(id => D.places[id]).map(id => `<details class="alternative"><summary><b>${h(D.places[id].name)}</b></summary>${card(D.places[id])}</details>`).join('')}</section>` : ''}</details></li>`;
    }).join('')}</ol>`;
}

function placesView() {   // the long list: every verified option, filtered by kind, best fit first
  const when = {}; D.days.forEach(d => d.stops.forEach(s => { if (s.place) when[s.place] = d.title; (s.options || []).forEach(id => { if (!when[id]) when[id] = 'חלופה · ' + d.title; }); }));
  const all = Object.entries(D.places), kinds = [...new Set(all.map(([, p]) => p.kind))];
  return `<header><h2>מקומות</h2><p class="chips">${['', ...kinds].map(k => `<button data-kind="${esc(k)}" aria-pressed="${k === kind}">${h(k || 'הכול')}</button>`).join('')}</p></header>
    ${all.filter(([, p]) => !kind || p.kind === kind).sort((x, y) => (T.score(y[1]) || 0) - (T.score(x[1]) || 0))
      .map(([id, p]) => `<details class="place"><summary><b>${h(p.name)}</b> <small>${h(when[id] || 'לא בתוכנית')}</small></summary>${card(p)}</details>`).join('')}`;
}

function infoView() {
  const done = T.store.get('tasks', {});
  return `<header><h2>הזמנות ומסמכים</h2></header>
    ${(D.stays || []).map(s => `<div class="card">${placePhoto(s)}<b>${h(s.name)}</b><p class="meta">${[s.dates, s.address, s.note].filter(Boolean).map(h).join(' · ')}</p><p class="links">${a('ניווט', T.goUrl(s, 'driving'), 'go')}${a('אתר', s.url)}</p></div>`).join('')}
    <ul class="rows">${(D.bookings || []).map(b => `<li><span><b>${h(b.what)}</b> ${h(b.when)}${b.ref ? ' · ' + h(b.ref) : ''}</span>${a('מסמך', T.blob(b.doc))}</li>`).join('')}</ul>
    <h2>נשאר לסגור</h2><ul class="rows">${(D.tasks || []).map(t => `<li><label><input type="checkbox" data-task="${esc(t.id)}" ${done[t.id] ? 'checked' : ''}> ${h(t.text)}</label></li>`).join('')}</ul>
    <p class="links">${(D.sources || []).map(l => a(l[0], l[1])).join('')}</p>`;
}

function draw() {
  const day = D.days.find(d => d.date === view), tab = (v, top, sub) => `<button data-view="${v}" aria-current="${v === view}"><b>${h(top)}</b><span>${h(sub)}</span></button>`;
  const L = T.live(), left = Math.round((Date.parse(D.trip.from) - Date.parse(L.date)) / 864e5);
  $.innerHTML = `<div class="top"><h1>${h(D.trip.title)}</h1><p>${h(D.trip.dates)}${L.phase === 'before' ? ' · ' + h(`עוד ${left} ימים`) : ''}${navigator.onLine ? '' : ' · <i class="tag">בלי אינטרנט, הכול שמור</i>'}${T.updated ? ' · <i class="tag">עודכן</i>' : ''}</p></div>
    <main>${day ? dayView(day) : view === 'places' ? placesView() : infoView()}</main>
    <nav>${D.days.map(d => tab(d.date, d.date.slice(8), d.short)).join('')}${tab('places', '✦', 'מקומות')}${tab('info', '⋯', 'הזמנות')}</nav>`;
  if (day) finishMap();
}

$.addEventListener('click', e => {
  const v = e.target.closest('[data-view]'), k = e.target.closest('[data-kind]');
  if (v) { view = v.dataset.view; draw(); scrollTo(0, 0); } else if (k) { kind = k.dataset.kind; draw(); }
});
$.addEventListener('change', e => { const id = e.target.dataset.task; if (id) T.store.set('tasks', { ...T.store.get('tasks', {}), [id]: e.target.checked }); });
addEventListener('online', () => UI.refresh()); addEventListener('offline', () => UI.refresh());
