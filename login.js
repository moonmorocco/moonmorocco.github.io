(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('authRoot')) return;
  if (A.current()) { location.replace('profile.html'); return; }
  var mode = location.hash === '#signup' ? 'signup' : 'login';

  function render() {
    var su = mode === 'signup';
    $('authRoot').innerHTML =
      '<div class="auth-tabs" role="tablist"><button type="button" role="tab" class="' + (!su ? 'on' : '') + '" data-m="login">Log in</button><button type="button" role="tab" class="' + (su ? 'on' : '') + '" data-m="signup">Create account</button></div>' +
      '<form id="authForm" novalidate autocomplete="on">' +
      '<label class="c-field">Username<input id="aUser" name="username" autocomplete="username" maxlength="20" placeholder="e.g. amina_diplomat" required></label>' +
      '<label class="c-field">Password<input id="aPass" name="password" type="password" autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="' + (su ? 'At least 8 characters' : 'Your password') + '" required></label>' +
      (su ? '<label class="c-field">Confirm password<input id="aPass2" type="password" autocomplete="new-password" required></label>' : '') +
      '<p class="form-msg" id="aMsg" role="alert" aria-live="polite"></p>' +
      '<button type="submit" class="button button-primary full" id="aGo">' + (su ? 'Create my account' : 'Log in') + '</button></form>' +
      '<p class="c-note">' + (su ? 'After signing up you can add your photo, bio and MUN experience.' : 'New here? Choose “Create account” above.') + '</p>';
    $('authRoot').querySelectorAll('.auth-tabs button').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.m; history.replaceState(null, '', mode === 'signup' ? '#signup' : '#login'); render(); }); });
    $('authForm').addEventListener('submit', submit);
    $('aUser').focus();
  }

  async function submit(e) {
    e.preventDefault();
    var su = mode === 'signup', u = $('aUser').value.trim(), p = $('aPass').value, msg = $('aMsg'), btn = $('aGo');
    msg.textContent = '';
    if (!u || !p) { msg.textContent = 'Enter a username and a password.'; return; }
    if (su && p !== $('aPass2').value) { msg.textContent = 'The two passwords do not match.'; return; }
    btn.disabled = true; btn.textContent = 'Please wait…';
    var r = su ? await A.signup(u, p) : await A.login(u, p);
    if (!r.ok) { msg.textContent = r.error; btn.disabled = false; btn.textContent = su ? 'Create my account' : 'Log in'; return; }
    location.href = su ? 'profile.html?edit=1' : 'profile.html';
  }
  window.addEventListener('hashchange', function () { var m = location.hash === '#signup' ? 'signup' : 'login'; if (m !== mode) { mode = m; render(); } });
  render();
})();
