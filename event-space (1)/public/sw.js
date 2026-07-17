const CACHE_NAME = "event-space-v1";
const OFFLINE_URL = "/offline";

// Aset yang di-cache saat install
const PRECACHE = ["/", "/offline"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const { request } = e;

  // Skip non-GET & API calls
  if (request.method !== "GET" || request.url.includes("/api/")) return;

  e.respondWith(
    fetch(request)
      .then((res) => {
        // Cache successful responses
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return res;
      })
      .catch(() =>
        // Offline: serve from cache, or fallback page
        caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL))
      )
  );
});
