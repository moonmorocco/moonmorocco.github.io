/* MOON conference profiles.
   Three sources are joined here:
     - conferences-2026-27.json, the static base: every Moroccan conference
       with the state of its dates, fee and registration.
     - `conferences` in Supabase, the calendar rows written by organisers and
       reviewed by the MOON team. A row wins on the fields it holds; the
       static base still supplies the verification state.
     - `experiences`, one row per person per conference (conference name,
       role, committee, year, award), written by profile.html.
   A conference profile is the calendar record (from either layer) plus
   everyone whose experience names it. Names are matched ignoring case,
   spaces and punctuation, because the experience name is free text.
   ?id=<uuid> opens one conference, ?name=<name> opens one by name, and no
   parameter lists every profile. */
(function () {
  'use strict';
  var A = window.MoonAuth, C = window.MoonConferences, $ = function (id) { return document.getElementById(id); };
  if (!$('confRoot') || !C) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  if (A && A.esc) esc = A.esc;
  var params = new URLSearchParams(location.search);
  var wantId = params.get('id') || '', wantName = params.get('name') || '';
  var ROLE_GROUP = { chair: 'Chairs and dais', delegate: 'Delegates', secretariat: 'Other roles', press: 'Other roles', organizer: 'Other roles', crisis: 'Other roles', observer: 'Other roles', other: 'Other roles' };
  var GROUP_ORDER = ['Chairs and dais', 'Delegates', 'Other roles'];
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var registry = {}, baseIndex = {}, checked = null, peopleError = '', lastQuery = '';

  function key(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function roleKey(r) {
    var s = String(r || '').toLowerCase();
    if (!s) return '';
    if (/chair|dais|moderator|president/.test(s)) return 'chair';
    if (/secretariat|secretary/.test(s)) return 'secretariat';
    if (/press|media|journalis/.test(s)) return 'press';
    if (/organi[sz]/.test(s)) return 'organizer';
    if (/crisis|backroom/.test(s)) return 'crisis';
    if (/observ/.test(s)) return 'observer';
    if (/delegat/.test(s)) return 'delegate';
    return 'other';
  }
  function roleName(r) {
    var k = roleKey(r);
    return { chair: 'Chair', secretariat: 'Secretariat', press: 'Press', organizer: 'Organizer', crisis: 'Crisis', observer: 'Observer', delegate: 'Delegate', other: r || 'Participant' }[k] || (r || 'Participant');
  }
  function parse(s) { var p = String(s || '').split('-').map(Number); return new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1)); }
  function daysBetween(c) {
    if (!c.start || !c.end) return 0;
    return Math.round((parse(c.end) - parse(c.start)) / 86400000) + 1;
  }

  function entry(name) {
    var k = key(name);
    if (!registry[k]) registry[k] = { key: k, name: String(name || '').trim(), row: null, base: null, people: [] };
    return registry[k];
  }
  function attachBase(e, name) {
    var b = baseIndex[key(name)];
    if (b && !e.base) { e.base = b; e.name = b.name; }
  }

  /* ---------- loading ---------- */
  /* The static base is rendered first, so a profile page is never empty while
     the account service answers. The database rows and the member list are
     folded in afterwards and the page is routed again. */
  async function load() {
    var base = await C.loadBase();
    checked = base.checked;
    baseIndex = C.indexBase(base.rows);
    base.rows.forEach(function (b) { var e = entry(b.name); e.base = b; });
    route();

    var db = null;
    try { if (A) db = await A.db(); } catch (err) { db = null; }

    if (db) {
      var results = await Promise.all([
        db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description,status').order('start_date', { ascending: true }).limit(1000),
        db.from('profiles').select('id,username,level,avatar_url,experiences(conference,role,committee,year,award)').order('username', { ascending: true }).limit(1000)
      ]);
      var confRes = results[0], profRes = results[1];
      if (!confRes.error && confRes.data) {
        confRes.data.forEach(function (c) {
          if (!c.name) return;
          var e = entry(c.name);
          attachBase(e, c.name);
          e.row = c;
        });
      }
      if (profRes.error) peopleError = profRes.error.message;
      (profRes.data || []).forEach(function (p) {
        (p.experiences || []).forEach(function (x) {
          if (!x || !x.conference) return;
          var e = entry(x.conference);
          attachBase(e, x.conference);
          e.people.push({
            username: p.username, level: p.level || '', avatar: p.avatar_url || null,
            role: x.role || '', group: ROLE_GROUP[roleKey(x.role)] || 'Other roles',
            committee: x.committee || '', year: x.year || '', award: x.award || ''
          });
        });
      });
    }
    route();
  }

  function view(e) { return C.resolve(e.row, e.base); }

  /* ---------- routing ---------- */
  function route() {
    var item = null;
    if (wantId && UUID.test(wantId)) {
      item = Object.keys(registry).map(function (k) { return registry[k]; }).filter(function (e) { return e.row && e.row.id === wantId; })[0] || null;
      if (!item) item = { key: '', name: wantName || 'Conference', row: { id: wantId, name: wantName || 'Conference' }, base: baseIndex[key(wantName)] || null, people: [] };
    } else if (wantName) {
      item = registry[key(wantName)] || { key: key(wantName), name: wantName, row: null, base: baseIndex[key(wantName)] || null, people: [] };
    }
    if (item) renderProfile(item); else renderIndex();
  }

  /* ---------- directory ---------- */
  function renderIndex() {
    var all = Object.keys(registry).map(function (k) { return registry[k]; }).filter(function (e) { return e.row || e.base || e.people.length; });
    var dated = all.filter(function (e) { return view(e).start; });
    var undated = all.filter(function (e) { return !view(e).start; });
    dated.sort(function (a, b) { return String(view(b).start).localeCompare(String(view(a).start)); });
    undated.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var list = dated.concat(undated);

    if (!list.length) {
      $('confRoot').innerHTML = '<div class="people-empty">No conference profiles yet. A profile appears as soon as a conference is on the calendar or a member lists it in their MUN experience.<div class="btn-row"><a class="button button-primary button-small" href="submit-conference.html">Add a conference</a><a class="button button-ghost button-small" href="profile.html">Add my experience</a></div></div>';
      return;
    }

    $('confRoot').innerHTML =
      '<form class="people-filters" role="search" onsubmit="return false"><div class="search-box"><span aria-hidden="true">\u2315</span><input id="cSearch" type="search" placeholder="Search a conference or a city\u2026" aria-label="Search conferences" autocomplete="off"></div></form>' +
      '<p class="people-count" id="cCount">' + list.length + ' conference ' + (list.length === 1 ? 'profile' : 'profiles') + '.</p>' +
      '<div class="conf-grid" id="confGrid">' + list.map(card).join('') + '</div>' +
      '<p class="demo-note">Each card says who confirmed the dates, whether the organisers published a fee, and whether registration is open. Where they published nothing, it says so. <a class="text-link" href="calendar.html">Open the calendar</a>.</p>';

    var input = $('cSearch');
    function filter() {
      var q = input.value.toLowerCase().trim();
      var shown = 0;
      document.querySelectorAll('#confGrid .conf-card').forEach(function (card) {
        var hit = !q || (card.dataset.search || '').indexOf(q) > -1;
        card.hidden = !hit; if (hit) shown++;
      });
      $('cCount').textContent = shown + ' of ' + list.length + ' conference profiles.';
    }
    input.value = lastQuery;
    if (lastQuery) filter();
    input.addEventListener('input', function () { lastQuery = input.value; filter(); });
  }

  function card(e) {
    var v = view(e), people = e.people.length;
    var chairs = e.people.filter(function (p) { return p.group === 'Chairs and dais'; }).length;
    var href = 'conference.html?' + (v.dbId && UUID.test(v.dbId) ? 'id=' + encodeURIComponent(v.dbId) : 'name=' + encodeURIComponent(e.name));
    var when = v.start ? (v.listed ? (v.dates_state === 'held' ? 'Held ' : '') + C.rangeLabel(v.start, v.end) : 'Dates unconfirmed') : 'Dates not listed';
    var place = [v.city, v.venue].filter(Boolean).join(' \u00b7 ');
    var meta = people ? people + (people === 1 ? ' person' : ' people') + (chairs ? ' \u00b7 ' + chairs + ' chair' + (chairs === 1 ? '' : 's') : '') : 'No one listed yet';
    return '<a class="conf-card" href="' + href + '" data-search="' + esc((e.name + ' ' + v.city + ' ' + v.venue).toLowerCase()) + '">' +
      '<h3>' + esc(e.name) + '</h3>' +
      '<p>' + esc(when) + (place ? ' \u00b7 ' + esc(place) : '') + '</p>' +
      (v.base ? '<p>' + esc(C.feeShort(v)) + ' \u00b7 ' + esc(C.regShort(v)) + '</p>' : '') +
      '<div class="conf-card-foot"><span>' + esc(meta) + '</span><b aria-hidden="true">\u2192</b></div></a>';
  }

  /* ---------- one conference ---------- */
  function renderProfile(e) {
    var v = view(e);
    var name = v.name || e.name;
    var people = e.people.slice().sort(function (a, b) {
      var ga = GROUP_ORDER.indexOf(a.group), gb = GROUP_ORDER.indexOf(b.group);
      if (ga !== gb) return ga - gb;
      return String(a.username).localeCompare(String(b.username));
    });
    var chairs = people.filter(function (p) { return p.group === 'Chairs and dais'; });
    var delegates = people.filter(function (p) { return p.group === 'Delegates'; });
    var others = people.filter(function (p) { return p.group === 'Other roles'; });
    var awards = people.filter(function (p) { return p.award; }).length;
    var committees = {};
    people.forEach(function (p) { if (p.committee) committees[p.committee] = (committees[p.committee] || 0) + 1; });
    var commKeys = Object.keys(committees).sort(function (a, b) { return committees[b] - committees[a] || a.localeCompare(b); });
    var maxComm = commKeys.length ? committees[commKeys[0]] : 1;
    var when = v.start && v.listed ? (v.dates_state === 'held' ? 'Held ' : '') + C.rangeLabel(v.start, v.end) : '';
    var place = [v.city, v.venue].filter(Boolean).join(' \u00b7 ');
    var total = v.listed ? daysBetween(v) : 0;

    document.title = name + ' \u2014 MOON MUN Morocco';
    $('confHero').innerHTML = '<div class="eyebrow"><a href="conference.html">CONFERENCE PROFILES</a> \u00b7 ' + esc(name.toUpperCase()) + '</div>' +
      '<h1 class="page-title">' + esc(name) + '</h1>' +
      '<p class="section-lede">' + (when ? esc(when) : (v.start ? 'Dates unconfirmed' : 'Dates not listed')) + (place ? ' \u00b7 ' + esc(place) : '') + (total > 1 ? ' \u00b7 ' + total + ' days' : '') + '</p>';

    var groups = [
      { title: 'Chairs and dais', rows: chairs },
      { title: 'Delegates', rows: delegates },
      { title: 'Other roles', rows: others }
    ].filter(function (g) { return g.rows.length; });

    var rosterHtml = groups.map(function (g) {
      return '<div class="roster-group"><h4>' + esc(g.title) + ' \u00b7 ' + g.rows.length + '</h4><div class="roster-list">' +
        g.rows.map(function (p) {
          return '<a class="roster-row" href="profile.html?u=' + encodeURIComponent(p.username) + '">' +
            (A && A.avatar ? A.avatar({ username: p.username, profile: { avatar: p.avatar } }, 32) : '') +
            '<span class="r-main"><b>@' + esc(p.username) + '</b><small>' + esc(roleName(p.role)) +
            (p.committee ? ' \u00b7 ' + esc(p.committee) : '') + (p.year ? ' \u00b7 ' + esc(p.year) : '') + '</small></span>' +
            (p.award ? '<span class="r-award">' + esc(p.award) + '</span>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('');

    var icsBtn = v.listed && v.start && v.end && v.end >= C.todayIso() ? '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>' : '';
    var siteLink = /^https?:\/\//.test(v.website || '') ? '<a class="button button-ghost button-small" href="' + esc(v.website) + '" target="_blank" rel="noopener noreferrer">' + esc(v.website_label || 'Organiser page') + ' \u2197</a>' : '';
    var badge = !v.listed ? 'Unconfirmed, not on the calendar'
      : (v.dates_state === 'held' ? 'Held, the conference is over'
      : (v.status === 'approved' ? 'On the calendar' : (v.dbId ? (v.status || 'Not on the calendar') : (v.base ? 'On the calendar' : 'From member profiles'))));

    var facts = v.base ?
      ('<div class="c-card"><div class="eyebrow">THE FACTS</div><dl class="detail-facts">' +
        '<div><dt>Dates</dt><dd' + (v.dates_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(C.datesStateLabel(v)) + '</dd></div>' +
        '<div><dt>Fee</dt><dd' + (v.fee && (v.fee.state === 'published' || v.fee.state === 'third-party') ? '' : ' class="muted"') + '>' + esc(C.feeLabel(v)) + '</dd></div>' +
        '<div><dt>Registration</dt><dd' + (v.registration && v.registration.state === 'open' ? '' : ' class="muted"') + '>' + esc(C.regLabel(v)) + '</dd></div>' +
        '<div><dt>Venue</dt><dd' + (v.venue_state === 'confirmed' ? '' : ' class="muted"') + '>' + esc(C.venueLabel(v)) + '</dd></div>' +
        (v.audience ? '<div style="grid-column:1/-1"><dt>Who can attend</dt><dd class="muted">' + esc(v.audience) + '</dd></div>' : '') +
        (v.organizer ? '<div style="grid-column:1/-1"><dt>Organiser</dt><dd class="muted">' + esc(v.organizer) + '</dd></div>' : '') +
      '</dl>' +
      (v.note ? '<p class="c-note">' + esc(v.note) + '</p>' : '') +
      (v.dates_note ? '<p class="c-note">Dates: ' + esc(v.dates_note) + '</p>' : '') +
      (v.fee && v.fee.note ? '<p class="c-note">Fee: ' + esc(v.fee.note) + '</p>' : '') +
      (v.registration && v.registration.note ? '<p class="c-note">Registration: ' + esc(v.registration.note) + '</p>' : '') +
      ((v.sources || []).length ? '<p class="c-note">Sources: ' + v.sources.map(function (s) { return '<a class="text-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a>'; }).join(' \u00b7 ') + '</p>' : '') +
      '<p class="c-note">Checked ' + (checked ? C.shortDate(checked) : 'against the organisers') + '. Where a fee or a date is marked as not published, the organiser has not published it.</p>' +
      '</div>') :
      ('<div class="c-card"><div class="eyebrow">THE FACTS</div><p class="c-note">This profile exists because members listed the conference in their own MUN experience. It has no entry on the calendar yet, so there are no dates, fee or registration to check. <a class="text-link" href="submit-conference.html">Add it to the calendar</a>.</p></div>');

    $('confRoot').innerHTML =
      '<div class="c-card"><div class="prof-top"><h2 style="font-size:26px;letter-spacing:-1px">' + esc(name) + '</h2>' +
        '<span class="mode-badge">' + esc(badge) + '</span></div>' +
        '<p class="prof-since">' + (when ? esc(when) + (place ? ' \u00b7 ' + esc(place) : '') : (place ? esc(place) : 'No dates on the calendar yet')) + '</p>' +
        (v.description && v.listed ? '<p class="prof-bio">' + esc(v.description) + '</p>' : '') +
        '<div class="btn-row">' + icsBtn + (people.length ? '<a class="button button-ghost button-small" href="people.html?conference=' + encodeURIComponent(name) + '">Search the people here</a>' : '') + siteLink +
        '<a class="button button-ghost button-small" href="calendar.html">Open the calendar</a></div></div>' +
      (people.length
        ? '<div class="stat-row conf-stats" style="margin-top:14px"><div><small>PEOPLE</small><strong>' + people.length + '</strong></div><div><small>DELEGATES</small><strong>' + delegates.length + '</strong></div><div><small>CHAIRS / DAIS</small><strong>' + chairs.length + '</strong></div><div><small>AWARDS</small><strong>' + awards + '</strong></div></div>'
        : '') +
      '<div class="conf-body" style="margin-top:14px"><div class="conf-roster">' +
        (rosterHtml || '<div class="people-empty"><strong>No one has listed ' + esc(name) + ' on their profile yet.</strong><br>This roster fills itself: each name here is a MOON member who added the conference to their own MUN experience. If you were in the room, add it and you will appear on this page.' +
          '<div class="btn-row"><a class="button button-primary button-small" href="profile.html?edit=1">Add my MUN experience</a>' + (v.base ? '' : '<a class="button button-ghost button-small" href="submit-conference.html">Put it on the calendar</a>') + '</div>' +
          (peopleError ? ' <span class="c-note">The people list could not load: ' + esc(peopleError) + '</span>' : '') + '</div>') +
      '</div><div class="conf-side">' +
        facts +
        (commKeys.length ? '<div class="c-card"><div class="eyebrow">COMMITTEES</div><div class="committee-bars">' + commKeys.map(function (c) {
          return '<div class="committee-bar"><span>' + esc(c) + '</span><i style="width:' + Math.max(8, Math.round(committees[c] / maxComm * 60)) + 'px"></i><b>' + committees[c] + '</b></div>';
        }).join('') + '</div></div>' : '') +
      '</div></div>';

    var btn = $('icsBtn');
    if (btn) btn.addEventListener('click', function () { downloadIcs(v, name); });
  }

  function downloadIcs(v, name) {
    if (!v.start || !v.end) return;
    var end = parse(v.end); end.setUTCDate(end.getUTCDate() + 1);
    var clean = function (s) { return String(s || '').replace(/[\r\n,;]/g, ' '); };
    var ymd = function (s) { return String(s).replace(/-/g, ''); };
    var nowIso = C.todayIso();
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOON MUN Morocco//Calendar//EN', 'BEGIN:VEVENT',
      'UID:' + clean(v.dbId || key(name)) + '@moon-mun', 'DTSTAMP:' + ymd(nowIso) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(v.start), 'DTEND;VALUE=DATE:' + ymd(C.iso(end)),
      'SUMMARY:' + clean(name) + ' (MUN conference)',
      'LOCATION:' + clean([v.city, v.venue].filter(Boolean).join(', ')), 'END:VEVENT', 'END:VCALENDAR'];
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = String(name).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  load();
})();
