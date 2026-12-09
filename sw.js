const V='stok-v87',IMG='stok-img-v2',F=['./','./index.html','./manifest.json','./icon-192.png','./icon-180.png','./logo.png'],
CDN=['https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js','https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F).then(()=>Promise.all(CDN.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==IMG).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Foto barang: cache dulu (instan & hemat kuota), maksimal 250 foto tersimpan */
async function trim(c,max){const k=await c.keys();if(k.length>max)await Promise.all(k.slice(0,k.length-max).map(x=>c.delete(x)))}
async function cacheFirst(r,name,max){
  const c=await caches.open(name),hit=await c.match(r);
  if(hit)return hit;
  const res=await fetch(r);
  if(res.ok||res.type==='opaque'){c.put(r,res.clone()).then(()=>max&&trim(c,max)).catch(()=>{})}
  return res;
}
/* HTML/JS app: jaringan dulu supaya versi baru cepat masuk, tapi kalau sinyal lemah (>2,5 detik) langsung pakai salinan tersimpan */
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.pathname.indexOf('/functions/v1/')>=0)return;
  /* library CDN (versi dikunci di URL) -> cache dulu */
  if(u.hostname==='cdnjs.cloudflare.com'||u.hostname==='cdn.jsdelivr.net'){e.respondWith(cacheFirst(r,V).catch(()=>caches.match(r)));return}
  /* foto dari Supabase Storage / lintas-origin -> cache dulu */
  if(u.origin!==location.origin&&(r.destination==='image'||u.pathname.indexOf('/storage/v1/')>=0)){e.respondWith(cacheFirst(r,IMG,250).catch(()=>caches.match(r)));return}
  if(u.origin!==location.origin)return;
  /* gambar/ikon milik sendiri -> cache dulu (berganti saat nomor versi V dinaikkan) */
  if(/\.(png|ico)$/.test(u.pathname)){e.respondWith(cacheFirst(r,V).catch(()=>caches.match(r)));return}
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
    net.catch(()=>{});
    const hit=await c.match(r,{ignoreSearch:true});
    if(!hit)return net.catch(()=>c.match('./index.html'));
    return Promise.race([net,new Promise(ok=>setTimeout(()=>ok(hit),2500))]).catch(()=>hit);
  })());
});
