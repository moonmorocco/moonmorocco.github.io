(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('authRoot')) return;
  var mode = location.hash === '#signup' ? 'signup' : 'login', remote = false, recovery = false;
  /* Where to go after logging in. A conference page that asked for a claim
     sends the visitor back to itself; anything that is not a plain page on
     this site is ignored. */
  var next = (function () {
    var n = new URLSearchParams(location.search).get('next') || '';
    return /^[a-z0-9._-]+\.html(\?[^#]*)?$/i.test(n) ? n : '';
  })();

  function msg(t, ok) { var m = $('aMsg'); if (!m) return; m.textContent = t || ''; m.className = 'form-msg' + (ok ? ' ok' : ''); }

  function render() {
    var su = mode === 'signup', root = $('authRoot');
    if (recovery) {
      root.innerHTML = '<div class="eyebrow">New password</div><form id="authForm" novalidate><label class="c-field">Choose a new password<input id="aPass" type="password" autocomplete="new-password" placeholder="At least 8 characters"></label><p class="form-msg" id="aMsg" role="alert" aria-live="polite"></p><button type="submit" class="button button-primary full" id="aGo">Save new password</button></form>';
      $('authForm').addEventListener('submit', async function (e) {
        e.preventDefault(); var r = await A.setPassword($('aPass').value);
        if (r.ok) { location.href = 'profile.html'; } else msg(r.error);
      });
      return;
    }
    root.innerHTML =
      '<div class="auth-tabs" role="tablist"><button type="button" role="tab" class="' + (!su ? 'on' : '') + '" data-m="login">Log in</button><button type="button" role="tab" class="' + (su ? 'on' : '') + '" data-m="signup">Create account</button></div>' +
      '<form id="authForm" novalidate autocomplete="on">' +
      (remote ? '<label class="c-field">Email<input id="aEmail" type="email" autocomplete="email" placeholder="you@example.com" required></label>' : '') +
      (su || !remote ? '<label class="c-field">Username<input id="aUser" autocomplete="username" maxlength="20" placeholder="e.g. amina_diplomat" required></label>' : '') +
      '<label class="c-field">Password<input id="aPass" type="password" autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="' + (su ? 'At least 8 characters' : 'Your password') + '" required></label>' +
      (su ? '<label class="c-field">Confirm password<input id="aPass2" type="password" autocomplete="new-password" required></label>' : '') +
      '<p class="form-msg" id="aMsg" role="alert" aria-live="polite"></p>' +
      '<button type="submit" class="button button-primary full" id="aGo">' + (su ? 'Create my account' : 'Log in') + '</button></form>' +
      (remote && !su ? '<p class="c-note"><button type="button" class="link-btn" id="aForgot">Forgot your password?</button></p>' : '') +
      '<p class="c-note">' + (su ? 'After signing up you can add your photo, bio and MUN experience.' : 'New here? Choose “Create account” above.') + '</p>';
    root.querySelectorAll('.auth-tabs button').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.m; history.replaceState(null, '', mode === 'signup' ? '#signup' : '#login'); render(); }); });
    $('authForm').addEventListener('submit', submit);
    var f = $('aEmail') || $('aUser'); if (f) f.focus();
    if ($('aForgot')) $('aForgot').addEventListener('click', async function () {
      var r = await A.resetPassword(($('aEmail').value || '').trim());
      msg(r.ok ? 'If that email has an account, a reset link is on its way.' : r.error, r.ok);
    });
  }

  async function submit(e) {
    e.preventDefault();
    var su = mode === 'signup', btn = $('aGo'), p = $('aPass').value;
    var o = { password: p, email: $('aEmail') ? $('aEmail').value.trim() : '', username: $('aUser') ? $('aUser').value.trim() : '' };
    msg('');
    if ((remote && !o.email) || (!remote && !o.username) || (su && !o.username) || !p) { msg('Please fill in every field.'); return; }
    if (su && p !== $('aPass2').value) { msg('The two passwords do not match.'); return; }
    btn.disabled = true; btn.textContent = 'Please wait…';
    var r = su ? await A.signup(o) : await A.login(o);
    if (!r.ok) { msg(r.error); btn.disabled = false; btn.textContent = su ? 'Create my account' : 'Log in'; return; }
    if (r.needsConfirm) { $('authRoot').innerHTML = '<div class="eyebrow">Check your email</div><p class="prof-bio">We sent a confirmation link to <strong>' + A.esc(o.email) + '</strong>. Click it to activate your account, then come back and log in.</p>'; return; }
    location.href = next || (su ? 'profile.html?edit=1' : 'profile.html');
  }

  (async function () {
    await A.ready; remote = A.mode() === 'remote';
    if (A.mode() === 'offline') { $('authRoot').innerHTML = '<p class="form-msg">Cannot reach the account service. Check your connection and refresh the page.</p>'; return; }
    var banner = $('demoBanner'); if (banner && remote) banner.remove();
    A.onRecovery(function () { recovery = true; render(); });
    if (A.isRecovery()) { recovery = true; render(); return; }
    if (await A.current()) { location.replace(next || 'profile.html'); return; }
    window.addEventListener('hashchange', function () { var m = location.hash === '#signup' ? 'signup' : 'login'; if (m !== mode) { mode = m; render(); } });
    render();
  })();
})();
