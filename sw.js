// JARVIS TATTOO — garde l'appli en mémoire pour qu'elle s'ouvre sans internet.
// Pour publier une nouvelle version : change le numéro ci-dessous.
const CACHE = 'jarvis-tattoo-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Hors ligne d'abord : on répond avec la copie gardée en mémoire,
// et si internet est là, on la met à jour discrètement pour la prochaine fois.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request, { ignoreSearch: true }).then(cached => {
        const update = fetch(e.request)
          .then(res => { if (res && res.ok) cache.put(e.request, res.clone()); return res; })
          .catch(() => null);
        if (cached) { e.waitUntil(update); return cached; }
        return update.then(res => res || cache.match('./index.html'));
      })
    )
  );
});
