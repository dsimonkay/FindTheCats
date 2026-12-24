// Cicabújócska: az első megnyitás után minden a készülékről töltődik, hálózat nélkül is.
// Új változat feltöltésekor elég a VERZIO számát növelni.
const VERZIO = 'cicabujocska-2';
const FAJLOK = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const feltolt = async () => { const c = await caches.open(VERZIO); for (const f of FAJLOK) if (!(await c.match(f))) await c.add(new Request(f, { cache: 'reload' })); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(feltolt()); });
// csak a saját régi tárait törli: ugyanazon a címen más játék (Sárkánykonyha) is lakhat
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('cicabujocska-') && k !== VERZIO) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const lap = e.request.mode === 'navigate';
  e.respondWith((async () => { const c = await caches.open(VERZIO); return (await c.match(lap ? 'index.html' : e.request, { ignoreSearch: true })) || fetch(e.request); })());
  if (lap) e.waitUntil(feltolt().catch(() => {}));
});
