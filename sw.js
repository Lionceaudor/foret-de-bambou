// Service worker : l'appli fonctionne hors ligne (sauf les vidéos YouTube).
// Penser à changer VERSION à chaque mise en ligne.
const VERSION = 'v14';
const CACHE = `foret-bambou-${VERSION}`;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/herbe.svg', 'css/carte.svg',
  'fonts/baloo2.woff2', 'fonts/nunito.woff2',
  'js/app.js', 'js/amis.js', 'js/noel.js', 'js/store.js', 'js/sound.js', 'js/confetti.js', 'js/mahana.js', 'js/ui.js', 'js/badges.js',
  'js/heure/clock.js', 'js/heure/format.js', 'js/heure/levels.js', 'js/heure/game.js',
  'js/shell.js', 'js/worlds.js', 'js/heure/durees.js', 'js/heure/memory.js', 'js/heure/order.js',
  'js/anglais/levels.js', 'js/anglais/game.js', 'js/anglais/body.js', 'js/anglais/voice.js',
  'js/cp/pics.js', 'js/cp/maths.js', 'js/cp/francais.js', 'js/cp/game.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  // la voix enregistrée (audio/fr) est gardée aussi, pour marcher hors ligne
  const voix = fetch('audio/fr/clips.json').then((r) => r.json()).then((j) => ['audio/fr/clips.json', ...new Set(Object.values(j))]).catch(() => []);
  e.waitUntil(Promise.all([caches.open(CACHE), voix]).then(([c, v]) => c.addAll([...FILES, ...v])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Réseau d'abord (pour avoir les nouveautés), cache si hors ligne
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
