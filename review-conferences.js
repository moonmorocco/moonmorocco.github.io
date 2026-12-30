(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('revRoot')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (s) { return new Date(s + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  var key = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  var db = null, all = [], claims = [], tab = 'pending', claimsReady = true;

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

  /* A claim is checked against the organiser's own page, so the reviewer sees
     that page next to what the claimant wrote: the calendar entry's website,
     or the conference profile with its sources. */
  function claimRow(c) {
    var onCalendar = all.filter(function (x) { return key(x.name) === c.conference_key; })[0];
    var site = onCalendar && /^https?:\/\//.test(onCalendar.website || '') ? '<a class="text-link" href="' + esc(onCalendar.website) + '" target="_blank" rel="noopener noreferrer">' + esc(onCalendar.website) + '</a>' : 'no website on the calendar';
    var who = c.claimant && c.claimant.username ? '@' + esc(c.claimant.username) : 'a member';
    var acts = '';
    if (c.status === 'pending') acts = '<button type="button" data-ca="approved" data-id="' + esc(c.id) + '">Approve</button><button type="button" data-ca="rejected" data-id="' + esc(c.id) + '">Reject</button>';
    else if (c.status === 'approved') acts = '<button type="button" data-ca="revoked" data-id="' + esc(c.id) + '">Revoke</button>';
    else acts = '<button type="button" data-ca="approved" data-id="' + esc(c.id) + '">Approve anyway</button>';
    return '<li class="motion-row"><div><strong>' + esc(c.conference_name) + ' <span class="res-tag st-' + esc(c.status) + '">' + esc(c.status) + '</span></strong>' +
      '<small>Claimed by ' + who + ' · ' + esc(c.role || 'role not given') + ' · sent ' + esc(fmt(String(c.created_at).slice(0, 10))) + '</small>' +
      '<small>Can be checked at: ' + esc(c.contact) + '</small>' +
      (c.evidence ? '<small>' + esc(c.evidence) + '</small>' : '') +
      '<small>Organiser page: ' + site + ' · <a class="text-link" href="conference.html?name=' + encodeURIComponent(c.conference_name) + '">open the profile</a></small>' +
      '</div><div class="q-btns">' + acts + '</div></li>';
  }

  function draw() {
    var counts = { pending: 0, approved: 0, rejected: 0, all: all.length }; all.forEach(function (c) { counts[c.status]++; });
    var tabs = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']].map(function (t) { return '<button type="button" class="tab-btn' + (tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + ' (' + counts[t[0]] + ')</button>'; }).join('');
    var list = all.filter(function (c) { return tab === 'all' || c.status === tab; });
    var claimList = claims.slice().sort(function (a, b) {
      var rank = { pending: 0, approved: 1, revoked: 2, rejected: 3 };
      var d = (rank[a.status] || 0) - (rank[b.status] || 0);
      return d || String(b.created_at).localeCompare(String(a.created_at));
    });
    $('revRoot').innerHTML = '<div class="console-tabs">' + tabs + '</div><div class="c-card"><ul class="motion-list">' + (list.map(row).join('') || '<li class="empty">Nothing here.</li>') + '</ul></div>' +
      '<div class="c-card" style="margin-top:16px"><div class="eyebrow">Organiser claims</div>' +
        '<p class="c-note">A claim unlocks the dates, fee, registration state and venue on one conference page for the member who sent it. Check the contact against the organiser\u2019s own page before approving: nothing on the site can verify it automatically.</p>' +
        (claimsReady
          ? '<ul class="motion-list" style="margin-top:12px">' + (claimList.map(claimRow).join('') || '<li class="empty">No claims yet.</li>') + '</ul>'
          : '<p class="c-note">Claims are not set up yet: run <strong>supabase-conference-claims.sql</strong> in Supabase to turn them on.</p>') +
      '</div>';
  }

  async function reload() {
    var r = await db.from('conferences').select('*, submitter:profiles(username)').order('created_at', { ascending: false });
    if (r.error) { $('revRoot').innerHTML = '<div class="c-card"><p class="form-msg">Could not load conferences: ' + esc(r.error.message) + '</p></div>'; return; }
    all = r.data || [];
    var cr = await db.from('conference_claims').select('*, claimant:profiles(username)').order('created_at', { ascending: false });
    claimsReady = !cr.error;
    claims = cr.data || [];
    draw();
  }

  (async function () {
    db = await A.db();
    if (!db) { $('revRoot').innerHTML = '<div class="c-card"><p class="empty">This page needs the shared account service.</p></div>'; return; }
    if (!(await A.current())) { $('revRoot').innerHTML = '<div class="c-card gate-card"><p class="empty">Log in as the site admin.</p><a class="button button-primary button-small" href="login.html">Log in</a></div>'; return; }
    if (!(await A.isAdmin())) { $('revRoot').innerHTML = '<div class="c-card gate-card"><p class="empty">Only the site admin can review conferences.</p></div>'; return; }
    $('revRoot').addEventListener('click', async function (e) {
      var t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
      var a = e.target.closest('[data-a]'); if (a) { var u = await db.from('conferences').update({ status: a.dataset.a }).eq('id', a.dataset.id); if (u.error) window.showToast && window.showToast(u.error.message); await reload(); return; }
      var ca = e.target.closest('[data-ca]');
      if (ca) {
        var patch = { status: ca.dataset.ca, reviewed_at: new Date().toISOString() };
        var cu = await db.from('conference_claims').update(patch).eq('id', ca.dataset.id);
        if (cu.error) {
          window.showToast && window.showToast(/duplicate|unique/i.test(cu.error.message)
            ? 'Another claim already maintains that page. Revoke it first.'
            : cu.error.message);
        }
        await reload(); return;
      }
      var d = e.target.closest('[data-del]');
      if (d) {
        if (d.dataset.armed !== '1') { d.dataset.armed = '1'; d.textContent = 'Sure?'; setTimeout(function () { d.dataset.armed = ''; d.textContent = 'Delete'; }, 3000); return; }
        await db.from('conferences').delete().eq('id', d.dataset.del); await reload();
      }
    });
    await reload();
  })();
})();
