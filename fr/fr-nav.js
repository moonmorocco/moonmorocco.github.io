/* MOON — navigation française et sélecteur de langue.
   Le pendant de nav.js pour les pages sous /fr/. Il construit le même menu
   latéral, avec ses propres libellés et ses propres liens, et il porte le
   sélecteur de langue. nav.js et les en-têtes des pages anglaises ne sont pas
   modifiés : sur une page anglaise, ce fichier n'ajoute que le sélecteur.

   Ce qu'il expose, pour le jour où le sélecteur entre dans le menu partagé :

     window.MoonI18n.pairs        { 'calendar.html': 'fr/calendrier.html', ... }
     window.MoonI18n.counterpart('fr/calendrier.html')  -> 'calendar.html' (ou null)
     window.MoonI18n.markup()     le lien <a> prêt à insérer, ou ''
     window.MoonI18n.mount(el)    l'insère dans el si la page a un pendant
*/
(function () {
  'use strict';

  /* ---------- les pages qui existent dans les deux langues ----------
     La clé est le chemin anglais depuis la racine du site. Une page absente
     de cette table n'a pas de version française : le sélecteur ne s'affiche
     pas et le menu la marque « EN ». */
  var PAIRS = {
    'index.html': 'fr/index.html',
    'calendar.html': 'fr/calendrier.html',
    'academy.html': 'fr/academie.html',
    'toolkit.html': 'fr/boite-a-outils.html',
    'country.html': 'fr/positions-pays.html',
    'articles.html': 'fr/articles.html',
    'article.html': 'fr/article.html',
    'committee-unsc.html': 'fr/comite-csn.html',
    'committee-mps-en.html': 'fr/comite-spm.html',
    'committee-unga.html': 'fr/comite-agnu.html',
    'committee-unhrc.html': 'fr/comite-cdh.html',
    'committee-who.html': 'fr/comite-oms.html',
    'committee-unwomen.html': 'fr/comite-onu-femmes.html',
    'committee-au.html': 'fr/comite-ua.html',
    'committee-eu.html': 'fr/comite-ue.html',
    'committee-unesco.html': 'fr/comite-unesco.html',
    'committee-unep.html': 'fr/comite-pnue.html'
  };
  var REVERSE = {};
  Object.keys(PAIRS).forEach(function (en) { REVERSE[PAIRS[en]] = en; });

  function currentPath() {
    var p = location.pathname.replace(/^\/+/, '');
    return p === '' ? 'index.html' : p;
  }

  /* Le pendant de la page courante, ou null si elle n'en a pas. */
  function counterpart(path) {
    path = path || currentPath();
    if (REVERSE[path]) return REVERSE[path];          /* page française -> page anglaise */
    if (PAIRS[path]) return PAIRS[path];              /* page anglaise  -> page française */
    return null;
  }

  /* ---------- les articles, qui portent leur identifiant dans l'URL ----------
     Les guides du site sont deux tableaux parallèles : guides.js et
     fr-guides.js ont le même nombre d'entrées, dans le même ordre, mais des
     identifiants différents (« research-a-country-in-one-evening » contre
     « fr-chercher-un-pays »). On les apparie donc par position, jamais par
     identifiant.

     Un article de la communauté vient de Supabase et n'a pas de pendant dans
     l'autre langue : on renvoie alors vers l'index des articles, qui existe
     dans les deux. */
  function positionOf(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return i;
    }
    return -1;
  }

  /* La cible du sélecteur sur une page d'article, avec son ?id= déjà résolu,
     ou l'index des articles si l'article n'a pas de pendant. */
  function articleTarget(here) {
    var toFrench = here.indexOf('fr/') !== 0;
    var id = new URLSearchParams(location.search).get('id');
    var en = window.MOON_GUIDES || [], fr = window.MOON_GUIDES_FR || [];
    var i;
    if (!id) return toFrench ? 'fr/articles.html' : 'articles.html';
    if (toFrench) {
      i = positionOf(en, id);
      if (i >= 0 && fr[i] && fr[i].published !== false) {
        return 'fr/article.html?id=' + encodeURIComponent(fr[i].id);
      }
      return 'fr/articles.html';
    }
    i = positionOf(fr, id);
    if (i >= 0 && en[i] && en[i].published !== false) {
      return 'article.html?id=' + encodeURIComponent(en[i].id);
    }
    /* Un identifiant anglais ouvert depuis la page française : fr-article.js
       affiche le guide anglais tel quel, on le renvoie donc chez lui. */
    if (positionOf(en, id) >= 0) return 'article.html?id=' + encodeURIComponent(id);
    return 'articles.html';
  }

  var globe = '<svg class="lang-globe" viewBox="0 0 20 20" aria-hidden="true" focusable="false">' +
    '<circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<ellipse cx="10" cy="10" rx="3.1" ry="7.2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<line x1="2.8" y1="10" x2="17.2" y2="10" stroke="currentColor" stroke-width="1.4"/></svg>';

  function markup() {
    var here = currentPath();
    /* Les deux pages d'article existent dans les deux langues, mais la cible
       dépend de l'identifiant dans l'URL, donc elles passent par
       articleTarget au lieu de la table PAIRS seule. */
    var isArticle = here === 'article.html' || here === 'fr/article.html';
    var other = isArticle ? articleTarget(here) : counterpart(here);
    if (!other) return '';
    var toFrench = here.indexOf('fr/') !== 0;
    /* Depuis /fr/, les pages anglaises sont un cran au-dessus. */
    var href = toFrench ? other : (here.indexOf('fr/') === 0 ? '../' + other : other);
    var lang = toFrench ? 'fr' : 'en';
    var label = toFrench ? 'Français' : 'English';
    var short = toFrench ? 'FR' : 'EN';
    var say = toFrench ? 'Lire cette page en français' : 'Read this page in English';
    /* Le libellé long, et son raccourci pour les écrans étroits où l'en-tête
       n'a pas la place (fr.css choisit lequel s'affiche). L'aria-label, lui,
       ne change pas : il dit toujours la langue entière. */
    return '<a class="lang-switch" href="' + href + '" hreflang="' + lang + '" lang="' + lang + '" aria-label="' + say + '">' + globe +
      '<span class="lang-label">' + label + '</span><span class="lang-short">' + short + '</span></a>';
  }

  function mount(host) {
    if (!host) return null;
    var html = markup();
    if (!html) return null;
    var tpl = document.createElement('span');
    tpl.innerHTML = html;
    var node = tpl.firstChild;
    host.appendChild(node);
    return node;
  }

  window.MoonI18n = { pairs: PAIRS, counterpart: counterpart, markup: markup, mount: mount };

  /* Un petit toast, pour les pages françaises qui ne chargent pas script.js. */
  window.showToast = window.showToast || function (msg, ms) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.showToast._t);
    window.showToast._t = setTimeout(function () { t.classList.remove('show'); }, ms || 2400);
  };

  /* ---------- le menu français ---------- */
  var FR = document.documentElement.lang === 'fr';
  var T = {
    home: 'Accueil', conferences: 'Conférences', people: 'Annuaire',
    academy: 'Académie', toolkit: 'Commandes de séance', resources: 'Ressources',
    community: 'Communauté', learn: 'Apprendre',
    search: 'Rechercher un délégué ou un président', searchBtn: 'Rechercher dans l\u2019annuaire',
    close: 'Fermer le menu', open: 'Ouvrir le menu', nav: 'Navigation principale',
    directory: 'Annuaire des membres', profile: 'Mon profil', en: 'Cette page est en anglais',
    onlyEnglish: 'L\u2019annuaire des membres est en anglais pour l\u2019instant.'
  };

  /* `en: true` marque une page qui n'existe qu'en anglais. */
  /* Deux groupes, et l'accueil seul au-dessus : l'accueil n'est pas une
     communauté, et un groupe d'un seul lien n'est qu'une étiquette. La
     bibliothèque est dans l'académie, donc elle n'a plus de lien à elle.
     Les conférences ont leur page française, calendrier et liste comprises. */
  var GROUPS = [
    { label: null, items: [
      { href: 'index.html', label: T.home }
    ] },
    { label: T.community, items: [
      { href: 'calendrier.html', label: T.conferences },
      { href: '../people.html', label: T.people, en: true }
    ] },
    { label: T.learn, items: [
      { href: 'academie.html', label: T.academy },
      { href: 'boite-a-outils.html', label: T.toolkit },
      { href: '../resources.html', label: T.resources, en: true }
    ] }
  ];

  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function isActive(href) {
    var name = href.replace('../', '');
    if (name === 'index.html') return file === '' || file === 'index.html';
    /* L'académie porte désormais les guides, les positions par pays et la
       bibliothèque : toutes ces pages gardent leur lien allumé. */
    if (name === 'academie.html') return file === 'academie.html' || file === 'articles.html' ||
      /^comite-/.test(file) || file === 'positions-pays.html';
    if (name === 'boite-a-outils.html') return file === 'boite-a-outils.html';
    if (name === 'people.html') return file === 'people.html' || file === 'profile.html' || file === 'login.html';
    if (name === 'calendrier.html') return file === 'calendrier.html' || file === 'conference.html';
    return file === name;
  }

  var searchIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><line x1="12.7" y1="12.7" x2="17" y2="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function linksHtml() {
    return GROUPS.map(function (g) {
      return '<div class="side-group">' + (g.label ? '<span class="side-label">' + g.label + '</span>' : '') + g.items.map(function (it) {
        var on = isActive(it.href);
        var badge = it.en ? '<span class="nav-en" title="' + T.en + '">EN</span>' : '';
        return '<a href="' + it.href + '"' + (on ? ' aria-current="page"' : '') + (it.en ? ' hreflang="en"' : '') + '>' + it.label + badge + '</a>';
      }).join('') + '</div>';
    }).join('');
  }

  if (FR) {
    var aside = document.createElement('aside');
    aside.className = 'side-nav';
    aside.id = 'sideNav';
    aside.setAttribute('aria-label', T.nav);
    aside.innerHTML =
      '<div class="side-top"><a class="side-brand" href="index.html"><strong>MOON</strong><small>MUN MAROC</small></a>' +
      '<button type="button" class="side-close" id="sideClose" aria-label="' + T.close + '">×</button></div>' +
      '<form class="side-search" role="search" action="../people.html" method="get">' + searchIcon +
      '<input type="search" name="q" id="sideSearch" placeholder="' + T.search + '" aria-label="' + T.search + '" autocomplete="off">' +
      '<button type="submit" class="side-search-go" aria-label="' + T.searchBtn + '">↵</button></form>' +
      '<nav class="side-links">' + linksHtml() + '</nav>' +
      '<div class="side-lang" id="sideLang"></div>' +
      '<div class="side-foot"><a href="../people.html" hreflang="en">' + T.directory + ' <span class="nav-en">EN</span></a><a href="../profile.html" hreflang="en">' + T.profile + ' <span class="nav-en">EN</span></a></div>' +
      '<p class="side-lang-note">' + T.onlyEnglish + '</p>';

    var scrim = document.createElement('div');
    scrim.className = 'nav-scrim';
    scrim.id = 'navScrim';
    scrim.hidden = true;

    var edge = document.createElement('div');
    edge.className = 'nav-edge';
    edge.id = 'navEdge';
    edge.setAttribute('aria-hidden', 'true');

    document.body.classList.add('has-side-nav');
    document.body.insertBefore(scrim, document.body.firstChild);
    document.body.insertBefore(edge, document.body.firstChild);
    document.body.insertBefore(aside, document.body.firstChild);

    var main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'main';
      var skip = document.createElement('a');
      skip.className = 'skip-link';
      skip.href = '#' + main.id;
      skip.textContent = 'Aller au contenu';
      document.body.insertBefore(skip, document.body.firstChild);
    }

    var header = document.querySelector('.site-header');
    function measure() {
      if (header) document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    var toggle = document.getElementById('menuToggle');
    var closeBtn = document.getElementById('sideClose');
    var search = document.getElementById('sideSearch');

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

    document.addEventListener('focusin', function (e) {
      if (isDrawer()) return;
      if (aside.contains(e.target)) { clearTimeout(closeTimer); setOpen(true); }
      else if (isOpen() && !edge.contains(e.target)) setOpen(false);
    });

    function onBreakpoint() {
      if (!isDrawer()) scrim.hidden = true;
      else if (!isOpen()) scrim.hidden = true;
      else scrim.hidden = false;
    }
    if (drawerQuery && drawerQuery.addEventListener) drawerQuery.addEventListener('change', onBreakpoint);
    window.addEventListener('resize', onBreakpoint);

  }

  /* ---------- l'année dans le pied de page ---------- */
  function year() {
    var y = document.getElementById('year');
    if (y && !y.textContent) y.textContent = new Date().getFullYear();
  }

  /* ---------- le sélecteur de langue dans l'en-tête ----------
     Sur une page française, il est ajouté ici. Sur une page anglaise, il
     n'apparaît que si l'appelant le demande (voir MoonI18n.mount) : c'est au
     menu partagé de le poser, et il ne doit pas y en avoir deux. */
  function headerSwitch() {
    var actions = document.querySelector('.header-actions');
    if (!actions || actions.querySelector('.lang-switch')) return;
    var join = actions.querySelector('a.button');
    var html = markup();
    if (!html) return;
    var tpl = document.createElement('span');
    tpl.innerHTML = html;
    var node = tpl.firstChild;
    if (join) actions.insertBefore(node, join); else actions.appendChild(node);
  }

  /* ---------- le sélecteur de thème, en français ----------
     theme.js écrit ses libellés en anglais. Plutôt que de le modifier, on
     retraduit son bouton et son panneau après coup, et on recommence quand
     il se redessine. */
  var THEME_FR = {
    'Theme': 'Thème', 'Automatic': 'Automatique', 'Match my device': 'Suivre mon appareil',
    'Dark': 'Sombres', 'Light': 'Clairs', 'Seasonal': 'Saisons', 'Partners': 'Partenaires',
    'Violet night': 'Nuit violette', 'Midnight blue': 'Bleu de minuit', 'Red & black': 'Rouge et noir',
    'Gold & black': 'Or et noir', 'Black & white': 'Noir et blanc',
    'White & violet': 'Blanc et violet', 'Light blue & white': 'Bleu clair et blanc',
    'White & red': 'Blanc et rouge', 'White & green': 'Blanc et vert', 'White & black': 'Blanc et noir',
    'Christmas': 'Noël', 'Ramadan': 'Ramadan', 'Eid': 'Aïd', 'Morocco': 'Maroc', 'Ecology': 'Écologie',
    'Unhinged': 'Déjantés'
  };
  function frenchTheme() {
    var btn = document.getElementById('themeBtn');
    if (btn) {
      var span = btn.querySelector('span');
      if (span && THEME_FR[span.textContent]) span.textContent = THEME_FR[span.textContent];
      var al = btn.getAttribute('aria-label') || '';
      var cur = al.replace(/^Theme:\s*/, '');
      if (THEME_FR[cur]) btn.setAttribute('aria-label', 'Thème : ' + THEME_FR[cur]);
      else if (al === 'Theme') btn.setAttribute('aria-label', 'Thème');
    }
    var panel = document.getElementById('themePanel');
    if (panel) {
      panel.querySelectorAll('h4, .theme-opt span').forEach(function (n) {
        var t = n.textContent.trim();
        if (THEME_FR[t]) n.textContent = THEME_FR[t];
      });
    }
  }

  function boot() {
    year();
    if (FR) {
      /* Le sélecteur, dans le menu et dans l'en-tête. Il est posé ici, après
         le chargement des scripts : sur une page d'article il lui faut
         guides.js et fr-guides.js pour retrouver le pendant de l'article. */
      mount(document.getElementById('sideLang'));
      frenchTheme();
    }
    headerSwitch();
    if (!FR) return;
    /* theme.js redessine son bouton à chaque changement de thème. */
    var panel = document.getElementById('themePanel');
    if (panel && window.MutationObserver) {
      new MutationObserver(frenchTheme).observe(panel, { childList: true, subtree: true, characterData: true });
    }
    var btn = document.getElementById('themeBtn');
    if (btn && window.MutationObserver) {
      new MutationObserver(frenchTheme).observe(btn, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
