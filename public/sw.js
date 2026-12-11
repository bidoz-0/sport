/* Service worker d'Allure : garde l'appli (pas les données intervals.icu) pour qu'elle s'ouvre sans réseau.
   Stratégie : réseau d'abord, copie locale en secours. */
const CACHE = 'allure-v2';
/* Écrans à garder dès l'installation, pour qu'ils s'ouvrent hors ligne même sans avoir été visités. Chemins relatifs à la portée du service worker (/sport/ sur GitHub Pages). */
const ROUTES = ['./', 'plan/', 'coach/', 'progression/', 'reglages/'];

/* Récupère chaque écran puis les fichiers JS et CSS qu'il cite : sans eux, la page en cache s'afficherait vide.
   Au mieux : un échec réseau n'empêche pas l'installation (le cache se remplira à la navigation). */
async function precache() {
  const cache = await caches.open(CACHE);
  const scope = self.registration.scope;
  const assets = new Set();
  await Promise.all(ROUTES.map(async route => {
    try {
      const res = await fetch(new URL(route, scope), { cache: 'reload' });
      if (!res.ok) return;
      const html = await res.clone().text();
      await cache.put(new URL(route, scope), res);
      for (const m of html.matchAll(/_next\/static\/[^"'\\\s<>)]+\.(?:js|css)/g)) assets.add(new URL(m[0], scope).href);
    } catch {}
  }));
  await Promise.all([...assets].map(async url => {
    try {
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res);
    } catch {}
  }));
}

self.addEventListener('install', e => {
  e.waitUntil(precache().finally(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match(req, { ignoreSearch: true }))),
  );
});
