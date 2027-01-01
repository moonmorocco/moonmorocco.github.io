/* MOON — the languages the site is set up for.

   One table, read by the settings page (settings.html, fr/reglages.html). To
   add an edition: write its pages, add its pairs to fr/fr-nav.js, then set
   `edition: true` here and point `settings` at its own settings page. The row
   on the settings page turns into a link on its own, because the page reads
   this table.

   A language with no edition stays visible and says so. That is the honest
   state, not a placeholder to be filled by a machine translation: a page that
   gets a fee or a registration state wrong is worse than no page at all. */
(function () {
  'use strict';

  var LANGS = [
    { code: 'en', native: 'English', english: 'English', edition: true,  root: '',    settings: 'settings.html' },
    { code: 'fr', native: 'Français', english: 'French', edition: true,  root: 'fr/', settings: 'reglages.html' },
    { code: 'es', native: 'Español', english: 'Spanish', edition: false, root: 'es/', settings: 'ajustes.html' },
    { code: 'de', native: 'Deutsch', english: 'German',  edition: false, root: 'de/', settings: 'einstellungen.html' }
  ];

  function byCode(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return null;
  }

  /* The edition this page belongs to, from <html lang>. A page with no lang,
     or one we do not have a row for, counts as English, which is the edition
     every page exists in. */
  function current() {
    var code = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return byCode(code) ? code : 'en';
  }

  /* True on a page inside a translated edition, where links back to the root
     need one step up. */
  function nested() {
    var p = location.pathname.replace(/^\/+/, '');
    return LANGS.some(function (l) { return l.root && p.indexOf(l.root) === 0; });
  }

  function settingsPath(code) {
    var lang = byCode(code);
    if (!lang) return null;
    return (nested() ? '../' : '') + lang.root + lang.settings;
  }

  /* Where "read in this language" should go: the same page in the other
     edition when that page has a counterpart (fr/fr-nav.js knows the pairs),
     and otherwise that edition's settings page, which says what exists. */
  function target(code) {
    var lang = byCode(code);
    if (!lang) return null;
    if (!lang.edition) return null;
    if (window.MoonI18n && window.MoonI18n.counterpart) {
      var other = window.MoonI18n.counterpart();
      if (other) {
        if (nested()) return other.indexOf('../') === 0 ? other : '../' + other;
        return other;
      }
    }
    return settingsPath(code);
  }

  /* Choosing a language that has no edition says so, in the site's own voice,
     rather than doing nothing. */
  function choose(code) {
    var lang = byCode(code);
    if (!lang) return false;
    if (!lang.edition) {
      var line = lang.native + ' has no edition yet. MOON will not machine-translate it.';
      if (window.showToast) window.showToast(line, 3600);
      return false;
    }
    var href = target(code);
    if (href) location.href = href;
    return true;
  }

  /* Mark the row for the edition being read, so the page and the table can
     never disagree. */
  function mark(root) {
    root = root || document;
    var here = current();
    var rows = root.querySelectorAll('[data-lang]');
    for (var i = 0; i < rows.length; i++) {
      var on = rows[i].getAttribute('data-lang') === here;
      rows[i].classList.toggle('is-current', on);
      if (on) rows[i].setAttribute('aria-current', 'true');
      else rows[i].removeAttribute('aria-current');
    }
  }

  function boot() { mark(document); }

  window.MoonLang = {
    list: LANGS, current: current, byCode: byCode,
    settingsPath: settingsPath, target: target, choose: choose, mark: mark
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
