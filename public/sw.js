// The build replaces the next three lines (see scripts/sw-precache.mjs).
const BUILD_ID = 'dev';
const PRECACHE_ASSETS = [];
const FONT_ASSETS = [];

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

// Files under /assets/ have a hash in their name, so a copy saved by the last
// version is still right. Copying it saves the learner's data on an update.
async function copySaved(cache, url) {
  const saved = await caches.match(url, { ignoreVary: true });
  if (saved) await cache.put(url, saved);
  return Boolean(saved);
}

async function install() {
  const cache = await caches.open(CACHE_NAME);
  const copied = await Promise.all(PRECACHE_ASSETS.map((url) => copySaved(cache, url)));
  // Fonts are only kept, never fetched here: Low-data users have none saved.
  await Promise.all(FONT_ASSETS.map((url) => copySaved(cache, url)));
  await cache.addAll([
    // Unhashed files must come from the server so they match this build.
    ...APP_SHELL.map((url) => new Request(url, { cache: 'reload' })),
    ...PRECACHE_ASSETS.filter((_, index) => !copied[index])
  ]);
}

self.addEventListener('install', (event) => {
  event.waitUntil(install());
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
