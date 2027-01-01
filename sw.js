// Deixa o app abrir sem internet: tenta a rede e, se falhar ou passar de 1,5 s, usa a última cópia.
const C='musicas-1',CDN='https://www.gstatic.com/firebasejs/13.5.1/',FILES=['./','firebase-config.js','manifest.json','icone.png',...['app','firestore','auth'].map(n=>CDN+'firebase-'+n+'.js')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>f.startsWith(CDN)?f:new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=e.request.url;if(e.request.method!=='GET'||e.request.cache==='no-store')return;
  if(u.startsWith(CDN))e.respondWith(caches.match(u).then(r=>r||fetch(e.request)));
  else if(u.startsWith(self.registration.scope)){
    const net=fetch(u,{cache:'no-cache'}).then(async r=>{if(r.ok){const k=r.clone();await caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{})}return r});
    e.waitUntil(net.catch(()=>{}));
    const copy=()=>caches.match(e.request,{ignoreSearch:true});
    e.respondWith(Promise.race([net,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(async r=>r||await copy()||net.catch(()=>caches.match('./'))));
  }
});
