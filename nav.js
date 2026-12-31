/* MOON side navigation.
   Every page keeps its own header (brand, theme, account) and loads this file.
   The menu is written once, here, so adding a page or renaming a link is a
   single edit that reaches every page at once.
   Desktop: a fixed column on the left, the header starts to its right.
   Small screens: a drawer opened by the header’s menu button. */
(function () {
  'use strict';
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? {
    home: 'الرئيسية', conferences: 'المؤتمرات', season: 'موسمي', people: 'الأعضاء',
    academy: 'الأكاديمية', toolkit: 'أوامر الجلسة', resources: 'المصادر',
    community: 'المجتمع', learn: 'التعلّم',
    search: 'ابحث عن مندوب أو رئيس لجنة', close: 'إغلاق القائمة', open: 'فتح القائمة',
    searchBtn: 'بحث عن الأعضاء', login: 'تسجيل الدخول', profile: 'ملفي', nav: 'التنقل الرئيسي'
  } : {
    home: 'Home', conferences: 'Conferences', season: 'My season', people: 'People',
    academy: 'Academy', toolkit: 'Session command', resources: 'Resources',
    community: 'Community', learn: 'Learn',
    search: 'Search delegates & chairs', close: 'Close menu', open: 'Open navigation',
    searchBtn: 'Search people', login: 'Log in', profile: 'My profile', nav: 'Main navigation'
  };

  /* Two groups, and Home standing on its own above them: Home is not a
     community, and a group holding one link is a label doing nothing. The
     Library is inside the Academy, so it is not a link of its own. */
  var GROUPS = [
    { label: null, items: [
      { href: 'index.html', label: T.home }
    ] },
    { label: T.community, items: [
      { href: 'conference.html', label: T.conferences },
      { href: 'season.html', label: T.season },
      { href: 'people.html', label: T.people }
    ] },
    { label: T.learn, items: [
      { href: 'academy.html', label: T.academy },
      { href: 'toolkit.html', label: T.toolkit },
      { href: 'resources.html', label: T.resources }
    ] }
  ];

  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function isActive(href) {
    if (href === 'index.html') return file === '' || file === 'index.html';
    /* The Academy now holds the committee guides, the country positions and
       the Library, so every one of those pages keeps its link lit. */
    if (href === 'academy.html') return file === 'academy.html' || file === 'articles.html' ||
      /^committee-/.test(file) || /-stances\.html$/.test(file) || file === 'country.html';
    if (href === 'toolkit.html') return file === 'toolkit.html' || file === 'chair.html';
    if (href === 'people.html') return file === 'people.html' || file === 'profile.html' || file === 'login.html';
    /* One Conferences page carries the calendar and the profiles. */
    if (href === 'conference.html') return file === 'conference.html' || file === 'calendar.html' || file === 'submit-conference.html';
    return file === href;
  }

  var searchIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><line x1="12.7" y1="12.7" x2="17" y2="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function linksHtml() {
    return GROUPS.map(function (g) {
      return '<div class="side-group">' + (g.label ? '<span class="side-label">' + g.label + '</span>' : '') + g.items.map(function (it) {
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

  /* The strip along the left edge that opens the menu on a desktop, where
     there is a cursor and no drawer button. It is not focusable and not
     announced: keyboard users reach the menu by tabbing into it. */
  var edge = document.createElement('div');
  edge.className = 'nav-edge';
  edge.id = 'navEdge';
  edge.setAttribute('aria-hidden', 'true');

  document.body.classList.add('has-side-nav');
  document.body.insertBefore(scrim, document.body.firstChild);
  document.body.insertBefore(edge, document.body.firstChild);
  document.body.insertBefore(aside, document.body.firstChild);

  /* A skip link, so the menu and header can be stepped over with the keyboard. */
  var main = document.querySelector('main');
  if (main) {
    if (!main.id) main.id = 'main';
    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#' + main.id;
    skip.textContent = AR ? 'تخطَّ إلى المحتوى' : 'Skip to content';
    document.body.insertBefore(skip, document.body.firstChild);
  }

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

  /* The drawer (a small screen) has a scrim behind it. On a desktop the menu
     slides over the page on its own, with no scrim to click away. */
  var drawerQuery = window.matchMedia ? window.matchMedia('(max-width: 980px)') : null;
  function isDrawer() { return drawerQuery ? drawerQuery.matches : window.innerWidth <= 980; }

  function setOpen(open, moveFocus) {
    document.body.classList.toggle('nav-open', open);
    scrim.hidden = !(open && isDrawer());
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? T.close : T.open);
    }
    if (open && moveFocus && search) setTimeout(function () { search.focus(); }, 60);
    else if (!open && toggle && moveFocus) toggle.focus();
  }
  function isOpen() { return document.body.classList.contains('nav-open'); }

  if (toggle) toggle.addEventListener('click', function () { setOpen(!isOpen(), true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false, true); });
  scrim.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) setOpen(false, true); });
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
    btn.addEventListener('click', function () { setOpen(true, true); });
    actions.insertBefore(btn, actions.firstChild);
  }

  /* --- desktop: slide in at the left edge, slide away when the cursor leaves --- */
  var closeTimer = null;
  function openFromEdge() {
    if (isDrawer()) return;
    clearTimeout(closeTimer);
    setOpen(true);
  }
  function closeAfterLeaving() {
    if (isDrawer()) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (!aside.contains(document.activeElement) && !aside.matches(':hover')) setOpen(false);
    }, 140);
  }
  edge.addEventListener('mouseenter', openFromEdge);
  edge.addEventListener('focus', openFromEdge);
  aside.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
  aside.addEventListener('mouseleave', closeAfterLeaving);
  edge.addEventListener('mouseleave', closeAfterLeaving);

  /* Keyboard: tabbing into the menu reveals it, leaving it hides it again. */
  document.addEventListener('focusin', function (e) {
    if (isDrawer()) return;
    if (aside.contains(e.target)) { clearTimeout(closeTimer); setOpen(true); }
    else if (isOpen() && !edge.contains(e.target)) setOpen(false);
  });

  /* A drawer that was open when the window grows past the drawer breakpoint
     must not leave the scrim behind. */
  function onBreakpoint() {
    if (!isDrawer()) scrim.hidden = true;
    else if (!isOpen()) scrim.hidden = true;
    else scrim.hidden = false;
  }
  if (drawerQuery && drawerQuery.addEventListener) drawerQuery.addEventListener('change', onBreakpoint);
  window.addEventListener('resize', onBreakpoint);
})();

/* The two O’s in MOON are eyes. Written here so every page gets them without
   touching its markup; the pupils drift and the letters blink a few times a
   minute, and nothing moves if the visitor asked for reduced motion. */
(function () {
  'use strict';
  var words = document.querySelectorAll('.brand-copy > strong, .side-brand > strong');
  for (var i = 0; i < words.length; i++) {
    var el = words[i];
    if (el.getAttribute('data-moon-eyes') === '1') continue;
    if (el.textContent.replace(/\s+/g, '') !== 'MOON') continue;
    el.setAttribute('data-moon-eyes', '1');
    el.classList.add('moon-word');
    el.innerHTML = 'M<span class="moon-eye">O</span><span class="moon-eye">O</span>N';
  }
})();
