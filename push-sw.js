/* push-sw.js — letakkan sefolder dengan sw.js, lalu tambahkan di BARIS PERTAMA sw.js:
   importScripts('push-sw.js');                                                    */
/* tujuan halaman dari isi notifikasi (sama dengan di aplikasi) */
function stTab(t) {
  t = String(t || '').toLowerCase();
  var m = [[/tagih|bayar|spp|lunas/, 'tagihan'], [/izin/, 'izin'], [/sakit|kesehatan/, 'kesehatan'], [/coin|saku|top ?up/, 'saku'], [/tabung/, 'tabungan'], [/pesan|chat|obrolan/, 'chat'], [/pengumuman|info|agenda|acara|kegiatan/, 'info'], [/pelanggar|sanksi|absen|jamaah|ngaji|kembali|hp\b/, 'ringkasan']];
  for (var i = 0; i < m.length; i++) if (m[i][0].test(t)) return m[i][1];
  return '';
}
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { judul: 'SantriTrack', isi: e.data ? e.data.text() : '' }; }
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      // Jika aplikasi sedang terbuka & terlihat, alarm/adzan ditangani aplikasi sendiri
      if (list.some(function (c) { return c.visibilityState === 'visible'; })) return;
      var tab = d.tab || stTab((d.judul || d.title || '') + ' ' + (d.isi || d.body || d.pesan || ''));
      return self.registration.showNotification(d.judul || d.title || 'SantriTrack', {
        body: d.isi || d.body || d.pesan || '',
        tag: d.tag || 'st',
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        vibrate: [300, 120, 300, 120, 300],
        requireInteraction: true,
        renotify: true,
        data: { url: tab ? './?buka=' + tab : './', tab: tab, santri: d.santri || '' }
      }).then(function () {
        // angka di ikon aplikasi = jumlah notifikasi yang belum dibuka
        return self.registration.getNotifications().then(function (l) {
          try { if (self.navigator && self.navigator.setAppBadge) return self.navigator.setAppBadge(l.length); } catch (_) {}
        });
      });
    })
  );
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      var dt = e.notification.data || {};
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) {
          if (dt.tab) list[i].postMessage({ type: 'buka', tab: dt.tab, santri: dt.santri || '', peer: dt.peer || '', nama: dt.nama || '', role: dt.role || '' });
          return list[i].focus();
        }
      }
      return self.clients.openWindow(dt.url || './');
    })
  );
});
