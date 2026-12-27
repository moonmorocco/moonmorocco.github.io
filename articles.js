(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('artRoot')) return;
  var esc = M.esc, all = [], tag = '', q = '', admin = false;
  var date = function (a) { return new Date(a.published_at || a.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };

  function card(a) {
    var rtl = a.lang === 'ar';
    return '<a class="art-card' + (a.published ? '' : ' draft') + '" href="article.html?id=' + encodeURIComponent(a.id) + '"' + (rtl ? ' dir="rtl" lang="ar"' : '') + '>' +
      (a.cover_url ? '<div class="art-cover"><img src="' + esc(a.cover_url) + '" alt="" loading="lazy"></div>' : '<div class="art-cover art-cover-empty"><span>' + esc(a.title.charAt(0)) + '</span></div>') +
      '<div class="art-info"><div class="art-meta">' + (a.published ? '' : '<em class="tag-now">Draft</em> ') + esc(date(a)) + (a.author_name ? ' · ' + esc(a.author_name) : '') + '</div>' +
      '<h3>' + esc(a.title) + '</h3><p>' + esc(a.summary || '') + '</p>' +
      '<div class="art-tags">' + (a.tags || []).slice(0, 4).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></div></a>';
  }
  function draw() {
    var list = all.filter(function (a) {
      var okTag = !tag || (a.tags || []).indexOf(tag) > -1;
      var hay = (a.title + ' ' + (a.summary || '') + ' ' + (a.tags || []).join(' ') + ' ' + (a.author_name || '')).toLowerCase();
      return okTag && (!q || hay.indexOf(q) > -1);
    });
    $('artGrid').innerHTML = list.map(card).join('') || '<p class="empty">' + (all.length ? 'No articles match your search.' : 'No articles yet. Check back soon.') + '</p>';
    var tags = {}; all.forEach(function (a) { (a.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    $('artTags').innerHTML = Object.keys(tags).sort().map(function (t) { return '<button type="button" class="tag-chip' + (t === tag ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
  }

  (async function () {
    var db = await A.db();
    if (!db) { $('artRoot').innerHTML = '<p class="empty">Articles need the shared account service, which is not available right now.</p>'; return; }
    admin = await A.isAdmin();
    if (admin) $('artWrite').hidden = false;
    var r = await db.from('articles').select('id,title,summary,cover_url,tags,lang,author_name,published,published_at,created_at').order('created_at', { ascending: false });
    if (r.error) { $('artRoot').innerHTML = '<p class="form-msg">Could not load articles. If you just set this up, run supabase-articles.sql in Supabase first.</p>'; return; }
    all = r.data || [];
    $('artRoot').innerHTML = '<div class="filter-bar art-filter"><div class="search-box"><span>⌕</span><input id="artSearch" type="search" placeholder="Search articles…" aria-label="Search articles"></div></div><div class="art-tags-row" id="artTags"></div><div class="art-grid" id="artGrid"></div>';
    $('artSearch').addEventListener('input', function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
    $('artTags').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; tag = tag === b.dataset.t ? '' : b.dataset.t; draw(); });
    draw();
  })();
})();
