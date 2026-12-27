(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('artView')) return;
  var esc = M.esc, id = new URLSearchParams(location.search).get('id');

  (async function () {
    if (!id) { $('artView').innerHTML = '<p class="empty">No article selected. <a class="text-link" href="articles.html">Back to articles</a></p>'; return; }
    var db = await A.db();
    if (!db) { $('artView').innerHTML = '<p class="empty">Articles need the shared account service, which is not available right now.</p>'; return; }
    var r = await db.from('articles').select('*').eq('id', id).maybeSingle();
    if (r.error || !r.data) { $('artView').innerHTML = '<p class="empty">This article could not be found, or it is not published yet. <a class="text-link" href="articles.html">Back to articles</a></p>'; return; }
    var a = r.data, admin = await A.isAdmin(), rtl = a.lang === 'ar';
    document.title = a.title + ' — MOON MUN Morocco';
    var d = new Date(a.published_at || a.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
    $('artView').innerHTML =
      '<a class="text-link back-link" href="articles.html">← All articles</a>' +
      '<article class="article' + (rtl ? ' rtl' : '') + '"' + (rtl ? ' dir="rtl" lang="ar"' : (a.lang === 'fr' ? ' lang="fr"' : '')) + '>' +
      '<div class="art-meta">' + (a.published ? '' : '<em class="tag-now">Draft</em> ') + esc(d) + (a.author_name ? ' · ' + esc(a.author_name) : '') + ' · ' + M.readMinutes(a.body) + ' min read</div>' +
      '<h1>' + esc(a.title) + '</h1>' + (a.summary ? '<p class="art-lede">' + esc(a.summary) + '</p>' : '') +
      (a.cover_url ? '<img class="art-hero" src="' + esc(a.cover_url) + '" alt="">' : '') +
      '<div class="art-body">' + M.render(a.body) + '</div>' +
      '<div class="art-tags">' + (a.tags || []).map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div></article>' +
      '<div class="btn-row art-actions"><button type="button" class="button button-ghost button-small" id="artCopy">Copy link</button>' +
      (admin ? '<a class="button button-primary button-small" href="write.html?id=' + encodeURIComponent(a.id) + '">Edit</a><button type="button" class="button button-ghost button-small" id="artDel">Delete</button>' : '') + '</div>';
    $('artCopy').addEventListener('click', async function () {
      try { await navigator.clipboard.writeText(location.href); window.showToast && window.showToast('Link copied.'); } catch (e) { window.showToast && window.showToast('Copy the address from your browser bar.'); }
    });
    var del = $('artDel'), armed = false;
    if (del) del.addEventListener('click', async function () {
      if (!armed) { armed = true; del.textContent = 'Click again to delete'; setTimeout(function () { armed = false; del.textContent = 'Delete'; }, 4000); return; }
      var x = await db.from('articles').delete().eq('id', a.id);
      if (x.error) { window.showToast && window.showToast('Could not delete: ' + x.error.message); return; }
      location.href = 'articles.html';
    });
  })();
})();
