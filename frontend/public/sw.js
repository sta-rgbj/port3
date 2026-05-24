// Minimal service worker for Celesta Glow CRM
// - Cache shell (HTML, CSS, JS, fonts) using cache-first
// - Always go network-first for /api/* (data must be fresh)
const CACHE = "cg-shell-v1";
const SHELL_URLS = ["/", "/login", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL_URLS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Never cache cross-origin or non-GET
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // API: network-first, fall back to cache (if any), else throw
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Don't aggressively cache API responses — only stash GET successes briefly
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Static shell: cache-first, then network
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match("/login"));
    })
  );
});
