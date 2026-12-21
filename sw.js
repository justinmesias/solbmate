/* SolbMate offline support. Copyright (c) 2026 John Justin C. Mesias. All rights reserved. */
const NAME='solbmate-v2',FILES=['./','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
/* other apps share this address, so only old SolbMate copies are removed */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('solbmate-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const put=(k,x)=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(k,y)))}return x};
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(NAME).then(c=>c.match(r)).then(h=>h||fetch(r.url,{mode:'cors',credentials:'omit'}).then(x=>put(r,x))));return}
  if(u.origin!==location.origin||u.searchParams.has('check'))return;
  /* newest version first; the saved copy if there is no signal or it takes over 4 seconds */
  const key=r.mode==='navigate'?'./':r,net=fetch(r).then(x=>put(key,x)),old=()=>caches.open(NAME).then(c=>c.match(key));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,4000))]).catch(()=>old().then(h=>h||net)));
});
