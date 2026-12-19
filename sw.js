const CACHE_NAME='jastipin-tan-v20';
const ASSETS=[
  '/','/index.html','/login.html','/admin_dashboard.html','/admin_event.html','/admin_katalog.html',
  '/admin_keuangan.html','/admin_anggota.html','/admin_role.html',
  '/admin_profil_toko.html','/admin_pengaturan.html','/statusbar.js',
  '/manifest.json','/logo-jastipin-tan.png'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  e.respondWith(
    fetch(e.request).then(res=>{
      const copy=res.clone();
      caches.open(CACHE_NAME).then(c=>c.put(e.request,copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('/')))
  );
});
