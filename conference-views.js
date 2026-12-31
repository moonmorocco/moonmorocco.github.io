/* MOON conferences: one page, two ways to see it.
   The calendar and the profiles used to be two pages, and the calendar was the
   way in: a delegate wants the dates first. Both panels are rendered by their
   own script (calendar.js and conference.js); this file only decides which one
   is on screen, and keeps the choice in the URL so a link can open the list.
   A profile (?id= or ?name=) is neither view: conference.js takes over the
   hero for it, and the list panel holds the profile. */
(function () {
  'use strict';
  var hero = document.getElementById('confHero');
  var cal = document.getElementById('viewCalendar');
  var list = document.getElementById('viewList');
  if (!hero || !cal || !list) return;
  var sw = hero.querySelector('.conf-view-switch');
  var params = new URLSearchParams(location.search);
  var profile = !!(params.get('id') || params.get('name'));

  function set(view, remember) {
    var isCal = view === 'calendar';
    cal.hidden = profile ? true : !isCal;
    list.hidden = profile ? false : isCal;
    if (sw) {
      sw.querySelectorAll('button[data-view]').forEach(function (b) {
        var on = b.dataset.view === view;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (remember && !profile) {
      var u = new URL(location.href);
      if (isCal) u.searchParams.delete('view'); else u.searchParams.set('view', 'list');
      u.hash = '';
      try { history.replaceState(null, '', u.toString()); } catch (e) { /* file:// in a local check */ }
    }
  }

  if (sw) sw.hidden = profile;
  set(profile ? 'list' : (params.get('view') === 'list' ? 'list' : 'calendar'), false);
  if (location.hash === '#list') set('list', true);
  if (sw) {
    sw.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-view]');
      if (!b) return;
      set(b.dataset.view, true);
      window.scrollTo({ top: hero.offsetTop, behavior: 'auto' });
    });
  }
})();
