// The build replaces the next two lines (see scripts/sw-precache.mjs).
const BUILD_ID = 'dev';
const PRECACHE_ASSETS = [];

const CACHE_PREFIX = 'netlab-ng-';
const CACHE_NAME = `${CACHE_PREFIX}${BUILD_ID}`;

// Use '/' rather than '/index.html': Cloudflare redirects /index.html to /,
// and a redirected response cannot be used to answer a page navigation.
const APP_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        // Unhashed files must come from the server so they match this build.
        ...APP_SHELL.map((url) => new Request(url, { cache: 'reload' })),
        // Hashed files never change, so the browser's own copy saves data.
        ...PRECACHE_ASSETS
      ])
    )
  );
  // No skipWaiting(): an update takes over once the app is closed, so an open
  // page never loses the files it was built with.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // Network first. The cached page is left as installed, so it always
    // matches the cached assets.
    event.respondWith(
      fetch(request).catch(() =>
        caches.open(CACHE_NAME).then((cache) => cache.match('/'))
      )
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          );
        }
        return response;
      });
    })
  );
});
