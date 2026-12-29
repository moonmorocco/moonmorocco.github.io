/* MOON — l'index des articles, en français.
   Les guides livrés avec le site (guides.js) sont écrits en anglais, et les
   articles de la communauté aussi. Cette page les liste avec une interface
   française et marque chaque carte « EN » : on ne traduit pas le titre d'un
   texte que le lecteur ne pourra pas lire en français. */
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

  var all = (window.MOON_GUIDES || []).filter(function (g) { return g && g.id && g.title && g.published !== false; })
    .map(function (g) {
      return {
        id: g.id, title: g.title, summary: g.summary || '', tags: g.tags || [],
        lang: g.lang || 'en', author: g.author_name || 'MOON',
        date: g.published_at || g.date, cover: g.cover_url || null
      };
    });

  var tag = '', q = '';

  function card(a) {
    var rtl = a.lang === 'ar';
    var en = a.lang === 'en';
    return '<a class="art-card" href="../article.html?id=' + encodeURIComponent(a.id) + '" hreflang="' + a.lang + '"' + (rtl ? ' dir="rtl" lang="ar"' : '') + '>' +
      (a.cover ? '<div class="art-cover"><img src="' + esc(a.cover) + '" alt="" loading="lazy"></div>'
        : '<div class="art-cover art-cover-empty"><span>' + esc(a.title.charAt(0)) + '</span></div>') +
      '<div class="art-info"><div class="art-meta">' + (en ? '<em class="tag-now">EN</em> ' : '') +
      esc(frDate(a.date)) + (a.author ? ' · ' + esc(a.author) : '') + '</div>' +
      '<h3' + (en ? ' lang="en"' : '') + '>' + esc(a.title) + '</h3>' +
      '<p' + (en ? ' lang="en"' : '') + '>' + esc(a.summary || '') + '</p>' +
      '<div class="art-tags">' + (a.tags || []).slice(0, 4).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></div></a>';
  }

  function draw() {
    var grid = document.getElementById('artGrid');
    if (!grid) return;
    var list = all.filter(function (a) {
      var okTag = !tag || (a.tags || []).indexOf(tag) > -1;
      var hay = (a.title + ' ' + (a.summary || '') + ' ' + (a.tags || []).join(' ') + ' ' + (a.author || '')).toLowerCase();
      return okTag && (!q || hay.indexOf(q) > -1);
    });
    grid.innerHTML = list.map(card).join('') || '<p class="empty">' + (all.length ? 'Aucun article ne correspond à votre recherche.' : 'Pas encore d’article. Revenez bientôt.') + '</p>';
    var tags = {};
    all.forEach(function (a) { (a.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var tagsHost = document.getElementById('artTags');
    if (tagsHost) tagsHost.innerHTML = Object.keys(tags).sort().map(function (t) {
      return '<button type="button" class="tag-chip' + (t === tag ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('');
  }

  root.innerHTML =
    '<div class="filter-bar art-filter"><div class="search-box"><span>⌕</span><input id="artSearch" type="search" placeholder="Rechercher un article…" aria-label="Rechercher un article"></div></div>' +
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
