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
  refresh() { if (D) draw(); }
};

function card(p) {   // one place: used inside a stop and in the places list
  const s = T.score(p), b = p.book || {};
  return `<div class="card">${p.photo ? `<img loading="lazy" alt="" src="${esc(T.blob(p.photo))}" onerror="this.remove()">` : ''}
    <p>${h(p.why)}</p><p class="meta">${[p.kind, p.area, p.price, p.hours].filter(Boolean).map(h).join(' · ')}</p>
    ${p.kids ? `<p class="meta">ילדים: ${h(p.kids)}</p>` : ''}
    ${s == null ? '' : `<details><summary>התאמה ${s}/100</summary><p class="meta">${Object.entries(p.score).map(([k, v]) => h(k) + ' ' + v).join(' · ')}</p></details>`}
    <p class="links">${a('ניווט', T.goUrl(p, 'driving'), 'go')}${a('במפה', T.mapUrl(p))}${a(b.status || 'הזמנה', b.url)}${a('למה ויראלי', p.viral)}${(p.links || []).map(l => a(l[0], l[1])).join('')}</p></div>`;
}

function dayView(day) {
  const L = T.live(), wx = T.weather(day.date), P = s => D.places[s.place] || {};
  const pins = day.stops.filter(s => P(s).coords), xy = T.plot(pins.map(s => P(s).coords));
  const state = i => L.day !== day ? '' : i === L.cur ? 'now' : i === L.next ? 'next' : i < (L.cur >= 0 ? L.cur : L.next >= 0 ? L.next : 1e9) ? 'past' : '';
  return `<header><h2>${h(day.title)}</h2><p>${h(day.summary)}</p>${wx ? `<p class="meta">${h(`${wx.min}°–${wx.max}°`)} · גשם ${h(wx.rain + '%')}</p>` : ''}</header>
    ${pins.length < 2 ? '' : `<svg class="map" viewBox="0 0 100 100" role="img" aria-label="מפת המסלול"><polyline points="${xy.map(p => p.join(',')).join(' ')}"/>${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4"/><text x="${p[0]}" y="${p[1] + 1.3}">${i + 1}</text>`).join('')}</svg>`}
    <ol class="line">${day.stops.map((s, i) => {
      const p = P(s), st = state(i), n = pins.indexOf(s) + 1;
      return `<li class="${st}"><details ${st === 'now' ? 'open' : ''}><summary><time>${h(s.t + (s.end ? '–' + s.end : ''))}</time>${n ? `<i class="pin">${n}</i>` : ''}
        <b>${h(s.title || p.name)}</b>${st === 'now' ? ' <i class="tag">עכשיו</i>' : st === 'next' ? ' <i class="tag">הבא</i>' : ''}${s.tag ? ` <i class="tag">${h(s.tag)}</i>` : ''}
        ${s.route ? `<small>${h(s.route)}</small>` : ''}</summary>${s.note ? `<p>${h(s.note)}</p>` : ''}${s.place ? card(p) : ''}</details></li>`;
    }).join('')}</ol>`;
}

function placesView() {   // the long list: every verified option, filtered by kind, best fit first
  const when = {}; D.days.forEach(d => d.stops.forEach(s => s.place && (when[s.place] = d.title)));
  const all = Object.entries(D.places), kinds = [...new Set(all.map(([, p]) => p.kind))];
  return `<header><h2>מקומות</h2><p class="chips">${['', ...kinds].map(k => `<button data-kind="${esc(k)}" aria-pressed="${k === kind}">${h(k || 'הכול')}</button>`).join('')}</p></header>
    ${all.filter(([, p]) => !kind || p.kind === kind).sort((x, y) => (T.score(y[1]) || 0) - (T.score(x[1]) || 0))
      .map(([id, p]) => `<details class="place"><summary><b>${h(p.name)}</b> <small>${h(when[id] || 'לא בתוכנית')}</small></summary>${card(p)}</details>`).join('')}`;
}

function infoView() {
  const done = T.store.get('tasks', {});
  return `<header><h2>הזמנות ומסמכים</h2></header>
    ${(D.stays || []).map(s => `<div class="card"><b>${h(s.name)}</b><p class="meta">${[s.dates, s.address, s.note].filter(Boolean).map(h).join(' · ')}</p><p class="links">${a('ניווט', T.goUrl(s, 'driving'), 'go')}${a('אתר', s.url)}</p></div>`).join('')}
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
}

$.addEventListener('click', e => {
  const v = e.target.closest('[data-view]'), k = e.target.closest('[data-kind]');
  if (v) { view = v.dataset.view; draw(); scrollTo(0, 0); } else if (k) { kind = k.dataset.kind; draw(); }
});
$.addEventListener('change', e => { const id = e.target.dataset.task; if (id) T.store.set('tasks', { ...T.store.get('tasks', {}), [id]: e.target.checked }); });
addEventListener('online', () => UI.refresh()); addEventListener('offline', () => UI.refresh());
