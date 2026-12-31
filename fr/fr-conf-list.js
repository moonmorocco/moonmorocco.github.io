/* MOON — la liste des conférences, en français.
   La deuxième vue de la page Conférences, à côté du calendrier : les mêmes
   données (conferences-2026-27.json et notes-conferences.json, par
   fr-conferences.js), une carte par conférence, et une recherche.
   Les fiches détaillées n'existent qu'en anglais : chaque carte ouvre la page
   anglaise et le dit, comme les cartes de l'accueil français. */
(function () {
  'use strict';
  var F = window.MoonFR;
  var host = document.getElementById('frConfList');
  if (!F || !host) return;
  var count = document.getElementById('frConfCount');
  var search = document.getElementById('frConfSearch');
  var rows = [];

  function card(c, today) {
    var tag = F.cardTag(c, today);
    var top = tag ? '<div class="card-top"><span class="card-tag">' + F.esc(tag) + '</span></div>' : '';
    var confirmed = c.dates_state === 'confirmed';
    var url = '../conference.html?name=' + encodeURIComponent(c.name);
    var people = '';
    return '<article class="conference-card conf-card" data-search="' +
      F.esc((c.name + ' ' + c.city + ' ' + (c.venue || '')).toLowerCase()) + '">' +
      top +
      '<h3><a href="' + F.esc(url) + '" hreflang="en">' + F.esc(c.name) + '</a></h3>' +
      '<p class="card-when">' + F.esc(F.rangeShort(c.start, c.end)) + '</p>' +
      '<p class="card-location">' + F.esc(c.city) + ' \u00b7\u00a0' + F.esc(c.venue || 'lieu non précisé') + '</p>' +
      '<p class="card-desc">' + F.esc(F.feeShort(c)) + ' \u00b7\u00a0' + F.esc(F.regShort(c, c.notes)) + '</p>' +
      '<div class="card-bottom"><span class="status ' + (confirmed ? 'status-open' : 'status-soon') + '">' +
      F.esc(F.datesState(c)) + '</span>' +
      '<a class="card-arrow" href="' + F.esc(url) + '" aria-label="Fiche de la conférence, en anglais" hreflang="en">' +
      '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></article>';
  }

  function draw() {
    var q = (search && search.value || '').toLowerCase().trim();
    var shown = 0;
    host.querySelectorAll('.conf-card').forEach(function (el) {
      var hit = !q || (el.dataset.search || '').indexOf(q) > -1;
      el.hidden = !hit;
      if (hit) shown++;
    });
    if (count) {
      count.textContent = q
        ? shown + ' conférence' + (shown === 1 ? '' : 's') + ' sur ' + rows.length + '.'
        : rows.length + ' conférence' + (rows.length === 1 ? '' : 's') + ', des plus proches aux plus lointaines.';
    }
  }

  F.load().then(function (data) {
    var today = F.todayIso();
    rows = data.rows.slice().sort(function (a, b) {
      var pa = a.end >= today ? 0 : 1, pb = b.end >= today ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return String(a.start).localeCompare(String(b.start));
    });
    if (!rows.length) {
      host.innerHTML = '<p class="empty">Aucune conférence dans la liste pour l’instant.</p>';
      return;
    }
    host.innerHTML = rows.map(function (c) { return card(c, today); }).join('');
    draw();
  }).catch(function () {
    host.innerHTML = '<p class="empty">Les conférences n’ont pas pu être chargées. Le calendrier ci-dessus reste disponible.</p>';
  });

  if (search) search.addEventListener('input', draw);
})();
