(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!M || !$('artRoot')) return;
  var esc = M.esc, all = [], tag = '', q = '', admin = false;
  var date = function (a) { return new Date(a.published_at || a.created_at || a.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* The site's own guides ship with the page (guides.js), so the list renders on
     first paint, with no network and no waiting on the articles table. Community
     articles from Supabase are merged in when they arrive. */
  function builtIn() {
    return (window.MOON_GUIDES || []).filter(function (g) {
      return g && g.id && g.title && g.published !== false;
    }).map(function (g) {
      return {
        id: g.id, title: g.title, summary: g.summary || '', body: g.body || '',
        tags: g.tags || [], lang: g.lang || 'en', author_name: g.author_name || 'MOON',
        published: true, published_at: g.published_at || g.date, cover_url: g.cover_url || null,
        built_in: true
      };
    });
  }

  function card(a) {
    var rtl = a.lang === 'ar';
    return '<a class="art-card' + (a.published ? '' : ' draft') + '" href="article.html?id=' + encodeURIComponent(a.id) + '"' + (rtl ? ' dir="rtl" lang="ar"' : '') + '>' +
      (a.cover_url ? '<div class="art-cover"><img src="' + esc(a.cover_url) + '" alt="" loading="lazy"></div>' : '<div class="art-cover art-cover-empty"><span>' + esc(a.title.charAt(0)) + '</span></div>') +
      '<div class="art-info"><div class="art-meta">' + (a.published ? '' : '<em class="tag-now">Draft</em> ') + esc(date(a)) + (a.author_name ? ' · ' + esc(a.author_name) : '') + '</div>' +
      '<h3>' + esc(a.title) + '</h3><p>' + esc(a.summary || '') + '</p>' +
      '<div class="art-tags">' + (a.tags || []).slice(0, 4).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></div></a>';
  }

  function draw() {
    var grid = $('artGrid');
    if (!grid) return;
    var list = all.filter(function (a) {
      var okTag = !tag || (a.tags || []).indexOf(tag) > -1;
      var hay = (a.title + ' ' + (a.summary || '') + ' ' + (a.tags || []).join(' ') + ' ' + (a.author_name || '')).toLowerCase();
      return okTag && (!q || hay.indexOf(q) > -1);
    });
    grid.innerHTML = list.map(card).join('') || '<p class="empty">' + (all.length ? 'No articles match your search.' : 'No articles yet. Check back soon.') + '</p>';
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
      '<div class="filter-bar art-filter"><div class="search-box"><span>⌕</span><input id="artSearch" type="search" placeholder="Search articles…" aria-label="Search articles"></div></div>' +
      '<div class="art-tags-row" id="artTags"></div><div class="art-grid" id="artGrid"></div><p class="empty" id="artNote" hidden></p>';
    $('artSearch').addEventListener('input', function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
    $('artTags').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; tag = tag === b.dataset.t ? '' : b.dataset.t; draw(); });
  }

  /* Paint the guides now. Nothing below this line can delay them. */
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
