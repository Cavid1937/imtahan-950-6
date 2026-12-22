// Saves the site on the phone so it opens without internet.
// The saved copy is shown at once; a newer one is fetched in the background for next time.
const CACHE = 'mesq-v1';
const PAGE = './';
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll([new Request(PAGE, { cache: 'reload' }), 'manifest.json', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') {
    if (new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
    return;
  }
  const fresh = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(PAGE, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(PAGE).then(hit => hit || fresh));
});
