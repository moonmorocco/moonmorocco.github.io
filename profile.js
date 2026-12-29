(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('profileRoot')) return;
  var esc = A.esc, params = new URLSearchParams(location.search);
  var ROLES = ['Delegate', 'Chair', 'Co-chair', 'Secretariat', 'Press / media', 'Organizer', 'Crisis staff', 'Observer'];
  var LEVELS = [['', 'Not set'], ['new', 'New to MUN'], ['beginner', 'Beginner (1–3 conferences)'], ['intermediate', 'Intermediate (4–9 conferences)'], ['advanced', 'Advanced (10+ conferences)']];
  var levelName = function (k) { var f = LEVELS.filter(function (l) { return l[0] === k; })[0]; return f && k ? f[1] : ''; };
  var me = null, user = null, own = false, editing = false, draft = null, remote = false;
  var CONF_NAMES = [];
  /* Suggest conference names that already exist, so one conference does not end
     up spelled three ways across the profiles that link to it. */
  async function loadConferenceNames() {
    try {
      var db = await A.db(); if (!db) return;
      var out = await Promise.all([db.from('conferences').select('name').limit(500), db.from('experiences').select('conference').limit(1000)]);
      var seen = {};
      (out[0].data || []).forEach(function (r) { if (r.name) seen[r.name] = 1; });
      (out[1].data || []).forEach(function (r) { if (r.conference) seen[r.conference] = 1; });
      /* The static calendar list too, so a member can tag a conference that is
         on the calendar but not yet in the table. */
      if (window.MoonConferences) {
        var base = await window.MoonConferences.loadBase();
        base.rows.forEach(function (r) { if (r.name) seen[r.name] = 1; });
      }
      CONF_NAMES = Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); });
      if (editing) render();
    } catch (e) { /* suggestions are optional */ }
  }

  function memberSince(t) { return new Date(t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
  function stats(p) {
    var ex = p.experiences || [], awards = ex.filter(function (x) { return x.award; }).length;
    var chair = ex.filter(function (x) { return /chair|secretariat/i.test(x.role); }).length;
    var del = ex.filter(function (x) { return x.role === 'Delegate'; }).length;
    return '<div class="stat-row prof-stats"><div><small>CONFERENCES</small><strong>' + ex.length + '</strong></div><div><small>AS DELEGATE</small><strong>' + del + '</strong></div><div><small>AS CHAIR / DAIS</small><strong>' + chair + '</strong></div><div><small>AWARDS</small><strong>' + awards + '</strong></div></div>';
  }

  function viewHtml() {
    var p = user.profile, ex = (p.experiences || []).slice().sort(function (a, b) { return (Number(b.year) || 0) - (Number(a.year) || 0); });
    var list = ex.map(function (x) {
      return '<li><div class="exp-year">' + esc(x.year || '—') + '</div><div class="exp-main"><strong>' + (x.conf ? '<a href="conference.html?name=' + encodeURIComponent(x.conf) + '">' + esc(x.conf) + '</a>' : 'Conference') + '</strong><span>' + esc(x.role || '') + (x.committee ? ' · ' + esc(x.committee) : '') + '</span>' + (x.award ? '<em class="award">★ ' + esc(x.award) + '</em>' : '') + '</div></li>';
    }).join('') || '<li class="empty">' + (own ? 'No MUN experience added yet. Click “Edit profile” to add your conferences.' : 'No MUN experience added yet.') + '</li>';
    var dataNote = remote ? 'Your profile is public: anyone who visits MOON can see your username, photo, bio and experience.' : 'Demo mode: your account lives in this browser only, so it will not appear on other devices. Export a backup to move it.';
    return '<div class="c-card prof-hero">' + A.avatar(user, 120) + '<div class="prof-main"><div class="prof-top"><h2>@' + esc(user.username) + '</h2>' + (levelName(p.level) ? '<span class="mode-badge">' + esc(levelName(p.level)) + '</span>' : '') + '</div>' +
      '<p class="prof-since">Member since ' + esc(memberSince(user.created)) + '</p>' +
      '<p class="prof-bio">' + (p.bio ? esc(p.bio).replace(/\n/g, '<br>') : '<span class="empty">' + (own ? 'You have not written a bio yet.' : 'No bio yet.') + '</span>') + '</p>' +
      (own ? '<div class="btn-row"><button type="button" class="button button-primary button-small" id="pEdit">Edit profile</button><button type="button" class="button button-ghost button-small" id="pOut">Log out</button></div>' : '') + '</div></div>' +
      stats(p) + '<div class="c-card"><div class="eyebrow">MUN EXPERIENCE</div><ul class="exp-list">' + list + '</ul></div>' +
      (own ? '<div class="c-card"><div class="eyebrow">YOUR DATA</div><p class="c-note">' + dataNote + '</p><div class="btn-row"><button type="button" class="button button-ghost button-small" id="pExport">Export profile (.json)</button><label class="button button-ghost button-small file-btn">Import profile<input type="file" id="pImport" accept="application/json" hidden></label><button type="button" class="button button-ghost button-small" id="pDelete">Delete account</button></div><p class="form-msg" id="pMsg" role="status"></p></div>' : '');
  }

  function expRow(x) {
    var roles = '<option value="">Role…</option>' + ROLES.map(function (r) { return '<option' + (x.role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('');
    return '<div class="exp-edit" data-id="' + esc(x.id) + '"><input data-k="conf" list="confList" placeholder="Conference (e.g. LMUN)" value="' + esc(x.conf) + '" maxlength="80"><select data-k="role">' + roles + '</select><input data-k="committee" placeholder="Committee (e.g. UNHRC)" value="' + esc(x.committee) + '" maxlength="80"><input data-k="year" type="number" min="2000" max="2100" placeholder="Year" value="' + esc(x.year) + '"><input data-k="award" placeholder="Award (optional)" value="' + esc(x.award) + '" maxlength="80"><button type="button" class="x-btn" data-rm="' + esc(x.id) + '" aria-label="Remove experience">×</button></div>';
  }
  function editHtml() {
    var lv = LEVELS.map(function (l) { return '<option value="' + l[0] + '"' + (draft.level === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('');
    return '<div class="c-card"><div class="eyebrow">EDIT PROFILE</div>' +
      '<div class="avatar-edit">' + A.avatar({ username: user.username, profile: draft }, 96) + '<div><div class="btn-row"><label class="button button-ghost button-small file-btn">Upload photo<input type="file" id="pPhoto" accept="image/*" hidden></label><button type="button" class="button button-ghost button-small" id="pPhotoRm">Remove photo</button></div><p class="c-note">Square photos work best. Your photo is cropped and resized before saving.</p></div></div>' +
      '<label class="c-field">Username<input value="@' + esc(user.username) + '" disabled></label>' +
      '<label class="c-field">Bio <span class="counter" id="bioCount">' + draft.bio.length + '/300</span><textarea id="pBio" rows="4" maxlength="300" placeholder="Tell the community about yourself: your school, your interests, what you want to learn.">' + esc(draft.bio) + '</textarea></label>' +
      '<label class="c-field">Experience level<select id="pLevel">' + lv + '</select></label>' +
      '<div class="eyebrow exp-eyebrow">MUN EXPERIENCE</div><div id="expEdit">' + draft.experiences.map(expRow).join('') + '</div>' +
      '<datalist id="confList">' + CONF_NAMES.map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('') + '</datalist>' +
      '<button type="button" class="button button-ghost button-small" id="pAddExp">+ Add a conference</button>' +
      '<p class="form-msg" id="pMsg" role="alert" aria-live="polite"></p>' +
      '<div class="btn-row"><button type="button" class="button button-primary" id="pSave">Save profile</button><button type="button" class="button button-ghost" id="pCancel">Cancel</button></div></div>';
  }

  function render() {
    document.title = (editing ? 'Edit profile' : '@' + user.username) + ' — MOON MUN Morocco';
    $('profileRoot').innerHTML = editing ? editHtml() : viewHtml();
    bind();
  }

  function readDraftFields() {
    if (!$('pBio')) return;
    draft.bio = $('pBio').value; draft.level = $('pLevel').value;
    document.querySelectorAll('#expEdit .exp-edit').forEach(function (row) {
      var x = draft.experiences.filter(function (e) { return e.id === row.dataset.id; })[0]; if (!x) return;
      row.querySelectorAll('[data-k]').forEach(function (f) { x[f.dataset.k] = f.value.trim(); });
    });
  }

  function resizePhoto(file) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) return rej(new Error('Choose an image file.'));
      if (file.size > 8 * 1024 * 1024) return rej(new Error('That image is over 8 MB. Choose a smaller one.'));
      var r = new FileReader();
      r.onerror = function () { rej(new Error('Could not read that file.')); };
      r.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error('Could not open that image.')); };
        img.onload = function () {
          var s = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 256;
          c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
          res(c.toDataURL('image/jpeg', 0.85));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  function bind() {
    var on = function (id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); };
    on('pEdit', 'click', function () { history.replaceState(null, '', 'profile.html?edit=1'); editing = true; startDraft(); render(); });
    on('pOut', 'click', async function () { await A.logout(); location.href = 'index.html'; });
    on('pCancel', 'click', function () { history.replaceState(null, '', 'profile.html'); editing = false; render(); });
    on('pBio', 'input', function () { $('bioCount').textContent = $('pBio').value.length + '/300'; });
    on('pAddExp', 'click', function () {
      readDraftFields(); if (draft.experiences.length >= 40) return;
      draft.experiences.push({ id: 'e' + Date.now(), conf: '', role: '', committee: '', year: String(new Date().getFullYear()), award: '' }); render();
      var rows = document.querySelectorAll('#expEdit .exp-edit'); if (rows.length) rows[rows.length - 1].querySelector('input').focus();
    });
    on('expEdit', 'click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return; readDraftFields();
      draft.experiences = draft.experiences.filter(function (x) { return x.id !== b.dataset.rm; }); render();
    });
    on('pPhoto', 'change', async function (e) {
      var f = e.target.files[0]; if (!f) return; readDraftFields();
      try { draft.avatar = await resizePhoto(f); render(); } catch (err) { $('pMsg').textContent = err.message; }
    });
    on('pPhotoRm', 'click', function () { readDraftFields(); draft.avatar = null; render(); });
    on('pSave', 'click', async function () {
      readDraftFields();
      var bad = draft.experiences.filter(function (x) { return !x.conf && (x.role || x.committee || x.award); });
      if (bad.length) { $('pMsg').textContent = 'Each experience needs a conference name.'; return; }
      var clean = draft.experiences.filter(function (x) { return x.conf; });
      var btn = $('pSave'); btn.disabled = true; btn.textContent = 'Saving…';
      var r = await A.updateProfile({ avatar: draft.avatar, bio: draft.bio.trim(), level: draft.level, experiences: clean });
      if (!r.ok) { $('pMsg').textContent = r.error; btn.disabled = false; btn.textContent = 'Save profile'; return; }
      history.replaceState(null, '', 'profile.html'); editing = false; user = r.user; render(); window.showToast && window.showToast('Profile saved.');
    });
    on('pExport', 'click', function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'moon-mun', username: user.username, profile: user.profile }, null, 2)], { type: 'application/json' }));
      a.download = 'moon-profile-' + user.username + '.json'; document.body.appendChild(a); a.click(); a.remove();
    });
    on('pImport', 'change', function (e) {
      var f = e.target.files[0]; if (!f) return; var r = new FileReader();
      r.onload = async function () {
        var res; try { res = await A.importProfile(JSON.parse(r.result)); } catch (err) { res = { ok: false, error: 'That file could not be read.' }; }
        if (res.ok) { user = res.user; render(); window.showToast && window.showToast('Profile imported.'); } else $('pMsg').textContent = res.error;
      };
      r.readAsText(f);
    });
    var del = $('pDelete'), armed = false;
    if (del) del.addEventListener('click', async function () {
      if (!armed) { armed = true; del.textContent = 'Click again to delete forever'; setTimeout(function () { armed = false; del.textContent = 'Delete account'; }, 4000); return; }
      await A.removeAccount(); location.href = 'index.html';
    });
  }

  function startDraft() {
    var p = user.profile; draft = { avatar: p.avatar || null, bio: p.bio || '', level: p.level || '', experiences: (p.experiences || []).map(function (x) { return Object.assign({}, x); }) };
  }

  (async function () {
    $('profileRoot').innerHTML = '<div class="c-card"><p class="empty">Loading…</p></div>';
    await A.ready; remote = A.mode() === 'remote';
    if (A.mode() === 'offline') { $('profileRoot').innerHTML = '<div class="c-card"><p class="form-msg">Cannot reach the account service. Check your connection and refresh the page.</p></div>'; return; }
    var viewName = params.get('u'); me = await A.current(true); loadConferenceNames();
    if (!viewName && !me) { location.replace('login.html'); return; }
    user = viewName ? await A.get(viewName) : me;
    if (viewName && !user) { $('profileRoot').innerHTML = '<div class="c-card"><p class="empty">No profile named “' + esc(viewName) + '” exists.</p></div>'; return; }
    own = !!(me && user && me.username.toLowerCase() === user.username.toLowerCase());
    editing = own && params.get('edit') === '1';
    if (editing) startDraft();
    render();
  })();
})();
