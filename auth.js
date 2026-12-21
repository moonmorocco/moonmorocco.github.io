/* MOON accounts (demo mode): accounts and profiles are stored in this browser only.
   To move to real shared accounts, replace the functions in `Store` with calls to a hosted backend
   (for example Supabase or Firebase). The pages only talk to window.MoonAuth. */
(function () {
  'use strict';
  var USERS = 'moonUsers.v1', SESS = 'moonSession.v1';
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? { login: 'تسجيل الدخول', me: 'ملفي الشخصي', edit: 'تعديل الملف', out: 'تسجيل الخروج', acct: 'الحساب' }
             : { login: 'Log in', me: 'My profile', edit: 'Edit profile', out: 'Log out', acct: 'Account' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- storage layer ---------- */
  var Store = {
    all: function () { try { return JSON.parse(localStorage.getItem(USERS)) || {}; } catch (e) { return {}; } },
    save: function (o) { localStorage.setItem(USERS, JSON.stringify(o)); },
    sess: function () { try { return localStorage.getItem(SESS); } catch (e) { return null; } },
    setSess: function (k) { try { if (k) localStorage.setItem(SESS, k); else localStorage.removeItem(SESS); } catch (e) { /* ignore */ } }
  };

  /* ---------- crypto ---------- */
  function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { var d = atob(s), b = new Uint8Array(d.length); for (var i = 0; i < d.length; i++) b[i] = d.charCodeAt(i); return b; }
  async function hashPw(pw, saltB64) {
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(saltB64), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return b64(bits);
  }
  function cryptoOk() { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); }

  /* ---------- validation ---------- */
  var NAME_RE = /^[A-Za-z0-9_]{3,20}$/;
  function validateUsername(u) {
    if (!NAME_RE.test(u || '')) return 'Use 3 to 20 letters, numbers or underscores.';
    return '';
  }

  /* ---------- API ---------- */
  function publicUser(rec) { return rec ? { username: rec.username, created: rec.created, profile: rec.profile } : null; }
  function current() { var k = Store.sess(); var rec = k ? Store.all()[k] : null; return publicUser(rec); }
  function get(name) { return publicUser(Store.all()[String(name || '').toLowerCase()]); }

  async function signup(username, password) {
    username = (username || '').trim();
    var e = validateUsername(username); if (e) return { ok: false, error: e };
    if ((password || '').length < 8) return { ok: false, error: 'Use a password of at least 8 characters.' };
    if (!cryptoOk()) return { ok: false, error: 'This browser cannot create secure accounts. Open the site over https.' };
    var all = Store.all(), key = username.toLowerCase();
    if (all[key]) return { ok: false, error: 'That username is taken on this device.' };
    var salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    all[key] = { username: username, salt: salt, hash: await hashPw(password, salt), created: Date.now(), profile: { avatar: null, bio: '', level: '', experiences: [] } };
    try { Store.save(all); } catch (err) { return { ok: false, error: 'Could not save: browser storage is full or blocked.' }; }
    Store.setSess(key); return { ok: true, user: publicUser(all[key]) };
  }
  async function login(username, password) {
    if (!cryptoOk()) return { ok: false, error: 'This browser cannot verify passwords. Open the site over https.' };
    var key = (username || '').trim().toLowerCase(), rec = Store.all()[key];
    if (!rec || (await hashPw(password || '', rec.salt)) !== rec.hash) return { ok: false, error: 'Wrong username or password.' };
    Store.setSess(key); return { ok: true, user: publicUser(rec) };
  }
  function logout() { Store.setSess(null); }
  function updateProfile(patch) {
    var k = Store.sess(), all = Store.all(); if (!k || !all[k]) return { ok: false, error: 'You are not logged in.' };
    all[k].profile = Object.assign({}, all[k].profile, patch);
    try { Store.save(all); } catch (err) { return { ok: false, error: 'Could not save: the photo may be too large for browser storage.' }; }
    return { ok: true, user: publicUser(all[k]) };
  }
  function removeAccount() { var k = Store.sess(), all = Store.all(); if (k) { delete all[k]; try { Store.save(all); } catch (e) { /* ignore */ } } Store.setSess(null); }
  function importProfile(obj) {
    var u = current(); if (!u) return { ok: false, error: 'Log in first.' };
    if (!obj || typeof obj !== 'object' || !obj.profile) return { ok: false, error: 'That file is not a MOON profile export.' };
    var p = obj.profile;
    return updateProfile({ avatar: typeof p.avatar === 'string' && p.avatar.indexOf('data:image/') === 0 ? p.avatar : null, bio: String(p.bio || '').slice(0, 300), level: String(p.level || ''),
      experiences: Array.isArray(p.experiences) ? p.experiences.slice(0, 40).map(function (x, i) { return { id: 'e' + Date.now() + i, conf: String(x.conf || '').slice(0, 80), role: String(x.role || ''), committee: String(x.committee || '').slice(0, 80), year: String(x.year || '').slice(0, 4), award: String(x.award || '').slice(0, 80) }; }) : [] });
  }

  function avatar(user, px) {
    var p = user && user.profile, size = px || 40, init = user ? esc(user.username.charAt(0).toUpperCase()) : '?';
    return '<span class="avatar" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px">' + (p && p.avatar ? '<img src="' + esc(p.avatar) + '" alt="">' : init) + '</span>';
  }

  window.MoonAuth = { signup: signup, login: login, logout: logout, current: current, get: get, updateProfile: updateProfile, removeAccount: removeAccount,
    importProfile: importProfile, avatar: avatar, esc: esc, validateUsername: validateUsername };

  /* ---------- header widget ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var host = document.querySelector('.header-actions'); if (!host) return;
    var join = host.querySelector('a.button'), u = current(), el;
    if (!u) {
      el = document.createElement('a'); el.className = 'acct-btn'; el.href = 'login.html'; el.textContent = T.login;
    } else {
      el = document.createElement('div'); el.className = 'acct-wrap';
      el.innerHTML = '<button type="button" class="acct-btn user" aria-haspopup="true" aria-expanded="false">' + avatar(u, 28) + '<span>@' + esc(u.username) + '</span></button>' +
        '<div class="acct-menu" hidden><a href="profile.html">' + T.me + '</a><a href="profile.html?edit=1">' + T.edit + '</a><button type="button" id="acctOut">' + T.out + '</button></div>';
      var b = el.querySelector('.acct-btn'), m = el.querySelector('.acct-menu');
      b.addEventListener('click', function (e) { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); });
      document.addEventListener('click', function (e) { if (!el.contains(e.target)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') m.hidden = true; });
      el.querySelector('#acctOut').addEventListener('click', function () { logout(); location.href = 'index.html'; });
    }
    if (join) join.replaceWith(el); else host.appendChild(el);
  });
})();
