/* LIKYA service worker: offline shell, cached static assets, and read-only world data. */
const VERSION = "likya-v1";
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const DATA = `${VERSION}-data`;
const PAGES = `${VERSION}-pages`;

const PRECACHE = ["/offline", "/icons/192", "/icons/512"];
// Public, non-personal API responses that are useful to read offline.
const CACHEABLE_API = ["/api/locations", "/api/missions"];
// Public pages worth keeping for offline reading. Personal pages are never cached.
const CACHEABLE_PAGE = /^\/($|map$|missions($|\/)|locations\/|characters$|privacy$)/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok && cacheName) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // map tiles and fonts are left to the browser cache

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    if (CACHEABLE_API.includes(url.pathname)) event.respondWith(networkFirst(request, DATA));
    return; // everything else under /api always goes to the network
  }

  if (request.mode === "navigate") {
    if (CACHEABLE_PAGE.test(url.pathname)) event.respondWith(networkFirst(request, PAGES, "/offline"));
    else event.respondWith(fetch(request).catch(() => caches.match("/offline")));
  }
});
