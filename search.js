/* MOON — the site search.

   The index is a file, not a server: build_search_index.py writes
   search-index.json from the pages, the conference data, the Academy topics,
   the guides and the papers, and this reads it in the browser. So the search
   works with no backend and no connection once the page is loaded.

   Matching is plain: every word in the query has to appear somewhere in the
   entry, and a hit in the title counts for more than a hit in the summary.
   No fuzzy matching, because a search that quietly returns the wrong
   conference is worse than one that says it found nothing. */
(function () {
  'use strict';

  var root = document.getElementById('searchResults');
  if (!root) return;

  var input = document.getElementById('q');
  var count = document.getElementById('searchCount');
  var form = document.getElementById('searchForm');
  var INDEX = 'search-index.json';
  var data = null, failed = false;

  /* Group order is the order of the site: what a visitor can act on first. */
  var ORDER = ['Conferences', 'Conférences', 'Academy topics', 'Sujets de l’académie',
    'The Library', 'La bibliothèque', 'Position papers', 'Notes de position',
    'Country positions', 'Positions par pays', 'Pages'];

  var SUGGEST = {
    en: ['UNSC', 'fee', 'position paper', 'Morocco', 'closed'],
    fr: ['CSNU', 'frais', 'note de position', 'Maroc', 'fermé']
  };
  var LANG = (document.documentElement.lang || 'en').slice(0, 2) === 'fr' ? 'fr' : 'en';

  function fold(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[’']/g, ' ');
  }

  function words(q) {
    return fold(q).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1; });
  }

  function score(entry, ws) {
    var title = fold(entry.t), body = fold((entry.s || '') + ' ' + (entry.w || ''));
    var total = 0;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i], inTitle = title.indexOf(w) > -1, inBody = body.indexOf(w) > -1;
      if (!inTitle && !inBody) return 0;
      total += inTitle ? 6 : 2;
      if (title.indexOf(w) === 0) total += 4;
    }
    return total;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function kindLabel(k) {
    var L = {
      conference: ['Conference', 'Conférence'], topic: ['Topic', 'Sujet'],
      guide: ['Guide', 'Guide'], paper: ['Paper', 'Note'], country: ['Position', 'Position'],
      page: ['Page', 'Page']
    }[k] || ['', ''];
    return LANG === 'fr' ? L[1] : L[0];
  }

  function empty() {
    var s = SUGGEST[LANG];
    count.textContent = '';
    root.innerHTML = '<p class="sres-none">' + (LANG === 'fr'
      ? 'Rien ne correspond. Essayez un nom de conférence, une ville, un comité ou un sujet.'
      : 'Nothing matches. Try a conference name, a city, a committee or a topic.') + '</p>' +
      '<p class="sres-suggest">' + s.map(function (x) {
        return '<a class="tag-chip" href="?q=' + encodeURIComponent(x) + '">' + esc(x) + '</a>';
      }).join(' ') + '</p>';
  }

  function run(q) {
    if (!data) return;
    var ws = words(q);
    if (!ws.length) { idle(); return; }
    var hits = data.entries.map(function (e) { return { e: e, s: score(e, ws) }; })
      .filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.e.t.localeCompare(b.e.t); });

    if (!hits.length) { empty(); return; }

    count.textContent = LANG === 'fr'
      ? hits.length + (hits.length === 1 ? ' résultat' : ' résultats')
      : hits.length + (hits.length === 1 ? ' result' : ' results');

    var groups = {}, order = [];
    hits.forEach(function (h) {
      var g = h.e.g || 'Pages';
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push(h.e);
    });
    order.sort(function (a, b) {
      var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });

    root.innerHTML = order.map(function (g) {
      var list = groups[g];
      var shown = list.slice(0, 12);
      return '<section class="sres-group"><h2>' + esc(g) + '<span>' + list.length + '</span></h2>' +
        '<div class="sres-list">' + shown.map(function (e) {
          return '<a class="sres" href="' + esc(e.u) + '">' +
            '<span class="sres-kind">' + esc(kindLabel(e.k)) + '</span>' +
            '<span class="sres-body"><strong>' + esc(e.t) + '</strong>' +
            (e.s ? '<small>' + esc(e.s) + '</small>' : '') + '</span></a>';
        }).join('') + '</div>' +
        (list.length > shown.length ? '<p class="sres-more">' +
          (LANG === 'fr' ? 'Et ' + (list.length - shown.length) + ' autres. Précisez la recherche.'
                         : 'And ' + (list.length - shown.length) + ' more. Add a word to narrow it.') + '</p>' : '') +
        '</section>';
    }).join('');
  }

  /* Nothing typed yet: say what is in the index instead of showing an empty
     page, and offer the searches that actually return something. */
  function idle() {
    count.textContent = '';
    var s = SUGGEST[LANG];
    root.innerHTML = '<p class="sres-none">' + (LANG === 'fr'
      ? 'La recherche couvre les conférences, les sujets de l’académie, les guides, les notes de position, les positions par pays et les pages du site.'
      : 'The search covers conferences, Academy topics, guides, position papers, country positions and the site’s pages.') + '</p>' +
      '<p class="sres-suggest">' + s.map(function (x) {
        return '<a class="tag-chip" href="?q=' + encodeURIComponent(x) + '">' + esc(x) + '</a>';
      }).join(' ') + '</p>';
  }

  function boot() {
    var q = new URLSearchParams(location.search).get('q') || '';
    if (input) input.value = q;
    fetch(INDEX, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('index');
      return r.json();
    }).then(function (json) {
      data = json;
      run(q);
    }).catch(function () {
      failed = true;
      root.innerHTML = '<p class="sres-none">' + (LANG === 'fr'
        ? 'L’index de recherche n’a pas pu être chargé. Réessayez dans un instant.'
        : 'The search index could not be loaded. Try again in a moment.') + '</p>';
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input ? input.value.trim() : '';
      history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname);
      run(q);
    });
  }
  if (input) {
    var t = null;
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () { if (data) run(input.value); }, 160);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
