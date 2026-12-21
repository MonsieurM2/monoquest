// Service worker facultatif : met en cache les pages et ressources du site
// pour un usage hors ligne. Enregistré uniquement en production (pas sur
// localhost ni 127.0.0.1). Les pages et les fichiers non hachés (images,
// polices) suivent une stratégie réseau d'abord pour recevoir les mises à
// jour ; seuls les assets hachés par Vite restent servis par le cache.
const VERSION = 'v2';
const CACHE = `monoquest-${VERSION}`;
const BASE = new URL(self.registration.scope).pathname;
const CORE = [
  BASE,
  `${BASE}parcours/`,
  `${BASE}bases-csharp/`,
  `${BASE}quiz-final/`,
  `${BASE}ressources/`,
  `${BASE}revision/`,
  `${BASE}glossaire/`,
  `${BASE}404.html`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.allSettled(
        CORE.map(async (path) => {
          const response = await fetch(new Request(path, { cache: 'reload' }));
          if (response.ok) await cache.put(path, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith('monoquest-') && key !== CACHE).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(CACHE);
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch {
          const cache = await caches.open(CACHE);
          const cached = (await cache.match(request, { ignoreSearch: true })) ?? (await cache.match(BASE));
          return cached ?? (await cache.match(`${BASE}404.html`)) ?? Response.error();
        }
      })(),
    );
    return;
  }

  const isStatic = url.pathname.includes('/assets/') || /\.(?:css|js|woff2|png|webp|avif|svg|gif|json|ico)$/i.test(url.pathname);
  if (!isStatic) return;

  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch {
        const cached = await cache.match(request, { ignoreSearch: true });
        return cached ?? Response.error();
      }
    })(),
  );
});
