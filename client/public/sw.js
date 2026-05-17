const CACHE = "mahalaxmi-v2";
const OFFLINE_URL = "/";

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(["/", "/login", "/customer/login", "/icon.svg", "/manifest.json"]))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.url.includes("/api/")) return;
  if (e.request.url.includes("supabase")) return;

  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const rc = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, rc)).catch(() => {});
        }
        return r;
      })
      .catch(() => caches.match(e.request) || caches.match(OFFLINE_URL))
  );
});