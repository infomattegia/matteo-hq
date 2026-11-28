// Service worker: l'app si apre anche senza rete. Cambia VERSION a ogni aggiornamento dei file.
const VERSION = 'matteo-hq-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'img1.jpeg', 'img2.jpeg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Le chiamate a YouTube vanno sempre in rete, mai in cache.
  if (url.origin !== location.origin) return;
  // Prima la rete (così gli aggiornamenti arrivano), cache come riserva offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
  );
});

