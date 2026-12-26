// התראות + עבודה בלי חיבור: קבצי האפליקציה נשמרים במטמון ומתעדכנים ברקע.
const CACHE='wm-shell-v1.5';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','manifest.json','icon-192.png','icon-512.png','badge-96.png'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/sw.js'))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
  return hit||net;
 }))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 const[v,,how]=String(d.kind||'').split('/');
 e.waitUntil(self.registration.showNotification(d.title||'התפריט השבועי',{body:d.body||'',icon:'icon-192.png',badge:'badge-96.png',lang:'he',dir:'rtl',tag:(d.kind||'')+(d.title||''),silent:how==='silent',data:{code:d.code||'',view:v==='food'?'food':'act'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const{code,view}=e.notification.data;
 e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
  if(w){try{await w.focus();w.postMessage({act:code,view});return}catch(x){}}
  await self.clients.openWindow('./#'+view+'-'+code)})())});
