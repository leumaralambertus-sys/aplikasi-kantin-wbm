// Service worker Aplikasi Kantin WBM. Menyimpan halaman Laporan Kantin di HP agar bisa dibuka tanpa sinyal.
// Naikkan angka VERSI bila Anda mengganti laporan-offline.html, supaya HP mengambil yang baru.
var VERSI = 'kantin-v1';
var SHELL = ['laporan-offline.html', 'config.js', 'laporan-offline.webmanifest', 'laporan-192.png', 'laporan-512.png', 'laporan-maskable.png'];
self.addEventListener('install', function (e) {
e.waitUntil(caches.open(VERSI).then(function (c) {
return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
e.waitUntil(caches.keys().then(function (ks) {
return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
}).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
var r = e.request;
if (r.method !== 'GET') return;
var u = new URL(r.url);
if (u.origin !== self.location.origin) return;            // permintaan ke Google tidak disentuh
var nama = u.pathname.split('/').pop();
if (SHELL.indexOf(nama) < 0) return;                       // halaman lain (peluncur, KPI, dll) tidak disentuh
e.respondWith(caches.open(VERSI).then(function (c) {
return c.match(nama).then(function (hit) {
var net = fetch(r).then(function (res) { if (res && res.ok) c.put(nama, res.clone()); return res; }).catch(function () { return hit; });
return hit || net;
});
}));
});
