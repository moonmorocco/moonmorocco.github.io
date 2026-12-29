/* MOON service worker.
   Everything is network-first: a visitor who is online always gets the current
   file, so a change to a page, a stylesheet or a script reaches them on their
   next visit instead of being pinned by the cache. The cache is only the
   fallback, which is what keeps the site working in a room with no connection.

   The version below still matters: bump it to drop every older cache at once. */
var VERSION = 'moon-v5';
var CACHE = VERSION + '-all';
var SHELL = [
  './', 'index.html', 'calendar.html', 'academy.html', 'toolkit.html',
  'resources.html', 'articles.html', 'article.html', 'opportunities.html', 'chair.html',
  'people.html', 'conference.html', 'profile.html', 'login.html', 'submit-conference.html',
  '404.html', 'guides.js', 'md.js', 'articles.js', 'article.js', 'styles.css', 'theme.js',
  'nav.js', 'people.js', 'conference.js', 'conferences.js', 'conferences-2026-27.json', 'profile.js', 'auth.js', 'login.js',
  'submit-conference.js', 'supabase-config.js', 'script.js',
  'home-events.js', 'calendar.js', 'chair.js', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'unsc-stances.html', 'unga-stances.html', 'unhrc-stances.html', 'who-stances.html',
  'unwomen-stances.html', 'au-stances.html', 'eu-stances.html', 'unesco-stances.html',
  'unep-stances.html', 'mps-stances.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function put(req, res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return res;
  var copy = res.clone();
  caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    fetch(req).then(function (res) { return put(req, res); }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('404.html');
        return Response.error();
      });
    })
  );
});
