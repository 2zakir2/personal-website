/* জাকির | পোর্টফোলিও সার্ভিস ওয়ার্কার — অফলাইন ক্যাশে (সম্পূর্ণ ফ্রি) */
const CACHE = 'jakir-portfolio-v4';
const CORE = [
    './', './index.html', './about.html', './skills.html', './projects.html',
    './testimonials.html', './faq.html', './contact.html',
    './gallery/index.html', './blog/index.html', './quran/index.html',
    './quran/data/surahs-data.js', './quran/quran.js?v=3', './quran/quran.css?v=3',
    './assets/css/main.css?v=3', './assets/css/main.css', './assets/js/main.js', './assets/js/search.js',
    './assets/data/search-index.json', './manifest.json',
    './assets/img/favicon.svg', './assets/img/icon-192.png', './assets/img/icon-512.png',
    './assets/img/og-cover.jpg', './assets/img/showcase-poster.jpg',
    './assets/video/demo-showcase.mp4'
];
const EXTERNAL = [
    'api.alquran.cloud', 'cdn.islamic.network', 'api.quran.com',
    'fonts.googleapis.com', 'fonts.gstatic.com'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(async c => {
        await Promise.allSettled(CORE.map(u => c.add(u)));
        await self.skipWaiting();
    }));
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.open(CACHE).then(async c => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => k !== CACHE && k.startsWith('jakir-portfolio')).map(k => caches.delete(k)));
        await self.clients.claim();
    }));
});

self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    const sameOrigin = url.origin === self.location.origin;
    const allowed = sameOrigin || EXTERNAL.includes(url.hostname);
    if (!allowed) return;

    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).then(res => {
            if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
            return res;
        }).catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./index.html'))));
        return;
    }

    // API/CDN: network-first, visited surahs & audio become available offline
    if (!sameOrigin) {
        e.respondWith(fetch(req).then(res => {
            if (res.ok && Number(res.headers.get('content-length') || 0) < 6 * 1024 * 1024) {
                const cp = res.clone();
                caches.open(CACHE).then(async c => {
                    await c.put(req, cp);
                    const keys = await c.keys();
                    if (keys.length > 90) await c.delete(keys[0]);
                });
            }
            return res;
        }).catch(() => caches.match(req)));
        return;
    }

    // Same-origin static: stale-while-revalidate
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(cached => {
        const net = fetch(req).then(res => {
            if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
            return res;
        }).catch(() => cached);
        return cached || net;
    }));
});
