const V='stok-v82',F=['./','./index.html','./manifest.json','./icon-192.png','./icon-180.png','./logo.png'],
CDN=['https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js','https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F).then(()=>Promise.all(CDN.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Jaringan dulu supaya versi baru cepat masuk, tapi kalau sinyal lemah (>3,5 detik) langsung pakai salinan tersimpan */
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(new URL(r.url).hostname.indexOf('google')>=0)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
    net.catch(()=>{});
    const hit=await c.match(r,{ignoreSearch:true});
    if(!hit)return net.catch(()=>c.match('./index.html'));
    return Promise.race([net,new Promise(ok=>setTimeout(()=>ok(hit),3500))]).catch(()=>hit);
  })());
});
