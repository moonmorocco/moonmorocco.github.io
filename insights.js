/* MOON insights: the visitor numbers, for the site admin only.
   Reads the page_views rows that views.js writes (see supabase-pageviews.sql).
   The rows carry no IP address and no user agent, so what this page can show is
   what there is to show: how many views, on which paths, from which hosts, and
   when. If the SQL has not been run yet, the page says so instead of breaking. */
(function () {
  'use strict';
  var A = window.MoonAuth, root = document.getElementById('pvRoot');
  if (!A || !root) return;

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var DAY = 86400000, PAGE = 1000, CAP = 20000, CHART_PX = 140;
  var db = null, rows = [], capped = false, span = 30;

  var NOT_SET_UP = '<div class="c-card"><div class="eyebrow">Not set up yet</div>' +
    '<h3 class="detail-name">The counter is not on yet.</h3>' +
    '<p class="c-note">Run <strong>supabase-pageviews.sql</strong> in Supabase &gt; SQL Editor &gt; New query, then reload this page. ' +
    'Until then nothing is stored, and the site itself works exactly as it does now.</p></div>';

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var dayKey = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var plural = function (n) { return n === 1 ? ' view' : ' views'; };
  function say(html) { root.innerHTML = html; }

  /* The last `days` calendar days, oldest first, in the visitor’s own timezone
     (created_at comes back as UTC; the browser turns it into local days). */
  function daysBack(days) {
    var now = new Date(), out = [], i, d;
    for (i = days - 1; i >= 0; i--) {
      d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      out.push({ key: dayKey(d), label: String(d.getDate()), full: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }), n: 0 });
    }
    return out;
  }

  function aggregate(days) {
    var series = daysBack(days), index = {}, i;
    for (i = 0; i < series.length; i++) index[series[i].key] = i;
    var from = new Date(); from.setHours(0, 0, 0, 0); from = from.getTime() - (days - 1) * DAY;
    var paths = {}, refs = {}, total = 0, row, when, slot;
    for (i = 0; i < rows.length; i++) {
      row = rows[i];
      when = new Date(row.created_at);
      if (isNaN(when.getTime()) || when.getTime() < from) continue;
      slot = index[dayKey(when)];
      if (slot === undefined) continue;
      total++;
      series[slot].n++;
      paths[row.path] = (paths[row.path] || 0) + 1;
      var host = row.referrer_host || 'Direct / no referrer';
      refs[host] = (refs[host] || 0) + 1;
    }
    return { total: total, series: series, paths: rank(paths), refs: rank(refs) };
  }

  function rank(o) {
    return Object.keys(o).map(function (k) { return { name: k, n: o[k] }; })
      .sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); })
      .slice(0, 10);
  }

  function chart(series) {
    var max = 0, i;
    for (i = 0; i < series.length; i++) if (series[i].n > max) max = series[i].n;
    var bars = series.map(function (s) {
      var h = max ? Math.max(Math.round((s.n / max) * CHART_PX), s.n ? 3 : 2) : 2;
      return '<div class="pv-col" title="' + esc(s.full + ': ' + s.n + plural(s.n)) + '">' +
        '<div class="pv-bar' + (s.n ? '' : ' zero') + '" style="height:' + h + 'px"></div>' +
        '<span class="pv-x">' + esc(s.label) + '</span></div>';
    }).join('');
    return '<div class="pv-chart" role="img" aria-label="Page views per day">' + bars + '</div>' +
      '<p class="pv-max">' + (max ? 'Tallest day: ' + max + plural(max) : 'No views in this window yet.') + '</p>';
  }

  function topList(title, items, empty) {
    return '<div><div class="eyebrow">' + title + '</div>' + (items.length
      ? '<ul class="motion-list">' + items.map(function (it) {
        return '<li class="motion-row"><div><strong class="pv-name">' + esc(it.name) + '</strong><small>' + it.n + plural(it.n) + '</small></div></li>';
      }).join('') + '</ul>'
      : '<p class="empty">' + empty + '</p>') + '</div>';
  }

  function draw() {
    var d = aggregate(span), days = span;
    var perDay = d.total ? Math.round((d.total / days) * 10) / 10 : 0;
    var tabs = [7, 30].map(function (n) {
      return '<button type="button" class="tab-btn' + (span === n ? ' on' : '') + '" data-days="' + n + '">Last ' + n + ' days</button>';
    }).join('');
    say('<div class="console-tabs">' + tabs + '</div>' +
      '<div class="c-card"><div class="eyebrow">' + (span === 7 ? 'Last 7 days' : 'Last 30 days') + '</div>' +
        '<div class="stat-row pv-stats">' +
          '<div><small>PAGE VIEWS</small><strong>' + d.total + '</strong></div>' +
          '<div><small>A DAY ON AVERAGE</small><strong>' + perDay + '</strong></div>' +
          '<div><small>Pages viewed</small><strong>' + d.paths.length + '</strong></div>' +
        '</div>' +
        chart(d.series) +
        '<div class="pv-lists">' +
          topList('Top pages', d.paths, 'No pages recorded in this window.') +
          topList('Top referrers', d.refs, 'No referrers recorded in this window.') +
        '</div>' +
        (d.total === 0 ? '<p class="c-note">Nothing has been counted in this window yet. A view is recorded the first time a page loads in a browser; reload this page after a visit to see it.</p>' : '') +
        (capped ? '<p class="c-note">These numbers cover the most recent ' + CAP + ' views only, which is the most this page reads at once.</p>' : '') +
      '</div>' +
      '<div class="c-card" style="margin-top:16px"><div class="eyebrow">What is counted</div>' +
        '<p class="c-note">One row per page view: the path, the host a visitor arrived from, a random id for that browser tab, and phone, tablet or desktop. ' +
        'No cookie, no IP address, no user agent, no fingerprint, nothing that survives the tab. ' +
        'A visitor whose browser sends Do Not Track is not counted at all, and neither is a visit to the 404 page. ' +
        'A static site cannot stop someone from sending fake rows, so treat small differences as noise.</p></div>');
  }

  async function load() {
    var since = new Date();
    since.setHours(0, 0, 0, 0);
    since = new Date(since.getTime() - 29 * DAY);
    rows = [];
    var from = 0;
    while (true) {
      var r = await db.from('page_views')
        .select('path, referrer_host, created_at')
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false })
        .range(from, from + PAGE - 1);
      if (r.error) throw r.error;
      var batch = r.data || [];
      for (var i = 0; i < batch.length; i++) rows.push(batch[i]);
      if (batch.length < PAGE) break;
      from += PAGE;
      if (rows.length >= CAP) { capped = true; break; }
    }
  }

  function notSetUp(e) {
    var m = ((e && e.message) || '') + ' ' + ((e && e.details) || '') + ' ' + ((e && e.code) || '');
    return /42P01|PGRST205|does not exist|Could not find the table|schema cache/i.test(m);
  }

  (async function () {
    db = await A.db();
    if (!db) { say('<div class="c-card"><p class="empty">This page needs the shared account service.</p></div>'); return; }
    if (!(await A.current())) { say('<div class="c-card gate-card"><p class="empty">Log in as the site admin.</p><a class="button button-primary button-small" href="login.html">Log in</a></div>'); return; }
    if (!(await A.isAdmin())) { say('<div class="c-card gate-card"><p class="empty">Only the site admin can see the visitor numbers.</p></div>'); return; }
    try { await load(); }
    catch (e) {
      if (notSetUp(e)) { say(NOT_SET_UP); return; }
      say('<div class="c-card"><p class="form-msg">Could not load the page views: ' + esc((e && e.message) || e) + '</p></div>');
      return;
    }
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-days]');
      if (!b) return;
      span = Number(b.getAttribute('data-days')) === 7 ? 7 : 30;
      draw();
    });
    draw();
  })();
})();
