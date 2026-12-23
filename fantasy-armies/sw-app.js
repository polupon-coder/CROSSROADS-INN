// Service worker del juego: permite instalarlo como app y guarda en el navegador los archivos pesados
// que casi nunca cambian (modelos 3D, texturas, sonidos, fuentes y la librería 3D), para que las partidas
// siguientes carguen al momento. Se sirven del almacén y, a la vez, se comprueba en segundo plano si hay
// una versión nueva: si la hay, se guarda y se usa a la siguiente carga.
// El código del juego (js/, html, mapas) no se guarda: siempre llega fresco de la red.
var ALMACEN = 'fa-activos-v3';
var GUARDABLE = /^(assets|lib)\/.+\.(glb|webp|png|jpg|jpeg|mp3|ogg|woff2|ttf|js)$/; // relativo a la carpeta del juego

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('fa-activos-') === 0 && k !== ALMACEN; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function renovar(cache, req, antes) {
  return fetch(req, { cache: 'no-cache' }).then(function (r) {
    var igual = antes && r.headers.get('etag') && r.headers.get('etag') === antes.headers.get('etag');
    if (r && r.status === 200 && r.type === 'basic' && !igual) return cache.put(req, r.clone()).then(function () { return r; });
    return r;
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(function () {
      return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#111;color:#eee;font:18px system-ui;display:grid;place-items:center;height:100vh;margin:0">⚠ Sin conexión · Offline</body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }));
    return;
  }
  // la música y los vídeos se piden por trozos (Range): esos van directos a la red
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var raiz = self.registration.scope, url = req.url.split('?')[0];
  if (url.indexOf(raiz) !== 0 || !GUARDABLE.test(url.slice(raiz.length))) return;
  e.respondWith(caches.open(ALMACEN).then(function (cache) {
    return cache.match(req).then(function (guardado) {
      if (guardado) { e.waitUntil(renovar(cache, req, guardado).catch(function () {})); return guardado; }
      return renovar(cache, req);
    });
  }).catch(function () { return fetch(req); }));
});
