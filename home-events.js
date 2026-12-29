(function () {
  'use strict';
  var C = window.MoonConferences, grid = document.getElementById('conferenceGrid');
  if (!C || !grid) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var n = new Date(), today = n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], SYM = ['symbol-one', 'symbol-two', 'symbol-three'];
  var p = function (s) { var a = String(s).split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
  function label(c) {
    var a = c.start.split('-').map(Number), b = c.end.split('-').map(Number);
    var same = a[1] === b[1] && a[0] === b[0];
    return same ? (a[2] === b[2] ? a[2] : a[2] + '\u2013' + b[2]) + ' ' + MON[a[1] - 1] + ' ' + a[0] : a[2] + ' ' + MON[a[1] - 1] + ' \u2013 ' + b[2] + ' ' + MON[b[1] - 1] + ' ' + b[0];
  }
  function url(c) {
    return c.dbId ? 'conference.html?id=' + encodeURIComponent(c.dbId) : 'conference.html?name=' + encodeURIComponent(c.name);
  }
  function paint(list) {
    /* An unverified listing is not a conference anyone can plan around, so it
       is not one of the three cards. The calendar page names it instead. */
    var next = list.filter(function (c) { return c.listed && c.end >= today; }).sort(function (a, b) { return a.start.localeCompare(b.start); }).slice(0, 3);
    if (!next.length) { grid.innerHTML = '<p class="empty" style="grid-column:1/-1">No upcoming conferences listed yet. <a class="text-link" href="submit-conference.html">Submit one</a>.</p>'; return; }
    grid.innerHTML = next.map(function (c, i) {
      var days = Math.round((p(c.start) - p(today)) / 86400000);
      var tag = c.start <= today && c.end >= today ? 'HAPPENING NOW' : (days <= 7 ? 'THIS WEEK' : 'SAVE THE DATE');
      var confirmed = c.dates_state === 'confirmed';
      /* The home page stays calm: a registration countdown appears only when
         there is something to act on, not on every card. */
      var dl = C.deadline(c);
      return '<article class="conference-card" data-search="' + esc((c.name + ' ' + c.city + ' ' + c.venue).toLowerCase()) + '"><div class="card-top"><span class="card-tag">' + tag + '</span><span class="card-year">' + esc(label(c)) + '</span></div>' +
        '<div class="conference-symbol ' + SYM[i % 3] + '">' + esc(c.name.charAt(0).toUpperCase()) + '</div><h3>' + '<a href="' + esc(url(c)) + '">' + esc(c.name) + '</a></h3><p class="card-location">\u2316 ' + esc(c.city) + ' \u00b7 ' + esc(c.venue || 'venue not stated') + '</p>' +
        '<p class="card-desc">' + esc(C.feeShort(c)) + ' \u00b7 ' + esc(C.regShort(c)) + '</p>' +
        (dl && (dl.tone === 'soon' || dl.tone === 'past') ? '<p class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</p>' : '') +
        '<div class="card-bottom"><span class="status ' + (confirmed ? 'status-open' : 'status-soon') + '">' + esc(C.datesStateLabel(c)) + '</span><a class="card-arrow" href="' + esc(url(c)) + '" aria-label="Open the conference profile">\u2197</a></div></article>';
    }).join('');
  }
  (async function () {
    paint(await C.merge(null));
    C.load().then(paint).catch(function () { /* the static layer is already on screen */ });
  })();
})();
