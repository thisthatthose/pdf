const CACHE = 'pdf-editor-v3';
const LOCAL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const CDN = [
 "https://cdn.tailwindcss.com",
 "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css",
 "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
 "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
 "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(LOCAL);
    await Promise.allSettled(CDN.map(async (u) => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  }));
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pdf-editor') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  const save = (r) => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; };
  const net = () => fetch(e.request).then(save);
  const hit = () => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(e.request.url.startsWith(self.location.origin)
    ? net().catch(hit)
    : hit().then((r) => r || net()));
});
