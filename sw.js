/* Aequorlimus service worker: offline shell + static asset cache. */
const CACHE = 'aequorlimus-v38';
const CORE = [
  '/',
  '/food/',
  '/food/assets/food.css?v=3',
  '/food/assets/food.js?v=3',
  '/food/data/foods.js?v=3',
  '/macro/',
  '/macro/assets/macro.css?v=10',
  '/macro/assets/macro.js?v=6',
  '/macro/data/atlas.js?v=4',
  '/room/',
  '/assets/tokens.css',
  '/room/assets/room.css?v=17',
  '/room/assets/cottage.svg?v=14',
  '/room/assets/room-scene.js?v=15',
  '/room/assets/room.js?v=10',
  '/room/assets/room-cats.js?v=6',
  '/room/assets/kiko-2d-01.webp',
  '/room/assets/kiko-2d-02.webp',
  '/room/assets/kiko-2d-03.webp',
  '/manifest.webmanifest',
  '/pwa.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(CORE.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/room/status.json') return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          return (await caches.match(req)) ||
            (await caches.match('/')) ||
            (await caches.match('/food/')) ||
            (await caches.match('/macro/')) ||
            (await caches.match('/room/')) ||
            (await caches.match('/kb/')) ||
            Response.error();
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
      if (hit) {
        fresh.catch(() => {});
        return hit;
      }
      return fresh;
    })
  );
});
