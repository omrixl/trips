/* Marrakech, February 2027. Design: "mashrabiya at night" (approved stills in work/<slug>/brief.md).
   Keeps every feature of skill 4.3: lock, today and now, days, route map, places with filters,
   bookings with documents, stays, open tasks, offline and updated state. All data text goes through T.h(). */
'use strict';
const $ = document.getElementById('app'), { h, esc } = T;
const a = (label, url, cls = '') => url ? `<a class="${cls}" href="${esc(T.safeUrl(url))}" target="_blank" rel="noopener">${h(label)}</a>` : '';
let D, tab = 'today', view, kind = '', hv = {}, hi = 0, pickF = 'all';

/* ---- the lattice: mashrabiya over a warm glow, masked so the light falls from the top ---- */
let uid = 0;
function lattice(h0 = 232) {
  const id = 'l' + (++uid);
  return `<svg class="lat" aria-hidden="true" preserveAspectRatio="xMidYMin slice" viewBox="0 0 390 ${h0}"><defs>
<radialGradient id="${id}g" cx="50%" cy="0%" r="95%"><stop offset="0" stop-color="#FFD08E" stop-opacity=".9"/><stop offset=".35" stop-color="#E0714C" stop-opacity=".75"/><stop offset="1" stop-color="#140C09" stop-opacity="0"/></radialGradient>
<pattern id="${id}p" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#1C100C"/>
<circle cx="15" cy="15" r="11.5" fill="none" stroke="#FFD08E" stroke-width="2.2" stroke-opacity=".16"/>
<path d="M15 2 L28 15 L15 28 L2 15 Z" fill="none" stroke="#FFD08E" stroke-width="1.6" stroke-opacity=".12"/>
<circle cx="15" cy="15" r="3.2" fill="#140C09"/><circle cx="0" cy="0" r="4" fill="#140C09"/><circle cx="30" cy="0" r="4" fill="#140C09"/><circle cx="0" cy="30" r="4" fill="#140C09"/><circle cx="30" cy="30" r="4" fill="#140C09"/></pattern>
<radialGradient id="${id}f" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="${id}m"><rect width="390" height="${h0}" fill="url(#${id}f)"/></mask></defs>
<rect width="390" height="${h0}" fill="#140C09"/><rect width="390" height="${h0}" fill="url(#${id}g)"/>
<rect width="390" height="${h0}" fill="url(#${id}p)" mask="url(#${id}m)" opacity=".92"/>
<rect y="${h0 - 70}" width="390" height="70" fill="url(#${id}b)"/><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140C09" stop-opacity="0"/><stop offset="1" stop-color="#140C09"/></linearGradient></svg>`;
}
const frieze = () => { const id = 'f' + (++uid); return `<div class="frieze" aria-hidden="true"><svg preserveAspectRatio="none"><defs><pattern id="${id}" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 C7 -2 7 16 14 7 C21 -2 21 16 28 7" fill="none" stroke="#C9894A" stroke-width="1.3"/><path d="M0 7 C7 16 7 -2 14 7 C21 16 21 -2 28 7" fill="none" stroke="#C9894A" stroke-width="1.3" opacity=".55"/><circle cx="14" cy="7" r="1.4" fill="#F5B860"/></pattern></defs><rect width="100%" height="14" fill="url(#${id})"/></svg></div>`; };
const STAR = `<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#F5B860" stroke-width="2"><rect x="9" y="9" width="22" height="22"/><rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="3.2" fill="#FFD08E"/></svg>`;

/* ---- sun: sunrise and sunset at the trip's center, in the destination's clock (NOAA approximation) ---- */
function sun(date) {
  const [y, m, d] = date.split('-').map(Number), [lat, lon] = D.trip.center || [31.63, -7.99], r = Math.PI / 180;
  const n = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5, g = 2 * Math.PI / 365 * (n - 1);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(de)) - Math.tan(lat * r) * Math.tan(de)) / r;
  const loc = utcMin => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: D.trip.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(Date.UTC(y, m - 1, d) + utcMin * 6e4)).map(x => [x.type, x.value])); return +p.hour * 60 + +p.minute; };
  return { rise: loc(720 - 4 * (lon + ha) - eq), set: loc(720 - 4 * (lon - ha) - eq) };
}
const hm = v => String(Math.floor(v / 60) % 24).padStart(2, '0') + ':' + String(Math.round(v % 60)).padStart(2, '0');
const dur = v => v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : `${v} דק׳`;

window.UI = {
  lock(msg, submit) {
    $.innerHTML = `<form class="lock">${lattice(844)}<div class="star">${STAR}</div><h1>מרקש</h1><div class="ar">مراكش</div>
      <input name="code" placeholder="קוד" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="קוד"><button>פתיחה</button><p role="status">${esc(msg)}</p>
      <small>עם הקישור המלא האפליקציה נפתחת לבד, וגם בלי אינטרנט.</small></form>`;
    $.querySelector('form').onsubmit = e => { e.preventDefault(); submit(e.target.code.value); };
  },
  start() {   // on open and when coming back after a while: jump to now
    D = T.data; document.title = D.trip.title;
    const L = T.live(); tab = 'today'; view = L.day ? L.date : L.phase === 'after' ? D.days.at(-1).date : D.days[0].date;
    draw(true); const el = document.querySelector('.now,.next'); if (el) el.scrollIntoView({ block: 'center' });
  },
  refresh() { if (D) draw(); }
};

/* ---- one place: inside a stop and in the list ---- */
const img = (p, cls = '') => p && p.photo ? `<img class="${cls}" loading="lazy" alt="" src="${esc(T.blob(p.photo))}" onerror="this.remove()">` : '';
const VOTE = [['yes', 'בתוכנית'], ['maybe', 'אולי'], ['no', 'לא']];
const voteRow = id => { const v = T.store.get('votes', {})[id] || '';
  return `<div class="vote" role="group" aria-label="נכנס לתוכנית?">${VOTE.map(([w, l]) => `<button data-vote="${esc(id)}:${w}" aria-pressed="${v === w}">${l}</button>`).join('')}</div>`; };
function bookLine(p) {
  const b = p.book || {};
  return b.status || b.url ? `<p class="book"><b>איפה מזמינים:</b> ${h(b.status || 'באתר של המקום')}</p>` : '';
}
const dishLine = p => !p.dishes ? '' : `<p class="dish"><b>מנות חובה:</b> ${h(Array.isArray(p.dishes) ? p.dishes.join(' · ') : p.dishes)}</p>`;
function card(p, id) {
  const s = T.score(p), b = p.book || {};
  return `<div class="card">${img(p)}
    ${p.why ? `<p>${h(p.why)}</p>` : ''}<p class="meta">${[p.kind, p.area, p.price, p.hours].filter(Boolean).map(h).join(' · ')}</p>
    ${dishLine(p)}${bookLine(p)}
    ${s == null ? '' : `<details><summary class="meta">התאמה ${s}/100</summary><p class="meta">${Object.entries(p.score).map(([k, v]) => h(k) + ' ' + v).join(' · ')}</p></details>`}
    <p class="links">${a('ניווט', T.goUrl(p), 'go')}${a('במפה', T.mapUrl(p))}${a('להזמנה', b.url)}${p.viral ? a(/instagram\.com/.test(p.viral) ? 'לרילז' : 'לסרטון', p.viral) : ''}${(p.links || []).map(l => a(l[0], l[1])).join('')}</p>
    ${id ? voteRow(id) : ''}</div>`;
}

/* ---- today ---- */
function wxLine(day, L) {   // one line: sun times and the day's weather, the forecast once it is in range, else the month's average
  const s = sun(day.date), wx = T.weather(day.date), c = D.trip.climate, live = L.day === day, n = L.min;
  const parts = [`זריחה ${hm(s.rise)}`, `שקיעה ${hm(s.set)}`];
  if (live && n >= s.rise && n < s.set) parts.push(`עוד ${dur(s.set - n)} לשקיעה`);
  const t = (lo, hi) => `<bdi dir="ltr">${lo}°–${hi}°</bdi>`;
  const w = wx ? `${t(wx.min, wx.max)}${wx.rain > 20 ? ` · גשם ${wx.rain}%` : ''} · תחזית` : c ? `${t(c.min, c.max)} · ${h(c.label)}` : '';
  return `<div class="wx glass"><span>${h(parts.join(' · '))}</span>${w ? `<b>${w}</b>` : ''}</div>`;
}
const q = p => [p.name, p.address].filter(Boolean).join(', ');
const enc = encodeURIComponent;
const modeOf = r => /מונית|ג׳יפ|הסעה|איסוף/.test(r || '') ? 'driving' : 'walking';
function dayMap(pins) {
  if (pins.length < 1) return '';
  const pts = pins.map(q), first = pts[0], rest = pts.slice(1);
  const route = pts.length > 1 ? `https://www.google.com/maps/dir/?api=1&origin=${enc(first)}&destination=${enc(pts.at(-1))}${pts.length > 2 ? '&waypoints=' + enc(pts.slice(1, -1).join('|')) : ''}&travelmode=driving` : T.mapUrl(pins[0]);
  const embed = pts.length > 1 ? `https://maps.google.com/maps?output=embed&saddr=${enc(first)}&daddr=${rest.map(enc).join('+to:')}` : `https://maps.google.com/maps?output=embed&q=${enc(first)}`;
  const xy = T.plot(pins.filter(p => p.coords).map(p => p.coords));
  const offline = xy.length > 1 ? `<svg class="map" viewBox="0 0 100 100" role="img" aria-label="מפת המסלול של היום"><polyline points="${xy.map(p => p.join(',')).join(' ')}"/>${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4"/><text x="${p[0]}" y="${p[1] + 1.3}">${i + 1}</text>`).join('')}</svg>` : '<p class="empty glass">המפה נטענת כשיש אינטרנט.</p>';
  return `<div class="mapbox">${navigator.onLine ? `<iframe class="gmap" title="מפת המסלול של היום" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(embed)}"></iframe>` : offline}
    <p class="links">${a('כל המסלול בגוגל מפות', route, 'go')}</p></div>`;
}

function todayView() {
  const L = T.live(), day = D.days.find(d => d.date === view) || D.days[0], idx = D.days.indexOf(day);
  const P = s => D.places[s.place] || {}, pinStops = day.stops.filter(s => s.place && P(s).name), pins = pinStops.map(P);
  const state = i => L.day !== day ? (day.date < L.date ? 'past' : '') : i === L.cur ? 'now' : i === L.next ? 'next' : i < (L.cur >= 0 ? L.cur : L.next >= 0 ? L.next : 1e9) ? 'past' : '';
  const chips = [L.phase === 'during' ? `רמדאן · יום ${D.days.indexOf(L.day) + 1} מתוך ${D.days.length}` : 'רמדאן'];
  if (L.phase === 'before') { const left = Math.round((Date.parse(D.trip.from) - Date.parse(L.date)) / 864e5); chips.push(`${left} ימים לטיסה`); }
  let prev = null;
  return `<header class="hero">${lattice()}<div class="chips">${chips.map(c => `<span class="chip">${h(c)}</span>`).join('')}${status()}</div>
      <h1>מרקש</h1><div class="ar">مراكش</div><p class="sub">${h(D.trip.dates)}</p></header>
    ${frieze()}
    <div class="days" role="tablist">${D.days.map(d => `<button role="tab" data-day="${d.date}" aria-current="${d === day}"><b>${+d.date.slice(8)}</b><span>${h(d.short)}</span></button>`).join('')}</div>
    <div class="dayhead rise"><h2>${h(day.title)}</h2>${day.summary ? `<p>${h(day.summary)}</p>` : ''}</div>
    ${wxLine(day, L)}
    ${dayMap(pins)}
    ${day.stops.length ? `<ol class="line">${day.stops.map((s, i) => {
      const p = P(s), st = state(i), n = pinStops.indexOf(s) + 1, from = prev; if (p.name) prev = p;
      const way = s.route ? `<p class="way"><b>איך מגיעים:</b> ${h(s.route)}${from && p.name ? ` · ${a('הדרך ב' + (modeOf(s.route) === 'driving' ? 'מונית' : 'הליכה'), `https://www.google.com/maps/dir/?api=1&origin=${enc(q(from))}&destination=${enc(q(p))}&travelmode=${modeOf(s.route)}`)}` : ''}</p>` : '';
      return `<li class="${st}"><time>${h(s.t)}${s.end ? `<small>${h(s.end)}</small>` : ''}</time><details class="stop" ${st === 'now' ? 'open' : ''}><summary>
        <span class="srow">${p.photo ? img(p, 'thumb') : ''}<span><b>${n ? `<i class="pin">${n}</i>` : ''}<span>${h(s.title || p.name)}</span>${st === 'now' ? ' <i class="tag">עכשיו</i>' : st === 'next' ? ' <i class="tag">הבא</i>' : ''}${s.tag ? ` <i class="tag">${h(s.tag)}</i>` : ''}</b>
        ${s.route ? `<small>${h(s.route)}</small>` : ''}</span></span></summary><div class="body">${way}${s.note ? `<p>${h(s.note)}</p>` : ''}${s.place ? card(p, s.place) : ''}</div></details></li>`;
    }).join('')}</ol>` : `<p class="empty glass">${idx === 0 || idx === D.days.length - 1 ? '' : 'היום הזה עוד בבנייה.'}</p>`}`;
}

/* ---- hotels: arches with the hotel and the room, full details to decide in the app ---- */
const li = arr => (arr || []).map(x => `<li>${h(x)}</li>`).join('');
function hotelView() {
  const Hs = (D.hotels && D.hotels.options) || [];
  return `<header class="title">${status()}<h1>איפה ישנים</h1><p>${h(D.hotels ? D.hotels.note : '')}</p></header>${frieze()}
    <div class="rail" id="rail">${Hs.map(o => { const v = hv[o.id] || 'hotel', img = T.blob(v === 'room' ? o.roomPhoto : o.photo);
      return `<article class="hotel"><div class="arch">${img ? `<img alt="${esc(v === 'room' ? 'החדר ב-' + o.name : o.name)}" src="${esc(img)}">` : ''}<div class="shade"></div>
        ${o.pick ? '<span class="chip hot pick">ברירת המחדל לתכנון</span>' : ''}<div class="cap"><b>${h(o.name)}</b><small>${h(o.style || '')}</small></div></div>
        <div class="seg" role="group" aria-label="תמונה"><button data-hv="${esc(o.id)}:hotel" aria-pressed="${v === 'hotel'}">המלון</button><button data-hv="${esc(o.id)}:room" aria-pressed="${v === 'room'}">החדר</button></div>
        <div class="stats"><div><b>${h(o.perNight || o.price)}</b><small>${h(o.price)} ל-5 לילות</small></div><div><b>${h(o.room)}</b><small>${h(o.roomType || 'גודל החדר')}</small></div><div><b>${h(o.bath || 'לא כתוב')}</b><small>אמבטיה</small></div></div>
        <div class="facts glass">
          <p><b>איפה:</b> ${h(o.area)}</p>
          <p><b>ארוחת בוקר:</b> ${h(o.breakfast || '')} · <b>ביטול:</b> ${h(o.cancel || '')}</p>
          <p><b>ציון:</b> ${h(o.score || '')}</p>
          ${o.priceNote ? `<p class="meta">${h(o.priceNote)}</p>` : ''}
        </div>
        <details class="more glass"><summary>מה יש במלון</summary><ul>${li(o.facilities)}</ul></details>
        <div class="pc"><div class="glass"><b>בעד</b><ul>${li(o.pros)}</ul></div><div class="glass"><b>נגד</b><ul>${li(o.cons)}</ul></div></div>
        <p class="links">${a('ניווט', T.goUrl(o), 'go')}${a('במפה', T.mapUrl(o))}${o.source ? a('ב-' + o.source[0], o.source[1]) : ''}</p>
      </article>`; }).join('')}</div>
    <div class="dots" aria-hidden="true">${Hs.map((_, i) => `<i class="${i === hi ? 'on' : ''}"></i>`).join('')}</div>
    ${D.hotels && D.hotels.dropped && D.hotels.dropped.length ? `<h3>מה ירד מהרשימה</h3><ul class="rows">${D.hotels.dropped.map(t => `<li class="glass"><small>${h(t)}</small></li>`).join('')}</ul>` : ''}
    ${(D.stays || []).length ? `<h3>המלון שהוזמן</h3><ul class="rows">${D.stays.map(s => `<li class="glass"><span><b>${h(s.name)}</b><br><small>${[s.dates, s.address, s.note].filter(Boolean).map(h).join(' · ')}</small></span><span class="links">${a('ניווט', T.goUrl(s), 'go')}</span></li>`).join('')}</ul>` : ''}`;
}

/* ---- places: the long list, best fit first ---- */
function placesView() {
  const when = {}; D.days.forEach(d => d.stops.forEach(s => s.place && (when[s.place] = d.title)));
  const all = Object.entries(D.places || {}), kinds = [...new Set(all.map(([, p]) => p.kind).filter(Boolean))];
  return `<header class="title">${status()}<h1>מקומות</h1><p>${all.length ? `${all.length} מקומות שנבדקו, מהמתאים ביותר` : 'הרשימה בבנייה'}</p></header>${frieze()}
    ${all.length ? `<div class="filt">${['', ...kinds].map(k => `<button data-kind="${esc(k)}" aria-pressed="${k === kind}">${h(k || 'הכול')}</button>`).join('')}</div>
    <div class="plist">${all.filter(([, p]) => !kind || p.kind === kind).sort((x, y) => (T.score(y[1]) || 0) - (T.score(x[1]) || 0))
      .map(([id, p]) => `<details class="place glass"><summary>${p.photo ? img(p, 'thumb') : `<span class="fit">${T.score(p) ?? '·'}</span>`}<span><b>${h(p.name)}</b><br><small>${h(when[id] || 'עוד לא בתוכנית')}${T.score(p) != null ? ' · התאמה ' + T.score(p) : ''}</small></span></summary><div class="body">${card(p, id)}</div></details>`).join('')}</div>`
    : `<p class="empty glass">כל מקום נכנס לכאן רק אחרי שבדקתי שהוא פתוח בשעה הזאת ברמדאן, ושהאוכל טוב ולא רק מצטלם טוב.</p>`}`;
}

/* ---- bookings, documents, tasks ---- */
function infoView() {
  const done = T.store.get('tasks', {});
  return `<header class="title">${status()}<h1>הזמנות</h1><p>טיסות, מסמכים ומה שנשאר לסגור</p></header>${frieze()}
    <h3>הזמנות ומסמכים</h3><ul class="rows">${(D.bookings || []).map(b => `<li class="glass"><span><b>${h(b.what)}</b><br><small>${h(b.when)}${b.ref ? ' · ' + h(b.ref) : ''}</small></span>${b.doc ? `<span class="links">${a('מסמך', T.blob(b.doc))}</span>` : ''}</li>`).join('')}</ul>
    ${toBook()}${helpersView()}
    <h3>נשאר לסגור</h3><ul class="rows">${(D.tasks || []).map(t => `<li class="glass"><label><input type="checkbox" data-task="${esc(t.id)}" ${done[t.id] ? 'checked' : ''}> ${h(t.text)}</label></li>`).join('')}</ul>
    ${(D.sources || []).filter(l => l[1]).length ? `<h3>מקורות</h3><p class="links sec">${D.sources.filter(l => l[1]).map(l => a(l[0], l[1])).join('')}</p>` : ''}`;
}

function toBook() {   // every planned place that takes a booking or a ticket: where to book it
  const seen = new Set(), rows = [];
  D.days.forEach(d => d.stops.forEach(s => { const p = D.places[s.place]; if (!p || seen.has(s.place) || !(p.book && (p.book.url || p.book.status))) return; seen.add(s.place); rows.push([d, p]); }));
  return rows.length ? `<h3>מה מזמינים ואיפה</h3><ul class="rows">${rows.map(([d, p]) => `<li class="glass brow">${img(p, 'thumb')}<span><b>${h(p.name)}</b><br><small>${h(d.title)} · ${h(p.book.status || '')}</small></span><span class="links">${a('להזמנה', p.book.url, 'go')}</span></li>`).join('')}</ul>` : '';
}

/* ---- pick: the places to decide on together ---- */
function pickView() {
  const votes = T.store.get('votes', {}), when = {};
  D.days.forEach(d => d.stops.forEach(s => s.place && (when[s.place] = d.title)));
  const all = Object.entries(D.places || {}), f = pickF;
  const n = w => all.filter(([id]) => (votes[id] || '') === w).length;
  const rows = all.filter(([id, p]) => f === 'all' || (f === 'skip' ? p.skip : f === 'open' ? !votes[id] : votes[id] === f))
    .sort((x, y) => (y[1].google?.count || 0) - (x[1].google?.count || 0));
  const fb = (v, l) => `<button data-pf="${v}" aria-pressed="${v === f}">${h(l)}</button>`;
  return `<header class="title">${status()}<h1>מה נכנס לטיול</h1><p>${all.length} מקומות לבחירה, מהכי הרבה ביקורות בגוגל. הסימון נשמר במכשיר הזה.</p></header>${frieze()}
    <div class="filt">${fb('all', 'הכול')}${fb('open', 'לא הוחלט ' + n(''))}${fb('yes', 'בתוכנית ' + n('yes'))}${fb('maybe', 'אולי ' + n('maybe'))}${fb('no', 'לא ' + n('no'))}${fb('skip', 'השארתי בחוץ ' + all.filter(([, p]) => p.skip).length)}</div>
    <div class="plist">${rows.map(([id, p]) => { const g = p.google || {}, v = votes[id] || '';
      return `<article class="pick glass">${img(p, 'pimg')}<div class="ph"><b>${h(p.name)}</b><small>${h([p.kind, p.area].filter(Boolean).join(' · '))}</small></div>
        ${p.skip ? `<p class="skip">למה השארתי בחוץ: ${h(p.skip)}</p>` : ''}
        ${g.count ? `<p class="g"><span class="star">★ ${h(g.rating)}</span> ${Number(g.count).toLocaleString('en-US')} ביקורות בגוגל${g.of ? ` · של ${h(g.of)}` : ''}</p>` : ''}
        ${p.why ? `<p>${h(p.why)}</p>` : ''}<p class="meta">${h([p.price, p.hours].filter(Boolean).join(' · '))}</p>${dishLine(p)}${bookLine(p)}
        <p class="meta">${h(when[id] ? 'בתוכנית: ' + when[id] : 'עוד לא בתוכנית')}</p>
        <p class="links">${a('בגוגל מפות', g.url || T.mapUrl(p), 'go')}${p.viral ? a(/instagram\.com/.test(p.viral) ? 'לרילז' : 'לסרטון', p.viral) : '<span class="nolink">אין עדיין סרטון</span>'}${a('להזמנה', (p.book || {}).url)}</p>
        ${voteRow(id)}</article>`; }).join('')}</div>`;
}

/* ---- notes: one box per page, kept on this device, shared as one text to bring into the plan ---- */
const TABNAME = { hotel: 'מלון', places: 'מקומות', pick: 'בחירה', info: 'הזמנות' };
const noteKey = () => tab === 'today' ? 'day:' + view : tab;
const noteLabel = k => k.startsWith('day:') ? ((D.days.find(d => 'day:' + d.date === k) || {}).title || k.slice(4)) : (TABNAME[k] || k);
function notesBox() {
  const all = T.store.get('notes', {}), k = noteKey(), n = Object.values(all).filter(v => v && v.trim()).length;
  return `<section class="notes glass"><h3>הערות לעמוד הזה</h3>
    <textarea data-note="${esc(k)}" rows="3" placeholder="מה לשנות, להוסיף או לבדוק כאן">${esc(all[k] || '')}</textarea>
    <button class="go" data-share>שיתוף כל ההערות${n ? ` (${n})` : ''}</button>
    <p class="meta" role="status">ההערות נשמרות במכשיר הזה. כדי שייכנסו לתכנון, משתפים אותן ושולחים בשיחה עם Claude.</p></section>`;
}
async function shareNotes(btn) {
  const all = T.store.get('notes', {}), order = [...D.days.map(d => 'day:' + d.date), 'hotel', 'places', 'pick', 'info'];
  const keys = Object.keys(all).filter(k => all[k] && all[k].trim()).sort((x, y) => order.indexOf(x) - order.indexOf(y));
  const msg = btn.parentNode.querySelector('[role=status]');
  if (!keys.length) { msg.textContent = 'עוד אין הערות לשיתוף.'; return; }
  const text = 'הערות לתכנון ' + D.trip.title + '\n\n' + keys.map(k => noteLabel(k) + ':\n' + all[k].trim()).join('\n\n');
  try { if (navigator.share) { await navigator.share({ text }); return; } await navigator.clipboard.writeText(text); msg.textContent = 'ההערות הועתקו. אפשר להדביק אותן בשיחה.'; }
  catch (e) { if (e && e.name === 'AbortError') return; msg.textContent = 'לא הצלחתי לשתף. אפשר להעתיק את הטקסט מהתיבות.'; }
}
function helpersView() {
  const Hs = D.helpers || []; if (!Hs.length) return '';
  return `<h3>מי יכול לסגור את ההזמנות וההסעות</h3><ul class="rows">${Hs.map(x => `<li class="glass"><span><b>${h(x.name)}</b><br><small>${h([x.what, x.proof, x.price].filter(Boolean).join(' · '))}</small></span><span class="links">${a(x.label || 'ביקורות', x.url, 'go')}</span></li>`).join('')}</ul>`;
}

const status = () => [navigator.onLine ? '' : '<span class="chip">בלי אינטרנט, הכול שמור</span>', T.updated ? '<span class="chip hot">עודכן</span>' : ''].join('');
const ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="4"/><path d="M12 3v3M4.2 7.2l2 2M19.8 7.2l-2 2M2 19h20"/></svg>',
  hotel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M12 15v6"/></svg>',
  places: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/></svg>',
  pick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8a2 2 0 0 0 0 4v5h18v-5a2 2 0 0 0 0-4V5H3z"/><path d="M9 5v14" stroke-dasharray="2 2"/></svg>'
};
function draw(anim) {
  const T2 = { today: todayView, hotel: hotelView, places: placesView, pick: pickView, info: infoView }[tab] || todayView;
  const nb = (v, l) => `<button data-tab="${v}" aria-current="${v === tab}">${ICON[v]}<span>${l}</span></button>`;
  $.innerHTML = `<main>${T2()}${notesBox()}</main><nav aria-label="ניווט">${nb('today', 'היום')}${nb('hotel', 'מלון')}${nb('places', 'מקומות')}${nb('pick', 'בחירה')}${nb('info', 'הזמנות')}</nav>`;
  if (!anim) $.querySelectorAll('.rise').forEach(e => e.classList.remove('rise'));
  const rail = document.getElementById('rail');
  if (rail) { const c = rail.children[hi]; if (c) rail.scrollLeft = c.offsetLeft - rail.offsetLeft - 20 * (getComputedStyle(rail).direction === 'rtl' ? -1 : 1);
    rail.addEventListener('scroll', () => { const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2; let best = 0, bd = 1e9;
      [...rail.children].forEach((c, i) => { const b = c.getBoundingClientRect(), dd = Math.abs(b.left + b.width / 2 - mid); if (dd < bd) { bd = dd; best = i; } });
      if (best !== hi) { hi = best; document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === hi)); } }, { passive: true }); }
}

$.addEventListener('click', e => {
  if (e.target.closest('[data-share]')) { shareNotes(e.target.closest('[data-share]')); return; }
  const t = e.target.closest('[data-tab]'), d = e.target.closest('[data-day]'), k = e.target.closest('[data-kind]'), v = e.target.closest('[data-hv]'), pf = e.target.closest('[data-pf]'), vo = e.target.closest('[data-vote]');
  if (t) { tab = t.dataset.tab; draw(true); scrollTo(0, 0); }
  else if (d) { view = d.dataset.day; draw(true); }
  else if (k) { kind = k.dataset.kind; draw(); }
  else if (v) { const [id, w] = v.dataset.hv.split(':'); hv[id] = w; draw(); }
  else if (pf) { pickF = pf.dataset.pf; draw(); }
  else if (vo) { const [id, w] = vo.dataset.vote.split(':'), all = T.store.get('votes', {}); all[id] = all[id] === w ? '' : w; T.store.set('votes', all);
    if (tab === 'pick') draw(); else vo.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === vo && all[id] === w)); }
});
/* swipe: on the day screen it moves between days, elsewhere between tabs. In RTL the next item sits to the left, so a swipe to the right moves forward */
const TABS = ['today', 'hotel', 'places', 'pick', 'info'];
let sw = null;
$.addEventListener('touchstart', e => { const x = e.target.closest('.rail, .mapbox, .days, .filt, iframe, input, textarea');
  sw = x || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }; }, { passive: true });
$.addEventListener('touchend', e => { if (!sw) return; const c = e.changedTouches[0], dx = c.clientX - sw.x, dy = c.clientY - sw.y, dt = Date.now() - sw.t; sw = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 700) return;
  const step = dx > 0 ? 1 : -1;
  if (tab === 'today') { const i = D.days.findIndex(d => d.date === view), j = i + step;
    if (i < 0 || j < 0 || j >= D.days.length) return; view = D.days[j].date; draw(true); scrollTo(0, 0); }
  else { const j = TABS.indexOf(tab) + step; if (j < 0 || j >= TABS.length) return; tab = TABS[j]; draw(true); scrollTo(0, 0); }
}, { passive: true });
$.addEventListener('change', e => { const id = e.target.dataset.task; if (id) T.store.set('tasks', { ...T.store.get('tasks', {}), [id]: e.target.checked }); });
let noteT;
$.addEventListener('input', e => { const k = e.target.dataset.note; if (k == null) return; const v = e.target.value;
  clearTimeout(noteT); noteT = setTimeout(() => { const all = T.store.get('notes', {}); all[k] = v; T.store.set('notes', all); }, 300); });
addEventListener('online', () => UI.refresh()); addEventListener('offline', () => UI.refresh());
