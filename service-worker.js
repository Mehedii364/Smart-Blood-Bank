/* =========================================================================
   Service Worker — Gaibandha District Blood Bank
   Strategies:
     • App shell + local assets  -> cache-first (precache on install)
     • Third-party CDN libs       -> stale-while-revalidate (runtime cache)
     • Navigation requests        -> network-first w/ offline fallback
     • Background Sync            -> flush queued offline actions
   Bump CACHE_VERSION to invalidate old caches on deploy (auto-update).
   ========================================================================= */
const CACHE_VERSION = "gbb-v1.0.0";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.json",
  "./browserconfig.xml",
  "./css/styles.css",
  "./js/tailwind.config.js",
  "./js/app.js",
  "./js/lib/router.js",
  "./js/lib/db.js",
  "./js/lib/store.js",
  "./js/lib/auth.js",
  "./js/lib/utils.js",
  "./js/lib/ui.js",
  "./js/lib/pwa.js",
  "./js/lib/charts.js",
  "./js/lib/firebase.js",
  "./js/data/bd-geo.js",
  "./js/data/blood.js",
  "./js/data/seed.js",
  "./js/components/navbar.js",
  "./js/components/footer.js",
  "./js/components/cards.js",
  "./js/components/idcard.js",
  "./js/pages/home.js",
  "./js/pages/find.js",
  "./js/pages/request.js",
  "./js/pages/donor.js",
  "./js/pages/profile.js",
  "./js/pages/dashboard.js",
  "./js/pages/admin.js",
  "./js/pages/hospitals.js",
  "./js/pages/camps.js",
  "./js/pages/content.js",
  "./js/pages/tools.js",
  "./js/pages/auth.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      // addAll is atomic; use individual puts so one 404 doesn't abort install.
      Promise.allSettled(SHELL_ASSETS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isCdn(url) {
  return /cdn\.jsdelivr\.net|cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com/.test(url);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Navigations: network-first, fall back to cached index then offline page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put("./index.html", copy));
          return res;
        })
        .catch(() =>
          caches.match("./index.html").then((r) => r || caches.match("./offline.html"))
        )
    );
    return;
  }

  // CDN libraries & fonts: stale-while-revalidate.
  if (isCdn(url.href)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => { if (res && res.status === 200) cache.put(request, res.clone()); return res; })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Same-origin assets: cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) =>
        cached ||
        fetch(request).then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, copy));
          return res;
        }).catch(() => cached)
      )
    );
  }
});

/* ---- Background Sync: tell the app to flush its offline action queue ---- */
self.addEventListener("sync", (event) => {
  if (event.tag === "gbb-sync-queue") {
    event.waitUntil(
      self.clients.matchAll().then((clients) =>
        clients.forEach((c) => c.postMessage({ type: "FLUSH_QUEUE" }))
      )
    );
  }
});

/* ---- Push notifications ---- */
self.addEventListener("push", (event) => {
  let data = { title: "Blood Bank", body: "You have a new notification." };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch (_) {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      vibrate: [80, 40, 80],
      data: data.url || "./",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data || "./"));
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
