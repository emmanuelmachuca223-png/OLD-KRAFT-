/* Old Kraft · service worker
   - Guarda la app para abrirla rápido y sin conexión.
   - NO guarda nada de Supabase ni de otros sitios: los datos siempre vienen en vivo.
   - Recibe notificaciones push y abre la app al tocarlas.
   Para publicar una versión nueva, cambia VERSION. */
var VERSION = 'okraft-v2';
var SHELL = [
  './', 'index.html', 'manifest.json',
  'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'fonts/inter-400.woff', 'fonts/inter-500.woff', 'fonts/inter-600.woff',
  'fonts/inter-700.woff', 'fonts/inter-800.woff',
  'vendor/supabase.min.js', 'privacidad.html', 'terminos.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      /* Uno por uno: si falta un archivo, los demás igual se guardan. */
      return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;           /* Supabase, CDN, etc.: directo a la red */

  var isPage = r.mode === 'navigate' || /\.(html|json)$/.test(u.pathname) || u.pathname.slice(-1) === '/';
  if (isPage) {
    /* Páginas: primero la red (siempre la versión nueva); sin conexión, la guardada. */
    e.respondWith(
      fetch(r).then(function (res) {
        if (res && res.ok) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); }
        return res;
      }).catch(function () {
        return caches.match(r).then(function (m) { return m || caches.match('index.html'); });
      })
    );
    return;
  }
  /* Íconos, fuentes y librerías: guardados primero, se refrescan por detrás. */
  e.respondWith(
    caches.match(r).then(function (m) {
      var net = fetch(r).then(function (res) {
        if (res && res.ok) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); }
        return res;
      }).catch(function () { return m; });
      return m || net;
    })
  );
});

/* ---- Notificaciones push ---- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'Old Kraft';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'okraft',
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) return list[i].focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
