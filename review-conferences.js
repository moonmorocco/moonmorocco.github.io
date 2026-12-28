(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('revRoot')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (s) { return new Date(s + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  var db = null, all = [], tab = 'pending';

  function row(c) {
    var who = c.submitter && c.submitter.username ? '@' + esc(c.submitter.username) : 'MOON team';
    var acts = '';
    if (c.status !== 'approved') acts += '<button type="button" data-a="approved" data-id="' + esc(c.id) + '">Approve</button>';
    if (c.status !== 'rejected') acts += '<button type="button" data-a="rejected" data-id="' + esc(c.id) + '">Reject</button>';
    if (c.status === 'approved') acts += '<button type="button" data-a="pending" data-id="' + esc(c.id) + '">Unpublish</button>';
    acts += '<a class="mini-link" href="submit-conference.html?id=' + encodeURIComponent(c.id) + '">Edit</a><button type="button" data-del="' + esc(c.id) + '">Delete</button>';
    return '<li class="motion-row"><div><strong>' + esc(c.name) + ' <span class="res-tag st-' + esc(c.status) + '">' + esc(c.status) + '</span></strong>' +
      '<small>' + esc(fmt(c.start_date)) + ' – ' + esc(fmt(c.end_date)) + ' · ' + esc(c.city) + (c.venue ? ' · ' + esc(c.venue) : '') + ' · by ' + who + '</small>' +
      (c.description ? '<small>' + esc(c.description) + '</small>' : '') +
      (c.website ? '<small><a class="text-link" href="' + esc(c.website) + '" target="_blank" rel="noopener noreferrer">' + esc(c.website) + '</a></small>' : '') + '</div><div class="q-btns">' + acts + '</div></li>';
  }
  function draw() {
    var counts = { pending: 0, approved: 0, rejected: 0, all: all.length }; all.forEach(function (c) { counts[c.status]++; });
    var tabs = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']].map(function (t) { return '<button type="button" class="tab-btn' + (tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + ' (' + counts[t[0]] + ')</button>'; }).join('');
    var list = all.filter(function (c) { return tab === 'all' || c.status === tab; });
    $('revRoot').innerHTML = '<div class="console-tabs">' + tabs + '</div><div class="c-card"><ul class="motion-list">' + (list.map(row).join('') || '<li class="empty">Nothing here.</li>') + '</ul></div>';
  }
  async function reload() {
    var r = await db.from('conferences').select('*, submitter:profiles(username)').order('created_at', { ascending: false });
    if (r.error) { $('revRoot').innerHTML = '<div class="c-card"><p class="form-msg">Could not load conferences: ' + esc(r.error.message) + '</p></div>'; return; }
    all = r.data || []; draw();
  }
  (async function () {
    db = await A.db();
    if (!db) { $('revRoot').innerHTML = '<div class="c-card"><p class="empty">This page needs the shared account service.</p></div>'; return; }
    if (!(await A.current())) { $('revRoot').innerHTML = '<div class="c-card"><p class="empty">Log in as the site admin.</p><a class="button button-primary button-small" href="login.html">Log in</a></div>'; return; }
    if (!(await A.isAdmin())) { $('revRoot').innerHTML = '<div class="c-card"><p class="empty">Only the site admin can review conferences.</p></div>'; return; }
    $('revRoot').addEventListener('click', async function (e) {
      var t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
      var a = e.target.closest('[data-a]'); if (a) { var u = await db.from('conferences').update({ status: a.dataset.a }).eq('id', a.dataset.id); if (u.error) window.showToast && window.showToast(u.error.message); await reload(); return; }
      var d = e.target.closest('[data-del]');
      if (d) {
        if (d.dataset.armed !== '1') { d.dataset.armed = '1'; d.textContent = 'Sure?'; setTimeout(function () { d.dataset.armed = ''; d.textContent = 'Delete'; }, 3000); return; }
        await db.from('conferences').delete().eq('id', d.dataset.del); await reload();
      }
    });
    await reload();
  })();
})();
