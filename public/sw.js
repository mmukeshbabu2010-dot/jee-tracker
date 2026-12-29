// Resolve the deployment prefix from the service worker's own scope, so the
// same file works under GitHub Pages (/jee-tracker/) and at the root (Vercel).
const BASE_PATH = new URL(self.registration.scope).pathname.replace(/\/+$/, "");

const CACHE_NAME = "jee-tracker-v4";
const APP_SHELL = [
  `${BASE_PATH}/`,
  `${BASE_PATH}/manifest.webmanifest`,
  `${BASE_PATH}/icons/icon-192.png`,
  `${BASE_PATH}/icons/icon-512.png`,
];
const OFFLINE_FALLBACK = `${BASE_PATH}/`;
const STATIC_PREFIX = `${BASE_PATH}/_next/static/`;

self.addEventListener("install", (event) => {
  // Keep an update waiting until the student chooses to activate it.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("jee-tracker-") && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Pages and RSC payloads change with every build: always try the network
  // first so a new deploy is visible immediately, and fall back to the cache
  // only when offline.
  const isRsc = url.searchParams.has("_rsc") || url.pathname.endsWith(".txt");
  if (event.request.mode === "navigate" || isRsc) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match(OFFLINE_FALLBACK))),
    );
    return;
  }

  // Content-hashed build assets never change: cache-first is safe and fast.
  if (url.pathname.startsWith(STATIC_PREFIX)) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Everything else: serve the cache but refresh it in the background.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    }),
  );
});
