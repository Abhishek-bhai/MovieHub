const CACHE_NAME = 'cineai-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;

  // Skip non-GET, chrome-extension, and API calls
  if (
    e.request.method !== 'GET' ||
    url.startsWith('chrome-extension') ||
    url.includes('localhost:8000') ||
    url.includes('api.themoviedb.org')
  ) {
    return;
  }

  // Cache TMDB images only
  if (url.includes('image.tmdb.org')) {
    e.respondWith(
      caches.open('cineai-images').then(async (cache) => {
        const cached = await cache.match(e.request);
        if (cached) return cached;
        try {
          const res = await fetch(e.request);
          if (res && res.status === 200) cache.put(e.request, res.clone());
          return res;
        } catch {
          return cached || new Response('', { status: 404 });
        }
      })
    );
    return;
  }

  // Network first for everything else
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
