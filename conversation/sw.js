// Garde la page disponible même sans réseau (la voix, la fiche et le modèle d'écoute sont dans l'appareil)
var C = 'conversation-v2';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icone.png', 'ecoute-worker.js', 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js', 'lib/ort-wasm-simd-threaded.asyncify.mjs', 'lib/ort-wasm-simd-threaded.asyncify.wasm', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).catch(function () {})); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('conversation-') === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); })); });
self.addEventListener('fetch', function (e) {
  var u = e.request.url;
  // Le modèle d'écoute (huggingface) a son propre cache ; l'IA (groq) ne se met jamais en cache
  if (e.request.method !== 'GET' || (u.indexOf(self.location.origin) !== 0 && u.indexOf('cdnjs.cloudflare.com') < 0 && u.indexOf('cdn.jsdelivr.net') < 0)) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); } return r; }).catch(function () { return caches.match(e.request); }));
});
