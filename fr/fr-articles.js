/* MOON — la Bibliothèque, en français.
   Les guides de cette page sont les quatorze textes français de fr-guides.js.
   Les notes de position des délégués (papers.js) sont écrites en anglais : elles
   figurent ici avec la marque « EN », comme le fait déjà le reste du site pour
   un texte anglais sur une page française. Le repli sur guides.js ne sert que
   si fr-guides.js n'a pas chargé : les cartes affichent alors les titres
   anglais, avec la même marque « EN ». */
(function () {
  'use strict';
  var root = document.getElementById('artRoot');
  if (!root) return;
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function frDate(v) {
    var d = v ? new Date(v) : null;
    if (!d || isNaN(d.getTime())) return '';
    return d.getDate() + '\u00a0' + MONTHS[d.getMonth()] + '\u00a0' + d.getFullYear();
  }

  var GUIDES = (window.MOON_GUIDES_FR && window.MOON_GUIDES_FR.length) ? window.MOON_GUIDES_FR : (window.MOON_GUIDES || []);
  var guideEntries = GUIDES.filter(function (g) { return g && g.id && g.title && g.published !== false; })
    .map(function (g) {
      return {
        id: g.id, title: g.title, summary: g.summary || '', tags: g.tags || [],
        lang: g.lang || 'en', author: g.author_name || 'MOON',
        date: g.published_at || g.date, cover: g.cover_url || null
      };
    });
  /* Les notes de position d'abord : ce sont les entrées les plus récentes. */
  var paperEntries = (window.MOON_PAPERS || []).filter(function (p) {
    return p && p.id && p.title && p.body && p.published !== false;
  }).map(function (p) {
    return {
      id: p.id, kind: 'paper', title: p.title, summary: p.summary || '', tags: p.tags || [],
      lang: p.lang || 'en', author: p.author_name || '',
      date: p.published_at || p.date, cover: null,
      committee: p.committee || '', country: p.country || ''
    };
  });
  var all = paperEntries.concat(guideEntries);

  var tag = '', q = '';

  /* Les clés de tag restent celles des guides anglais : le filtrage, la
     recherche et la page anglaise ne changent pas. Seul l'affichage est
     traduit, ici et sur les cartes. */
  var TAG_FR = {
    beginner: 'débutant', caucus: 'caucus', chairing: 'présidence', negotiation: 'négociation',
    preparation: 'préparation', procedure: 'procédure', research: 'recherche',
    resolutions: 'résolutions', speaking: 'prise de parole', strategy: 'stratégie', writing: 'rédaction',
    'position paper': 'note de position', unsc: 'CSNU', unga: 'AGNU', who: 'OMS', au: 'UA',
    'outer space': 'espace extra-atmosphérique', terrorism: 'terrorisme', reform: 'réforme',
    health: 'santé', history: 'histoire', sovereignty: 'souveraineté', peacekeeping: 'maintien de la paix'
  };
  function tagLabel(t) { return TAG_FR[t] || t; }

  /* Le pays d'une note de position est écrit en anglais, comme le reste de la
     note. Un visiteur français tape « japon », pas « Japan » : la recherche
     accepte donc les deux, sans rien changer à ce qui s'affiche. */
  var COUNTRY_FR = {
    'spain': 'espagne', 'france': 'france', 'japan': 'japon', 'libya': 'libye',
    'democratic republic of the congo': 'république démocratique du congo congo rdc',
    'south africa': 'afrique du sud'
  };
  function countryAlt(c) { return COUNTRY_FR[String(c || '').toLowerCase()] || ''; }

  /* A library says how long a thing takes before you start it. About 200
     words a minute, and never under one: a 0-minute read reads as fake. */
  function minutes(body) {
    var words = String(body || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  function card(a) {
    var rtl = a.lang === 'ar';
    var en = a.lang === 'en';
    var paper = a.kind === 'paper';
    var meta = paper
      ? '<em class="tag-now">EN</em> ' + esc(frDate(a.date)) + (a.committee ? ' · ' + esc(a.committee) : '') + (a.country ? ' · ' + esc(a.country) : '')
      : (en ? '<em class="tag-now">EN</em> ' : '') + esc(frDate(a.date)) + (a.author ? ' · ' + esc(a.author) : '') + ' \u00b7 ' + minutes(a.body) + ' min de lecture';
    var cover = paper
      ? '<div class="art-cover art-cover-empty paper-cover"><span>' + esc(a.committee || 'MOON') + '</span></div>'
      : (a.cover ? '<div class="art-cover"><img src="' + esc(a.cover) + '" alt="" loading="lazy"></div>'
        : '<div class="art-cover art-cover-empty"><span>' + esc(a.title.charAt(0)) + '</span></div>');
    return '<a class="art-card' + (paper ? ' paper' : '') + '" href="article.html?id=' + encodeURIComponent(a.id) + '" hreflang="' + a.lang + '"' + (rtl ? ' dir="rtl" lang="ar"' : '') + '>' +
      cover +
      '<div class="art-info"><div class="art-meta">' + meta + '</div>' +
      '<h3' + (en ? ' lang="en"' : '') + '>' + esc(a.title) + '</h3>' +
      '<p' + (en ? ' lang="en"' : '') + '>' + esc(a.summary || '') + '</p>' +
      '<div class="art-tags">' + (a.tags || []).slice(0, 4).map(function (t) { return '<span class="tag-chip">' + esc(tagLabel(t)) + '</span>'; }).join('') + '</div></div></a>';
  }

  function haystack(a) {
    return [a.title, a.summary || '', (a.tags || []).map(tagLabel).join(' '), (a.tags || []).join(' '),
      a.author || '', a.committee || '', a.country || '', countryAlt(a.country)].join(' ').toLowerCase();
  }

  function draw() {
    var grid = document.getElementById('artGrid');
    if (!grid) return;
    var list = all.filter(function (a) {
      var okTag = !tag || (a.tags || []).indexOf(tag) > -1;
      return okTag && (!q || haystack(a).indexOf(q) > -1);
    });
    grid.innerHTML = list.map(card).join('') || '<p class="empty">' + (all.length ? 'Rien dans la bibliothèque ne correspond à votre recherche.' : 'Pas encore d’entrée. Revenez bientôt.') + '</p>';
    var tags = {};
    all.forEach(function (a) { (a.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var tagsHost = document.getElementById('artTags');
    if (tagsHost) tagsHost.innerHTML = Object.keys(tags).sort().map(function (t) {
      return '<button type="button" class="tag-chip' + (t === tag ? ' on' : '') + '" data-t="' + esc(t) + '" aria-label="Filtrer : ' + esc(tagLabel(t)) + '">' + esc(tagLabel(t)) + '</button>';
    }).join('');
  }

  root.innerHTML =
    '<div class="filter-bar art-filter"><div class="search-box"><svg class="search-ico" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2 14 14"/></svg><input id="artSearch" type="search" placeholder="Rechercher dans la bibliothèque…" aria-label="Rechercher dans la bibliothèque"></div></div>' +
    '<div class="art-tags-row" id="artTags"></div><div class="art-grid" id="artGrid"></div>';

  document.getElementById('artSearch').addEventListener('input', function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
  document.getElementById('artTags').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]');
    if (!b) return;
    tag = tag === b.dataset.t ? '' : b.dataset.t;
    draw();
  });
  draw();
})();
