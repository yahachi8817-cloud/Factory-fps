// 一度開けばオフラインでも遊べるように保存する。新しい版は裏で取得し、次の起動で反映
var C = 'factory-fps-7b96f3c1', FILES = ['./', 'manifest.json', 'icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n.indexOf('factory-fps-') === 0 && n !== C) return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate' && new URL(e.request.url).pathname.replace(/index\.html$/, '') !== new URL('./', location.href).pathname) return; // ゲーム以外のファイルを直接開いたときは関与しない
  var key = e.request.mode === 'navigate' ? './' : e.request;
  var net = fetch(e.request).then(function (r) { if (!r.ok) return r; var k = r.clone(); return caches.open(C).then(function (c) { return c.put(key, k); }).then(function () { return r; }); });
  e.waitUntil(net.catch(function () {}));
  e.respondWith(caches.match(key).then(function (m) { return m || net; }));
});
