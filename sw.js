// Works offline after the first visit. Raise the number when files change.
const CACHE = 'navagraha-2';
const FILES = ['./', 'index.html', 'css/style.css', 'js/engine.js', 'js/data.js', 'js/art.js', 'js/app.js', 'vendor/astronomy.browser.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/arima-tamil-400-normal.woff2', 'fonts/arima-tamil-700-normal.woff2', 'fonts/arima-latin-400-normal.woff2', 'fonts/arima-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('navagraha-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Newest version when online, saved copy when offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
