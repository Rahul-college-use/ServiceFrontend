const CACHE_NAME = 'quickfix-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. बाहरी API कॉल्स (Backend, Vercel SSO) और manifest.json को इंटरसेप्ट न करें
  if (
    url.origin !== self.location.origin ||
    url.pathname === '/manifest.json' ||
    url.pathname.startsWith('/api')
  ) {
    return;
  }

  // 2. Network-first with safe fallback (ताकि undefined न लौटे)
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cachedResponse = await caches.match(event.request);
      if (cachedResponse) return cachedResponse;

      // Navigation फेल होने पर भी undefined की जगह valid Response लौटाएँ
      return new Response('Offline or network error', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain' },
      });
    })
  );
});