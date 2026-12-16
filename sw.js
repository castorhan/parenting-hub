/* 서비스 워커 V3.1: 앱 껍데기(정적 파일)만 캐시한다. 의료기록·사진·Firebase 응답·교차 출처 요청은 절대 캐시하지 않는다. */
const VER = 'fh3-v3.1.1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fh3-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!SHELL.some(p => url.pathname.endsWith(p.replace('./', '')) || (p === './' && url.pathname.endsWith('/')))) return;
  e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VER).then(ca => ca.put(req, c)); } return r; }).catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
});
