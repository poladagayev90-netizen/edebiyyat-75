const CACHE_NAME = "adu75-v19";
const PRECACHE = [
  "./",
  "./index.html",
  "./app.css?v=19",
  "./app.js?v=19",
  "./manifest.webmanifest?v=10",
  "./icons/aul-logo.svg",
  "./icons/icon-192.png?v=10",
  "./icons/icon-512.png?v=10",
  "./icons/apple-touch-icon.png?v=10",
  "./data/index.json",
  "./data/free.json",
  "./data/locked.bin",
  "./data/keys.json",
  "./data/related.json",
  "./data/glossary.json",
  "./data/visuals.json",
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  // Stale-while-revalidate for data/, cache-first for app shell
  if (url.pathname.includes("/data/")) {
    e.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(e.request).then((cached) => {
          const fresh = fetch(e.request).then((res) => {
            if (res.ok) cache.put(e.request, res.clone());
            return res;
          }).catch(() => cached);
          return cached || fresh;
        })
      )
    );
    return;
  }

  // Network-first with offline cache fallback so updates always appear immediately
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
