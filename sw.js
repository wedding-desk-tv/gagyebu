// 인터넷이 끊겨도 가계부 화면이 열리게 합니다. 기록 자체는 여기에 저장하지 않습니다.
const CACHE = 'gagyebu-v1';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(['./', 'manifest.json', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gagyebu-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;
  const keep = response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request.mode === 'navigate' ? './' : request, copy)); } return response; };
  if (url.origin === location.origin) {
    // 화면은 늘 최신 것을 먼저 받고, 안 되면 저장해 둔 것을 씁니다.
    event.respondWith(fetch(request, request.mode === 'navigate' ? { cache: 'no-cache' } : {}).then(keep).catch(async () => (await caches.match(request.mode === 'navigate' ? './' : request)) || Response.error()));
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(keep)));
  }
});
