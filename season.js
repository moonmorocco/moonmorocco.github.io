/* MOON season view.
   The conferences one visitor is considering, together: the dates in order,
   what they cost added up, and where two of them land on the same days.
   The shortlist lives in this browser (see MoonConferences.season), so it
   needs no account and works for someone who has not signed up.
   A total that counted an unpublished fee as zero would understate what the
   season costs, so the total counts only fees an organiser actually
   published and says what it left out. */
(function () {
  'use strict';
  var C = window.MoonConferences, $ = function (id) { return document.getElementById(id); };
  if (!C || !$('seasonRoot')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var root = $('seasonRoot');
  var all = [], byKey = {};

  function href(e) {
    return 'conference.html?' + (e.dbId ? 'id=' + encodeURIComponent(e.dbId) : 'name=' + encodeURIComponent(e.name));
  }
  function place(e) { return [e.city, e.venue].filter(Boolean).join(' \u00b7\u00a0'); }
  function listWords(names) {
    if (names.length === 1) return names[0];
    if (names.length === 2) return names[0] + ' and ' + names[1];
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  /* ---------- what the marked conferences cost together ---------- */
  function totals(list) {
    var sums = {}, order = [], counted = 0, free = 0, range = [], unpublished = [], unlisted = [];
    list.forEach(function (e) {
      var f = C.feeCount(e);
      if (f.kind === 'amount') {
        if (sums[f.currency] == null) { sums[f.currency] = 0; order.push(f.currency); }
        sums[f.currency] += f.amount; counted++;
      } else if (f.kind === 'free') { free++; counted++; }
      else if (f.kind === 'range') range.push(e);
      else if (f.kind === 'unpublished') unpublished.push(e);
      else unlisted.push(e);
    });
    return { sums: sums, order: order, counted: counted, free: free, range: range, unpublished: unpublished, unlisted: unlisted };
  }

  function totalLine(t, total) {
    if (!t.counted) return 'No total: no fee is published';
    var parts = t.order.map(function (cur) { return C.money(t.sums[cur], cur); });
    if (!parts.length) return 'Free';
    return parts.join(' + ');
  }

  /* ---------- date clashes ---------- */
  /* Group the marked conferences into runs of overlapping days, then report
     each run once: three conferences on 19–21 March is one clash to look at,
     not three pairs to read. */
  function clashes(list) {
    var dated = list.filter(function (e) { return e.start && e.end; })
      .sort(function (a, b) { return a.start.localeCompare(b.start); });
    var runs = [], cur = null;
    dated.forEach(function (e) {
      if (cur && e.start <= cur.end) {
        cur.items.push(e);
        if (e.end > cur.end) cur.end = e.end;
      } else {
        cur = { start: e.start, end: e.end, items: [e] };
        runs.push(cur);
      }
    });
    return runs.filter(function (r) { return r.items.length > 1; });
  }

  function clashBlock(run) {
    var items = run.items;
    /* The days every one of them is running. When there are none (A overlaps
       B, B overlaps C, A and C do not meet), the shared days are reported per
       pair instead of as one span that would be wrong. */
    var from = items.map(function (e) { return e.start; }).sort().pop();
    var to = items.map(function (e) { return e.end; }).sort()[0];
    var where = items.map(function (e) { return e.name + (e.city ? ' (' + e.city + ')' : ''); });
    if (from <= to) {
      return '<div class="clash"><b>' + esc(C.rangeLabel(from, to)) + '</b>' +
        '<p>' + esc(listWords(where)) + (items.length === 2 ? ' both run' : ' all run') + ' on ' + (from === to ? 'that day' : 'those days') + '.</p></div>';
    }
    var out = '';
    for (var i = 0; i < items.length; i++) {
      for (var j = i + 1; j < items.length; j++) {
        var a = items[i], b = items[j];
        var s = a.start > b.start ? a.start : b.start, t = a.end < b.end ? a.end : b.end;
        if (s <= t) out += '<div class="clash"><b>' + esc(C.rangeLabel(s, t)) + '</b><p>' + esc(a.name) + ' and ' + esc(b.name) + ' overlap.</p></div>';
      }
    }
    return out;
  }

  /* ---------- the page ---------- */
  function row(e) {
    var dl = C.deadline(e);
    var when = e.start && e.end ? C.rangeLabel(e.start, e.end) : 'Dates not listed';
    var where = place(e);
    return '<li class="season-row">' +
      '<div class="season-main"><strong><a href="' + esc(href(e)) + '">' + esc(e.name) + '</a></strong>' +
        '<small>' + esc(when) + (where ? ' \u00b7\u00a0' + esc(where) : '') + '</small>' +
        (dl ? '<span class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</span>' : '') +
      '</div>' +
      '<div class="season-side"><b>' + esc(C.feeLabel(e)) + '</b>' +
        (dl ? (e.registration && e.registration.state === 'restricted' && e.registration.who ? '<small>' + esc(e.registration.who) + '</small>' : '') : '<small>' + esc(C.regShort(e)) + '</small>') +
      '</div>' +
      '<button type="button" class="x-btn" data-rm="' + esc(C.key(e.name)) + '" aria-label="Remove ' + esc(e.name) + ' from your season">\u00d7</button>' +
      '</li>';
  }

  function render() {
    var keys = C.season.list();
    var missing = 0;
    var list = keys.map(function (k) {
      var e = byKey[k];
      if (!e) { missing++; return null; }
      return e;
    }).filter(Boolean);
    if (missing) {
      var keep = keys.filter(function (k) { return byKey[k]; });
      try { localStorage.setItem('moonSeason.v1', JSON.stringify(keep)); } catch (err) { /* private mode */ }
    }

    if (!list.length) {
      root.innerHTML = '<div class="people-empty"><strong>Nothing marked yet.</strong><br>Open a conference and choose \u201cAdd to season\u201d. The ones you pick appear here together, with the dates in order, the fees added up and the clashes named.</div>' +
        (missing ? '<p class="demo-note">A conference you had marked is no longer listed on MOON, so it is not here.</p>' : '');
      return;
    }

    var dated = list.filter(function (e) { return e.start && e.end; })
      .sort(function (a, b) { return a.start.localeCompare(b.start) || a.name.localeCompare(b.name); });
    var undated = list.filter(function (e) { return !(e.start && e.end); })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    var ordered = dated.concat(undated);

    var t = totals(list);
    var runs = clashes(list);
    var nearest = null;
    dated.forEach(function (e) {
      var dl = C.deadline(e);
      if (dl && dl.days >= 0 && (!nearest || dl.days < nearest.dl.days)) nearest = { e: e, dl: dl };
    });

    root.innerHTML =
      '<div class="c-card season-summary">' +
        '<div class="eyebrow">The totals</div>' +
        (nearest ? '<p class="deadline deadline-' + nearest.dl.tone + '">' + esc(nearest.e.name) + ' ' + esc(nearest.dl.text.charAt(0).toLowerCase() + nearest.dl.text.slice(1)) + '.</p>' : '') +
        '<dl class="detail-facts">' +
          '<div><dt>Conferences</dt><dd>' + list.length + '</dd></div>' +
          '<div><dt>Total fee</dt><dd' + (t.counted ? '' : ' class="muted"') + '>' + esc(totalLine(t)) + '</dd></div>' +
          '<div><dt>Counted from</dt><dd' + (t.counted ? '' : ' class="muted"') + '>' + (t.counted ? t.counted + ' of ' + list.length + (list.length === 1 ? ' conference' : ' conferences') : 'No conference you marked') + '</dd></div>' +
          '<div><dt>Date clashes</dt><dd' + (runs.length ? '' : ' class="muted"') + '>' + (runs.length ? String(runs.length) : 'None') + '</dd></div>' +
        '</dl>' +
        (t.range.length || t.unpublished.length || t.unlisted.length
          ? '<p class="c-note">Not in the total: ' +
            [].concat(
              t.range.map(function (e) { return esc(e.name) + ' (a ' + esc(C.feeShort(e)) + ' range on a listing site only)'; }),
              t.unpublished.length ? [esc(listWords(t.unpublished.map(function (e) { return e.name; }))) + ' (no fee published)'] : [],
              t.unlisted.length ? [esc(listWords(t.unlisted.map(function (e) { return e.name; }))) + ' (no fee listed)'] : []
            ).join('; ') + '. A fee nobody published is not a fee of zero.</p>'
          : '') +
        (t.free ? '<p class="c-note">' + t.free + (t.free === 1 ? ' conference is' : ' conferences are') + ' free to attend, so ' + (t.free === 1 ? 'it adds' : 'they add') + ' nothing to the total.</p>' : '') +
      '</div>' +

      '<div class="c-card" style="margin-top:14px"><div class="eyebrow">In date order</div><ul class="season-list">' + ordered.map(row).join('') + '</ul>' +
        (missing ? '<p class="c-note">A conference you had marked is no longer listed on MOON, so it is not in this list.</p>' : '') +
      '</div>' +

      (runs.length
        ? '<div class="c-card" style="margin-top:14px"><div class="eyebrow">Date clashes</div>' + runs.map(clashBlock).join('') + '</div>'
        : (dated.length > 1 ? '<div class="c-card" style="margin-top:14px"><div class="eyebrow">Date clashes</div><p class="c-note">No two conferences you marked land on the same days.</p></div>' : ''));

    root.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        C.season.remove(b.dataset.rm);
        render();
        if (window.showToast) window.showToast('Removed from your season.');
      });
    });
  }

  (async function () {
    all = await C.load();
    all.forEach(function (e) { byKey[C.key(e.name)] = e; });
    render();
  })();
})();
