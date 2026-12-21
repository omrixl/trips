/* Galilee, December: a small countryside retreat. Editorial photography, pine green and warm stone.
   This is the presentation layer only. Trip content and its photos stay in the encrypted pack. */
'use strict';
const $ = document.getElementById('app'), {h,esc} = T;
const tabs = [['today','היום'],['stay','לינה'],['places','מקומות'],['choice','בחירה'],['info','הזמנות']];
const title = 'ורד הגליל';
let D, view = 'today', dayIndex = 0, kind = '', decisionFilter = '', pointer = null;
const path = {
  today:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M7 3v4m10-4v4M4 10h16m-12 4h3m2 0h3m-8 4h3"/>',
  stay:'<path d="m3 12 9-8 9 8M5 10v10h14V10m-11 10v-6h6v6"/>',
  places:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  choice:'<path d="M9 8h11m-11 8h11M3 7l2 2 3-4M3 15l2 2 3-4"/>',
  info:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  route:'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron:'<path d="m14 6-6 6 6 6"/>',
  pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
  cloud:'<path d="M7 17a5 5 0 1 1 .8-9.94A6 6 0 0 1 19 10a3.5 3.5 0 0 1-.5 7Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-5.6-5.6l-2.3 2.3m1.9 4.9a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 5.6 5.6l2.3-2.3"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  leaf:'<path d="M20 4C10 3 3 7 4 15c1 6 9 7 13 2 3-4 3-10 3-13ZM4 20 15 9"/>',
  coffee:'<path d="M4 4h12v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V4Zm12 1h1a3 3 0 0 1 0 6h-1M3 21h16"/>',
  food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18m9-18v18m0-8h4V3c-3 0-4 4-4 10"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>'
};
function icon(name, cls='') {return `<svg class="ic ${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path[name] || path.pin}</svg>`;}
const url = u => esc(T.safeUrl(u));
function a(label,u,cls='',ico=''){return T.safeUrl(u) ? `<a class="action ${cls}" href="${url(u)}" target="_blank" rel="noopener">${ico?icon(ico):''}${h(label)}</a>` : '';}
const dateLabel = iso=>{const d=new Date(iso+'T12:00:00');return new Intl.DateTimeFormat('he-IL',{weekday:'long',day:'numeric',month:'long'}).format(d);};
const fmtDate = iso=>iso && /^\d{4}-\d\d-\d\d$/.test(iso) ? iso.slice(8)+'.'+iso.slice(5,7) : iso;
const dayName = day=>day.title?.split(' · ')[0] || dateLabel(day.date);
const stay = ()=>D.stays?.[0];
const placeOf = s=>D.places?.[s.place] || null;
const stopName = s=>s.title || placeOf(s)?.name || '';
const travelMin = s=>typeof s.min==='number'?s.min:Number((s.route||'').match(/(\d+)\s*(?:דק|min)/)?.[1]||0);
const decision = id=>T.store.get('choices',{})[id] || '';
function selectedStatus(tag){return tag==='מאושר'?'confirmed':/צריך להזמין|כרטיסים|רשימת אורחים|בבירור/.test(tag||'')?'pending':'flexible';}
function badge(txt,cls=''){return txt?`<span class="badge ${cls||selectedStatus(txt)}">${h(txt)}</span>`:'';}
const choiceLabels = [['in','בתוכנית'],['maybe','אולי'],['out','לא']];
const pick = (id)=>`<div class="decision" role="group" aria-label="בחירת המקום">${choiceLabels.map(([key,label])=>`<button type="button" data-choice-id="${esc(id)}" data-choice="${key}" aria-pressed="${decision(id)===key}">${h(label)}</button>`).join('')}</div>`;
function img(p,cls='',eager=false){
  const u=p && T.blob(p.photo); return u ? `<img class="${cls}" src="${esc(u)}" alt="${esc(p.name||'')}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" onerror="this.hidden=true;this.parentElement.classList.add('photo-failed')">` : '';
}
function credits(p){const q=p?.photo_credit || (p?.links||[]).find(x=>/תמונ|צילום/.test(String(x[0])))?.[1];return q?a('מקור התמונה',q,'credit') : '';}
function gallery(p, cls=''){const photo=img(p,'photo');return photo?`<figure class="photo-frame ${cls}">${photo}<figcaption>${credits(p)}</figcaption></figure>`:'';}
function meta(p){return [p?.kind,p?.area,p?.price,p?.hours].filter(Boolean).map(h).join('<span class="sep"> · </span>');}
function plannedDays(id){
  const direct=[], backup=[];
  D.days.forEach(d=>{if(d.stops.some(s=>s.place===id))direct.push(dayName(d));else if(d.stops.some(s=>s.options?.includes(id)))backup.push(dayName(d));});
  return direct.length?direct.join(', '):backup.length?'חלופה · '+backup.join(', '):'לא בתוכנית';
}
function detailsOf(p,id,withPhoto=true){
  const b=p.book||{},ss=T.score(p), extra=(p.links||[]).filter(x=>!(/תמונ|צילום/.test(String(x[0])))&&x[1]!==b.url);
  return `<div class="place-body">
    ${withPhoto?gallery(p):''}
    ${p.why?`<p class="why">${h(p.why)}</p>`:''}
    <div class="place-facts">${p.kind?'<div><b>סוג</b><span>'+h(p.kind)+'</span></div>':''}${p.area?'<div><b>אזור</b><span>'+h(p.area)+'</span></div>':''}${p.price?'<div><b>מחיר</b><span>'+h(p.price)+'</span></div>':''}${p.hours?'<div><b>שעות</b><span>'+h(p.hours)+'</span></div>':''}</div>
    ${p.kids?`<p class="smallnote"><b>לילדים:</b> ${h(p.kids)}</p>`:''}
    ${p.dishes?.length?`<section class="dishes"><b>${icon('food')} מנות חובה</b><ul>${p.dishes.map(x=>'<li>'+h(x)+'</li>').join('')}</ul></section>`:''}
    ${b.url?`<div class="bookingline"><span><b>הזמנה</b> ${badge(b.status)}</span>${a('איפה מזמינים',b.url,'outline','link')}</div>`:''}
    ${ss==null?'':`<details class="fitdetail" data-open-key="fit-${esc(id)}"><summary>התאמה לטיול <b dir="ltr">${ss}/100</b>${icon('chevron')}</summary><div>${Object.entries(p.score||{}).map(([k,v])=>`<span>${h(k)} <b dir="ltr">${h(v)}/10</b></span>`).join('')}</div></details>`}
    <div class="actions">${a('ניווט',T.goUrl(p,'driving'),'primary','route')}${a('במפה',T.mapUrl(p),'outline','map')}${a('לסרטון',p.viral,'outline','video')}${extra.map(x=>a(x[0],x[1],'outline','link')).join('')}</div>
    ${!p.viral && p.viral_none?'<p class="smallnote">לא נמצא סרטון מתאים.</p>':''}
    ${id?pick(id):''}
  </div>`;
}
function pointTile([lat,lon],z){
  const n=256*2**z,r=Math.max(-85.05112878,Math.min(85.05112878,lat))*Math.PI/180;
  return [(lon+180)/360*n,(1-Math.asinh(Math.tan(r))/Math.PI)/2*n];
}
function routeUrl(points){
  const q=p=>encodeURIComponent(p.coords.join(','));
  return points.length>1?`https://www.google.com/maps/dir/?api=1&origin=${q(points[0])}&destination=${q(points.at(-1))}&travelmode=driving${points.length>2?'&waypoints='+points.slice(1,-1).map(q).join('%7C'):''}`:T.mapUrl(points[0]);
}
function segmentUrl(from,to){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from.coords.join(','))+'&destination='+encodeURIComponent(to.coords.join(','))+'&travelmode=driving';}
function routeMap(pins){
  if(!pins.length)return '';
  const coords=pins.map(s=>placeOf(s).coords), W=432,H=310,M=40;
  const lo=(p,i)=>Math.min(...p.map(x=>x[i])),hi=(p,i)=>Math.max(...p.map(x=>x[i]));let z=15,points;
  for(;z>=2;z--){points=coords.map(c=>pointTile(c,z));if(hi(points,0)-lo(points,0)<=W-2*M&&hi(points,1)-lo(points,1)<=H-2*M)break;}
  const left=(lo(points,0)+hi(points,0)-W)/2,top=(lo(points,1)+hi(points,1)-H)/2;
  const xy=points.map(([x,y])=>[x-left,y-top]);
  const fallback=T.plot(coords).map(([x,y])=>[W/2+(x-50)*3.1,H/2+(y-50)*3.1]);
  function overlay(pts){
    const used=[];
    const radius=12;
    const candidates=[[0,0],[27,0],[-27,0],[0,-27],[0,27],[25,-25],[-25,-25],[25,25],[-25,25],[49,0],[-49,0]];
    const nodes=pts.map(([x,y],i)=>{
      const best=candidates.map(([dx,dy])=>[Math.max(15,Math.min(W-15,x+dx)),Math.max(15,Math.min(H-15,y+dy))]).find(([a,b])=>used.every(([u,v])=>Math.hypot(a-u,b-v)>28))||[x,y];
      used.push(best);const [px,py]=best;return `<g><circle class="map-anchor" cx="${x}" cy="${y}" r="3"/>${Math.hypot(px-x,py-y)>3?`<line x1="${x}" y1="${y}" x2="${px}" y2="${py}" class="pin-leader"/>`:''}<circle class="map-pin" cx="${px}" cy="${py}" r="${radius}"/><text x="${px}" y="${py}" dy=".34em">${i+1}</text></g>`;
    }).join('');
    return `<svg class="map-overlay" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts.map(p=>p.join(',')).join(' ')}"/>${nodes}</svg>`;
  }
  let tiles='';
  if(navigator.onLine){const count=2**z;for(let x=Math.floor(left/256);x<=Math.floor((left+W-1)/256);x++)for(let y=Math.floor(top/256);y<=Math.floor((top+H-1)/256);y++){
    if(y<0||y>=count)continue;const tx=((x%count)+count)%count;
    tiles+=`<img class="map-tile" alt="" referrerpolicy="strict-origin-when-cross-origin" src="https://tile.openstreetmap.org/${z}/${tx}/${y}.png" style="left:${(x*256-left)/W*100}%;top:${(y*256-top)/H*100}%;width:${256/W*100}%;height:${256/H*100}%">`;
  }}
  return `<section class="map-panel panel" aria-label="מפת המסלול">
    <div class="panel-heading"><h3>${icon('map')} מסלול הנסיעה</h3><span>${pins.length} עצירות</span></div>
    <div class="map-viewport" role="group" aria-label="מפת העצירות לפי הסדר"><div class="map-schematic">${overlay(fallback)}</div>${tiles?`<div class="map-online">${tiles}${overlay(xy)}<a class="map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>`:''}</div>
    <div class="map-caption"><span data-map-status>${tiles?'טוען מפת כבישים…':'מפה סכמטית במצב לא מקוון'}</span><span>קו מקווקו: סדר העצירות</span></div>
    <ol class="map-legend">${pins.map((s,i)=>`<li><span class="pin">${i+1}</span>${h(placeOf(s).name)}</li>`).join('')}</ol>
    <div class="map-actions">${a('כל המסלול בגוגל מפות',routeUrl(pins.map(placeOf)),'primary','route')}</div>
  </section>`;
}
function finishMap(){
  const panel=$.querySelector('.map-panel'),online=panel?.querySelector('.map-online');if(!online)return;
  const tiles=[...online.querySelectorAll('.map-tile')],caption=panel.querySelector('[data-map-status]');let pending=tiles.length,failed=false;
  const done=(im,ok)=>{if(im.dataset.checked)return;im.dataset.checked='1';pending--;failed||=!ok;if(!pending&&panel.isConnected){if(!failed){panel.classList.add('map-ready');caption.textContent='מפת כבישים';}else caption.textContent='מפה סכמטית (מפת הכבישים אינה זמינה)';}};
  tiles.forEach(im=>{im.addEventListener('load',()=>done(im,true),{once:true});im.addEventListener('error',()=>done(im,false),{once:true});if(im.complete)done(im,im.naturalWidth>0)});
}
function navigation(){
  const l=T.live(),status=(!navigator.onLine?'לא מקוון':T.updated?'תוכנית עודכנה':'');
  return `<header class="site-head"><button type="button" class="brand" data-view="today" aria-label="חזרה לתוכנית היום"><span class="brand-mark">${icon('leaf')}</span><span><b>${h(title)}</b><small>${h(D.trip.dates)}</small></span></button><nav aria-label="ניווט ראשי">${tabs.map(([key,label])=>`<button type="button" data-view="${key}" aria-current="${view===key?'page':'false'}">${icon(key)}<span>${h(label)}</span></button>`).join('')}</nav>${status?`<span class="status-chip">${icon('check')}${h(status)}</span>`:'<span class="nav-space"></span>'}</header>`;
}
function hero(){
  const L=T.live(),p=stay()||Object.values(D.places)[0],days=Math.round((Date.parse(D.trip.from)-Date.parse(L.date))/864e5);
  const count=L.phase==='before'?`עוד ${days} ימים לטיול`:L.phase==='during'?`יום ${D.days.indexOf(L.day)+1} מתוך ${D.days.length}`:'הטיול הסתיים';
  return `<section class="hero"><div class="hero-copy"><p class="hero-kicker">סוף שבוע בצפון</p><h1>${h(title)}</h1><p class="hero-date">${h(D.trip.dates)}</p><div class="hero-status">${icon('today')}${h(count)}${!navigator.onLine?'<span class="hero-dot"></span><span>שמור לשימוש לא מקוון</span>':''}</div></div><div class="hero-image">${img(p,'hero-photo',true)}</div>${p?.name?`<span class="hero-credit">${h(p.name)}${credits(p)?' · '+credits(p):''}</span>`:''}</section>`;
}
function daySelector(day){
  return `<div class="day-toolbar"><div class="day-header"><h2>${h(day.title)}</h2></div><div class="day-strip" role="group" aria-label="בחירת יום">${D.days.map((d,i)=>`<button type="button" class="day-button" data-day="${i}" aria-pressed="${i===dayIndex}"><span>${h(dayName(d))}</span><b dir="ltr">${h(fmtDate(d.date))}</b></button>`).join('')}</div></div>`;
}
function nowSpot(day){
  const L=T.live();if(L.day!==day||L.phase!=='during')return '';
  const i=L.cur>=0?L.cur:L.next;if(i<0)return '';
  const s=day.stops[i],p=placeOf(s),at=L.cur>=0?T.toMin(s.end):T.toMin(s.t),diff=at==null?null:at-L.min;
  return `<section class="now-spot panel">${p?img(p,'now-photo',true):''}<div class="now-content"><span class="now-label">${icon('clock')}${L.cur>=0?'עכשיו':'התחנה הבאה'}</span><h2>${h(stopName(s))}</h2><p><bdi dir="ltr">${h(s.t+(s.end?'–'+s.end:''))}</bdi>${diff!==null&&diff>=0?' · '+h(L.cur>=0?'נותרו '+diff+' דקות':'בעוד '+diff+' דקות'):''}</p>${p?a('ניווט',T.goUrl(p,'driving'),'primary','route'):''}</div></section>`;
}
function timeline(day,pins){
  const L=T.live();let prev=null;
  return `<ol class="timeline">${day.stops.map((s,i)=>{
    const p=placeOf(s),n=pins.indexOf(s)+1,st=L.day!==day?'':i===L.cur?'current':i===L.next?'next':i<(L.cur>=0?L.cur:L.next>=0?L.next:1e9)?'past':'';
    const from=prev;if(p?.coords)prev=p;
    const route=s.route?`<p class="stop-route">${icon('route')}${h(s.route)}${from?.coords&&p?.coords?a('איך מגיעים',segmentUrl(from,p),'text-action','') : ''}</p>`:'';
    return `<li class="stop-row ${st}"><div class="stop-time"><b dir="ltr">${h(s.t)}</b>${s.end?`<span dir="ltr">${h(s.end)}</span>`:''}</div><div class="timeline-rail"><span></span></div>
      <details class="stop-details" data-open-key="stop-${dayIndex}-${i}" ${st==='current'?'open':''}>
        <summary>${p?img(p,'stop-thumb'):''}<div class="stop-main"><div class="stop-name">${n?`<span class="pin">${n}</span>`:''}<b>${h(stopName(s))}</b></div><div class="stop-meta">${p?.area?`<span>${h(p.area)}</span>`:''}${s.route?`<span>${h(s.route)}</span>`:''}</div><div class="stop-badges">${st==='current'?badge('עכשיו','live'):st==='next'?badge('הבא','live'):''}${badge(s.tag)}</div></div>${icon('chevron','disclosure')}</summary>
        <div class="stop-expanded">${route}${s.note?`<p class="stop-note">${h(s.note)}</p>`:''}${p?detailsOf(p,s.place):''}${s.options?.length?`<section class="alternatives"><h3>אפשרויות נוספות</h3>${s.options.filter(id=>D.places[id]).map(id=>`<details class="alternative" data-open-key="alternative-${dayIndex}-${i}-${esc(id)}"><summary>${img(D.places[id],'mini-thumb')}<b>${h(D.places[id].name)}</b>${icon('chevron','disclosure')}</summary>${detailsOf(D.places[id],id)}</details>`).join('')}</section>`:''}</div>
      </details></li>`;
  }).join('')}</ol>`;
}
function stayTeaser(){
  const p=stay();if(!p)return '';
  return `<section class="stay-teaser panel"><div class="panel-heading"><h3>${icon('stay')} הלינה שלנו</h3>${badge('מאושר')}</div><div class="stay-teaser-photo">${img(p,'stay-thumb')}</div><div class="stay-teaser-copy"><h3>${h(p.name)}</h3><p>${h(p.dates)}</p><button type="button" class="text-action" data-view="stay">פרטי הלינה ${icon('chevron')}</button></div></section>`;
}
function dayView(){
  const day=D.days[dayIndex],pins=day.stops.filter(s=>placeOf(s)?.coords?.length===2),wx=T.weather(day.date),drive=day.stops.reduce((a,s)=>a+travelMin(s),0),hours=Math.floor(drive/60),minutes=drive%60;
  return hero()+daySelector(day)+nowSpot(day)+`<div class="day-grid"><section class="agenda panel"><div class="agenda-head"><div><h3>לוח הזמנים</h3><p>${h(day.summary||'')}</p></div><div class="day-facts">${drive?`<span>${icon('route')} ${h((hours?hours+' ש׳ ':'')+(minutes?minutes+' דק׳':''))}</span>`:''}${wx?`<span>${icon(wx.rain>35?'cloud':'sun')} <bdi dir="ltr">${h(wx.min+'°–'+wx.max+'°')}</bdi> · גשם ${h(wx.rain+'%')}</span>`:''}</div></div>${timeline(day,pins)}</section><aside class="day-aside">${routeMap(pins)}${stayTeaser()}</aside></div>`;
}
function sectionTitle(name,desc=''){return `<header class="section-title"><h1>${h(name)}</h1>${desc?`<p>${h(desc)}</p>`:''}</header>`;}
function stayView(){
  return sectionTitle('הלינה')+(D.stays||[]).map((s,i)=>`<article class="stay-feature panel"><div class="stay-image">${img(s,'stay-large',true)}<span class="image-credit">${credits(s)}</span></div><div class="stay-description">${badge('מאושר')}<h2>${h(s.name)}</h2><p class="stay-dates">${icon('today')}${h(s.dates)}</p>${s.address?`<p class="stay-address">${icon('pin')}${h(s.address)}</p>`:''}${s.note?`<p class="stay-note">${h(s.note)}</p>`:''}<div class="actions">${a('ניווט לחווה',T.goUrl(s,'driving'),'primary','route')}${a('אתר המקום',s.url,'outline','link')}${(s.links||[]).filter(x=>!(/תמונ|צילום/.test(String(x[0])))).map(x=>a(x[0],x[1],'outline','link')).join('')}</div></div></article>`).join('');
}
function placeTile(id,p,choice=false){
  const ss=T.score(p),when=plannedDays(id);
  return `<article class="place-tile panel" data-pkind="${esc(p.kind)}" data-decision="${esc(decision(id))}"><div class="tile-photo">${img(p,'tile-image')}<span class="tile-kind">${h(p.kind)}</span>${ss==null?'':`<span class="tile-fit" aria-label="התאמה ${ss} מתוך 100"><b dir="ltr">${ss}</b><small>התאמה</small></span>`}</div><div class="tile-body"><p class="tile-area">${h(p.area)} <span>·</span> ${h(when)}</p><h2>${h(p.name)}</h2>${p.why?`<p class="tile-why">${h(p.why)}</p>`:''}${p.price?`<p class="tile-price">${h(p.price)}</p>`:''}<div class="tile-actions">${a('ניווט',T.goUrl(p,'driving'),'primary','route')}${a('במפה',T.mapUrl(p),'outline','map')}${choice?a('לסרטון',p.viral,'outline','video'):''}</div>${pick(id)}<details class="tile-details" data-open-key="place-${esc(id)}"><summary>כל הפרטים ${icon('chevron','disclosure')}</summary>${detailsOf(p,id,false)}${credits(p)}</details></div></article>`;
}
function placesView(choice=false){
  const all=Object.entries(D.places), kinds=[...new Set(all.map(([,p])=>p.kind))];let items=all;
  if(choice){if(decisionFilter)items=items.filter(([id])=>decisionFilter==='new'?!decision(id):decision(id)===decisionFilter);}
  else if(kind)items=items.filter(([,p])=>p.kind===kind);
  items.sort((x,y)=>choice?((y[1].google?.count||0)-(x[1].google?.count||0))||((T.score(y[1])||0)-(T.score(x[1])||0)):((T.score(y[1])||0)-(T.score(x[1])||0)));
  let filters=choice?[['','הכול'],['new','טרם נבחר'],...choiceLabels]:[['','הכול'],...kinds.map(k=>[k,k])];
  return sectionTitle(choice?'בחירת מקומות':'מקומות',choice?'סמנו את המקומות המועדפים עליכם. הבחירה נשמרת במכשיר.':`${all.length} מקומות, לפי מידת ההתאמה לטיול`)+
  `<div class="filters" role="group" aria-label="סינון">${filters.map(([v,label])=>{const yes=choice?decisionFilter===v:kind===v;const count=choice?all.filter(([id])=>!v||v==='new'&&!decision(id)||decision(id)===v).length:all.filter(([,p])=>!v||v===p.kind).length;return `<button type="button" data-${choice?'decision-filter':'kind'}="${esc(v)}" aria-pressed="${yes}">${h(label)} <span>${count}</span></button>`;}).join('')}</div><div class="places-grid">${items.length?items.map(([id,p])=>placeTile(id,p,choice)).join(''):'<div class="empty">אין מקומות בסינון הזה.</div>'}</div>`;
}
function infoView(){
  const done=T.store.get('tasks',{}), seen=new Set(),book=[];(D.days||[]).forEach(d=>d.stops.forEach(s=>{const p=placeOf(s);if(p?.book&&!seen.has(s.place)){seen.add(s.place);book.push([d,s,p]);}}));
  return sectionTitle('הזמנות ומשימות','פרטי ההזמנות וכל מה שצריך לסגור לפני היציאה')+
  `<div class="info-grid"><section class="panel info-panel"><div class="panel-heading"><h3>${icon('info')} ההזמנות</h3></div><div class="info-body">${(D.bookings||[]).map(b=>`<article class="booking-record"><span class="record-icon">${icon('check')}</span><div><b>${h(b.what)}</b><p>${h(b.when)}</p>${b.ref?`<p class="reference">אסמכתא: ${h(b.ref)}</p>`:''}${a('מסמך',T.blob(b.doc),'outline','info')}</div></article>`).join('')}${book.length?`<h3 class="subheading">הזמנות לאורך המסלול</h3>${book.map(([d,s,p])=>`<article class="booking-record">${img(p,'booking-image')}<div><b>${h(p.name)}</b><p>${h(dayName(d)+' · '+s.t)} ${badge(p.book.status||s.tag)}</p>${a('איפה מזמינים',p.book.url,'outline','link')}</div></article>`).join('')}`:''}</div></section>
  <section class="panel info-panel"><div class="panel-heading"><h3>${icon('choice')} משימות פתוחות</h3><span>${(D.tasks||[]).filter(t=>done[t.id]).length}/${(D.tasks||[]).length}</span></div><div class="info-body task-list">${(D.tasks||[]).map(t=>`<label class="task ${done[t.id]?'done':''}"><input type="checkbox" data-task="${esc(t.id)}" ${done[t.id]?'checked':''}><span>${h(t.text)}${t.due?`<small>עד ${h(fmtDate(t.due))}</small>`:''}</span></label>`).join('')}</div></section></div>
  <details class="panel source-panel" data-open-key="sources"><summary>מקורות וקישורים ${icon('chevron','disclosure')}</summary><div class="actions">${(D.sources||[]).map(l=>a(l[0],l[1],'outline','link')).join('')}</div></details>`;
}
function lockScreen(msg,submit){
  $.innerHTML=`<main class="lock-page"><div class="lock-art"><div class="landform" aria-hidden="true"></div><span class="lock-mark">${icon('leaf')}</span><div><p>סוף שבוע בצפון</p><h1>${h(title)}</h1></div></div><form class="lock-form"><span class="lock-symbol">${icon('lock')}</span><h2>פתיחת הטיול</h2><p>הכניסו את קוד הגישה שקיבלתם.</p><label for="trip-code">קוד הגישה</label><input id="trip-code" name="code" placeholder="קוד" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" type="password" required><p class="lock-error" role="status">${h(msg)}</p><button type="submit" class="action primary">פתיחה</button><small>אחרי פתיחה ראשונה ניתן להשתמש באתר גם ללא חיבור לאינטרנט.</small></form></main>`;
  $.querySelector('form').onsubmit=e=>{e.preventDefault();submit(e.target.code.value)};
}
function draw(){
  const content=view==='today'?dayView():view==='stay'?stayView():view==='places'?placesView():view==='choice'?placesView(true):infoView();
  $.innerHTML=`<div class="app-shell">${navigation()}<main id="main-content" class="content view-${view}">${content}</main></div>`;
  if(view==='today')finishMap();
}
function activate(v){view=v;draw();scrollTo({top:0,behavior:'instant'});}
window.UI={
  lock:lockScreen,
  start(){D=T.data;document.title=D.trip.title||title;const L=T.live();dayIndex=L.day?Math.max(0,D.days.indexOf(L.day)):L.phase==='after'?D.days.length-1:0;view='today';draw();},
  refresh(){if(!D)return;const y=scrollY,opened=new Set([...$.querySelectorAll('details[open][data-open-key]')].map(el=>el.dataset.openKey));draw();$.querySelectorAll('details[data-open-key]').forEach(el=>{if(opened.has(el.dataset.openKey))el.open=true});scrollTo(0,y);}
};
$.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.view){activate(btn.dataset.view);return;}
  if(btn.dataset.day!==undefined){dayIndex=Number(btn.dataset.day);draw();const y=$.querySelector('.day-toolbar')?.getBoundingClientRect().top+scrollY; if(scrollY>y)scrollTo(0,y-70);return;}
  if(btn.dataset.kind!==undefined){kind=btn.dataset.kind;draw();return;}
  if(btn.dataset.decisionFilter!==undefined){decisionFilter=btn.dataset.decisionFilter;draw();return;}
  if(btn.dataset.choiceId){const id=btn.dataset.choiceId,choices=T.store.get('choices',{});if(choices[id]===btn.dataset.choice)delete choices[id];else choices[id]=btn.dataset.choice;T.store.set('choices',choices);$.querySelectorAll('[data-choice-id]').forEach(b=>{if(b.dataset.choiceId===id)b.setAttribute('aria-pressed',String(choices[id]===b.dataset.choice));});const tile=btn.closest('.place-tile');if(tile)tile.dataset.decision=choices[id]||'';if(view==='choice'&&decisionFilter){const y=scrollY;draw();scrollTo(0,y);}else if(view==='choice'){const all=Object.keys(D.places);$.querySelectorAll('[data-decision-filter]').forEach(b=>{const k=b.dataset.decisionFilter;b.querySelector('span').textContent=all.filter(id=>!k||k==='new'&&!choices[id]||choices[id]===k).length;});}}
});
$.addEventListener('change',e=>{const id=e.target.dataset.task;if(id){T.store.set('tasks',{...T.store.get('tasks',{}),[id]:e.target.checked});UI.refresh();}});
$.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('a,button,input,summary,.day-strip,.map-panel,.filters,.decision,.actions,.tile-photo')){pointer=null;return;}pointer={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
$.addEventListener('touchend',e=>{if(!pointer||!D)return;const dx=e.changedTouches[0].clientX-pointer.x,dy=e.changedTouches[0].clientY-pointer.y;pointer=null;if(Math.abs(dx)<75||Math.abs(dx)<Math.abs(dy)*1.4)return;const delta=dx>0?1:-1;if(view==='today'){const n=dayIndex+delta;if(n>=0&&n<D.days.length){dayIndex=n;draw();}}else{const n=tabs.findIndex(t=>t[0]===view)+delta;if(n>=0&&n<tabs.length)activate(tabs[n][0]);}},{passive:true});
addEventListener('online',()=>UI.refresh());addEventListener('offline',()=>UI.refresh());
