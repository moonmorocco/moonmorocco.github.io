(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('subRoot')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var id = new URLSearchParams(location.search).get('id'), db = null, me = null, admin = false, existing = null;
  var CITIES = ['Rabat', 'Casablanca', 'Fes', 'Marrakech', 'Tangier', 'Agadir', 'Meknes', 'Oujda', 'Tetouan', 'Kenitra', 'Ifrane', 'El Jadida', 'Mohammedia', 'Sale', 'Settat', 'Nador', 'Laayoune', 'Dakhla'];
  var fmt = function (s) { return new Date(s + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  function msg(t, ok) { var m = $('cMsg'); if (m) { m.textContent = t || ''; m.className = 'form-msg' + (ok ? ' ok' : ''); } }

  function formHtml(c) {
    return '<div class="c-card write-card"><div class="eyebrow">' + (existing ? 'Edit conference' : 'Submit a conference') + '</div>' +
      '<p class="c-note">' + (admin ? 'As the admin you can publish straight away.' : 'Your submission is reviewed by the MOON team before it appears on the calendar. You can edit it while it is pending.') + '</p>' +
      '<label class="c-field">Conference name<input id="cName" maxlength="60" value="' + esc(c.name) + '" placeholder="e.g. VOXMUN"></label>' +
      '<div class="two-inputs"><label class="c-field">First day<input id="cStart" type="date" value="' + esc(c.start_date) + '"></label><label class="c-field">Last day<input id="cEnd" type="date" value="' + esc(c.end_date) + '"></label></div>' +
      '<div class="two-inputs"><label class="c-field">City<input id="cCity" list="cityList" maxlength="60" value="' + esc(c.city) + '" placeholder="e.g. Rabat" autocomplete="off"></label><label class="c-field">Venue (optional)<input id="cVenue" maxlength="100" value="' + esc(c.venue) + '" placeholder="e.g. UIR"></label></div>' +
      '<datalist id="cityList">' + CITIES.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>' +
      '<label class="c-field">Official website or registration link (optional)<input id="cSite" type="url" maxlength="300" value="' + esc(c.website) + '" placeholder="https://"></label>' +
      '<label class="c-field">Short description (optional) <span class="counter" id="dCount">' + (c.description || '').length + '/400</span><textarea id="cDesc" rows="3" maxlength="400" placeholder="Who is it for, what committees, anything delegates should know">' + esc(c.description) + '</textarea></label>' +
      (admin && !existing ? '<label class="check-row"><input type="checkbox" id="cPub" checked> Publish immediately (skip review)</label>' : '') +
      '<p class="form-msg" id="cMsg" role="alert" aria-live="polite"></p>' +
      '<div class="btn-row"><button type="button" class="button button-primary" id="cSave">' + (existing ? 'Save changes' : (admin ? 'Add conference' : 'Submit for review')) + '</button><a class="button button-ghost" href="' + (admin && existing ? 'review-conferences.html' : 'calendar.html') + '">Cancel</a></div></div>';
  }

  async function save() {
    var row = { name: $('cName').value.trim(), start_date: $('cStart').value, end_date: $('cEnd').value, city: $('cCity').value.trim(), venue: $('cVenue').value.trim() || null, website: $('cSite').value.trim() || null, description: $('cDesc').value.trim() };
    if (row.name.length < 2) return msg('Please enter the conference name.');
    if (!row.start_date || !row.end_date) return msg('Please choose the first and last day.');
    if (row.end_date < row.start_date) return msg('The last day cannot be before the first day.');
    if ((new Date(row.end_date) - new Date(row.start_date)) / 86400000 > 14) return msg('A conference can last at most 15 days.');
    if (row.city.length < 2) return msg('Please enter the city.');
    if (row.website && !/^https?:\/\/\S+\.\S+/.test(row.website)) return msg('The website must start with https:// (or http://).');
    var btn = $('cSave'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Saving…'; msg('');
    var r;
    if (existing) r = await db.from('conferences').update(row).eq('id', id);
    else {
      row.submitted_by = me.id; row.status = (admin && $('cPub') && $('cPub').checked) ? 'approved' : 'pending';
      r = await db.from('conferences').insert(row);
    }
    if (r.error) { msg(/unique|duplicate/i.test(r.error.message) ? 'A conference with this name and start date is already listed.' : 'Could not save: ' + r.error.message); btn.disabled = false; btn.textContent = label; return; }
    if (existing) { location.href = admin ? 'review-conferences.html' : 'submit-conference.html'; return; }
    $('subRoot').innerHTML = '<div class="c-card"><div class="eyebrow">Thank you</div><h3 class="detail-name">' + (row.status === 'approved' ? 'Conference published' : 'Submitted for review') + '</h3><p class="prof-bio">' + esc(row.name) + ' ' + (row.status === 'approved' ? 'is now on the calendar.' : 'will appear on the calendar once the MOON team approves it. You can follow its status below.') + '</p><div class="btn-row"><a class="button button-primary button-small" href="calendar.html">Open the calendar</a><a class="button button-ghost button-small" href="submit-conference.html">Submit another</a></div></div><div id="subMine"></div>';
    await mine();
  }

  async function mine() {
    var r = await db.from('conferences').select('id,name,start_date,end_date,city,status').eq('submitted_by', me.id).order('created_at', { ascending: false });
    var list = r.data || [], box = $('subMine'); if (!box) return;
    box.innerHTML = '<div class="c-card"><div class="eyebrow">Your submissions</div>' + (list.length ? '<ul class="motion-list">' + list.map(function (c) {
      return '<li class="motion-row"><div><strong>' + esc(c.name) + '</strong><small>' + esc(fmt(c.start_date)) + ' – ' + esc(fmt(c.end_date)) + ' · ' + esc(c.city) + '</small></div><div class="q-btns"><span class="res-tag st-' + esc(c.status) + '">' + esc(c.status) + '</span>' +
        (c.status === 'pending' ? '<a class="mini-link" href="submit-conference.html?id=' + encodeURIComponent(c.id) + '">Edit</a><button type="button" data-del="' + esc(c.id) + '">Delete</button>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="empty">You have not submitted any conferences yet.</p>') + '</div>';
    box.querySelectorAll('[data-del]').forEach(function (b) {
      var armed = false;
      b.addEventListener('click', async function () {
        if (!armed) { armed = true; b.textContent = 'Sure?'; setTimeout(function () { armed = false; b.textContent = 'Delete'; }, 3000); return; }
        await db.from('conferences').delete().eq('id', b.dataset.del); mine();
      });
    });
  }

  (async function () {
    $('subRoot').innerHTML = '<div class="c-card"><p class="empty">Loading…</p></div>';
    db = await A.db();
    if (!db) { $('subRoot').innerHTML = '<div class="c-card"><p class="empty">Submissions need the shared account service, which is not available right now.</p></div>'; return; }
    me = await A.current();
    if (!me) { $('subRoot').innerHTML = '<div class="c-card gate-card"><p class="empty">Log in to submit a conference. It only takes a minute to create an account.</p><div class="btn-row"><a class="button button-primary button-small" href="login.html">Log in</a><a class="button button-ghost button-small" href="login.html#signup">Create account</a></div></div>'; return; }
    admin = await A.isAdmin();
    var c = { name: '', start_date: '', end_date: '', city: '', venue: '', website: '', description: '' };
    if (id) {
      var r = await db.from('conferences').select('*').eq('id', id).maybeSingle();
      if (r.error || !r.data) { $('subRoot').innerHTML = '<div class="c-card"><p class="empty">That conference could not be found, or you cannot edit it.</p></div>'; return; }
      existing = r.data; c = Object.assign(c, r.data, { venue: r.data.venue || '', website: r.data.website || '' });
    }
    $('subRoot').innerHTML = formHtml(c) + (id ? '' : '<div id="subMine"></div>');
    $('cDesc').addEventListener('input', function () { $('dCount').textContent = $('cDesc').value.length + '/400'; });
    $('cSave').addEventListener('click', save);
    if (!id) mine();
  })();
})();
