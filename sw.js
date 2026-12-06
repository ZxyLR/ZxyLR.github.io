/* Chroma Offline Service Worker */
const CACHE_NAME = 'chroma-cache-v27';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/chroma.css?v=27',
  './styles/tokens-native.css?v=27',
  './styles/ui-native.css?v=27',
  './styles/tokens-btd6.css?v=27',
  './styles/ui-btd6.css?v=27',
  './styles/tokens-editorial.css?v=27',
  './styles/ui-editorial.css?v=27',
  './scripts/ui-themes.js?v=27',
  './scripts/grid-detect.js?v=27',
  './scripts/gpu-remap.js?v=27',
  './scripts/app.js?v=27',
  './scripts/sub-studios.js?v=27',
  './scripts/gif-worker.js?v=27',
  './scripts/gif-codec.js?v=27',
  './scripts/gif-decoder.js?v=27',
  './assets/demo.webp',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-First for HTML navigation so updates land quickly
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.type === 'basic') caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // Cache-First with background update for static & lazy-loaded assets
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          if (res.type === 'basic') caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
