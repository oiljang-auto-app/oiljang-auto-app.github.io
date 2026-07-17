// 오일장 오토 폰앱 서비스워커
// 목적 (1) 크롬/삼성인터넷에서 "앱 설치" 뜨게 하는 설치조건 충족(fetch 핸들러)
//      (2) 네트워크 우선 — 항상 최신 받되, 오프라인이면 캐시 폴백 (옛 버전 눌러붙는 일 없음)
const CACHE = 'oiljang-auto-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // Firebase 등 외부요청은 건드리지 않음
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req))            // 오프라인 폴백
  );
});
