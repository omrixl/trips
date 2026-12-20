/* Trip engine, shared by every trip app: unlock, decrypt, offline, trip time, helpers. No UI and no design here.
   The trip's own app.js defines  window.UI = { lock(msg, submit), start(), refresh() }  and reads everything from T. */
'use strict';
const T = (() => {
  const K = 'trip:' + location.pathname + ':';   // storage is shared by the whole site, so keys carry this app's path
  const store = {
    get(k, d) { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:|blob:|tel:|mailto:)/.test(u || '') ? u : '';

  // Hebrew page with Latin names, prices and times inside it: h() escapes the text and isolates every
  // left-to-right run, so "Calle de Atocha 34" or "10:00–11:30" never reorders. Use h() for all data text.
  const LTR = /(?:[€$£₪](?=\d))?[A-Za-z0-9\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F .,:;'’&@%€$£°+\/()–-]*[A-Za-z0-9\u00C0-\u024F%€$£°)]|(?:[€$£₪](?=\d))?[A-Za-z0-9\u00C0-\u024F]/g;
  const h = s => esc(String(s ?? '').replace(LTR, m => m.endsWith(')') && !m.includes('(') ? '\x01' + m.slice(0, -1) + '\x02)' : '\x01' + m + '\x02'))
    .replace(/\x01/g, '<bdi dir="ltr">').replace(/\x02/g, '</bdi>');

  /* ---- unlock: data.enc = [4-byte header length][header JSON][AES-GCM of: 4-byte JSON length, trip JSON, files] ---- */
  let D, enc, urls = {}, hiddenAt = 0;
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const u32 = (b, at) => new DataView(b.buffer, b.byteOffset + at, 4).getUint32(0);
  async function decrypt(buf, code) {
    const hl = u32(buf, 0), head = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + hl)));
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim()), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(head.salt), iterations: head.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(head.iv) }, key, buf.subarray(4 + hl)));
    const jl = u32(pt, 0), data = JSON.parse(new TextDecoder().decode(pt.subarray(4, 4 + jl)));
    Object.values(urls).forEach(u => URL.revokeObjectURL(u)); urls = {};
    for (const [name, [off, len, type]] of Object.entries(data.blobs || {})) urls[name] = URL.createObjectURL(new Blob([pt.subarray(4 + jl + off, 4 + jl + off + len)], { type }));
    return [data, head.iv];
  }
  const hashCode = () => decodeURIComponent((/[#&]k=([^&]+)/.exec(location.hash) || [])[1] || '');
  async function open(code, typed) {
    const again = msg => UI.lock(msg, c => open(c, true));
    if (!code) return again('');
    try { const r = await fetch('data.enc', { cache: 'no-cache' }); if (!r.ok) throw 0; enc = new Uint8Array(await r.arrayBuffer()); }
    catch (e) { if (!enc) return again('אין חיבור. צריך לפתוח את האפליקציה פעם אחת עם אינטרנט.'); }
    let iv; try { [D, iv] = await decrypt(enc, code); } catch (e) { return again(typed ? 'הקוד לא נכון. אפשר לנסות שוב.' : ''); }
    store.set('code', code.trim());
    api.updated = store.get('iv', iv) !== iv; store.set('iv', iv);   // true when a newer plan than the last one seen was loaded
    // Keep the code in the address: "Add to Home Screen" saves the address as it is, code included.
    if (!hashCode()) history.replaceState(null, '', location.pathname + location.search + '#k=' + encodeURIComponent(code.trim()) + location.hash.replace(/^#/, '&'));
    UI.start(); refreshWeather();
    // Save remote photos for offline while there is a connection. Photos packed inside data.enc need nothing.
    if (navigator.onLine) [...Object.values(D.places || {}), ...(D.stays || [])].forEach(p => /^https:/.test(p.photo || '') && fetch(p.photo, { mode: 'no-cors' }).catch(() => {}));
  }

  /* ---- trip time ---- */
  const toMin = t => { const m = /(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const shift = (date, days) => new Date(Date.parse(date + 'T12:00Z') + days * 864e5).toISOString().slice(0, 10);
  function now() {   // clock at the destination. The trip day ends at 05:00, so a night out stays on its own day. Test with #at=2027-03-05T23:30
    let m = /[#&]at=(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)/.exec(location.hash), date, min;
    if (m) { date = m[1]; min = +m[2] * 60 + +m[3]; } else {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: D.trip.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
      date = `${p.year}-${p.month}-${p.day}`; min = +p.hour * 60 + +p.minute;
    }
    return min < 300 ? { date: shift(date, -1), min: min + 1440 } : { date, min };
  }
  function live() {   // where the trip stands right now: phase, today's day, the stop happening now (cur) and the next one (next); -1 = none
    const n = now(), day = D.days.find(d => d.date === n.date) || null; let cur = -1, next = -1;
    const at = (t, i) => { const v = toMin(t); return v != null && i > 0 && v < 300 ? v + 1440 : v; };
    if (day) day.stops.forEach((s, i) => {
      const a = at(s.t, i), b = at(s.end, i) ?? (day.stops[i + 1] ? at(day.stops[i + 1].t, i + 1) : null);
      if (a == null) return;
      if (a <= n.min && (b == null || n.min < b)) cur = i; else if (a > n.min && next < 0) next = i;
    });
    return { ...n, day, cur, next, phase: n.date < D.trip.from ? 'before' : n.date > D.trip.to ? 'after' : 'during' };
  }

  /* ---- places ---- */
  const query = p => encodeURIComponent(p.maps || [p.name, p.address].filter(Boolean).join(', '));
  const mapUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + query(p);
  const goUrl = (p, mode) => `https://www.google.com/maps/dir/?api=1&destination=${query(p)}&travelmode=${mode || 'walking'}`;   // from where the phone is now
  const blob = name => urls[name] || (/^https:/.test(name || '') ? name : '');   // a packed file, or a remote photo address
  function score(p) {   // 0-100 fit, from the place's marks (0-10 each) and this trip's weights in trip.criteria
    const c = Object.entries(D.trip.criteria || {}), w = c.reduce((a, [, v]) => a + v, 0);
    return p.score && w ? Math.round(10 * c.reduce((a, [k, v]) => a + v * (p.score[k] || 0), 0) / w) : null;
  }
  function plot(pts) {   // [lat, lon] points -> [x, y] in 0..100 on a north-up square with true proportions: the offline route map
    const xy = pts.map(([lat, lon]) => [lon * Math.PI / 180, -Math.asinh(Math.tan(lat * Math.PI / 180))]);
    const lo = i => Math.min(...xy.map(p => p[i])), hi = i => Math.max(...xy.map(p => p[i]));
    const span = Math.max(hi(0) - lo(0), hi(1) - lo(1)) || 1;
    return xy.map(p => [0, 1].map(i => +(50 + 80 * (p[i] - (lo(i) + hi(i)) / 2) / span).toFixed(1)));
  }

  /* ---- weather: forecast for the trip dates once they are in range, kept 3 hours, shown from the saved copy offline ---- */
  function refreshWeather() {
    const w = store.get('wx'), c = D.trip.center;
    if (!c || !navigator.onLine || (w && Date.now() - w.at < 108e5)) return;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c[0]}&longitude=${c[1]}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&start_date=${D.trip.from}&end_date=${D.trip.to}`)
      .then(r => r.ok ? r.json() : null).then(j => { if (j && j.daily) { store.set('wx', { at: Date.now(), d: j.daily }); UI.refresh && UI.refresh(); } }).catch(() => {});
  }
  function weather(date) {
    const d = (store.get('wx') || {}).d, i = d ? d.time.indexOf(date) : -1;
    return i < 0 ? null : { min: Math.round(d.temperature_2m_min[i]), max: Math.round(d.temperature_2m_max[i]), rain: d.precipitation_probability_max[i] };
  }

  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  addEventListener('DOMContentLoaded', () => open(hashCode() || store.get('code', ''), false));
  addEventListener('hashchange', () => { if (!D && hashCode()) open(hashCode(), true); });
  document.addEventListener('visibilitychange', () => {   // back after 10 minutes or more: load the newest plan and jump to now
    if (document.hidden) hiddenAt = Date.now(); else if (D && Date.now() - hiddenAt > 6e5) open(store.get('code', ''), false); else if (D && UI.refresh) UI.refresh();
  });

  const api = { get data() { return D; }, updated: false, esc, h, safeUrl, store, toMin, live, mapUrl, goUrl, blob, score, plot, weather };
  return api;
})();
