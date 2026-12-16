/* 하윤이의 비밀 일기 — 오프라인에서도 열리게 하는 서비스 워커
   · 앱 코드(index·css·js)는 네트워크 우선 → 폰에서 두 번 새로고침하지 않아도 새 버전이 바로 떠요.
   · 그림·아이콘은 캐시 우선 → 데이터를 아끼고 빨리 열려요.
   · 인터넷이 없으면 마지막으로 받아 둔 화면을 그대로 보여 줘요. */
const CACHE = 'hayoon-diary-v10';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './fonts.css',
  './moods.js',
  './papers.js',
  './stickers.js',
  './room.js',
  './room.jpg',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
];

const isCode = (url, req) =>
  req.mode === 'navigate' || /\.(css|js|html)$/.test(url.pathname) || url.pathname.endsWith('/');

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 네트워크 우선 — 성공하면 캐시를 새 파일로 갈아 끼우고, 실패하면 캐시로 */
async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  } catch (err) {
    const hit = (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./index.html'));
    if (hit) return hit;
    throw err;
  }
}

/* 캐시 우선 — 처음 한 번만 받고 그 뒤로는 캐시에서 */
async function cacheFirst(req) {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(isCode(url, req) ? networkFirst(req) : cacheFirst(req));
});
