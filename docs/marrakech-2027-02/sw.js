const V='d65e428881',FILES=["./", "app.js", "core.js", "data.enc", "fonts/LICENSE-heebo.txt", "fonts/LICENSE-reem-kufi.txt", "fonts/heebo-hebrew-wght-normal.woff2", "fonts/heebo-latin-wght-normal.woff2", "fonts/reem-kufi-arabic-600-normal.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "style.css"];
// Caches belong to the whole site, so every name carries this app's own path. Never touch another trip's caches.
const P='trip:'+new URL(self.registration.scope).pathname+':',APP=P+V,EXT=P+'ext';
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==APP&&k!==EXT).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),page=r.mode==='navigate'?'index.html':r;
  if(r.method!=='GET'||u.hostname==='api.open-meteo.com')return;
  if(u.origin===location.origin)   // own files: network first so updates arrive, saved copy when offline
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(APP).then(x=>x.put(page,c));}return res;}).catch(()=>caches.match(page,{ignoreSearch:true})));
  else                              // remote photos: saved copy first, fetched once
    e.respondWith(caches.open(EXT).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));
});
