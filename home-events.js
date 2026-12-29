(function () {
  'use strict';
  var A = window.MoonAuth, grid = document.getElementById('conferenceGrid');
  if (!A || !grid) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var n = new Date(), today = n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], SYM = ['symbol-one', 'symbol-two', 'symbol-three'];
  var p = function (s) { var a = s.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
  function label(c) {
    var a = c.start_date.split('-').map(Number), b = c.end_date.split('-').map(Number);
    var same = a[1] === b[1] && a[0] === b[0];
    return same ? (a[2] === b[2] ? a[2] : a[2] + '\u2013' + b[2]) + ' ' + MON[a[1] - 1] + ' ' + a[0] : a[2] + ' ' + MON[a[1] - 1] + ' \u2013 ' + b[2] + ' ' + MON[b[1] - 1] + ' ' + b[0];
  }
  (async function () {
    var db = await A.db(); if (!db) return;
    var r = await db.from('conferences').select('id,name,start_date,end_date,city,venue,description').eq('status', 'approved').gte('end_date', today).order('start_date', { ascending: true }).limit(3);
    if (r.error || !r.data) return;
    if (!r.data.length) { grid.innerHTML = '<p class="empty" style="grid-column:1/-1">No upcoming conferences listed yet. <a class="text-link" href="submit-conference.html">Submit one</a>.</p>'; return; }
    grid.innerHTML = r.data.map(function (c, i) {
      var days = Math.round((p(c.start_date) - p(today)) / 86400000), tag = c.start_date <= today ? 'HAPPENING NOW' : (days <= 7 ? 'THIS WEEK' : 'SAVE THE DATE');
      return '<article class="conference-card" data-search="' + esc((c.name + ' ' + c.city + ' ' + (c.venue || '')).toLowerCase()) + '"><div class="card-top"><span class="card-tag">' + tag + '</span><span class="card-year">' + esc(label(c)) + '</span></div>' +
        '<div class="conference-symbol ' + SYM[i % 3] + '">' + esc(c.name.charAt(0).toUpperCase()) + '</div><h3>' + '<a href="conference.html?id=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '</a></h3><p class="card-location">\u2316 ' + esc(c.city) + ' \u00b7 ' + esc(c.venue || 'venue to be confirmed') + '</p>' +
        '<p class="card-desc">' + esc(c.description || 'Details to be announced by the organizers.') + '</p><div class="card-bottom"><span class="status ' + (c.start_date <= today ? 'status-open' : 'status-soon') + '">On the calendar</span><a class="card-arrow" href="conference.html?id=' + encodeURIComponent(c.id) + '" aria-label="Open the conference profile">\u2197</a></div></article>';
    }).join('');
  })();
})();
