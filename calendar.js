(function () {
  'use strict';
  var A = window.MoonAuth;
  var BUILTIN = [
    { id: 'lmun', name: 'LMUN', start: '2026-12-11', end: '2026-12-13', city: 'Fes', venue: 'EUROMED', website: '', note: 'Three days of committee sessions, Friday to Sunday.' },
    { id: 'voxmun', name: 'VOXMUN', start: '2027-01-29', end: '2027-01-31', city: 'Rabat', venue: 'UIR', website: '', note: 'Runs the same weekend as PULSEMUN.' },
    { id: 'pulsemun', name: 'PULSEMUN', start: '2027-01-29', end: '2027-01-31', city: 'Rabat', venue: null, website: '', note: 'Runs the same weekend as VOXMUN.' }
  ];
  var EVENTS = [];
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  var DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
  var parse = function (s) { var p = s.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); };
  var now = new Date();
  var todayIso = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var fmt = function (s) { var d = parse(s); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); };
  var range = function (e) { return fmt(e.start) + ' – ' + fmt(e.end); };
  var place = function (e) { return e.city + ' \u00b7 ' + (e.venue || 'venue to be confirmed'); };
  var daysUntil = function (s) { return Math.round((parse(s) - parse(todayIso)) / 86400000); };
  /* A calendar row opens its conference profile by id; a built-in sample event
     has no database row, so it opens by name instead. */
  var profileUrl = function (e) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(e.id) ? 'conference.html?id=' + encodeURIComponent(e.id) : 'conference.html?name=' + encodeURIComponent(e.name);
  };
  var colorOf = function (id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return 'ev-c' + (h % 6 + 1); };

  var view = { y: now.getFullYear(), m: now.getMonth() }, selected = null;
  var grid = document.getElementById('calGrid'), title = document.getElementById('calTitle'), upcoming = document.getElementById('calUpcoming'),
      detail = document.getElementById('calDetail'), legend = document.getElementById('calLegend');
  if (!grid) return;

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
    legend.innerHTML = EVENTS.filter(function (e) { return e.end >= todayIso; }).slice(0, 8).map(function (e) { return '<button type="button" class="legend-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i>' + esc(e.name) + '</button>'; }).join('');
    legend.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderUpcoming() {
    var list = EVENTS.filter(function (e) { return e.end >= todayIso; }).sort(function (a, b) { return a.start.localeCompare(b.start); });
    if (!list.length) { upcoming.innerHTML = '<p class="detail-empty">No upcoming conferences listed yet. <a class="text-link" href="submit-conference.html">Submit one</a>.</p>'; return; }
    upcoming.innerHTML = list.map(function (e) {
      var du = daysUntil(e.start), when = du <= 0 ? 'Happening now' : (du === 1 ? 'Tomorrow' : 'In ' + du + ' days');
      return '<button type="button" class="up-item" data-id="' + esc(e.id) + '"><i class="' + e.cls + '"></i><span><strong>' + esc(e.name) + '</strong><small>' + esc(range(e)) + '</small><small>\u2316 ' + esc(place(e)) + '</small></span><em>' + when + '</em></button>';
    }).join('');
    upcoming.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.id, true); }); });
  }

  function renderDetail() {
    var e = EVENTS.filter(function (x) { return x.id === selected; })[0];
    if (!e) { detail.innerHTML = '<div class="eyebrow">EVENT DETAILS</div><p class="detail-empty">Select an event on the calendar to see its details.</p>'; return; }
    var days = daysUntil(e.end) - daysUntil(e.start) + 1;
    detail.innerHTML = '<div class="eyebrow">EVENT DETAILS</div><h3 class="detail-name">' + esc(e.name) + '</h3>' +
      '<p class="detail-dates">' + esc(range(e)) + '</p><p class="detail-place">\u2316 ' + esc(place(e)) + '</p>' +
      (e.note ? '<p class="detail-note">' + esc(e.note) + '</p>' : '') + '<p class="detail-note">' + days + (days === 1 ? ' day' : ' days') + ' in total.</p>' +
      '<p class="detail-note muted">' + (e.venue ? '' : 'The venue is not confirmed yet. ') + 'Schedule, fees and registration: check the organizers\u2019 official channels.</p>' +
      (/^https?:\/\//.test(e.website || '') ? '<p><a class="text-link" href="' + esc(e.website) + '" target="_blank" rel="noopener noreferrer">Official website \u2197</a></p>' : '') +
      '<p><a class="text-link" href="' + profileUrl(e) + '">Conference profile \u2192</a></p>' +
      '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>';
    document.getElementById('icsBtn').addEventListener('click', function () { downloadIcs(e); });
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
  }
  function shift(n) { var d = new Date(Date.UTC(view.y, view.m + n, 1)); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; render(); }
  document.getElementById('calPrev').addEventListener('click', function () { shift(-1); });
  document.getElementById('calNext').addEventListener('click', function () { shift(1); });
  document.getElementById('calToday').addEventListener('click', function () { view = { y: now.getFullYear(), m: now.getMonth() }; render(); });

  async function load() {
    var list = null;
    if (A) {
      var db = await A.db();
      if (db) {
        var r = await db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description').eq('status', 'approved').order('start_date', { ascending: true });
        if (!r.error && r.data) list = r.data.map(function (c) { return { id: c.id, name: c.name, start: c.start_date, end: c.end_date, city: c.city, venue: c.venue, website: c.website, note: c.description, cls: colorOf(c.id) }; });
      }
    }
    if (!list) list = BUILTIN.map(function (c, i) { return Object.assign({}, c, { cls: 'ev-c' + (i + 1) }); });
    EVENTS = list;
    var next = EVENTS.slice().sort(function (a, b) { return a.start.localeCompare(b.start); }).filter(function (e) { return e.end >= todayIso; })[0];
    var has = EVENTS.some(function (e) { var s = parse(e.start); return s.getUTCMonth() === view.m && s.getUTCFullYear() === view.y; });
    if (!has && next) { var d = parse(next.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
    render(); renderUpcoming(); renderDetail();
    if (A && (await A.isAdmin())) {
      var db2 = await A.db(), p = await db2.from('conferences').select('id').eq('status', 'pending'), n = p.data ? p.data.length : 0, btn = document.getElementById('calReview');
      if (btn) { btn.hidden = false; btn.textContent = 'Review submissions' + (n ? ' (' + n + ')' : ''); }
    }
  }
  render(); renderDetail();
  load();
})();
