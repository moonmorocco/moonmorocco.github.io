/* MOON — les conférences, une page et deux vues.
   Le calendrier et les fiches étaient deux pages ; le calendrier était
   l'entrée, parce qu'un délégué cherche d'abord les dates. Les deux panneaux
   sont écrits par leurs propres scripts (fr-calendrier.js et fr-conf-list.js) ;
   celui-ci décide seulement lequel est à l'écran, et garde le choix dans
   l'URL pour qu'un lien puisse ouvrir la liste. */
(function () {
  'use strict';
  var hero = document.getElementById('confHero');
  var cal = document.getElementById('viewCalendar');
  var list = document.getElementById('viewList');
  if (!hero || !cal || !list) return;
  var sw = hero.querySelector('.conf-view-switch');
  var params = new URLSearchParams(location.search);

  function set(view, remember) {
    var isCal = view === 'calendar';
    cal.hidden = !isCal;
    list.hidden = isCal;
    if (sw) {
      sw.querySelectorAll('button[data-view]').forEach(function (b) {
        var on = b.dataset.view === view;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (remember) {
      var u = new URL(location.href);
      if (isCal) u.searchParams.delete('view'); else u.searchParams.set('view', 'list');
      u.hash = '';
      try { history.replaceState(null, '', u.toString()); } catch (e) { /* vérification locale */ }
    }
  }

  set(params.get('view') === 'list' ? 'list' : 'calendar', false);
  if (location.hash === '#liste' || location.hash === '#list') set('list', true);
  if (sw) {
    sw.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-view]');
      if (!b) return;
      set(b.dataset.view, true);
      window.scrollTo({ top: hero.offsetTop, behavior: 'auto' });
    });
  }
})();
