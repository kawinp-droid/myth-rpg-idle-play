const CACHE = 'myth-idle-0.9.0';
const PRECACHE = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","assets/index-DXejzcAM.css","assets/index-C2tDo_1W.js"];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('myth-idle-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(req, res.clone());
  return res;
}

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
    return res;
  } catch {
    return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./'));
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // The stale-build check must always reach the server.
    if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) return;
    e.respondWith(req.mode === 'navigate' ? networkFirst(req) : cacheFirst(req));
  } else if (FONTS.includes(url.hostname)) {
    e.respondWith(cacheFirst(req));
  }
});
