(function () {
  'use strict';
  var A = window.MoonAuth, C = window.MoonConferences;
  /* EVENTS is what the calendar draws: the static list from
     conferences-2026-27.json with the `conferences` table on top, minus the
     rows whose dates nobody could confirm. HIDDEN keeps those last ones so
     the page can say what it left out instead of dropping it silently. */
  var EVENTS = [], HIDDEN = [], CHECKED = null;
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
  var parse = function (s) { var p = s.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); };
  var now = new Date();
  var todayIso = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var range = function (e) { return C.rangeLabel(e.start, e.end); };
  var place = function (e) { return e.city + ' \u00b7\u00a0' + (e.venue || 'venue not stated'); };
  var daysUntil = function (s) { return Math.round((parse(s) - parse(todayIso)) / 86400000); };
  var profileUrl = function (e) {
    return e.dbId ? 'conference.html?id=' + encodeURIComponent(e.dbId) : 'conference.html?name=' + encodeURIComponent(e.name);
  };
  var colorOf = function (id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return 'ev-c' + (h % 6 + 1); };

  var view = { y: now.getFullYear(), m: now.getMonth() }, selected = null;
  var grid = document.getElementById('calGrid'), title = document.getElementById('calTitle'), upcoming = document.getElementById('calUpcoming'),
      detail = document.getElementById('calDetail'), legend = document.getElementById('calLegend'), unconfirmed = document.getElementById('calUnconfirmed');
  if (!grid || !C) return;

  function eventsOn(day) { return EVENTS.filter(function (e) { return day >= e.start && day <= e.end; }); }

  function render() {
    title.textContent = MONTHS[view.m] + ' ' + view.y;
    grid.innerHTML = '';
    DOW.forEach(function (d) { var c = document.createElement('div'); c.className = 'cal-dow'; c.textContent = d; c.setAttribute('role', 'columnheader'); grid.appendChild(c); });
    var first = new Date(Date.UTC(view.y, view.m, 1)), offset = (first.getUTCDay() + 6) % 7;
    var daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate(), cells = Math.ceil((offset + daysInMonth) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      (function (i) {
        var d = new Date(Date.UTC(view.y, view.m, 1 - offset + i)), key = iso(d), col = i % 7;
        var cell = document.createElement('div');
        cell.className = 'cal-day' + (d.getUTCMonth() !== view.m ? ' out' : '') + (key === todayIso ? ' today' : '');
        cell.setAttribute('role', 'gridcell');
        var num = document.createElement('span'); num.className = 'cal-num'; num.textContent = d.getUTCDate(); cell.appendChild(num);
        eventsOn(key).forEach(function (ev) {
          var b = document.createElement('button'); b.type = 'button';
          var contL = key > ev.start && col !== 0, contR = key < ev.end && col !== 6;
          b.className = 'cal-event ' + ev.cls + (contL ? ' cont-l' : '') + (contR ? ' cont-r' : '') + (selected === ev.id ? ' sel' : '');
          b.textContent = (key === ev.start || col === 0 || d.getUTCDate() === 1) ? ev.name : '\u00a0';
          b.setAttribute('aria-label', ev.name + ', ' + range(ev));
          b.addEventListener('click', function () { select(ev.id); });
          cell.appendChild(b);
        });
        grid.appendChild(cell);
      })(i);
    }
    legend.innerHTML = EVENTS.filter(function (e) { return e.end >= todayIso; }).slice(0, 12).map(function (e) { return '<button type="button" class="legend-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i>' + esc(e.name) + '</button>'; }).join('');
    legend.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderUpcoming() {
    var list = EVENTS.filter(function (e) { return e.end >= todayIso; }).sort(function (a, b) { return a.start.localeCompare(b.start); });
    if (!list.length) { upcoming.innerHTML = '<p class="detail-empty">No upcoming conferences listed yet. <a class="text-link" href="submit-conference.html">Submit one</a>.</p>'; return; }
    upcoming.innerHTML = list.map(function (e) {
      var du = daysUntil(e.start), when = du <= 0 ? 'Happening now' : (du === 1 ? 'Tomorrow' : 'In ' + du + ' days');
      var dl = C.deadline(e);
      return '<button type="button" class="up-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i><span><strong>' + esc(e.name) + '</strong><small>' + esc(range(e)) + '</small><small>' + esc(place(e)) + '</small><small class="up-fee">' + esc(C.feeShort(e)) + ' \u00b7\u00a0' + esc(C.regShort(e)) + '</small>' + (dl ? '<small class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</small>' : '') + '</span><em>' + when + '</em></button>';
    }).join('');
    upcoming.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderDetail() {
    var e = EVENTS.filter(function (x) { return x.id === selected; })[0];
    if (!e) { detail.innerHTML = '<div class="eyebrow">Event details</div><p class="detail-empty">Select an event on the calendar to see its dates, its fee and whether you can register.</p>'; return; }
    var days = daysUntil(e.end) - daysUntil(e.start) + 1;
    var notes = '';
    if (e.dates_note) notes += '<p class="detail-note muted">Dates: ' + esc(e.dates_note) + '</p>';
    if (e.fee && e.fee.note) notes += '<p class="detail-note muted">Fee: ' + esc(e.fee.note) + '</p>';
    if (e.registration && e.registration.note) notes += '<p class="detail-note muted">Registration: ' + esc(e.registration.note) + '</p>';
    var sources = (e.sources || []).length ? '<p class="detail-note muted">Sources: ' + e.sources.map(function (s) {
      return '<a class="text-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a>';
    }).join(' \u00b7\u00a0') + '</p>' : '';
    var dl = C.deadline(e);
    detail.innerHTML = '<div class="eyebrow">Event details</div><h3 class="detail-name">' + esc(e.name) + '</h3>' +
      '<p class="detail-dates">' + esc(range(e)) + '</p><p class="detail-place">' + esc(place(e)) + '</p>' +
      (dl ? '<p class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</p>' : '') +
      '<dl class="detail-facts">' +
        '<div><dt>Dates</dt><dd' + (e.dates_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(C.datesStateLabel(e)) + '</dd></div>' +
        '<div><dt>Fee</dt><dd' + (e.fee && (e.fee.state === 'published' || e.fee.state === 'third-party') ? '' : ' class="muted"') + '>' + esc(C.feeLabel(e)) + '</dd></div>' +
        '<div><dt>Registration</dt><dd' + (e.registration && e.registration.state === 'open' ? '' : ' class="muted"') + '>' + esc(C.regLabel(e)) + '</dd></div>' +
        '<div><dt>Venue</dt><dd' + (e.venue_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(C.venueLabel(e)) + '</dd></div>' +
        (e.audience ? '<div style="grid-column:1/-1"><dt>Who can attend</dt><dd class="muted">' + esc(e.audience) + '</dd></div>' : '') +
      '</dl>' +
      (e.note ? '<p class="detail-note">' + esc(e.note) + '</p>' : '') + notes + sources +
      '<p class="detail-note muted">' + days + (days === 1 ? ' day' : ' days') + ' in total. Checked ' + (CHECKED ? C.shortDate(CHECKED) : 'against the organisers') + '.</p>' +
      (/^https?:\/\//.test(e.website || '') ? '<p><a class="text-link" href="' + esc(e.website) + '" target="_blank" rel="noopener noreferrer">' + esc(e.website_label || 'Organiser page') + ' \u2197</a></p>' : '') +
      '<p><a class="text-link" href="' + profileUrl(e) + '">Conference profile \u2192</a></p>' +
      '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>';
    document.getElementById('icsBtn').addEventListener('click', function () { downloadIcs(e); });
  }

  function renderUnconfirmed() {
    if (!unconfirmed) return;
    if (!HIDDEN.length) { unconfirmed.hidden = true; unconfirmed.innerHTML = ''; return; }
    unconfirmed.hidden = false;
    unconfirmed.innerHTML = '<div class="eyebrow">Not on the calendar</div>' + HIDDEN.map(function (e) {
      return '<p class="detail-note"><strong>' + esc(e.name) + '</strong> is listed elsewhere as ' + esc(C.rangeLabel(e.start, e.end)) + ' in ' + esc(e.city) + '. ' + esc(e.note) + '</p>';
    }).join('');
  }

  function downloadIcs(e) {
    var end = parse(e.end); end.setUTCDate(end.getUTCDate() + 1);
    var ymd = function (s) { return s.replace(/-/g, ''); }, clean = function (s) { return String(s || '').replace(/[\r\n,;]/g, ' '); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOON MUN Morocco//Calendar//EN', 'BEGIN:VEVENT', 'UID:' + clean(e.id) + '@moon-mun', 'DTSTAMP:' + ymd(todayIso) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(e.start), 'DTEND;VALUE=DATE:' + ymd(iso(end)), 'SUMMARY:' + clean(e.name) + ' (MUN conference)',
      'LOCATION:' + clean(e.city) + (e.venue ? ', ' + clean(e.venue) : ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'conference.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function select(id, jump) {
    selected = id;
    if (jump) { var e = EVENTS.filter(function (x) { return x.id === id; })[0]; if (e) { var d = parse(e.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; } }
    render(); renderDetail();
    /* Below 1000px the side column stacks under the grid and the upcoming
       list, so the details are out of sight after a tap. */
    if (detail && window.matchMedia && matchMedia('(max-width: 1000px)').matches) {
      try { detail.scrollIntoView({ block: 'start' }); } catch (err) { detail.scrollIntoView(); }
    }
  }
  function shift(n) { var d = new Date(Date.UTC(view.y, view.m + n, 1)); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; render(); }
  document.getElementById('calPrev').addEventListener('click', function () { shift(-1); });
  document.getElementById('calNext').addEventListener('click', function () { shift(1); });
  document.getElementById('calToday').addEventListener('click', function () { view = { y: now.getFullYear(), m: now.getMonth() }; render(); });

  var painted = false;
  /* Two passes on purpose: the static file paints the calendar at once, then
     the `conferences` table arrives and repaints. A visitor on a slow
     connection, or with the account service unreachable, still gets the full
     calendar instead of an empty grid. */
  function paint(list) {
    EVENTS = list.filter(function (e) { return e.listed; }).map(function (e) { e.cls = colorOf(e.id); return e; });
    HIDDEN = list.filter(function (e) { return !e.listed; });
    if (!painted) {
      var next = EVENTS.slice().sort(function (a, b) { return a.start.localeCompare(b.start); }).filter(function (e) { return e.end >= todayIso; })[0];
      var has = EVENTS.some(function (e) { return e.end >= todayIso && parse(e.start).getUTCMonth() === view.m && parse(e.start).getUTCFullYear() === view.y; });
      if (!has && next) { var d = parse(next.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
      painted = true;
    }
    render(); renderUpcoming(); renderDetail(); renderUnconfirmed();
  }

  async function load() {
    CHECKED = (await C.loadBase()).checked;
    paint(await C.merge(null));
    C.load().then(paint).catch(function () { /* the static layer is already on screen */ });
    if (A) {
      try {
        if (await A.isAdmin()) {
          var db = await A.db(), p = await db.from('conferences').select('id').eq('status', 'pending'), n = p.data ? p.data.length : 0, btn = document.getElementById('calReview');
          if (btn) { btn.hidden = false; btn.textContent = 'Review submissions' + (n ? ' (' + n + ')' : ''); }
        }
      } catch (e) { /* no admin tools offline */ }
    }
  }
  render(); renderDetail();
  load();
})();
