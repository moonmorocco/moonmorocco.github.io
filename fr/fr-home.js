/* MOON — la page d'accueil en français.
   Trois petites choses que script.js fait en anglais : les trois cartes de
   conférence, le minuteur d'éloquence et la recherche. Chacune est reprise ici
   en français, sur les mêmes données. */
(function () {
  'use strict';
  var F = window.MoonFR;
  var esc = F ? F.esc : function (s) { return String(s == null ? '' : s); };
  var today = F ? F.todayIso() : '';
  var SYM = ['symbol-one', 'symbol-two', 'symbol-three'];

  /* ---------- les trois prochaines conférences ---------- */
  var grid = document.getElementById('conferenceGrid');
  if (F && grid) {
    F.load().then(function (data) {
      var next = data.rows.filter(function (c) { return c.listed && c.end >= today; })
        .sort(function (a, b) { return a.start.localeCompare(b.start); }).slice(0, 3);
      if (!next.length) {
        grid.innerHTML = '<p class="empty" style="grid-column:1/-1">Aucune conférence à venir n\u2019est encore au calendrier. <a class="text-link" href="../submit-conference.html" hreflang="en">Proposer une conférence</a>.</p>';
        return;
      }
      grid.innerHTML = next.map(function (c, i) {
        var days = F.daysUntil(c.start);
        var tag = (c.start <= today && c.end >= today) ? 'EN CE MOMENT' : (days <= 7 ? 'CETTE SEMAINE' : 'À NOTER');
        var confirmed = c.dates_state === 'confirmed';
        var url = '../conference.html?name=' + encodeURIComponent(c.name);
        return '<article class="conference-card" data-search="' + esc((c.name + ' ' + c.city + ' ' + (c.venue || '')).toLowerCase()) + '">' +
          '<div class="card-top"><span class="card-tag">' + tag + '</span><span class="card-year">' + esc(F.rangeShort(c.start, c.end)) + '</span></div>' +
          '<div class="conference-symbol ' + SYM[i % 3] + '">' + esc(c.name.charAt(0).toUpperCase()) + '</div>' +
          '<h3><a href="' + esc(url) + '" hreflang="en">' + esc(c.name) + '</a></h3>' +
          '<p class="card-location">\u2316 ' + esc(c.city) + ' \u00b7 ' + esc(c.venue || 'lieu non précisé') + '</p>' +
          '<p class="card-desc">' + esc(F.feeShort(c)) + ' \u00b7 ' + esc(F.regShort(c, c.notes)) + '</p>' +
          '<div class="card-bottom"><span class="status ' + (confirmed ? 'status-open' : 'status-soon') + '">' + esc(F.datesState(c)) + '</span>' +
          '<a class="card-arrow" href="' + esc(url) + '" aria-label="Fiche de la conférence, en anglais" hreflang="en">\u2197</a></div></article>';
      }).join('');
    }).catch(function () {
      grid.innerHTML = '<p class="empty" style="grid-column:1/-1">Les conférences n\u2019ont pas pu être chargées. <a class="text-link" href="calendrier.html">Ouvrir le calendrier</a>.</p>';
    });
  }

  /* ---------- le minuteur d'éloquence ---------- */
  var display = document.getElementById('timerDisplay');
  if (display) {
    var remaining = 60, interval = null;
    var start = document.getElementById('timerStart'), reset = document.getElementById('timerReset');
    var render = function () { display.textContent = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0'); };
    if (start) start.addEventListener('click', function () {
      if (interval) { clearInterval(interval); interval = null; start.textContent = 'Reprendre'; return; }
      if (remaining === 0) remaining = 60;
      start.textContent = 'Pause';
      interval = setInterval(function () {
        remaining--; render();
        if (remaining <= 0) { clearInterval(interval); interval = null; start.textContent = 'Démarrer'; if (window.showToast) window.showToast('Temps écoulé !', 2200); }
      }, 1000);
    });
    if (reset) reset.addEventListener('click', function () { clearInterval(interval); interval = null; remaining = 60; render(); start.textContent = 'Démarrer'; });
    render();
  }

  /* ---------- la recherche dans les cartes ---------- */
  var search = document.getElementById('conferenceSearch');
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.toLowerCase().trim();
      document.querySelectorAll('.conference-card').forEach(function (card) {
        card.hidden = !((card.dataset.search || '').indexOf(q) > -1 || card.innerText.toLowerCase().indexOf(q) > -1);
      });
    });
  }
})();
