/* OLD KRAFT · Service Worker
 * - La página (index.html y demás HTML) se pide SIEMPRE primero a internet: cada vez que subas un
 *   cambio a GitHub, el teléfono lo recibe en la siguiente apertura. Sin conexión usa la copia guardada.
 * - Imágenes, fuentes, audio y scripts: se sirven rápido desde la copia y se actualizan en segundo plano.
 * - Nunca guarda datos de Supabase ni peticiones que no sean GET (tus datos siempre vienen frescos).
 * - Avisos push (recordatorios y notas del coach) incluidos.
 * Si algún día cambias la lista de archivos de abajo, sube el número de VERSION.
 */
var VERSION = 'v20261211-1';
var CACHE = 'old-kraft-' + VERSION;

var PRECACHE = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-180.png',
  'icon-maskable-512.png',
  'logo-mark.png',
  'inter-400.woff',
  'inter-500.woff',
  'inter-600.woff',
  'inter-700.woff',
  'inter-800.woff',
  'supabase.min.js',
  'trompeta.mp3',
  'privacidad.html',
  'terminos.html'
];

self.addEventListener('install', function (e) {
  /* Cada archivo se guarda por separado: si falta alguno (por ejemplo un icono), los demás igual se guardan. */
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(PRECACHE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return k.indexOf('old-kraft-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function esHtml(req) {
  return req.mode === 'navigate' ||
    (req.headers.get('accept') || '').indexOf('text/html') > -1;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  /* Supabase, API y cualquier otro sitio distinto: directo a internet, sin guardar nada. */
  var mismo = url.origin === self.location.origin;
  var libSupabase = url.hostname === 'cdn.jsdelivr.net' && url.pathname.indexOf('supabase') > -1;
  if (!mismo && !libSupabase) return;

  /* Páginas HTML: primero internet (así siempre ves la última versión), si falla usa la copia. */
  if (mismo && esHtml(req)) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) {
          var copia = res.clone();
          caches.open(CACHE).then(function (c) {
            c.put(url.pathname.slice(-1) === '/' ? 'index.html' : req, copia);
          });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (r) {
          return r || caches.match('index.html') || caches.match('./');
        });
      })
    );
    return;
  }

  /* Resto de archivos: copia al instante y actualización en segundo plano. */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var red = fetch(req).then(function (res) {
        if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) {
          var copia = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copia); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || red;
    })
  );
});

/* Permite que la página pida activar de inmediato una versión nueva. */
self.addEventListener('message', function (e) {
  if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting();
});

/* ---------- Avisos push ---------- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {
    try { d = { body: e.data.text() }; } catch (y) { d = {}; }
  }
  var titulo = d.title || 'Old Kraft';
  e.waitUntil(self.registration.showNotification(titulo, {
    body: d.body || d.message || 'Tienes un aviso nuevo de tu coach.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'old-kraft',
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var destino = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) {
        if ('focus' in cs[i]) return cs[i].focus();
      }
      return self.clients.openWindow ? self.clients.openWindow(destino) : null;
    })
  );
});
