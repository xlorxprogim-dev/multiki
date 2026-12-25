// Сначала берёт свежую версию из интернета, а без интернета отдаёт сохранённую
const CACHE = 'multiki';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  skipWaiting();
});
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const { request } = e;
  const url = new URL(request.url);
  const ours = url.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (request.method !== 'GET' || !ours) return;
  e.respondWith(fetch(request).then(response => {
    if (response.ok || response.type === 'opaque') {
      const copy = response.clone();
      caches.open(CACHE).then(c => c.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request).then(saved => saved || Response.error())));
});
