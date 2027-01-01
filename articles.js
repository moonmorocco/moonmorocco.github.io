(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!M || !$('artRoot')) return;
  var esc = M.esc, all = [], tag = '', q = '', admin = false;
  var date = function (a) { return new Date(a.published_at || a.created_at || a.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* The Library ships with the page: the site’s own guides (guides.js) and the
     delegate position papers (papers.js), so the list renders on first paint,
     with no network and no waiting on the articles table. Community articles
     from Supabase are merged in when they arrive. */
  function guideEntry(g) {
    return {
      id: g.id, title: g.title, summary: g.summary || '', body: g.body || '',
      tags: g.tags || [], lang: g.lang || 'en', author_name: g.author_name || 'MOON',
      published: true, published_at: g.published_at || g.date, cover_url: g.cover_url || null,
      built_in: true
    };
  }

  /* A paper keeps the committee facts on the entry, so the card can name the
     committee and the country without opening the text. */
  function paperEntry(p) {
    return {
      id: p.id, kind: 'paper', title: p.title, summary: p.summary || '', body: p.body || '',
      tags: p.tags || [], lang: p.lang || 'en', author_name: p.author_name || '',
      published: true, published_at: p.published_at || p.date, cover_url: null,
      committee: p.committee || '', committee_label: p.committee_label || '',
      country: p.country || '', topic: p.topic || '', delegate: p.delegate || '',
      built_in: true
    };
  }

  function builtIn() {
    var guides = (window.MOON_GUIDES || []).filter(function (g) {
      return g && g.id && g.title && g.published !== false;
    }).map(guideEntry);
    var papers = (window.MOON_PAPERS || []).filter(function (p) {
      return p && p.id && p.title && p.body && p.published !== false;
    }).map(paperEntry);
    /* The papers are the newest thing in the Library, so they lead the list. */
    return papers.concat(guides);
  }

  /* A library says how long a thing takes before you start it. About 200
     words a minute, and never under one: a 0-minute read reads as fake. */
  function minutes(body) {
    var words = String(body || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  function card(a) {
    var rtl = a.lang === 'ar';
    var paper = a.kind === 'paper';
    var meta = paper
      ? '<em class="tag-now">Position paper</em> ' + esc(date(a)) + (a.committee ? ' · ' + esc(a.committee) : '') + (a.country ? ' · ' + esc(a.country) : '')
      : esc(date(a)) + (a.author_name ? ' · ' + esc(a.author_name) : '') + ' \u00b7 ' + minutes(a.body) + ' min read';
    var cover = paper
      ? '<div class="art-cover art-cover-empty paper-cover"><span>' + esc(a.committee || 'MOON') + '</span></div>'
      : (a.cover_url ? '<div class="art-cover"><img src="' + esc(a.cover_url) + '" alt="" loading="lazy"></div>' : '<div class="art-cover art-cover-empty"><span>' + esc(a.title.charAt(0)) + '</span></div>');
    return '<a class="art-card' + (a.published ? '' : ' draft') + (paper ? ' paper' : '') + '" href="article.html?id=' + encodeURIComponent(a.id) + '"' + (rtl ? ' dir="rtl" lang="ar"' : '') + '>' +
      cover +
      '<div class="art-info"><div class="art-meta">' + (a.published ? '' : '<em class="tag-now">Draft</em> ') + meta + '</div>' +
      '<h3>' + esc(a.title) + '</h3><p>' + esc(a.summary || '') + '</p>' +
      '<div class="art-tags">' + (a.tags || []).slice(0, 4).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></div></a>';
  }

  /* Everything a reader might type: the title, the blurb, the tags, and for a
     paper the committee, the country and the delegate as well. */
  function haystack(a) {
    return [a.title, a.summary || '', (a.tags || []).join(' '), a.author_name || '',
      a.committee || '', a.committee_label || '', a.country || '', a.topic || '', a.delegate || ''
    ].join(' ').toLowerCase();
  }

  function draw() {
    var grid = $('artGrid');
    if (!grid) return;
    var list = all.filter(function (a) {
      var okTag = !tag || (a.tags || []).indexOf(tag) > -1;
      return okTag && (!q || haystack(a).indexOf(q) > -1);
    });
    grid.innerHTML = list.map(card).join('') || '<p class="empty">' + (all.length ? 'Nothing in the Library matches your search.' : 'Nothing in the Library yet. Check back soon.') + '</p>';
    var tags = {}; all.forEach(function (a) { (a.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    $('artTags').innerHTML = Object.keys(tags).sort().map(function (t) { return '<button type="button" class="tag-chip' + (t === tag ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
  }

  function note(msg) {
    var n = $('artNote');
    if (!n) return;
    n.textContent = msg || '';
    n.hidden = !msg;
  }

  function shell() {
    $('artRoot').innerHTML =
      '<div class="filter-bar art-filter"><div class="search-box"><svg class="search-ico" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2 14 14"/></svg><input id="artSearch" type="search" placeholder="Search the Library…" aria-label="Search the Library"></div></div>' +
      '<div class="art-tags-row" id="artTags"></div><div class="art-grid" id="artGrid"></div><p class="empty" id="artNote" hidden></p>';
    $('artSearch').addEventListener('input', function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
    $('artTags').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; tag = tag === b.dataset.t ? '' : b.dataset.t; draw(); });
  }

  /* Paint the Library now. Nothing below this line can delay it. */
  all = builtIn();
  shell();
  draw();

  (async function () {
    if (!A) return;
    var db = null;
    try { db = await A.db(); } catch (e) { db = null; }
    if (!db) { if (all.length) note('Community articles could not be loaded right now.'); return; }
    try {
      admin = await A.isAdmin();
      var write = $('artWrite');
      if (admin && write) write.hidden = false;
    } catch (e) { admin = false; }
    var r;
    try {
      r = await db.from('articles').select('id,title,summary,cover_url,tags,lang,author_name,published,published_at,created_at').order('created_at', { ascending: false });
    } catch (e) {
      if (all.length) note('Community articles could not be loaded right now.');
      return;
    }
    if (!r || r.error) { if (all.length) note('Community articles could not be loaded right now.'); return; }
    var community = (r.data || []).filter(function (a) { return a && a.id; });
    var seen = {}; all.forEach(function (a) { seen[a.id] = true; });
    community.forEach(function (a) { if (!seen[a.id]) { all.push(a); seen[a.id] = true; } });
    note('');
    draw();
  })();
})();
