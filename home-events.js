(function () {
  'use strict';
  var C = window.MoonConferences, grid = document.getElementById('conferenceGrid');
  if (!C || !grid) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var n = new Date(), today = n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], SYM = ['symbol-one', 'symbol-two', 'symbol-three'];
  function label(c) {
    var a = c.start.split('-').map(Number), b = c.end.split('-').map(Number);
    var same = a[1] === b[1] && a[0] === b[0];
    return same ? (a[2] === b[2] ? a[2] : a[2] + '\u2013' + b[2]) + ' ' + MON[a[1] - 1] + ' ' + a[0] : a[2] + ' ' + MON[a[1] - 1] + ' \u2013 ' + b[2] + ' ' + MON[b[1] - 1] + ' ' + b[0];
  }
  function url(c) {
    return c.dbId ? 'conference.html?id=' + encodeURIComponent(c.dbId) : 'conference.html?name=' + encodeURIComponent(c.name);
  }
  /* The home page does not promote PULSEMUN (Malak, 1 January: no free
     promoting). The row stays in the data and on the Conferences page; it is
     the home page that carries none of it. build_hero.py applies the same
     exclusion to the static cards, so the two layers cannot disagree. */
  var HOME_EXCLUDE = { pulsemun: true };

  function paint(list) {
    /* An unverified listing is not a conference anyone can plan around, so it
       is not one of the three cards. The calendar page names it instead. */
    var next = list.filter(function (c) { return c.listed && c.end >= today && !HOME_EXCLUDE[c.id]; }).sort(function (a, b) { return a.start.localeCompare(b.start); }).slice(0, 3);
    if (!next.length) { grid.innerHTML = '<p class="empty" style="grid-column:1/-1">No upcoming conferences listed yet. <a class="text-link" href="submit-conference.html">Submit one</a>.</p>'; return; }
    grid.innerHTML = next.map(function (c, i) {
      /* Only a real time signal earns the label; the registration state is
         already the status line at the bottom of the card. */
      var tag = C.cardTag(c, today);
      var top = tag ? '<div class="card-top"><span class="card-tag">' + esc(tag) + '</span></div>' : '';
      var confirmed = c.dates_state === 'confirmed';
      /* The home page stays calm: a registration countdown appears only when
         there is something to act on, not on every card. */
      var dl = C.deadline(c);
      return '<article class="conference-card" data-search="' + esc((c.name + ' ' + c.city + ' ' + c.venue).toLowerCase()) + '">' + top +
        '<h3>' + '<a href="' + esc(url(c)) + '">' + esc(c.name) + '</a></h3><p class="card-when">' + esc(label(c)) + '</p><p class="card-location">' + esc(c.city) + ' \u00b7\u00a0' + esc(c.venue || 'venue not stated') + '</p>' +
        '<p class="card-desc">' + esc(C.feeShort(c)) + ' \u00b7\u00a0' + esc(C.regShort(c)) + '</p>' +
        (dl && (dl.tone === 'soon' || dl.tone === 'past') ? '<p class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</p>' : '') +
        '<div class="card-bottom"><span class="status ' + (confirmed ? 'status-open' : 'status-soon') + '">' + esc(C.datesStateLabel(c)) + '</span><a class="card-arrow" href="' + esc(url(c)) + '" aria-label="Open the conference profile"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></article>';
    }).join('');
  }
  (async function () {
    paint(await C.merge(null));
    C.load().then(paint).catch(function () { /* the static layer is already on screen */ });
  })();
})();
