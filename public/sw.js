// Lamina's service worker. It keeps the app's own files so a return visit opens fast,
// and shows a small offline page when a page was never saved. Big videos and the API are left to the network.
const VERSION = "lamina-v1";
const SHELL = `${VERSION}-shell`;
const FILES = `${VERSION}-files`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(["/offline.html", "/icons/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // never touch the admin pages, the sign-up and login APIs, big videos or range requests (audio and video seeking)
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/") || url.pathname.startsWith("/video/") || req.headers.has("range")) return;

  // pages: network first, then the last copy, then the offline page
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(FILES).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline.html"))),
    );
    return;
  }

  // built files, pictures, fonts and sound: cache first (their names change when they change)
  const stable =
    url.pathname.startsWith("/_next/static/") ||
    /\.(?:png|jpe?g|webp|avif|svg|ico|woff2?|mp3)$/i.test(url.pathname);
  if (stable) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(FILES).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
