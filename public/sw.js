// Bumping the version deletes older caches on activate (v1 could hold API data).
const CACHE = 'oc-v3';
const SHELL = '/index.html';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function save(key, res) {
  const cache = await caches.open(CACHE);
  await cache.put(key, res);
}

// Pages and files with fixed names: the network wins, so a new release shows
// up on the first visit. The cached copy is only for when there is no network.
async function networkFirst(e, key) {
  try {
    const res = await fetch(e.request);
    if (res.ok) e.waitUntil(save(key, res.clone()));
    return res;
  } catch (err) {
    const cached = await caches.match(key);
    if (cached) return cached;
    throw err;
  }
}

// Build files carry a content hash in their name, so a cached copy is never stale.
async function cacheFirst(e) {
  const cached = await caches.match(e.request);
  if (cached) return cached;
  const res = await fetch(e.request);
  // The host answers missing files with index.html; never store that as an asset.
  const isPage = (res.headers.get('Content-Type') || '').includes('text/html');
  if (res.ok && !isPage) e.waitUntil(save(e.request, res.clone()));
  return res;
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);
  // Cache only the app's own static files. API responses hold per-user
  // financial data and must never be stored, whatever host serves them.
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  if (e.request.headers.has('Authorization')) return;

  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(cacheFirst(e));
  } else {
    // Every route is the same page, so they all share one cached copy.
    e.respondWith(networkFirst(e, e.request.mode === 'navigate' ? SHELL : e.request));
  }
});
