/* MOON — la lecture d'un article, en français.
   Le même travail qu'article.js : trouver le texte par son identifiant et le
   rendre. La différence est la source et les libellés. Les guides français
   vivent dans fr-guides.js ; si l'identifiant n'y est pas, on cherche dans
   guides.js, pour qu'un lien anglais ouvert depuis une page française affiche
   quand même quelque chose. */
(function () {
  'use strict';
  var M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!M || !$('artView')) return;
  var esc = M.esc, id = new URLSearchParams(location.search).get('id');
  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function frDate(v) {
    var d = v ? new Date(v) : null;
    if (!d || isNaN(d.getTime())) return '';
    return d.getDate() + '\u00a0' + MONTHS[d.getMonth()] + '\u00a0' + d.getFullYear();
  }

  function find(key) {
    var sets = [window.MOON_GUIDES_FR || [], window.MOON_GUIDES || []];
    for (var s = 0; s < sets.length; s++) {
      for (var i = 0; i < sets[s].length; i++) {
        var g = sets[s][i];
        if (g && g.id === key && g.published !== false) return g;
      }
    }
    return null;
  }

  function paint(a) {
    var rtl = a.lang === 'ar';
    $('artView').innerHTML =
      '<a class="text-link back-link" href="articles.html">← Tous les articles</a>' +
      '<article class="article' + (rtl ? ' rtl' : '') + '"' + (rtl ? ' dir="rtl" lang="ar"' : (a.lang === 'fr' ? ' lang="fr"' : '')) + '>' +
      '<div class="art-meta">' + (a.published === false ? '<em class="tag-now">Brouillon</em> ' : '') +
      esc(frDate(a.published_at || a.date)) + (a.author_name ? ' · ' + esc(a.author_name) : '') +
      ' · ' + M.readMinutes(a.body) + ' min de lecture' +
      (a.lang && a.lang !== 'fr' && a.lang !== 'ar' ? ' · <em class="tag-now">EN</em>' : '') + '</div>' +
      '<h1>' + esc(a.title) + '</h1>' + (a.summary ? '<p class="art-lede">' + esc(a.summary) + '</p>' : '') +
      (a.cover_url ? '<img class="art-hero" src="' + esc(a.cover_url) + '" alt="">' : '') +
      '<div class="art-body">' + M.render(a.body) + '</div>' +
      '<div class="art-tags">' + (a.tags || []).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></article>' +
      '<div class="btn-row art-actions"><button type="button" class="button button-ghost button-small" id="artCopy">Copier le lien</button></div>';
    document.title = a.title + ' — MOON MUN Maroc';
    $('artCopy').addEventListener('click', async function () {
      try { await navigator.clipboard.writeText(location.href); window.showToast && window.showToast('Lien copié.'); } catch (e) { window.showToast && window.showToast('Copiez l’adresse depuis la barre du navigateur.'); }
    });
  }

  function notFound() {
    $('artView').innerHTML = '<p class="empty">Cet article est introuvable, ou il n’est pas encore publié. <a class="text-link" href="articles.html">Retour aux articles</a></p>';
  }

  if (!id) { $('artView').innerHTML = '<p class="empty">Aucun article sélectionné. <a class="text-link" href="articles.html">Retour aux articles</a></p>'; return; }
  var guide = find(id);
  if (guide) { paint(guide); return; }
  notFound();
})();
