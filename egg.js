/* A small hidden surprise for the founder of MOON.
   Trigger it three ways: press and hold the logo, type "moon", or enter the Konami code.
   EDIT the two lines below to make it yours. */
(function () {
  'use strict';
  var FOUNDER_NAME = '';   // e.g. 'Amina'. Leave empty to show "the Founder".
  var FOUNDER_LINE = '';   // e.g. a motto or a favourite quote. Leave empty to hide.
  var TRAITS = ['Builder of MOON', 'Moroccan MUN community', 'Theme collector', 'Always one more feature'];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var open = false, lastFocus = null;


  var COLORS = { violet: '#8d37e7', blue: '#2f8cf0', red: '#e5333f', green: '#18b86a', gold: '#e0a62b', mono: '#ffffff', lviolet: '#7019e8', lblue: '#2f8cf0', lred: '#d92b3a', lgreen: '#14a05c', lmono: '#111111', christmas: '#d42a2a', ramadan: '#e8b830', eid: '#1f9d63', morocco: '#1b9e55', camembert: '#b98a3c' };
  /* A theme can bring its own confetti instead of the default fall of paper.
     Camembert does: straw, pale gold, rind and ivory, with the two browns to hold
     it down, so the confetti matches the theme it was found in. */
  var PALETTES = { camembert: ['#c9a34a', '#b98a3c', '#f4efe2', '#fffdf6', '#6b4a26', '#8a6a2f'] };
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    c.className = 'egg-confetti'; document.body.appendChild(c);
    var theme = document.documentElement.dataset.theme, base = COLORS[theme] || COLORS.violet;
    var pal = PALETTES[theme] || [base, '#f2c14e', '#ffffff', '#c1272d', '#006233', '#c9b5e8'];
    var ps = []; for (var i = 0; i < 150; i++) ps.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.6, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 17 - 5, s: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: pal[i % pal.length], t: i % 5 });
    var t0 = performance.now();
    (function frame(t) {
      x.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (p.t === 0) { x.font = p.s * 3 + 'px serif'; x.fillText('\u263E', 0, 0); } else if (p.t === 1) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 6.3); x.fill(); } else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        x.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  function close() { var m = $('.egg-modal'); if (m) m.remove(); open = false; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* The hidden theme. theme.js owns the switch and the list; this only asks for it,
     then throws confetti in the colours of the theme it just turned on. */
  function unlockCamembert() {
    if (!window.moonTheme || !window.moonTheme.unlock) return;
    if (!window.moonTheme.unlock('camembert')) return;
    confetti();
    if (window.showToast) window.showToast('Camembert unlocked. It is in your theme menu from now on.', 4600);
  }

  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  function show() {
    if (open) return; open = true; lastFocus = document.activeElement;
    var who = FOUNDER_NAME ? esc(FOUNDER_NAME) + ', Founder of MOON' : 'the Founder of MOON';
    var m = document.createElement('div'); m.className = 'egg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'A hidden motion');
    m.innerHTML = '<div class="egg-card" dir="ltr"><div class="eyebrow"><span class="eyebrow-dot"></span> HIDDEN MOTION · FOUND IT</div>' +
      '<h2>Motion to recognize <span>' + who + '</span></h2>' +
      '<p class="egg-sub">The Chair recognizes the delegate for one minute. Will the delegate yield the floor?</p>' +
      '<p class="egg-ar" dir="rtl" lang="ar">مُون — صُنع بشغف في المغرب</p>' +
      (FOUNDER_LINE ? '<p class="egg-line">“' + esc(FOUNDER_LINE) + '”</p>' : '') +
      '<div class="egg-stats"><div><strong>10</strong><small>COMMITTEE GUIDES</small></div><div><strong>15</strong><small>THEMES</small></div><div><strong>193</strong><small>DELEGATIONS IN THE TOOLKIT</small></div><div><strong>11</strong><small>CONFERENCES TRACKED</small></div></div>' +
      '<div class="art-tags">' + TRAITS.map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="btn-row"><button type="button" class="button button-primary" data-egg="yield">Yield to the community</button><button type="button" class="button button-ghost" data-egg="camembert">Camembert theme</button><button type="button" class="button button-ghost" data-egg="close">Close</button></div>' +
      '<p class="egg-hint">You found it by holding the logo, typing “moon”, or the Konami code.</p></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      var a = e.target.closest('[data-egg]');
      if (e.target === m || (a && a.dataset.egg === 'close')) close();
      else if (a && a.dataset.egg === 'yield') { confetti(); window.showToast && window.showToast('The Chair thanks the Founder. The floor is yielded to the community.', 3600); setTimeout(close, 700); }
      else if (a && a.dataset.egg === 'camembert') { unlockCamembert(); setTimeout(close, 600); }
    });
    document.addEventListener('keydown', onKey, true);
    var b = $('[data-egg=yield]', m); if (b) b.focus();
    try { console.log('%c\u0645\u064F\u0648\u0646 %c MOON \u2014 you found the hidden motion.', 'font:700 18px sans-serif;color:#8d37e7', 'font:12px sans-serif;color:#999'); } catch (e) { /* ignore */ }
  }

  // Trigger 1: type "moon" (not while typing in a field)
  var typed = '', word = '', KON = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a', kbuf = [];
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toUpperCase(); if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
    if (e.key && e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'moon') { typed = ''; show(); }
      word = (word + e.key.toLowerCase()).slice(-9); if (word === 'camembert') { word = ''; unlockCamembert(); }
    }
    kbuf.push(e.key); kbuf = kbuf.slice(-10); if (kbuf.join(',') === KON) { kbuf = []; show(); }
  });
  // Trigger 2: press and hold the logo (works on phones too)
  var timer = null, fired = false;
  document.addEventListener('pointerdown', function (e) {
    var brand = e.target.closest && e.target.closest('.site-header .brand'); if (!brand) return; fired = false;
    timer = setTimeout(function () { fired = true; show(); }, 1200);
  });
  ['pointerup', 'pointerleave', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(timer); }, true); });
  document.addEventListener('click', function (e) { if (fired && e.target.closest && e.target.closest('.brand')) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  document.addEventListener('contextmenu', function (e) { if (fired && e.target.closest && e.target.closest('.brand')) e.preventDefault(); });
})();
