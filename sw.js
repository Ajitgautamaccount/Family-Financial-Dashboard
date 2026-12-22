const CACHE = 'dharohar-v49';
const SHELL = [
  '/Family-Financial-Dashboard/',
  '/Family-Financial-Dashboard/index.html',
  '/Family-Financial-Dashboard/manifest.json',
  '/Family-Financial-Dashboard/icons/icon-192.svg',
  '/Family-Financial-Dashboard/icons/icon-512.svg',
  '/Family-Financial-Dashboard/icons/icon-maskable-192.svg',
  '/Family-Financial-Dashboard/icons/icon-maskable-512.svg',
  '/Family-Financial-Dashboard/icons/apple-touch-icon.svg',
  '/Family-Financial-Dashboard/icons/icon-192.png',
  '/Family-Financial-Dashboard/icons/icon-512.png',
  '/Family-Financial-Dashboard/icons/icon-maskable-192.png',
  '/Family-Financial-Dashboard/icons/icon-maskable-512.png',
  '/Family-Financial-Dashboard/icons/apple-touch-icon.png',
  'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.0.0',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Let Firebase/Firestore requests always go to network
  if (url.hostname.includes('firebase') || (url.hostname.includes('google') && url.pathname.includes('firestore'))) {
    return;
  }
  // Network-first for HTML navigation (index.html) — always get fresh code
  if (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request).then(c => c || caches.match('/Family-Financial-Dashboard/index.html')))
    );
    return;
  }
  // Cache-first for static assets (JS libs, fonts, CSS)
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (!res || res.status !== 200 || res.type === 'opaque') return res;
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      }).catch(() => caches.match('/Family-Financial-Dashboard/index.html'));
    })
  );
});
