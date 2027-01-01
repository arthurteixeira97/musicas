// Deixa o app abrir sem internet: tenta a rede e, se falhar, usa a última cópia.
const C='musicas-1',CDN='https://www.gstatic.com/firebasejs/13.5.1/',FILES=['./','firebase-config.js','manifest.json','icone.png',...['app','firestore','auth'].map(n=>CDN+'firebase-'+n+'.js')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=e.request.url;if(e.request.method!=='GET')return;
  if(u.startsWith(CDN))e.respondWith(caches.match(u).then(r=>r||fetch(e.request)));
  else if(u.startsWith(self.registration.scope))e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
