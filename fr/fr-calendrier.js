/* MOON — le calendrier en français.
   Même grille et mêmes fiches que la page anglaise, dessinées à partir des
   mêmes données (voir fr-conferences.js). Rien ici ne touche calendar.js ni
   conferences.js : la page française a son propre rendu. */
(function () {
  'use strict';
  var F = window.MoonFR;
  var grid = document.getElementById('calGrid');
  if (!F || !grid) return;

  var title = document.getElementById('calTitle'), upcoming = document.getElementById('calUpcoming'),
      detail = document.getElementById('calDetail'), legend = document.getElementById('calLegend'),
      unconfirmed = document.getElementById('calUnconfirmed');
  var DOW = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
  var esc = F.esc, todayIso = F.todayIso();
  var EVENTS = [], HIDDEN = [], CHECKED = null, painted = false;
  var now = new Date();
  var view = { y: now.getFullYear(), m: now.getMonth() }, selected = null;

  function colorOf(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return 'ev-c' + (h % 6 + 1); }
  function eventsOn(day) { return EVENTS.filter(function (e) { return day >= e.start && day <= e.end; }); }
  function profileUrl(e) { return '../conference.html?name=' + encodeURIComponent(e.name); }

  function render() {
    title.textContent = F.cap(F.MONTHS[view.m]) + ' ' + view.y;
    grid.innerHTML = '';
    DOW.forEach(function (d) {
      var c = document.createElement('div');
      c.className = 'cal-dow'; c.textContent = d; c.setAttribute('role', 'columnheader');
      grid.appendChild(c);
    });
    var first = new Date(Date.UTC(view.y, view.m, 1)), offset = (first.getUTCDay() + 6) % 7;
    var daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate(), cells = Math.ceil((offset + daysInMonth) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      (function (i) {
        var d = new Date(Date.UTC(view.y, view.m, 1 - offset + i)), key = F.iso(d), col = i % 7;
        var cell = document.createElement('div');
        cell.className = 'cal-day' + (d.getUTCMonth() !== view.m ? ' out' : '') + (key === todayIso ? ' today' : '');
        cell.setAttribute('role', 'gridcell');
        var num = document.createElement('span'); num.className = 'cal-num'; num.textContent = d.getUTCDate();
        cell.appendChild(num);
        eventsOn(key).forEach(function (ev) {
          var b = document.createElement('button');
          b.type = 'button';
          var contL = key > ev.start && col !== 0, contR = key < ev.end && col !== 6;
          b.className = 'cal-event ' + ev.cls + (contL ? ' cont-l' : '') + (contR ? ' cont-r' : '') + (selected === ev.id ? ' sel' : '');
          b.textContent = (key === ev.start || col === 0 || d.getUTCDate() === 1) ? ev.name : '\u00a0';
          b.setAttribute('aria-label', ev.name + ', ' + F.range(ev.start, ev.end));
          b.addEventListener('click', function () { select(ev.id); });
          cell.appendChild(b);
        });
        grid.appendChild(cell);
      })(i);
    }
    legend.innerHTML = EVENTS.filter(function (e) { return e.end >= todayIso; }).slice(0, 12).map(function (e) {
      return '<button type="button" class="legend-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i>' + esc(e.name) + '</button>';
    }).join('');
    legend.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderUpcoming() {
    var list = EVENTS.filter(function (e) { return e.end >= todayIso; }).sort(function (a, b) { return a.start.localeCompare(b.start); });
    if (!list.length) {
      upcoming.innerHTML = '<p class="detail-empty">Aucune conférence à venir n\u2019est encore au calendrier. <a class="text-link" href="../submit-conference.html" hreflang="en">Proposer une conférence</a>.</p>';
      return;
    }
    upcoming.innerHTML = list.map(function (e) {
      var du = F.daysUntil(e.start);
      var when = du < 0 ? 'En cours' : (du === 0 ? 'Aujourd\u2019hui' : (du === 1 ? 'Demain' : 'Dans ' + du + ' jours'));
      return '<button type="button" class="up-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i><span><strong>' + esc(e.name) + '</strong><small>' + esc(F.rangeShort(e.start, e.end)) + '</small><small>\u2316 ' + esc(F.place(e)) + '</small><small class="up-fee">' + esc(F.feeShort(e)) + ' \u00b7 ' + esc(F.regShort(e, e.notes)) + '</small></span><em>' + when + '</em></button>';
    }).join('');
    upcoming.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderDetail() {
    var e = EVENTS.filter(function (x) { return x.id === selected; })[0];
    if (!e) {
      detail.innerHTML = '<div class="eyebrow">Détail de la conférence</div><p class="detail-empty">Choisissez une conférence dans le calendrier pour voir ses dates, ses frais et si vous pouvez vous inscrire.</p>';
      return;
    }
    var n = e.notes || {};
    var days = F.daysUntil(e.end) - F.daysUntil(e.start) + 1;
    var notes = '';
    if (n.dates_note) notes += '<p class="detail-note muted">Dates : ' + esc(n.dates_note) + '</p>';
    if (n.fee_note) notes += '<p class="detail-note muted">Frais : ' + esc(n.fee_note) + '</p>';
    if (n.reg_note) notes += '<p class="detail-note muted">Inscriptions : ' + esc(n.reg_note) + '</p>';
    var sources = (e.sources || []).length ? '<p class="detail-note muted">Sources : ' + e.sources.map(function (s, i) {
      var label = (n.source_labels && n.source_labels[i]) || s.label;
      return '<a class="text-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" hreflang="en">' + esc(label) + '</a>';
    }).join(' \u00b7 ') + '</p>' : '';
    detail.innerHTML = '<div class="eyebrow">Détail de la conférence</div><h3 class="detail-name">' + esc(e.name) + '</h3>' +
      '<p class="detail-dates">' + esc(F.range(e.start, e.end)) + '</p><p class="detail-place">\u2316 ' + esc(F.place(e)) + '</p>' +
      '<dl class="detail-facts">' +
        '<div><dt>Dates</dt><dd' + (e.dates_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(F.datesState(e)) + '</dd></div>' +
        '<div><dt>Frais</dt><dd' + (e.fee && (e.fee.state === 'published' || e.fee.state === 'third-party') ? '' : ' class="muted"') + '>' + esc(F.feeLabel(e)) + '</dd></div>' +
        '<div><dt>Inscriptions</dt><dd' + (e.registration && e.registration.state === 'open' ? '' : ' class="muted"') + '>' + esc(F.regLabel(e, n)) + '</dd></div>' +
        '<div><dt>Lieu</dt><dd' + (e.venue_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(e.venue || 'Non précisé') + '</dd></div>' +
        (n.audience ? '<div style="grid-column:1/-1"><dt>Qui peut venir</dt><dd class="muted">' + esc(n.audience) + '</dd></div>' : '') +
      '</dl>' +
      (n.note ? '<p class="detail-note">' + esc(n.note) + '</p>' : '') + notes + sources +
      '<p class="detail-note muted">' + days + (days === 1 ? ' jour' : ' jours') + ' au total. Vérifié le ' + (CHECKED ? F.dateShort(CHECKED) : 'contre les organisateurs') + '.</p>' +
      (/^https?:\/\//.test(e.website || '') ? '<p><a class="text-link" href="' + esc(e.website) + '" target="_blank" rel="noopener noreferrer">Page de l\u2019organisateur \u2197</a></p>' : '') +
      '<p><a class="text-link" href="' + profileUrl(e) + '" hreflang="en">Fiche complète de la conférence \u2192</a> <span class="fr-only-en">EN</span></p>' +
      '<button type="button" class="button button-ghost button-small" id="icsBtn">Ajouter à mon agenda (.ics)</button>';
    document.getElementById('icsBtn').addEventListener('click', function () { downloadIcs(e); });
  }

  function renderUnconfirmed() {
    if (!unconfirmed) return;
    if (!HIDDEN.length) { unconfirmed.hidden = true; unconfirmed.innerHTML = ''; return; }
    unconfirmed.hidden = false;
    unconfirmed.innerHTML = '<div class="eyebrow">Pas au calendrier</div>' + HIDDEN.map(function (e) {
      var n = e.notes || {};
      return '<p class="detail-note"><strong>' + esc(e.name) + '</strong> est annoncé ailleurs ' + esc(F.range(e.start, e.end)) + ' à ' + esc(e.city) + '. ' + esc(n.note || '') + '</p>';
    }).join('');
  }

  function downloadIcs(e) {
    var end = F.parse(e.end); end.setUTCDate(end.getUTCDate() + 1);
    var ymd = function (s) { return s.replace(/-/g, ''); };
    var clean = function (s) { return String(s || '').replace(/[\r\n,;]/g, ' '); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOON MUN Morocco//Calendrier FR//FR', 'BEGIN:VEVENT',
      'UID:' + clean(e.id) + '@moon-mun', 'DTSTAMP:' + ymd(todayIso) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(e.start), 'DTEND;VALUE=DATE:' + ymd(F.iso(end)),
      'SUMMARY:' + clean(e.name) + ' (conférence MUN)',
      'LOCATION:' + clean(e.city) + (e.venue ? ', ' + clean(e.venue) : ''),
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'conference.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function select(id, jump) {
    selected = id;
    if (jump) {
      var e = EVENTS.filter(function (x) { return x.id === id; })[0];
      if (e) { var d = F.parse(e.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
    }
    render(); renderDetail();
    if (detail && window.matchMedia && matchMedia('(max-width: 1000px)').matches) {
      try { detail.scrollIntoView({ block: 'start' }); } catch (err) { detail.scrollIntoView(); }
    }
  }
  function shift(n) { var d = new Date(Date.UTC(view.y, view.m + n, 1)); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; render(); }

  var prev = document.getElementById('calPrev'), next = document.getElementById('calNext'), today = document.getElementById('calToday');
  if (prev) prev.addEventListener('click', function () { shift(-1); });
  if (next) next.addEventListener('click', function () { shift(1); });
  if (today) today.addEventListener('click', function () { view = { y: now.getFullYear(), m: now.getMonth() }; render(); });

  function paint(data) {
    CHECKED = data.checked;
    EVENTS = data.rows.filter(function (e) { return e.listed; }).map(function (e) { e.cls = colorOf(e.id); return e; });
    HIDDEN = data.rows.filter(function (e) { return !e.listed; });
    if (!painted) {
      var nextEv = EVENTS.slice().sort(function (a, b) { return a.start.localeCompare(b.start); }).filter(function (e) { return e.end >= todayIso; })[0];
      var has = EVENTS.some(function (e) { return e.end >= todayIso && F.parse(e.start).getUTCMonth() === view.m && F.parse(e.start).getUTCFullYear() === view.y; });
      if (!has && nextEv) { var d = F.parse(nextEv.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
      painted = true;
    }
    render(); renderUpcoming(); renderDetail(); renderUnconfirmed();
  }

  render(); renderDetail();
  F.load().then(paint).catch(function () {
    upcoming.innerHTML = '<p class="detail-empty">Le calendrier n\u2019a pas pu être chargé. Réessayez dans un instant.</p>';
  });
})();
