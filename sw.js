const V='rota-v12';
const SHELL=['./','./index.html','./manifest.json','./vendor/leaflet.js','./vendor/leaflet.css','./icon-192.png','./icon-512.png'];
const TILES='rota-tiles';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(){const c=await caches.open(TILES);const ks=await c.keys();if(ks.length>4000)for(const k of ks.slice(0,ks.length-4000))await c.delete(k)}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname==='tile.openstreetmap.org'){
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(e.request.url);if(hit)return hit;try{const r=await fetch(e.request);if(r.ok||r.type==='opaque'){c.put(e.request.url,r.clone());trim()}return r}catch(err){return new Response('',{status:504})}}));
    return;
  }
  if(u.origin!==location.origin)return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put('./index.html',cp));return r}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r})));
});
