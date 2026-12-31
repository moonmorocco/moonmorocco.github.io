/* MOON accounts.
   - If supabase-config.js has a Project URL and key, accounts and profiles are stored in Supabase (shared, real accounts).
   - If not, the site runs in local demo mode: accounts live in each visitor’s browser only.
   The pages only talk to window.MoonAuth, and every function returns a Promise. */
(function () {
  'use strict';
  var CFG = window.MOON_SUPABASE || {};
  if (CFG.url) CFG.url = String(CFG.url).trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.js';
  var USERS = 'moonUsers.v1', SESS = 'moonSession.v1', HDR = 'moonHeader.v1';
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? { login: 'تسجيل الدخول', me: 'ملفي الشخصي', edit: 'تعديل الملف', out: 'تسجيل الخروج' }
             : { login: 'Log in', me: 'My profile', edit: 'Edit profile', out: 'Log out' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NAME_RE = /^[A-Za-z0-9_]{3,20}$/, EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function validateUsername(u) { return NAME_RE.test(u || '') ? '' : 'Use 3 to 20 letters, numbers or underscores.'; }

  var client = null, MODE = 'local', recoveryCb = null, recoveryPending = /type=recovery/.test(location.hash);
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  var ready = (async function () {
    if (!CFG.url || !CFG.key) return;
    MODE = 'offline';
    try {
      await loadScript(SDK);
      client = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      client.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') { recoveryPending = true; if (recoveryCb) recoveryCb(); } });
      MODE = 'remote';
    } catch (e) { MODE = 'offline'; }
  })();
  var OFFLINE = { ok: false, error: 'Cannot reach the account service. Check your connection and try again.' };

  /* =================== LOCAL DEMO MODE =================== */
  var Local = (function () {
    function all() { try { return JSON.parse(localStorage.getItem(USERS)) || {}; } catch (e) { return {}; } }
    function save(o) { localStorage.setItem(USERS, JSON.stringify(o)); }
    function sess() { try { return localStorage.getItem(SESS); } catch (e) { return null; } }
    function setSess(k) { try { if (k) localStorage.setItem(SESS, k); else localStorage.removeItem(SESS); } catch (e) { /* ignore */ } }
    function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
    function unb64(s) { var d = atob(s), b = new Uint8Array(d.length); for (var i = 0; i < d.length; i++) b[i] = d.charCodeAt(i); return b; }
    async function hashPw(pw, salt) {
      var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
      return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(salt), iterations: 150000, hash: 'SHA-256' }, key, 256));
    }
    var cryptoOk = function () { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); };
    var pub = function (r) { return r ? { username: r.username, created: r.created, profile: r.profile } : null; };
    return {
      current: function () { var k = sess(); return pub(k ? all()[k] : null); },
      get: function (name) { return pub(all()[String(name || '').toLowerCase()]); },
      signup: async function (o) {
        var username = (o.username || '').trim(), e = validateUsername(username); if (e) return { ok: false, error: e };
        if ((o.password || '').length < 8) return { ok: false, error: 'Use a password of at least 8 characters.' };
        if (!cryptoOk()) return { ok: false, error: 'This browser cannot create secure accounts. Open the site over https.' };
        var a = all(), key = username.toLowerCase(); if (a[key]) return { ok: false, error: 'That username is taken on this device.' };
        var salt = b64(crypto.getRandomValues(new Uint8Array(16)));
        a[key] = { username: username, salt: salt, hash: await hashPw(o.password, salt), created: Date.now(), profile: { avatar: null, bio: '', level: '', experiences: [] } };
        try { save(a); } catch (err) { return { ok: false, error: 'Could not save: browser storage is full or blocked.' }; }
        setSess(key); return { ok: true, user: pub(a[key]) };
      },
      login: async function (o) {
        if (!cryptoOk()) return { ok: false, error: 'This browser cannot verify passwords. Open the site over https.' };
        var key = (o.username || '').trim().toLowerCase(), rec = all()[key];
        if (!rec || (await hashPw(o.password || '', rec.salt)) !== rec.hash) return { ok: false, error: 'Wrong username or password.' };
        setSess(key); return { ok: true, user: pub(rec) };
      },
      logout: function () { setSess(null); },
      update: function (patch) {
        var k = sess(), a = all(); if (!k || !a[k]) return { ok: false, error: 'You are not logged in.' };
        a[k].profile = Object.assign({}, a[k].profile, patch);
        try { save(a); } catch (err) { return { ok: false, error: 'Could not save: the photo may be too large for browser storage.' }; }
        return { ok: true, user: pub(a[k]) };
      },
      remove: function () { var k = sess(), a = all(); if (k) { delete a[k]; try { save(a); } catch (e) { /* ignore */ } } setSess(null); }
    };
  })();

  /* =================== SUPABASE MODE =================== */
  var mapExp = function (x) { return { id: x.id, conf: x.conference || '', role: x.role || '', committee: x.committee || '', year: x.year ? String(x.year) : '', award: x.award || '' }; };
  var likeEsc = function (s) { return String(s).replace(/[\\%_]/g, '\\$&'); };
  async function rUserById(id, full) {
    var p = await client.from('profiles').select('*').eq('id', id).maybeSingle();
    if (p.error || !p.data) return null;
    var ex = [];
    if (full) { var r = await client.from('experiences').select('*').eq('user_id', id).order('year', { ascending: false }); ex = (r.data || []).map(mapExp); }
    return { id: id, username: p.data.username, created: Date.parse(p.data.created_at), profile: { avatar: p.data.avatar_url, bio: p.data.bio || '', level: p.data.level || '', experiences: ex } };
  }
  async function rUid() { var s = await client.auth.getSession(); return s.data && s.data.session ? s.data.session.user.id : null; }
  var Remote = {
    current: async function (full) { var id = await rUid(); return id ? rUserById(id, full) : null; },
    get: async function (name) {
      var p = await client.from('profiles').select('id').ilike('username', likeEsc(name)).maybeSingle();
      return p.data ? rUserById(p.data.id, true) : null;
    },
    signup: async function (o) {
      var username = (o.username || '').trim(), e = validateUsername(username); if (e) return { ok: false, error: e };
      if (!EMAIL_RE.test(o.email || '')) return { ok: false, error: 'Enter a valid email address.' };
      if ((o.password || '').length < 8) return { ok: false, error: 'Use a password of at least 8 characters.' };
      var taken = await client.from('profiles').select('id').ilike('username', likeEsc(username)).maybeSingle();
      if (taken.data) return { ok: false, error: 'That username is already taken.' };
      var base = location.origin + location.pathname.replace(/[^/]*$/, '');
      var r = await client.auth.signUp({ email: o.email.trim(), password: o.password, options: { data: { username: username }, emailRedirectTo: base + 'login.html' } });
      if (r.error) return { ok: false, error: /database error/i.test(r.error.message) ? 'That username may already be taken. Try another one.' : r.error.message };
      if (r.data.user && r.data.user.identities && r.data.user.identities.length === 0) return { ok: false, error: 'An account with this email already exists. Try logging in.' };
      if (!r.data.session) return { ok: true, needsConfirm: true };
      return { ok: true, user: await Remote.current(true) };
    },
    login: async function (o) {
      var r = await client.auth.signInWithPassword({ email: (o.email || '').trim(), password: o.password || '' });
      if (r.error) return { ok: false, error: /confirm/i.test(r.error.message) ? 'Please confirm your email first: check your inbox for the link.' : 'Wrong email or password.' };
      return { ok: true, user: await Remote.current(true) };
    },
    logout: async function () { await client.auth.signOut(); },
    update: async function (patch) {
      var uid = await rUid(); if (!uid) return { ok: false, error: 'You are not logged in.' };
      var row = {};
      if ('bio' in patch) row.bio = patch.bio; if ('level' in patch) row.level = patch.level;
      if ('avatar' in patch) {
        var av = patch.avatar;
        if (typeof av === 'string' && av.indexOf('data:') === 0) {
          var blob = await (await fetch(av)).blob(), path = uid + '/avatar.jpg';
          var up = await client.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '3600' });
          if (up.error) return { ok: false, error: 'Photo upload failed: ' + up.error.message };
          av = client.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
        } else if (!av) { await client.storage.from('avatars').remove([uid + '/avatar.jpg']); av = null; }
        row.avatar_url = av;
      }
      if (Object.keys(row).length) { var u = await client.from('profiles').update(row).eq('id', uid); if (u.error) return { ok: false, error: u.error.message }; }
      if (patch.experiences) {
        var rows = patch.experiences.map(function (x) {
          var y = Number(x.year); return { user_id: uid, conference: x.conf, role: x.role || null, committee: x.committee || null, year: y >= 2000 && y <= 2100 ? y : null, award: x.award || null };
        });
        var old = (await client.from('experiences').select('id').eq('user_id', uid)).data || [];
        if (rows.length) { var ins = await client.from('experiences').insert(rows); if (ins.error) return { ok: false, error: 'Could not save experience: ' + ins.error.message }; }
        if (old.length) await client.from('experiences').delete().in('id', old.map(function (o) { return o.id; }));
      }
      return { ok: true, user: await rUserById(uid, true) };
    },
    remove: async function () {
      var uid = await rUid(); if (!uid) return;
      await client.storage.from('avatars').remove([uid + '/avatar.jpg']);
      await client.rpc('delete_my_account'); await client.auth.signOut();
    },
    reset: async function (email) {
      if (!EMAIL_RE.test(email || '')) return { ok: false, error: 'Enter your email address first.' };
      var base = location.origin + location.pathname.replace(/[^/]*$/, '');
      var r = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: base + 'login.html' });
      return r.error ? { ok: false, error: r.error.message } : { ok: true };
    },
    setPassword: async function (pw) {
      if ((pw || '').length < 8) return { ok: false, error: 'Use a password of at least 8 characters.' };
      var r = await client.auth.updateUser({ password: pw }); return r.error ? { ok: false, error: r.error.message } : { ok: true };
    }
  };

  /* =================== public API =================== */
  var impl = function () { return MODE === 'remote' ? Remote : Local; };
  function cacheHdr(u) { try { if (MODE === 'remote') { if (u) localStorage.setItem(HDR, JSON.stringify({ username: u.username, avatar: u.profile.avatar })); else localStorage.removeItem(HDR); } } catch (e) { /* ignore */ } }
  var guard = function (fn) { return async function () { await ready; if (MODE === 'offline') return fn.offline ? fn.offline() : OFFLINE; return fn.apply(null, arguments); }; };

  var MoonAuth = {
    ready: ready, esc: esc, validateUsername: validateUsername,
    mode: function () { return MODE; },
    current: async function (full) { await ready; if (MODE === 'offline') return null; var u = await impl().current(full); cacheHdr(u); return u; },
    get: async function (name) { await ready; if (MODE === 'offline') return null; return impl().get(name); },
    signup: guard(function (o) { return impl().signup(o); }),
    login: guard(function (o) { return impl().login(o); }),
    updateProfile: guard(async function (patch) { var r = await impl().update(patch); if (r.ok) cacheHdr(r.user); return r; }),
    logout: async function () { await ready; if (MODE === 'offline') return; await impl().logout(); cacheHdr(null); },
    removeAccount: async function () { await ready; if (MODE === 'offline') return; await impl().remove(); cacheHdr(null); },
    resetPassword: guard(function (email) { return MODE === 'remote' ? Remote.reset(email) : { ok: false, error: 'Password reset is not available in demo mode.' }; }),
    setPassword: guard(function (pw) { return MODE === 'remote' ? Remote.setPassword(pw) : { ok: false, error: 'Not available in demo mode.' }; }),
    onRecovery: function (cb) { recoveryCb = cb; },
    db: async function () { await ready; return MODE === 'remote' ? client : null; },
    isAdmin: async function () {
      await ready; if (MODE !== 'remote') return false;
      var id = await rUid(); if (!id) return false;
      var r = await client.from('admins').select('user_id').eq('user_id', id).maybeSingle();
      return !!(r.data && r.data.user_id);
    },
    isRecovery: function () { return recoveryPending; },
    importProfile: async function (obj) {
      var u = await MoonAuth.current(); if (!u) return { ok: false, error: 'Log in first.' };
      if (!obj || typeof obj !== 'object' || !obj.profile) return { ok: false, error: 'That file is not a MOON profile export.' };
      var p = obj.profile, patch = { bio: String(p.bio || '').slice(0, 300), level: String(p.level || ''),
        experiences: Array.isArray(p.experiences) ? p.experiences.slice(0, 40).map(function (x, i) { return { id: 'e' + Date.now() + i, conf: String(x.conf || '').slice(0, 80), role: String(x.role || ''), committee: String(x.committee || '').slice(0, 80), year: String(x.year || '').slice(0, 4), award: String(x.award || '').slice(0, 80) }; }).filter(function (x) { return x.conf; }) : [] };
      if (typeof p.avatar === 'string' && p.avatar.indexOf('data:image/') === 0) patch.avatar = p.avatar;
      return MoonAuth.updateProfile(patch);
    },
    avatar: function (user, px) {
      var p = user && user.profile, size = px || 40, init = user ? esc(user.username.charAt(0).toUpperCase()) : '?';
      return '<span class="avatar" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px">' + (p && p.avatar ? '<img src="' + esc(p.avatar) + '" alt="">' : init) + '</span>';
    }
  };
  window.MoonAuth = MoonAuth;

  /* =================== header widget =================== */
  document.addEventListener('DOMContentLoaded', async function () {
    var host = document.querySelector('.header-actions'); if (!host) return;
    var node = host.querySelector('a.button');
    function build(u) {
      var el;
      if (!u) { el = document.createElement('a'); el.className = 'acct-btn'; el.href = 'login.html'; el.textContent = T.login; return el; }
      el = document.createElement('div'); el.className = 'acct-wrap';
      el.innerHTML = '<button type="button" class="acct-btn user" aria-haspopup="true" aria-expanded="false">' + MoonAuth.avatar(u, 28) + '<span>@' + esc(u.username) + '</span></button>' +
        '<div class="acct-menu" hidden><a href="profile.html">' + T.me + '</a><a href="profile.html?edit=1">' + T.edit + '</a><button type="button" class="acct-out">' + T.out + '</button></div>';
      var b = el.querySelector('.acct-btn'), m = el.querySelector('.acct-menu');
      b.addEventListener('click', function (e) { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); });
      document.addEventListener('click', function (e) { if (!el.contains(e.target)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') m.hidden = true; });
      el.querySelector('.acct-out').addEventListener('click', async function () { await MoonAuth.logout(); location.href = 'index.html'; });
      return el;
    }
    function mount(u) { var el = build(u); if (node) node.replaceWith(el); else host.appendChild(el); node = el; }
    var cached = null; try { cached = JSON.parse(localStorage.getItem(HDR)); } catch (e) { /* ignore */ }
    if (CFG.url && cached && cached.username) mount({ username: cached.username, profile: { avatar: cached.avatar } }); else if (!CFG.url) mount(await MoonAuth.current()); else mount(null);
    if (CFG.url) { var u = await MoonAuth.current(); mount(u); }
  });
})();
