// /sw.js - v7.0.1rev7
const CACHE_NAME = 'boxing-timer-v7.0.1rev7';

const CORE_ASSETS = [
  './',
  './index.html'
];

const OPTIONAL_ASSETS = [
  './tutorial.html',
  './icon.png',
  './maskable_icon_x192.png',
  './maskable_icon_x512.png',
  './maskable_icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(CORE_ASSETS);
      await Promise.allSettled(
        OPTIONAL_ASSETS.map(url => cache.add(url))
      );
    })
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key.startsWith('boxing-timer-v') && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.includes('manifest.json')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(response => {
      if (response) return response;
      return fetch(e.request).catch(() => {
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
