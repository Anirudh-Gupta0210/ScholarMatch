const CACHE = 'scholarmatch-shell-v8';
const BASE = new URL('./', self.registration.scope);
const FILES = [
  './', 'index.html', 'styles.css', 'improvements.css', 'features.css', 'student-tools.css', 'qol.css', 'routing.css',
  'app.js', 'language.js', 'features.js', 'student-tools.js', 'qol.js', 'page-router.js', 'data/scholarships.json',
  'privacy.html', 'disclaimer.html', 'about.html', 'help.html', '404.html'
].map(path => new URL(path, BASE).href);
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('scholarmatch-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); return response; }).catch(async () => (await caches.match(request, { ignoreSearch: true })) || caches.match(new URL('index.html', BASE).href)));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then(cached => cached || fetch(request).then(response => { if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone())); return response; })));
});
