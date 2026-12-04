/* push-sw.js — letakkan sefolder dengan sw.js, lalu tambahkan di BARIS PERTAMA sw.js:
   importScripts('push-sw.js');                                                    */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { judul: 'SantriTrack', isi: e.data ? e.data.text() : '' }; }
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      // Jika aplikasi sedang terbuka & terlihat, alarm/adzan ditangani aplikasi sendiri
      if (list.some(function (c) { return c.visibilityState === 'visible'; })) return;
      return self.registration.showNotification(d.judul || d.title || 'SantriTrack', {
        body: body: d.isi || d.body || d.pesan || '',
        tag: d.tag || 'st',
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        vibrate: [300, 120, 300, 120, 300],
        requireInteraction: true,
        renotify: true,
        data: { url: './' }
      });
    })
  );
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
      return self.clients.openWindow('./');
    })
  );
});
