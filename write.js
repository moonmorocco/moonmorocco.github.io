(function () {
  'use strict';
  var A = window.MoonAuth, M = window.MoonMD, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('writeRoot')) return;
  var esc = M.esc, id = new URLSearchParams(location.search).get('id'), db = null, existing = null, cover = null, preview = false;
  var toast = function (m) { window.showToast && window.showToast(m, 2600); };

  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'img' + Date.now() + Math.random().toString(16).slice(2); }
  function resizeToBlob(file, maxW) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) return rej(new Error('Choose an image file.'));
      if (file.size > 12 * 1024 * 1024) return rej(new Error('That image is over 12 MB.'));
      var r = new FileReader(); r.onerror = function () { rej(new Error('Could not read that file.')); };
      r.onload = function () {
        var img = new Image(); img.onerror = function () { rej(new Error('Could not open that image.')); };
        img.onload = function () {
          var s = Math.min(1, maxW / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob(function (b) { b ? res(b) : rej(new Error('Could not process that image.')); }, 'image/jpeg', 0.85);
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  async function upload(file, maxW) {
    var blob = await resizeToBlob(file, maxW), path = uuid() + '.jpg';
    var up = await db.storage.from('article-images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '3600' });
    if (up.error) throw new Error('Upload failed: ' + up.error.message);
    return db.storage.from('article-images').getPublicUrl(path).data.publicUrl;
  }

  function form(a) {
    var langs = [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']].map(function (l) { return '<option value="' + l[0] + '"' + (a.lang === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('');
    return '<div class="c-card write-card"><div class="eyebrow">' + (existing ? 'Edit article' : 'New article') + '</div>' +
      '<label class="c-field">Title<input id="wTitle" maxlength="160" value="' + esc(a.title) + '" placeholder="A clear, specific title"></label>' +
      '<div class="two-inputs"><label class="c-field">Author name<input id="wAuthor" maxlength="60" value="' + esc(a.author_name) + '"></label><label class="c-field">Language<select id="wLang">' + langs + '</select></label></div>' +
      '<label class="c-field">Summary <span class="counter" id="sumCount">' + a.summary.length + '/400</span><textarea id="wSummary" rows="2" maxlength="400" placeholder="One or two sentences shown on the articles page">' + esc(a.summary) + '</textarea></label>' +
      '<label class="c-field">Tags (separate with commas, up to 6)<input id="wTags" value="' + esc((a.tags || []).join(', ')) + '" placeholder="e.g. UNSC, research, tips"></label>' +
      '<div class="c-field">Cover image<div class="cover-edit" id="coverBox"></div></div>' +
      '<div class="c-field"><span>Article text <span class="muted">(Markdown: # heading, **bold**, *italic*, - list, > quote, [link](https://…))</span></span>' +
      '<div class="md-toolbar"><button type="button" data-md="bold"><b>B</b></button><button type="button" data-md="italic"><i>I</i></button><button type="button" data-md="h2">H2</button><button type="button" data-md="h3">H3</button><button type="button" data-md="list">• List</button><button type="button" data-md="quote">❝ Quote</button><button type="button" data-md="link">Link</button><label class="file-btn md-img">Image<input type="file" id="wImg" accept="image/*" hidden></label><button type="button" id="wPrev" class="md-prev">Preview</button></div>' +
      '<textarea id="wBody" rows="18" placeholder="Write your article here…">' + esc(a.body) + '</textarea><div class="art-body preview-box" id="wPreview" hidden></div></div>' +
      '<label class="check-row"><input type="checkbox" id="wPub"' + (a.published ? ' checked' : '') + '> Published (visible to everyone). Untick to keep it as a draft only you can see.</label>' +
      '<p class="form-msg" id="wMsg" role="alert" aria-live="polite"></p>' +
      '<div class="btn-row"><button type="button" class="button button-primary" id="wSave">' + (existing ? 'Save changes' : 'Save article') + '</button><a class="button button-ghost" href="' + (existing ? 'article.html?id=' + encodeURIComponent(id) : 'academy.html#library') + '">Cancel</a></div></div>';
  }
  function drawCover() {
    $('coverBox').innerHTML = (cover ? '<img src="' + esc(cover) + '" alt="">' : '<span class="muted">No cover image</span>') +
      '<div class="btn-row"><label class="button button-ghost button-small file-btn">' + (cover ? 'Replace' : 'Upload') + ' cover<input type="file" id="wCover" accept="image/*" hidden></label>' + (cover ? '<button type="button" class="button button-ghost button-small" id="wCoverRm">Remove</button>' : '') + '</div>';
    $('wCover').addEventListener('change', async function (e) {
      var f = e.target.files[0]; if (!f) return; msg('Uploading cover…', true);
      try { cover = await upload(f, 1400); msg(''); drawCover(); } catch (err) { msg(err.message); }
    });
    if ($('wCoverRm')) $('wCoverRm').addEventListener('click', function () { cover = null; drawCover(); });
  }
  function msg(t, ok) { var m = $('wMsg'); if (m) { m.textContent = t || ''; m.className = 'form-msg' + (ok ? ' ok' : ''); } }
  function wrap(before, after, placeholder) {
    var t = $('wBody'), s = t.selectionStart, e = t.selectionEnd, sel = t.value.slice(s, e) || placeholder;
    t.value = t.value.slice(0, s) + before + sel + after + t.value.slice(e); t.focus(); t.selectionStart = s + before.length; t.selectionEnd = s + before.length + sel.length;
  }
  function linePrefix(prefix) {
    var t = $('wBody'), s = t.selectionStart, start = t.value.lastIndexOf('\n', s - 1) + 1;
    t.value = t.value.slice(0, start) + prefix + t.value.slice(start); t.focus(); t.selectionStart = t.selectionEnd = s + prefix.length;
  }
  function bind() {
    $('wSummary').addEventListener('input', function () { $('sumCount').textContent = $('wSummary').value.length + '/400'; });
    document.querySelector('.md-toolbar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-md]'); if (!b) return; var k = b.dataset.md;
      if (k === 'bold') wrap('**', '**', 'bold text'); else if (k === 'italic') wrap('*', '*', 'italic text');
      else if (k === 'h2') linePrefix('## '); else if (k === 'h3') linePrefix('### ');
      else if (k === 'list') linePrefix('- '); else if (k === 'quote') linePrefix('> ');
      else if (k === 'link') wrap('[', '](https://)', 'link text');
    });
    $('wImg').addEventListener('change', async function (e) {
      var f = e.target.files[0]; if (!f) return; msg('Uploading image…', true);
      try { var url = await upload(f, 1400); wrap('\n![', '](' + url + ')\n', 'describe the image'); msg(''); } catch (err) { msg(err.message); }
    });
    $('wPrev').addEventListener('click', function () {
      preview = !preview; $('wPreview').hidden = !preview; $('wBody').hidden = preview; $('wPrev').textContent = preview ? 'Edit' : 'Preview';
      if (preview) { $('wPreview').setAttribute('dir', $('wLang').value === 'ar' ? 'rtl' : 'ltr'); $('wPreview').innerHTML = M.render($('wBody').value) || '<p class="empty">Nothing to preview yet.</p>'; }
    });
    $('wSave').addEventListener('click', save);
  }
  async function save() {
    var title = $('wTitle').value.trim(), body = $('wBody').value.trim();
    if (!title) { msg('Please add a title.'); return; }
    if (!body) { msg('The article text is empty.'); return; }
    var tags = $('wTags').value.split(',').map(function (t) { return t.trim(); }).filter(Boolean).filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 6);
    var pub = $('wPub').checked, me = await A.current();
    var row = { title: title, summary: $('wSummary').value.trim(), body: body, cover_url: cover, tags: tags, lang: $('wLang').value, author_name: $('wAuthor').value.trim() || null, published: pub,
      published_at: pub ? ((existing && existing.published_at) || new Date().toISOString()) : null };
    var btn = $('wSave'); btn.disabled = true; btn.textContent = 'Saving…'; msg('');
    var r;
    if (existing) r = await db.from('articles').update(row).eq('id', id);
    else { row.author_id = me ? me.id : null; r = await db.from('articles').insert(row).select('id').single(); }
    if (r.error) { msg('Could not save: ' + r.error.message); btn.disabled = false; btn.textContent = existing ? 'Save changes' : 'Save article'; return; }
    location.href = 'article.html?id=' + encodeURIComponent(existing ? id : r.data.id);
  }

  (async function () {
    $('writeRoot').innerHTML = '<div class="c-card"><p class="empty">Loading…</p></div>';
    db = await A.db();
    if (!db) { $('writeRoot').innerHTML = '<div class="c-card"><p class="empty">The article editor needs the shared account service, which is not available right now.</p></div>'; return; }
    var me = await A.current();
    if (!me) { $('writeRoot').innerHTML = '<div class="c-card gate-card"><p class="empty">Log in to write articles.</p><a class="button button-primary button-small" href="login.html">Log in</a></div>'; return; }
    if (!(await A.isAdmin())) { $('writeRoot').innerHTML = '<div class="c-card gate-card"><p class="empty">Only the site admin can write articles. If this is your site, add your account to the <code>admins</code> table (see supabase-articles.sql).</p></div>'; return; }
    var a = { title: '', summary: '', body: '', tags: [], lang: 'en', author_name: me.username, published: true };
    if (id) {
      var r = await db.from('articles').select('*').eq('id', id).maybeSingle();
      if (r.error || !r.data) { $('writeRoot').innerHTML = '<div class="c-card"><p class="empty">That article could not be found.</p></div>'; return; }
      existing = r.data; a = Object.assign({}, a, r.data, { summary: r.data.summary || '', body: r.data.body || '', author_name: r.data.author_name || '' });
    }
    cover = a.cover_url || null;
    $('writeRoot').innerHTML = form(a); drawCover(); bind();
  })();
})();
