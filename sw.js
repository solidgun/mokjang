// 껍데기 파일만 저장해 두는 서비스 워커. 구글 쪽 요청에는 관여하지 않는다.
// 같은 사이트의 다른 앱 보관본은 건드리지 않도록 이름이 PREFIX로 시작하는 것만 다룬다.
const PREFIX = 'woorideul-shell-';
const CACHE = PREFIX + 'v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // 새 내용 먼저, 안 되면 저장해 둔 것(내 보관본에서만)
  e.respondWith(fetch(req).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(req).then((r) => r || c.match('./')))));
});
