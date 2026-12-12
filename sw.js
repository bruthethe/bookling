// Bookling service worker: makes the app shell work offline.
// Strategy: network first (so updates are never stale or half-mixed), cache as the offline fallback.
// Sprites are not handled here: they live in IndexedDB. Only same-origin GETs are touched.
const CACHE = 'bookling-shell-v5';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/state.js', 'js/data.js', 'js/dom.js', 'js/economy.js', 'js/sprites.js',
  'js/theme.js', 'js/art.js', 'js/ui.js', 'js/pwa.js', 'js/evolve.js', 'js/i18n.js', 'js/lang/en.js', 'js/lang/pt.js', 'js/lang/es.js', 'vendor/jszip.min.js',
  'icons/icon-192-v2.png', 'icons/icon-512-v2.png', 'icons/icon-maskable-512-v2.png',
  'icons/apple-touch-icon-v2.png', 'icons/favicon-32-v2.png',
  'icons/flags/gb.svg', 'icons/flags/br.svg', 'icons/flags/es.svg',
];
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('bookling-shell-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;       // never touch sprite hosts
  e.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  const fallback = () => cache.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? cache.match('index.html') : undefined));
  try {
    const res = await Promise.race([
      // 'no-cache' = always revalidate with the server (a cheap 304 when nothing changed), so the
      // browser's own HTTP cache (GitHub Pages sends max-age=600) can't serve an old file.
      fetch(req, { cache: 'no-cache' }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), NETWORK_TIMEOUT_MS)),
    ]);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await fallback()) || Response.error();
  }
}
