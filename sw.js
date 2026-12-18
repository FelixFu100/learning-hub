const CACHE_NAME = 'felix-learning-hub-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './js/catalog-data.js',
  './js/connectors.js',
  './js/reminders.js',
  './js/sync.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

// Handle future Web Push payloads cleanly
self.addEventListener('push', (event) => {
  let data = { title: '⏰ Felix Learning OS 學習提醒', body: '時間到了，準備開始下一個學習項目！', url: './index.html' };
  try {
    if (event.data) {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    }
  } catch {
    if (event.data) data.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      vibrate: [200, 100, 200],
      data: { url: data.url || './index.html', slotId: data.slotId || '' }
    })
  );
});

// Handle notification click & action buttons ("立即開始專注" / "10 分鐘後再提醒")
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const action = event.action || 'open';

  if (action === 'snooze-10') {
    event.waitUntil(
      new Promise((resolve) => {
        setTimeout(() => {
          self.registration.showNotification('⏰ 稍後提醒：準備開始學習項目', {
            body: event.notification.body,
            icon: './icons/icon-192.png',
            badge: './icons/icon-192.png',
            vibrate: [200, 100, 200],
            data
          }).then(resolve, resolve);
        }, 10 * 60 * 1000);
      })
    );
    return;
  }

  const targetUrl = new URL(data.url || './index.html', self.location.origin + self.location.pathname).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          if (data.slotId) {
            client.postMessage({ type: 'START_SLOT_FOCUS', slotId: data.slotId });
          }
          return;
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
