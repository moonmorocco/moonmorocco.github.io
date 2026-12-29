(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!M || !$('artView')) return;
  var esc = M.esc, id = new URLSearchParams(location.search).get('id');

  function findBuiltIn(key) {
    var list = window.MOON_GUIDES || [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (g && g.id === key && g.published !== false) return g;
    }
    return null;
  }

  function paint(a, canManage) {
    var rtl = a.lang === 'ar';
    var d = new Date(a.published_at || a.created_at || a.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
    $('artView').innerHTML =
      '<a class="text-link back-link" href="articles.html">← All articles</a>' +
      '<article class="article' + (rtl ? ' rtl' : '') + '"' + (rtl ? ' dir="rtl" lang="ar"' : (a.lang === 'fr' ? ' lang="fr"' : '')) + '>' +
      '<div class="art-meta">' + (a.published ? '' : '<em class="tag-now">Draft</em> ') + esc(d) + (a.author_name ? ' · ' + esc(a.author_name) : '') + ' · ' + M.readMinutes(a.body) + ' min read</div>' +
      '<h1>' + esc(a.title) + '</h1>' + (a.summary ? '<p class="art-lede">' + esc(a.summary) + '</p>' : '') +
      (a.cover_url ? '<img class="art-hero" src="' + esc(a.cover_url) + '" alt="">' : '') +
      '<div class="art-body">' + M.render(a.body) + '</div>' +
      '<div class="art-tags">' + (a.tags || []).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></article>' +
      '<div class="btn-row art-actions"><button type="button" class="button button-ghost button-small" id="artCopy">Copy link</button>' +
      (canManage ? '<a class="button button-primary button-small" href="write.html?id=' + encodeURIComponent(a.id) + '">Edit</a><button type="button" class="button button-ghost button-small" id="artDel">Delete</button>' : '') + '</div>';
    document.title = a.title + ' — MOON MUN Morocco';
    $('artCopy').addEventListener('click', async function () {
      try { await navigator.clipboard.writeText(location.href); window.showToast && window.showToast('Link copied.'); } catch (e) { window.showToast && window.showToast('Copy the address from your browser bar.'); }
    });
    return $('artDel');
  }

  function notFound() {
    $('artView').innerHTML = '<p class="empty">This article could not be found, or it is not published yet. <a class="text-link" href="articles.html">Back to articles</a></p>';
  }

  if (!id) { $('artView').innerHTML = '<p class="empty">No article selected. <a class="text-link" href="articles.html">Back to articles</a></p>'; return; }

  /* The site's own guides are in the page (guides.js), so they render at once,
     offline and before any request. Only unknown ids wait on Supabase. */
  var guide = findBuiltIn(id);
  if (guide) { paint(guide, false); return; }

  (async function () {
    if (!A) { notFound(); return; }
    var db = null;
    try { db = await A.db(); } catch (e) { db = null; }
    if (!db) { notFound(); return; }
    var r;
    try { r = await db.from('articles').select('*').eq('id', id).maybeSingle(); } catch (e) { notFound(); return; }
    if (!r || r.error || !r.data) { notFound(); return; }
    var a = r.data, admin = false;
    try { admin = await A.isAdmin(); } catch (e) { admin = false; }
    var del = paint(a, admin), armed = false;
    if (del) del.addEventListener('click', async function () {
      if (!armed) { armed = true; del.textContent = 'Click again to delete'; setTimeout(function () { armed = false; del.textContent = 'Delete'; }, 4000); return; }
      var x = await db.from('articles').delete().eq('id', a.id);
      if (x.error) { window.showToast && window.showToast('Could not delete: ' + x.error.message); return; }
      location.href = 'articles.html';
    });
  })();
})();
