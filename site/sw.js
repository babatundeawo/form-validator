var V = 'fv-v1';
var SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'theme.js', 'icon.svg', 'icon-192.png', 'manifest.webmanifest', 'offline.html'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== V; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('offline.html'); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (r) {
    var net = fetch(e.request).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(e.request, cp); }); return res; }).catch(function () { return r; });
    return r || net;
  }));
});
