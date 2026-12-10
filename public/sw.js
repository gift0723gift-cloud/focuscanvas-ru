// Минимальный Service Worker для активации PWA установки
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Базовый обработчик сетевых запросов
  event.respondWith(fetch(event.request));
});