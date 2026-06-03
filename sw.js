const CACHE = "fortunea-v1";
const ASSETS = ["./index.html", "./manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});

// Recibir mensaje para mostrar notificación
self.addEventListener("message", e => {
  if (e.data && e.data.type === "NOTIFY") {
    self.registration.showNotification(e.data.title, {
      body:    e.data.body,
      icon:    "./icon-192.png",
      badge:   "./icon-192.png",
      tag:     e.data.tag || "fortunea-alert",
      vibrate: [200, 100, 200, 100, 400],
      requireInteraction: e.data.critical || false,
      actions: [
        { action: "pause",  title: "⏸ Pausar Bot" },
        { action: "ignore", title: "Ignorar" }
      ],
      data: { url: "./index.html" }
    });
  }
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  if (e.action === "pause") {
    e.waitUntil(clients.openWindow("./index.html?action=pause"));
  } else {
    e.waitUntil(clients.openWindow("./index.html"));
  }
});
