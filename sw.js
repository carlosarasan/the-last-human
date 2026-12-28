// Guarda o jogo no celular para funcionar sem internet.
// Ao mudar algum arquivo do jogo, aumente a versão abaixo.
const VERSAO = 'tlh-v4';
const ARQUIVOS = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './js/config.js', './js/ranking.js', './js/net.js', './js/util.js', './js/font.js', './js/audio.js', './js/data.js', './js/sprites.js',
  './js/level.js', './js/entities.js', './js/render.js', './js/touch.js', './js/game.js', './js/pwa.js',
  './assets/creditos/carlos-daniel.jpg',
  './assets/icones/icon-192.png', './assets/icones/icon-512.png', './assets/icones/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// rede primeiro (sempre a versão mais nova); sem internet, usa a cópia guardada
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
