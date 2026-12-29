/* MOON side navigation.
   Every page keeps its own header (brand, theme, account) and loads this file.
   The menu is written once, here, so adding a page or renaming a link is a
   single edit that reaches every page at once.
   Desktop: a fixed column on the left, the header starts to its right.
   Small screens: a drawer opened by the header's menu button. */
(function () {
  'use strict';
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? {
    home: 'الرئيسية', calendar: 'تقويم MUN', conferences: 'ملفات المؤتمرات', people: 'الأعضاء',
    academy: 'الأكاديمية', toolkit: 'الأدوات', resources: 'المصادر', articles: 'المقالات', opportunities: 'الفرص',
    community: 'المجتمع', learn: 'التعلّم', more: 'المزيد',
    search: 'ابحث عن مندوب أو رئيس لجنة', close: 'إغلاق القائمة', open: 'فتح القائمة',
    searchBtn: 'بحث عن الأعضاء', login: 'تسجيل الدخول', profile: 'ملفي', nav: 'التنقل الرئيسي'
  } : {
    home: 'Home', calendar: 'MUN Calendar', conferences: 'Conference profiles', people: 'People',
    academy: 'Academy', toolkit: 'Toolkit', resources: 'Resources', articles: 'Articles', opportunities: 'Opportunities',
    community: 'Community', learn: 'Learn', more: 'More',
    search: 'Search delegates & chairs', close: 'Close menu', open: 'Open navigation',
    searchBtn: 'Search people', login: 'Log in', profile: 'My profile', nav: 'Main navigation'
  };

  var GROUPS = [
    { label: T.community, items: [
      { href: 'index.html', label: T.home },
      { href: 'calendar.html', label: T.calendar },
      { href: 'conference.html', label: T.conferences },
      { href: 'people.html', label: T.people }
    ] },
    { label: T.learn, items: [
      { href: 'academy.html', label: T.academy },
      { href: 'toolkit.html', label: T.toolkit },
      { href: 'resources.html', label: T.resources },
      { href: 'articles.html', label: T.articles }
    ] },
    { label: T.more, items: [
      { href: 'opportunities.html', label: T.opportunities }
    ] }
  ];

  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function isActive(href) {
    if (href === 'index.html') return file === '' || file === 'index.html';
    if (href === 'academy.html') return file === 'academy.html' || /^committee-/.test(file) || file === 'unsc-stances.html';
    if (href === 'articles.html') return /^articles?\.html$/.test(file) || file === 'write.html';
    if (href === 'toolkit.html') return file === 'toolkit.html' || file === 'chair.html';
    if (href === 'people.html') return file === 'people.html' || file === 'profile.html' || file === 'login.html';
    if (href === 'conference.html') return file === 'conference.html' || file === 'submit-conference.html';
    return file === href;
  }

  var searchIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><line x1="12.7" y1="12.7" x2="17" y2="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function linksHtml() {
    return GROUPS.map(function (g) {
      return '<div class="side-group"><span class="side-label">' + g.label + '</span>' + g.items.map(function (it) {
        var on = isActive(it.href);
        return '<a href="' + it.href + '"' + (on ? ' aria-current="page"' : '') + '>' + it.label + '</a>';
      }).join('') + '</div>';
    }).join('');
  }

  var aside = document.createElement('aside');
  aside.className = 'side-nav';
  aside.id = 'sideNav';
  aside.setAttribute('aria-label', T.nav);
  aside.innerHTML =
    '<div class="side-top"><a class="side-brand" href="index.html"><strong>MOON</strong><small>' + (AR ? 'MUN المغرب' : 'MUN MOROCCO') + '</small></a>' +
    '<button type="button" class="side-close" id="sideClose" aria-label="' + T.close + '">×</button></div>' +
    '<form class="side-search" role="search" action="people.html" method="get">' + searchIcon +
    '<input type="search" name="q" id="sideSearch" placeholder="' + T.search + '" aria-label="' + T.search + '" autocomplete="off">' +
    '<button type="submit" class="side-search-go" aria-label="' + T.searchBtn + '">↵</button></form>' +
    '<nav class="side-links">' + linksHtml() + '</nav>' +
    '<div class="side-foot"><a href="people.html">' + (AR ? 'دليل الأعضاء' : 'Member directory') + '</a><a href="profile.html">' + T.profile + '</a></div>';

  var scrim = document.createElement('div');
  scrim.className = 'nav-scrim';
  scrim.id = 'navScrim';
  scrim.hidden = true;

  document.body.classList.add('has-side-nav');
  document.body.insertBefore(scrim, document.body.firstChild);
  document.body.insertBefore(aside, document.body.firstChild);

  var header = document.querySelector('.site-header');
  function measure() {
    if (header) document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
  }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', measure);

  /* --- drawer behaviour (small screens) --- */
  var toggle = document.getElementById('menuToggle');
  var closeBtn = document.getElementById('sideClose');
  var search = document.getElementById('sideSearch');

  function setOpen(open) {
    document.body.classList.toggle('nav-open', open);
    scrim.hidden = !open;
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? T.close : T.open);
    }
    if (open && search) setTimeout(function () { search.focus(); }, 60);
    else if (toggle && document.body.classList.contains('nav-open') === false) toggle.blur();
  }
  function isOpen() { return document.body.classList.contains('nav-open'); }

  if (toggle) toggle.addEventListener('click', function () { setOpen(!isOpen()); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
  scrim.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) setOpen(false); });
  aside.querySelectorAll('.side-links a, .side-foot a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
  aside.querySelector('.side-search').addEventListener('submit', function () { setOpen(false); });

  /* --- a search button in the header, for phones where the drawer is closed --- */
  var actions = document.querySelector('.header-actions');
  if (actions && search) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-search-btn';
    btn.id = 'navSearchBtn';
    btn.setAttribute('aria-label', T.searchBtn);
    btn.innerHTML = searchIcon;
    btn.addEventListener('click', function () { setOpen(true); });
    actions.insertBefore(btn, actions.firstChild);
  }
})();
