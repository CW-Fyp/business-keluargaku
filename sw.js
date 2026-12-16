// Kod: ambil dari rangkaian dulu (kemas kini terus sampai). Aset dan pustaka: simpan, supaya laju kali kedua.
const SIMPANAN = 'bk-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n!==SIMPANAN).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const aset = u.pathname.includes('/assets/') || u.hostname==='cdn.jsdelivr.net';
  if (e.request.method!=='GET' || (!aset && u.origin!==location.origin)) return;
  e.respondWith((async () => {
    const stor = await caches.open(SIMPANAN);
    if (aset){ const ada = await stor.match(e.request); if (ada) return ada; }
    try {
      const jawapan = await fetch(e.request, aset ? {} : {cache:'no-cache'});
      if (jawapan.ok) stor.put(e.request, jawapan.clone());
      return jawapan;
    } catch (ralat) {
      const ada = await stor.match(e.request, {ignoreSearch:true});
      if (ada) return ada;
      throw ralat;
    }
  })());
});
