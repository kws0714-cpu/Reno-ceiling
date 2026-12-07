const CACHE = 'reno-ceiling-pwa-v1';
const PREFIX = 'reno-ceiling-pwa-';
const APP = new URL('./ceiling-planner.html', self.registration.scope).href;
const ASSETS = ['ceiling-planner.html','manifest.json','icon-192.png','icon-512.png'].map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const isApp = url.pathname === new URL(APP).pathname;
  const asset = ASSETS.find(item => new URL(item).pathname === url.pathname);
  if (!asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok && response.type === 'basic') await cache.put(asset, response.clone());
      if (response.ok) return response;
      return (await cache.match(asset)) || response;
    } catch (error) {
      return (await cache.match(asset)) || Response.error();
    }
  })());
});
