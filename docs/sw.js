/* AFF · Temporada 2027 — service worker
   - Aplicación y datos (misma web): primero red, y si no hay conexión, la última copia guardada.
   - Fuentes de Google: primero caché (se guardan la primera vez que se abren con conexión).
   Para forzar una actualización de la caché, cambia el número de VERSION. */
const VERSION='aff-v98',V='?v=69',VC='?v=79',VP='?v=88',VN='?v=84',VA='?v=82',VF='?v=83',VV='?v=88',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','aff.css'+V,'aff-base.js'+V,'aff-core.js'+VC,'aff-calfix.js'+VF,'aff-nutricion.js'+VN,'aff-alimentos.js'+V,'aff-avit.js'+VA,'aff-planificador.js'+VP,'aff-avit-plan.js'+VV,'aff-extras.js'+V];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>h))));return}
 if(u.origin!==self.location.origin)return;
 e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return x})
  .catch(()=>caches.match(r).then(h=>h||(r.mode==='navigate'?(caches.match('index.html').then(i=>i||caches.match('./'))):undefined)||new Response('Sin conexión',{status:503,statusText:'Sin conexión'}))))});
