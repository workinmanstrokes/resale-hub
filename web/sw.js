// Diddler Deals service worker: makes the shop installable and keeps the
// page shell available on a bad connection. It never touches other origins,
// so listings, prices, stock and Stripe checkout always come live from the
// network. When style.css or app.js change, bump the ?v= in every page
// and in SHELL below, and bump VERSION.
const VERSION = 'dd-shell-2026-12-31';
// Clean URLs only: Firebase Hosting redirects /page.html to /page, and a
// redirected response can't be used to answer a page load.
const SHELL = [
  '/', '/offline',
  '/style.css?v=20261231', '/app.js?v=20261231', '/config.js', '/favicon.png',
  '/icons/icon-192.png', '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('dd-shell-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API, Stripe, fonts: straight to the network

  // Pages: network first so prices and copy are always current; fall back
  // to the cached page, then to the offline page.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('/offline'))),
    );
    return;
  }

  // Static files: serve from cache right away, refresh the copy in the background.
  event.respondWith(
    caches.open(VERSION).then((cache) => cache.match(req).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok && !res.redirected) cache.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })),
  );
});
