/* Old Kraft · service worker
   - Guarda la app para abrirla rápido y sin conexión.
   - NO guarda nada de Supabase ni de otros sitios: los datos siempre vienen en vivo.
   - Recibe notificaciones push y abre la app al tocarlas.
   Para publicar una versión nueva, cambia VERSION. */
var VERSION = 'okraft-v7';
var PAGE_TIMEOUT = 4000;   /* ms: con señal mala, tras este tiempo se abre la copia guardada */
var SHELL = [
  './', 'index.html', 'manifest.json',
  'icon-180.png', 'logo-mark.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'inter-400.woff', 'inter-500.woff', 'inter-600.woff',
  'inter-700.woff', 'inter-800.woff',
  'supabase.min.js', 'trompeta.mp3', 'privacidad.html', 'terminos.html'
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

/* Audio (trompeta.mp3): el celular lo pide por partes (cabecera Range).
   Si se responde con el archivo entero, el audio falla o se corta. Aquí se arma la respuesta parcial. */
function rangeResponse(r, res) {
  return res.arrayBuffer().then(function (buf) {
    var m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
    var start = m && m[1] ? +m[1] : 0;
    var end = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), {
      status: 206, statusText: 'Partial Content',
      headers: {
        'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
        'Content-Length': String(end - start + 1)
      }
    });
  });
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;           /* Supabase, CDN, etc.: directo a la red */

  if (r.headers.has('range')) {                            /* audio/video por partes */
    e.respondWith(
      caches.match(r).then(function (m) { return m ? rangeResponse(r, m) : fetch(r); })
    );
    return;
  }

  var isPage = r.mode === 'navigate' || /\.(html|json)$/.test(u.pathname) || u.pathname.slice(-1) === '/';
  if (isPage) {
    /* Páginas: primero la red (siempre la versión nueva).
       - Sin conexión: la copia guardada.
       - Con señal mala: si la red tarda más de PAGE_TIMEOUT y hay copia guardada, se abre esa
         y la actualización termina por detrás (se verá en la próxima apertura). */
    var net = fetch(r).then(function (res) {
      if (res && res.ok && res.status === 200) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); }
      return res;
    });
    var fallback = net.catch(function () {
      return caches.match(r).then(function (m) { return m || caches.match('index.html'); });
    });
    var slow = new Promise(function (resolve) {
      setTimeout(function () { caches.match(r).then(function (m) { if (m) resolve(m); }); }, PAGE_TIMEOUT);
    });
    e.respondWith(Promise.race([fallback, slow]));
    e.waitUntil(net.catch(function () {}));
    return;
  }
  /* Íconos, fuentes y librerías: guardados primero, se refrescan por detrás. */
  e.respondWith(
    caches.match(r).then(function (m) {
      var net = fetch(r).then(function (res) {
        if (res && res.ok && res.status === 200) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); }
        return res;
      }).catch(function () { return m; });
      e.waitUntil(net.catch(function () {}));   /* que el refresco por detrás no se corte */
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
