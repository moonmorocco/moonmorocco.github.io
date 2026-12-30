/* MOON — la lecture d'une entrée de la bibliothèque, en français.
   Le même travail qu'article.js : trouver le texte par son identifiant et le
   rendre. La différence est la source et les libellés. Les guides français
   vivent dans fr-guides.js ; les notes de position sont en anglais, dans
   papers.js, et gardent leur texte d'origine avec la marque « EN ». Si
   l'identifiant n'est ni dans l'un ni dans l'autre, on cherche dans guides.js,
   pour qu'un lien anglais ouvert depuis une page française affiche quand même
   quelque chose. */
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
    var sets = [window.MOON_PAPERS || [], window.MOON_GUIDES_FR || [], window.MOON_GUIDES || []];
    for (var s = 0; s < sets.length; s++) {
      for (var i = 0; i < sets[s].length; i++) {
        var g = sets[s][i];
        if (g && g.id === key && g.published !== false) return g;
      }
    }
    return null;
  }

  /* Les faits du comité, au-dessus du texte : qui l'a écrit, pour quel comité,
     pour quel pays, sur quel ordre du jour. */
  function paperMeta(a) {
    var row = function (label, value, href, note, wide) {
      if (!value) return '';
      var body = href
        ? '<a class="text-link" href="' + esc(href) + '" hreflang="en">' + esc(value) + '</a>'
        : esc(value);
      return '<div' + (wide ? ' class="wide"' : '') + '><dt>' + label + '</dt><dd>' + body + (note ? ' <span class="paper-note">' + note + '</span>' : '') + '</dd></div>';
    };
    var committee = a.committee || '';
    if (a.committee_label) committee = committee ? committee + ', ' + a.committee_label : a.committee_label;
    return '<dl class="paper-meta">' +
      row('Comité', committee, a.committee_page ? '../' + a.committee_page : '') +
      row('Pays', a.country || '') +
      row('Délégué', a.delegate || 'Non nommé sur la note') +
      row('Sujet', a.topic || '', '', '', true) +
      '</dl>';
  }

  function paint(a) {
    var rtl = a.lang === 'ar';
    var paper = a.kind === 'paper';
    var byline = paper
      ? '<em class="tag-now">Note de position</em> ' + esc(frDate(a.published_at || a.date)) +
        (a.lang && a.lang !== 'fr' ? ' · <em class="tag-now">EN</em>' : '')
      : (a.published === false ? '<em class="tag-now">Brouillon</em> ' : '') +
        esc(frDate(a.published_at || a.date)) + (a.author_name ? ' · ' + esc(a.author_name) : '') +
        ' · ' + M.readMinutes(a.body) + ' min de lecture' +
        (a.lang && a.lang !== 'fr' && a.lang !== 'ar' ? ' · <em class="tag-now">EN</em>' : '');
    $('artView').innerHTML =
      '<a class="text-link back-link" href="articles.html">← Bibliothèque</a>' +
      '<article class="article' + (rtl ? ' rtl' : '') + (paper ? ' paper' : '') + '"' + (rtl ? ' dir="rtl" lang="ar"' : (a.lang === 'fr' ? ' lang="fr"' : '')) + '>' +
      '<div class="art-meta">' + byline + '</div>' +
      '<h1>' + esc(a.title) + '</h1>' +
      (paper ? paperMeta(a) : (a.summary ? '<p class="art-lede">' + esc(a.summary) + '</p>' : '')) +
      (a.cover_url ? '<img class="art-hero" src="' + esc(a.cover_url) + '" alt="">' : '') +
      '<div class="art-body">' + M.render(a.body) + '</div>' +
      '<div class="art-tags">' + (a.tags || []).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></article>' +
      '<div class="btn-row art-actions"><button type="button" class="button button-ghost button-small" id="artCopy">Copier le lien</button>' +
      (paper && a.committee_page ? '<a class="button button-ghost button-small" href="../' + esc(a.committee_page) + '" hreflang="en">Sujets du ' + esc(a.committee || 'comité') + ' (en anglais)</a>' : '') + '</div>';
    document.title = a.title + ' — MOON MUN Maroc';
    $('artCopy').addEventListener('click', async function () {
      try { await navigator.clipboard.writeText(location.href); window.showToast && window.showToast('Lien copié.'); } catch (e) { window.showToast && window.showToast('Copiez l’adresse depuis la barre du navigateur.'); }
    });
  }

  function notFound() {
    $('artView').innerHTML = '<p class="empty">Cette entrée est introuvable, ou elle n’est pas encore publiée. <a class="text-link" href="articles.html">Retour à la bibliothèque</a></p>';
  }

  if (!id) { $('artView').innerHTML = '<p class="empty">Aucune entrée sélectionnée. <a class="text-link" href="articles.html">Retour à la bibliothèque</a></p>'; return; }
  var guide = find(id);
  if (guide) { paint(guide); return; }
  notFound();
})();
