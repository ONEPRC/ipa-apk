/* RepoX Service Worker —— 静态资源/图片缓存优先，数据与入口后台更新 */
const CACHE = 'repox-v31';
const CORE = [
  './index.html',
  './manifest.webmanifest',
  './data/apps.js?v=20261209d4',
  './assets/site-20261208b.css?v=20261209d3',
  './assets/site-20261208a.js?v=20261209d4',
  './assets/icon-32.png',
  './assets/icon-180.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isAsset(url){
  return url.pathname.includes('/assets/') || /\.(png|jpe?g|webp|gif|svg|ico|avif|woff2?|ttf)$/i.test(url.pathname);
}

function cacheFirst(req){
  return caches.open(CACHE).then((cache) =>
    cache.match(req).then((hit) => {
      if(hit) return hit;
      return fetch(req).then((res) => {
        if(res && res.ok) cache.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
}

function staleWhileRevalidate(req){
  return caches.open(CACHE).then((cache) =>
    cache.match(req)
      .then((direct) => direct || (req.mode === 'navigate' ? cache.match('./index.html') : null))
      .then((hit) => {
        const network = fetch(req).then((res) => {
          if(res && res.ok) cache.put(req, res.clone()).catch(() => {});
          return res;
        }).catch(() => null);
        return hit || network || new Response('', { status: 504, statusText: 'Offline' });
      })
  );
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin) return;

  if(isAsset(url)) e.respondWith(cacheFirst(req));
  else e.respondWith(staleWhileRevalidate(req));
});
