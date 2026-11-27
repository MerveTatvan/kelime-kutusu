/* Kelime Kutusu service worker: keeps every file of the app so it works offline.
   When you change any file, raise VERSION so phones pick up the new copy. */
const VERSION = 'kelime-kutusu-v2';
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "vendor/pdf.min.js",
  "vendor/pdf.worker.min.js",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "fonts/BricolageGrotesque-latin-a97232.woff2",
  "fonts/BricolageGrotesque-latin-ext-a4fe79.woff2",
  "fonts/Inter-latin-567244.woff2",
  "fonts/Inter-latin-ext-395290.woff2",
  "fonts/JetBrainsMono-latin-ext-a83f17.woff2",
  "fonts/JetBrainsMono-latin-f70309.woff2",
  "fonts/fonts.css"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first, then refresh the copy in the background, so the app opens instantly
// and offline, and picks up a new version the next time it is opened online.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const key = req.mode === 'navigate' ? 'index.html' : req;
    const hit = await cache.match(key, {ignoreSearch: req.mode === 'navigate'});
    const net = fetch(req).then(res => {
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (await cache.match('index.html')) || Response.error();
  }));
});
