/* MOON service worker.
   Everything is network-first: a visitor who is online always gets the current
   file, so a change to a page, a stylesheet or a script reaches them on their
   next visit instead of being pinned by the cache. The cache is only the
   fallback, which is what keeps the site working in a room with no connection.

   The version below still matters: bump it to drop every older cache at once. */
var VERSION = 'moon-v12';
var CACHE = VERSION + '-all';
var SHELL = [
  './', 'index.html', '404.html',
  'calendar.html', 'conference.html', 'season.html', 'people.html',
  'academy.html', 'country.html', 'country-view.js', 'toolkit.html', 'resources.html', 'articles.html', 'article.html',
  'chair.html', 'login.html', 'profile.html', 'submit-conference.html',
  'settings.html', 'search.html', 'privacy.html', 'contact.html',
  'langs.js', 'search.js', 'search-index.json',
  'review-conferences.html', 'write.html',
  'committee-au.html', 'committee-eu.html', 'committee-mps.html', 'committee-mps-en.html',
  'committee-unep.html', 'committee-unesco.html', 'committee-unga.html', 'committee-unhrc.html',
  'committee-unsc.html', 'committee-unwomen.html', 'committee-who.html',
  'au-stances.html', 'eu-stances.html', 'mps-stances.html', 'unep-stances.html', 'unesco-stances.html',
  'unga-stances.html', 'unhrc-stances.html', 'unsc-stances.html', 'unwomen-stances.html', 'who-stances.html',
  'styles.css', 'stances.css', 'toolkit-tools.css',
  'theme.js', 'nav.js', 'script.js', 'auth.js', 'supabase-config.js',
  'people.js', 'conference.js', 'conferences.js', 'conference-views.js', 'season.js', 'calendar.js', 'chair.js',
  'articles.js', 'article.js', 'guides.js', 'papers.js', 'md.js', 'toolkit.js', 'submit-conference.js',
  'review-conferences.js', 'write.js', 'profile.js', 'login.js', 'home-events.js', 'egg.js', 'camembert.js',
  'conferences-2026-27.json', 'academy-topics-2026-27.json',
  'manifest.json', 'favicon.png', 'icon-192.png', 'icon-512.png',
  /* the French toolkit: the page and its tools have to work in a room with no
     connection, the same as the English page */
  'fr/boite-a-outils.html', 'fr/fr-toolkit.js', 'fr/fr.css', 'fr/fr-nav.js',
  'fr/calendrier.html', 'fr/fr-calendrier.js', 'fr/fr-conferences.js', 'fr/fr-conf-list.js', 'fr/academie.html', 'fr/articles.html',
  'fr/positions-pays.html',
  'fr/reglages.html', 'fr/recherche.html', 'fr/confidentialite.html', 'fr/contact.html',
  'fr/ressources.html', 'fr/search-index.json'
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
