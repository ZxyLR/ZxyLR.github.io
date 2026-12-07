/* Chroma Offline Service Worker */
const CACHE_NAME = 'chroma-cache-v27';
const CACHE_PREFIX = 'chroma-cache-';
const APP_ROOT = new URL('./', self.location.href);
const ASSET_PATH = /^(?:assets|scripts|styles)\//;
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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== APP_ROOT.origin || !url.pathname.startsWith(APP_ROOT.pathname)) return;
  const path = url.pathname.slice(APP_ROOT.pathname.length);
  const home = path === '' || path === 'index.html';

  // This worker may have root scope on GitHub Pages, but it only serves Chroma.
  if (!home && (req.mode === 'navigate' ||
      !(ASSET_PATH.test(path) || path === 'manifest.webmanifest' || path === 'og.png'))) return;

  if (home) {
    // Network-first for Chroma HTML; offline fallback never reads another app's cache.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match(req)) || cache.match(new URL('index.html', APP_ROOT).href);
        })
    );
    return;
  }

  // Cache-first with background update for Chroma's static and lazy assets.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const networkFetch = fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
