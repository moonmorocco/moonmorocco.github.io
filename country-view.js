/* MOON country view.
   One delegation across every committee that has a country view. The page is
   built by build_countries.py (English) and build_fr.py (French) from the same
   data, and this file is the only renderer: it reads the data the page embeds,
   reads the country from ?c=, and draws it. Nothing here holds a position of
   its own, so the two editions cannot drift apart. */
(function () {
  'use strict';
  var holder = document.getElementById('countryData');
  if (!holder) return;

  var data = JSON.parse(holder.textContent);
  var ui = data.ui, committees = data.committees, total = data.total;
  var bySlug = {};
  data.countries.forEach(function (c) { bySlug[c.slug] = c; });

  var title = document.getElementById('cvTitle');
  var lede = document.getElementById('cvLede');
  var crumb = document.getElementById('cvCrumb');
  var facts = document.getElementById('cvFacts');
  var count = document.getElementById('cvCount');
  var list = document.getElementById('cvList');
  var sw = document.getElementById('countrySwitch');
  var allLink = document.getElementById('cvAll');
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] === undefined ? m : vars[k];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function requested() {
    var m = /[?&]c=([^&]*)/.exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }
  function urlFor(slug) {
    return location.pathname + (slug ? '?c=' + encodeURIComponent(slug) : '');
  }
  function joinList(items) {
    if (items.length < 2) return items.join('');
    return items.slice(0, -1).join(', ') + ' ' + ui.and + ' ' + items[items.length - 1];
  }
  function fact(label, value) {
    return '<div class="fact"><small>' + esc(label) + '</small><strong>' + esc(value) + '</strong></div>';
  }
  function topicTitle(ci, n) {
    var found = committees[ci].topics.filter(function (t) { return t[0] === n; })[0];
    return found ? found[1] : '';
  }

  /* [topic number, bloc, stance text, source URL, source label, flag] */
  function entryHtml(e, ci) {
    var flag = e[5] ? '<span class="flag">' + esc(e[5]) + '</span>' : '';
    // The stances themselves are published in English. On the French edition the
    // topic title is French, so the source material is marked as the other
    // language and a screen reader reads it with the right voice.
    var en = data.lang === 'en' ? '' : ' lang="en"';
    return '<article class="stance" data-topic="' + esc(e[0]) + '">' +
      '<div class="stance-head"><h4>' + esc(e[0]) + ' ' + esc(topicTitle(ci, e[0])) + '</h4>' +
      '<span class="bloc"' + en + '>' + esc(e[1]) + '</span></div>' +
      '<div class="stance-body"' + en + '><p>' + esc(e[2]) + '</p>' +
      '<div class="stance-foot"><a class="stance-src" href="' + esc(e[3]) +
      '" target="_blank" rel="noopener">' + esc(e[4]) + ' \u2197</a>' + flag + '</div>' +
      '</div></article>';
  }

  function committeeHtml(c, ci, rec) {
    var got = rec.e[String(ci)];
    var head = '<div class="topic-head"><span class="topic-num">' + pad(ci + 1) + '</span>' +
      '<h3><a href="' + esc(c.stance) + '">' + esc(c.label) + '</a></h3></div>';
    var links = ' <a href="' + esc(c.stance) + '">' +
      fill(ui.committeeLink, { label: esc(c.label) }) + '</a> \u00b7\u00a0<a href="' + esc(c.page) + '">' +
      fill(ui.pageLink, { label: esc(c.label) }) + '</a>';

    if (!got) {
      return '<article class="topic-card country-committee" id="c-' + ci + '">' + head +
        '<p class="detail-empty">' + fill(ui.missingTpl, {
          name: esc(rec.name), label: esc(c.label),
          delegations: rec.delegations[String(ci)]
        }) + links + '</p></article>';
    }

    var gaps = rec.g[String(ci)] || [];
    var gapHtml = gaps.length
      ? '<p class="detail-empty">' + fill(ui.gapsTpl, { name: esc(rec.name), topics: esc(joinList(gaps)) }) +
        '</p>'
      : '';
    return '<article class="topic-card country-committee" id="c-' + ci + '">' + head +
      '<p class="topic-desc">' + fill(ui.metaTpl, {
        topics: c.topics.length, entries: got.length, name: esc(rec.name)
      }) + links + '</p>' +
      '<div class="stances">' + got.map(function (e) { return entryHtml(e, ci); }).join('') + '</div>' +
      gapHtml + '</article>';
  }

  function renderPick(message) {
    crumb.textContent = ui.crumbPick;
    title.innerHTML = ui.pickTitle;
    lede.textContent = ui.pickLede;
    facts.innerHTML = fact(ui.factsCountries, total.countries) +
      fact(ui.factsCommittees, total.committees) +
      fact(ui.factsEntries, total.entries) +
      fact(ui.factsSources, ui.factsOnePerEntry);
    count.textContent = '';
    var links = data.countries.map(function (c) {
      return '<a href="' + esc(urlFor(c.slug)) + '">' + esc(c.name) + '</a>';
    }).join('');
    list.innerHTML = (message ? '<p class="detail-empty">' + esc(message) + '</p>' : '') +
      '<div class="topic-toc country-toc"><span>' + esc(ui.pickList) + '</span>' + links + '</div>' +
      '<p class="detail-empty">' + esc(ui.mpsNote) + '</p>';
    if (allLink) allLink.hidden = true;
    sw.value = '';
  }

  function renderCountry(rec) {
    var covered = Object.keys(rec.e).length;
    var entries = 0;
    Object.keys(rec.e).forEach(function (k) { entries += rec.e[k].length; });

    crumb.textContent = rec.name;
    title.innerHTML = fill(ui.titleTpl, { name: esc(rec.name) });
    lede.textContent = fill(ui.ledeTpl, { name: rec.name, committees: covered, total: total.committees });
    facts.innerHTML = fact(ui.factsCommittees, fill(ui.ofTotal, { n: covered, total: total.committees })) +
      fact(ui.factsEntries, entries) +
      fact(ui.factsSources, ui.factsOnePerEntry) +
      fact(ui.factsMissing, fill(ui.ofTotal, { n: rec.missing.length, total: total.committees }));
    count.textContent = fill(ui.countTpl, { n: entries, c: covered });
    list.innerHTML = committees.map(function (c, ci) {
      return committeeHtml(c, ci, rec);
    }).join('') + '<p class="detail-empty">' + esc(ui.mpsNote) + '</p>';
    if (allLink) { allLink.hidden = false; allLink.href = urlFor(''); }
    sw.value = rec.slug;
  }

  // The switch lists every country the pages cover, once.
  var options = ['<option value="">' + esc(ui.choose) + '</option>'];
  data.countries.forEach(function (c) {
    options.push('<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>');
  });
  sw.innerHTML = options.join('');
  sw.addEventListener('change', function () { location.href = urlFor(sw.value); });

  var wanted = requested();
  if (!wanted) {
    renderPick('');
  } else if (bySlug[wanted]) {
    renderCountry(bySlug[wanted]);
  } else {
    renderPick(ui.notFound);
  }
})();
