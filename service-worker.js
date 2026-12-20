const CACHE_NAME = "bolao-francis-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./pages/index.html",
  "./pages/admin.html",
  "./pages/participante.html",
  "./offline.html",
  "./manifest.json",
  "./assets/css/tokens.css",
  "./assets/css/base.css",
  "./assets/css/index.css",
  "./assets/css/admin.css",
  "./assets/css/participante.css",
  "./js/core/app-shell.js",
  "./js/core/loading.js",
  "./js/core/pwa.js",
  "./js/core/templates.js",
  "./js/config/firebase.js",
  "./js/pages/index/index.js",
  "./js/pages/admin/admin.js",
  "./js/pages/participante/participante.js",
  "./assets/img/logo-256.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/js/config/firebase.js")) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("./offline.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) =>
      cached || fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => Response.error())
    )
  );
});
