// התראות בלבד. אין שמירת קבצים, כך שתמיד נטענת הגרסה האחרונה.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 const[v,,how]=String(d.kind||'').split('/');
 e.waitUntil(self.registration.showNotification(d.title||'התפריט השבועי',{body:d.body||'',icon:'icon-192.png',badge:'badge-96.png',lang:'he',dir:'rtl',tag:(d.kind||'')+(d.title||''),silent:how==='silent',data:{code:d.code||'',view:v==='food'?'food':'act'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const{code,view}=e.notification.data;
 e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
  if(w){try{await w.focus();w.postMessage({act:code,view});return}catch(x){}}
  await self.clients.openWindow('./#'+view+'-'+code)})())});
