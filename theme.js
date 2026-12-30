(function () {
  'use strict';
  var KEY = 'moonTheme', FOUND_KEY = 'moonThemesFound', html = document.documentElement, AR = html.lang === 'ar';
  var THEMES = [
    { id: 'violet', g: 'dark', m: 'dark', en: 'Violet night', ar: 'بنفسجي ليلي', bg: '#0b0714', ac: '#8d37e7', meta: '#08050f', sw: ['#0b0714', '#8d37e7'] },
    { id: 'blue', g: 'dark', m: 'dark', en: 'Midnight blue', ar: 'أزرق منتصف الليل', bg: '#060d1a', ac: '#2f8cf0', meta: '#050b16', sw: ['#060d1a', '#2f8cf0'] },
    { id: 'red', g: 'dark', m: 'dark', en: 'Red & black', ar: 'أحمر وأسود', bg: '#120707', ac: '#e5333f', meta: '#0e0505', sw: ['#120707', '#e5333f'] },
    { id: 'green', g: 'dark', m: 'dark', en: 'Emerald & black', ar: 'أخضر وأسود', bg: '#06120c', ac: '#18b86a', meta: '#050f09', sw: ['#06120c', '#18b86a'] },
    { id: 'gold', g: 'dark', m: 'dark', en: 'Gold & black', ar: 'ذهبي وأسود', bg: '#0f0c05', ac: '#e0a62b', meta: '#0b0904', sw: ['#0f0c05', '#e0a62b'] },
    { id: 'mono', g: 'dark', m: 'dark', en: 'Black & white', ar: 'أسود وأبيض', bg: '#000', ac: '#ffffff', meta: '#000000', sw: ['#000000', '#ffffff'] },
    { id: 'lviolet', g: 'light', m: 'light', en: 'White & violet', ar: 'أبيض وبنفسجي', bg: '#f6f2fc', ac: '#7019e8', meta: '#f6f2fc', sw: ['#f6f2fc', '#7019e8'] },
    { id: 'lblue', g: 'light', m: 'light', en: 'Light blue & white', ar: 'أزرق فاتح وأبيض', bg: '#f1f7fd', ac: '#2f8cf0', meta: '#f1f7fd', sw: ['#f1f7fd', '#2f8cf0'] },
    { id: 'lred', g: 'light', m: 'light', en: 'White & red', ar: 'أبيض وأحمر', bg: '#fdf3f3', ac: '#d92b3a', meta: '#fdf3f3', sw: ['#fdf3f3', '#d92b3a'] },
    { id: 'lgreen', g: 'light', m: 'light', en: 'White & green', ar: 'أبيض وأخضر', bg: '#f1faf5', ac: '#14a05c', meta: '#f1faf5', sw: ['#f1faf5', '#14a05c'] },
    { id: 'lmono', g: 'light', m: 'light', en: 'White & black', ar: 'أبيض وأسود', bg: '#ffffff', ac: '#111111', meta: '#ffffff', sw: ['#ffffff', '#111111'] },
    { id: 'christmas', g: 'seasonal', m: 'dark', en: 'Christmas', ar: 'عيد الميلاد', bg: '#0a1a10', ac: '#d42a2a', meta: '#08140d', sw: ['#0a1a10', '#d42a2a', '#ffffff', '#1f8a4c'] },
    { id: 'ramadan', g: 'seasonal', m: 'dark', en: 'Ramadan', ar: 'رمضان', bg: '#0a1330', ac: '#e8b830', meta: '#08102a', sw: ['#0a1330', '#e8b830', '#f2c14e'] },
    { id: 'eid', g: 'seasonal', m: 'light', en: 'Eid', ar: 'العيد', bg: '#faf6e8', ac: '#1f9d63', meta: '#faf6e8', sw: ['#faf6e8', '#1f9d63'] },
    { id: 'morocco', g: 'seasonal', m: 'dark', en: 'Morocco', ar: 'المغرب', bg: '#120809', ac: '#c1272d', meta: '#0e0607', sw: ['#120809', '#c1272d', '#006233'] },
    { id: 'ecology', g: 'partners', m: 'dark', en: 'Ecology', ar: 'البيئة', bg: '#04120a', ac: '#22c55e', meta: '#04120a', sw: ['#04120a', '#22c55e'] },
    /* UwU: bubblegum, hot pink, magenta, lilac, cream. A joke taken seriously. */
    { id: 'uwu', g: 'unhinged', m: 'light', en: 'UwU', ar: 'UwU', bg: '#ffd9ec', ac: '#ff2d95', meta: '#ffd9ec', sw: ['#ffd9ec', '#ff2d95', '#d6006e', '#c9a7ff', '#fff7ec'] },
    /* Camembert: a secret, hidden from the switcher until the easter egg finds it.
       Ivory page, bloomy rind, straw and pale gold, warm cellar brown. */
    { id: 'camembert', g: 'unhinged', m: 'light', en: 'Camembert', ar: 'كامامبير', bg: '#f4efe2', ac: '#96692a', meta: '#f4efe2', secret: true, sw: ['#f2ece4', '#fffdf6', '#d8bf8c', '#c9a34a', '#2e2216'] }
  ];
  var GROUPS = [['dark', 'Dark', 'داكنة'], ['light', 'Light', 'فاتحة'], ['seasonal', 'Seasonal', 'مناسبات'], ['partners', 'Partners', 'شركاء'], ['unhinged', 'Unhinged', 'غير متزنة']];
  function find(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return null; }
  /* A secret theme is not offered until the easter egg unlocks it, and then it stays
     unlocked for that browser. The list is a plain array of ids in localStorage. */
  function found() {
    try { var v = JSON.parse(localStorage.getItem(FOUND_KEY) || '[]'); return Object.prototype.toString.call(v) === '[object Array]' ? v : []; }
    catch (e) { return []; }
  }
  function isFound(t) { return !t.secret || found().indexOf(t.id) > -1; }
  function offered() { return THEMES.filter(isFound); }
  function stored() { try { return localStorage.getItem(KEY) || 'violet'; } catch (e) { return 'violet'; } }
  function resolve(id) {
    if (id === 'auto') return (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'lviolet' : 'violet';
    var t = find(id); return (t && isFound(t)) ? id : 'violet';
  }
  function apply(id) {
    var t = find(resolve(id));
    html.setAttribute('data-theme', t.id); html.setAttribute('data-mode', t.m);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', t.meta);
    return t;
  }
  var current = stored();
  /* A secret theme stored before it was unlocked is not a theme this visitor has,
     so the page falls back to the default rather than showing it. */
  if (current !== 'auto' && resolve(current) !== current) current = 'violet';
  apply(current);

  document.addEventListener('DOMContentLoaded', function () {
    var host = document.querySelector('.header-actions'); if (!host) return;
    var wrap = document.createElement('div'); wrap.className = 'theme-wrap';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'theme-btn'; btn.id = 'themeBtn';
    btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    var panel = document.createElement('div'); panel.className = 'theme-panel'; panel.id = 'themePanel'; panel.hidden = true;
    /* Every option reads as a line of the theme's real colours. Two-tone
       themes become a gradient; a palette with more stops shows them all. */
    function bar(t) {
      var c = (t.sw && t.sw.length > 1) ? t.sw : [t.bg, t.ac];
      var stops = c.map(function (col, i) { return col + ' ' + Math.round(i * 100 / (c.length - 1)) + '%'; });
      return 'background:linear-gradient(90deg,' + stops.join(',') + ')';
    }
    function label(t) { return AR ? t.ar : t.en; }
    function optHtml(id, name, style) { return '<button type="button" class="theme-opt" data-id="' + id + '" aria-pressed="false"><i style="' + style + '"></i><span>' + name + '</span></button>'; }
    var h = '<h4>' + (AR ? 'تلقائي' : 'Automatic') + '</h4><div class="theme-grid">' + optHtml('auto', AR ? 'حسب الجهاز' : 'Match my device', bar({ bg: '#0b0714', ac: '#f6f2fc' })) + '</div>';
    GROUPS.forEach(function (g) {
      var list = offered().filter(function (t) { return t.g === g[0]; });
      if (!list.length) return;
      h += '<h4>' + (AR ? g[2] : g[1]) + '</h4><div class="theme-grid">' + list.map(function (t) { return optHtml(t.id, label(t), bar(t)); }).join('') + '</div>';
    });
    panel.innerHTML = h;
    function refresh() {
      var t = find(resolve(current));
      btn.innerHTML = '<i style="' + bar(t) + '"></i><span>' + (AR ? 'المظهر' : 'Theme') + '</span>';
      btn.setAttribute('aria-label', (AR ? 'المظهر: ' : 'Theme: ') + label(t));
      panel.querySelectorAll('.theme-opt').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.id === current)); });
    }
    function close() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); var open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
    panel.addEventListener('click', function (e) {
      var o = e.target.closest('.theme-opt'); if (!o) return;
      current = o.dataset.id; try { localStorage.setItem(KEY, current); } catch (err) { /* ignore */ }
      apply(current); refresh();
      if (window.showToast) window.showToast((AR ? 'تم تغيير المظهر: ' : 'Theme: ') + (current === 'auto' ? (AR ? 'حسب الجهاز' : 'match my device') : label(find(current))), 1600);
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () { if (current === 'auto') { apply('auto'); refresh(); } }); } catch (e) { /* older browsers */ } }
    wrap.appendChild(btn); wrap.appendChild(panel); host.insertBefore(wrap, host.firstChild); refresh();

    /* Called by the easter egg (egg.js) when a secret theme is found. Unlocking also
       switches to it: finding it is the point, and the switcher undoes it in a click. */
    window.moonTheme = {
      unlock: function (id) {
        var t = find(id); if (!t) return null;
        var l = found(); if (l.indexOf(id) < 0) { l.push(id); try { localStorage.setItem(FOUND_KEY, JSON.stringify(l)); } catch (e) { /* ignore */ } }
        current = id; try { localStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
        apply(id); buildPanel(); refresh();
        return t;
      },
      apply: apply, find: find, label: label
    };
  });

  /* The service worker lives at the site root. A relative 'sw.js' resolved to
     /fr/sw.js on every French page, which does not exist, so the French edition
     never got a cache and never worked offline. Resolve it from the file that
     declares it instead: theme.js sits next to sw.js on every page. */
  var swBase = (document.currentScript && document.currentScript.src) || location.href;

  /* The camembert layer (its stickers and her lines) sits next to this file, so it
     is fetched from the same place on every page, English or French, without a
     script tag on fifty-five pages. It does nothing unless the theme is on. */
  var cmb = document.createElement('script');
  cmb.src = new URL('camembert.js', swBase).href;
  document.head.appendChild(cmb);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(new URL('sw.js', swBase).href).catch(function () {});
    });
  }
})();
