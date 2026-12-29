/* MOON conference profiles.
   Two sources are joined here, both already in Supabase:
     - `conferences` holds the calendar record (name, start_date, end_date,
       city, venue, website, description, status). It is written by
       submit-conference.html and reviewed in review-conferences.html.
     - `experiences` holds one row per person per conference (conference name,
       role, committee, year, award), written by profile.html.
   A conference profile is the calendar row (when there is one) plus everyone
   whose experience names it. Names are matched ignoring case, spaces and
   punctuation, because the experience name is free text.
   ?id=<uuid> opens one conference, ?name=<name> opens a conference known only
   from experiences, and no parameter lists every profile. */
(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('confRoot')) return;
  var esc = A.esc, params = new URLSearchParams(location.search);
  var wantId = params.get('id') || '', wantName = params.get('name') || '';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var ROLE_GROUP = { chair: 'Chairs and dais', delegate: 'Delegates', secretariat: 'Other roles', press: 'Other roles', organizer: 'Other roles', crisis: 'Other roles', observer: 'Other roles', other: 'Other roles' };
  var GROUP_ORDER = ['Chairs and dais', 'Delegates', 'Other roles'];
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var registry = {}, ready = false;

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
  function parse(s) { var p = String(s || '').split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dayLabel(s) { var d = parse(s); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); }
  function startOf(c) { return c.start || c.start_date || ''; }
  function endOf(c) { return c.end || c.end_date || ''; }
  function rangeLabel(c) {
    var s = startOf(c), e = endOf(c);
    if (!s || !e) return '';
    var a = parse(s), b = parse(e);
    if (a.getTime() === b.getTime()) return dayLabel(s);
    var sameMonth = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear();
    return sameMonth
      ? DAYS[a.getUTCDay()] + ' ' + a.getUTCDate() + ' – ' + DAYS[b.getUTCDay()] + ' ' + b.getUTCDate() + ' ' + MONTHS[b.getUTCMonth()].slice(0, 3) + ' ' + b.getUTCFullYear()
      : dayLabel(s) + ' – ' + dayLabel(e);
  }
  function daysBetween(c) {
    var s = startOf(c), e = endOf(c);
    if (!s || !e) return 0;
    return Math.round((parse(e) - parse(s)) / 86400000) + 1;
  }
  function nowIso() { var n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); }

  function entry(name) {
    var k = key(name);
    if (!registry[k]) registry[k] = { key: k, name: String(name || '').trim(), row: null, people: [] };
    return registry[k];
  }

  /* ---------- loading ---------- */
  async function load() {
    await A.ready;
    if (A.mode() === 'offline') { fail('The conference profiles need the shared account service, which is not reachable right now. Check your connection and refresh.'); return; }
    var db = await A.db();
    if (!db) { fail('Conference profiles read from the shared account service, which is not configured on this copy of the site, so there is nothing to show yet.'); return; }

    var results = await Promise.all([
      db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description,status').order('start_date', { ascending: true }).limit(1000),
      db.from('profiles').select('id,username,level,avatar_url,experiences(conference,role,committee,year,award)').order('username', { ascending: true }).limit(1000)
    ]);
    var confRes = results[0], profRes = results[1];

    if (!confRes.error && confRes.data) {
      confRes.data.forEach(function (c) {
        if (!c.name) return;
        var e = entry(c.name);
        e.row = c;
        e.name = c.name;
      });
    }
    if (profRes.error) { fail('The conference profiles could not load: ' + esc(profRes.error.message)); return; }
    (profRes.data || []).forEach(function (p) {
      (p.experiences || []).forEach(function (x) {
        if (!x || !x.conference) return;
        var e = entry(x.conference);
        e.people.push({
          username: p.username, level: p.level || '', avatar: p.avatar_url || null,
          role: x.role || '', group: ROLE_GROUP[roleKey(x.role)] || 'Other roles',
          committee: x.committee || '', year: x.year || '', award: x.award || ''
        });
      });
    });
    ready = true;
    route();
  }

  function fail(msg) { $('confRoot').innerHTML = '<div class="people-empty">' + msg + '</div>'; }

  /* ---------- routing ---------- */
  function route() {
    var item = null;
    if (wantId && UUID.test(wantId)) {
      var byId = Object.keys(registry).map(function (k) { return registry[k]; }).filter(function (e) { return e.row && e.row.id === wantId; })[0];
      item = byId || null;
      if (!item) {
        // The row may exist but be pending, or may have no experiences yet.
        item = { key: '', name: wantName || 'Conference', row: { id: wantId, name: wantName || 'Conference' }, people: [] };
      }
    } else if (wantName) {
      item = registry[key(wantName)] || { key: key(wantName), name: wantName, row: null, people: [] };
    }
    if (item) renderProfile(item); else renderIndex();
  }

  /* ---------- directory ---------- */
  function renderIndex() {
    var all = Object.keys(registry).map(function (k) { return registry[k]; }).filter(function (e) { return e.row || e.people.length; });
    var dated = all.filter(function (e) { return e.row && e.row.start_date; });
    var undated = all.filter(function (e) { return !(e.row && e.row.start_date); });
    dated.sort(function (a, b) { return String(b.row.start_date).localeCompare(String(a.row.start_date)); });
    undated.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var list = dated.concat(undated);

    if (!list.length) {
      $('confRoot').innerHTML = '<div class="people-empty">No conference profiles yet. A profile appears as soon as a conference is on the calendar or a member lists it in their MUN experience.<div class="btn-row"><a class="button button-primary button-small" href="submit-conference.html">Add a conference</a><a class="button button-ghost button-small" href="profile.html">Add my experience</a></div></div>';
      return;
    }

    $('confRoot').innerHTML =
      '<form class="people-filters" role="search" onsubmit="return false"><div class="search-box"><span aria-hidden="true">⌕</span><input id="cSearch" type="search" placeholder="Search a conference or a city…" aria-label="Search conferences" autocomplete="off"></div></form>' +
      '<p class="people-count" id="cCount">' + list.length + ' conference ' + (list.length === 1 ? 'profile' : 'profiles') + '.</p>' +
      '<div class="conf-grid" id="confGrid">' + list.map(card).join('') + '</div>' +
      '<p class="demo-note">A conference profile is built from the calendar and from what members list on their own profiles. Dates and venues are the organizers’ to confirm. <a class="text-link" href="submit-conference.html">Add a conference</a>.</p>';

    var input = $('cSearch');
    input.addEventListener('input', function () {
      var q = input.value.toLowerCase().trim();
      var shown = 0;
      document.querySelectorAll('#confGrid .conf-card').forEach(function (card) {
        var hit = !q || (card.dataset.search || '').indexOf(q) > -1;
        card.hidden = !hit; if (hit) shown++;
      });
      $('cCount').textContent = shown + ' of ' + list.length + ' conference profiles.';
    });
  }

  function card(e) {
    var row = e.row || {}, people = e.people.length;
    var chairs = e.people.filter(function (p) { return p.group === 'Chairs and dais'; }).length;
    var href = 'conference.html?' + (row.id && UUID.test(row.id) ? 'id=' + encodeURIComponent(row.id) : 'name=' + encodeURIComponent(e.name));
    var when = row.start_date ? rangeLabel(row) : 'Dates not listed';
    var place = [row.city, row.venue].filter(Boolean).join(' · ');
    var meta = people ? people + (people === 1 ? ' person' : ' people') + (chairs ? ' · ' + chairs + ' chair' + (chairs === 1 ? '' : 's') : '') : 'No one listed yet';
    return '<a class="conf-card" href="' + href + '" data-search="' + esc((e.name + ' ' + (row.city || '') + ' ' + (row.venue || '')).toLowerCase()) + '">' +
      '<h3>' + esc(e.name) + '</h3>' +
      '<p>' + esc(when) + (place ? ' · ' + esc(place) : '') + '</p>' +
      '<div class="conf-card-foot"><span>' + esc(meta) + '</span><b aria-hidden="true">→</b></div></a>';
  }

  /* ---------- one conference ---------- */
  function renderProfile(e) {
    var row = e.row || {};
    var name = row.name || e.name;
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
    var when = row.start_date ? rangeLabel(row) : '';
    var place = [row.city, row.venue].filter(Boolean).join(' · ');
    var total = daysBetween(row);

    document.title = name + ' — MOON MUN Morocco';
    var hero = $('confHero');
    hero.innerHTML = '<div class="eyebrow"><a href="conference.html">CONFERENCE PROFILES</a> · ' + esc(name.toUpperCase()) + '</div>' +
      '<h1 class="page-title">' + esc(name) + '</h1>' +
      '<p class="section-lede">' + (when ? esc(when) : 'Dates not listed yet') + (place ? ' · ' + esc(place) : '') + (total > 1 ? ' · ' + total + ' days' : '') + '</p>';

    var groups = [
      { title: 'Chairs and dais', rows: chairs },
      { title: 'Delegates', rows: delegates },
      { title: 'Other roles', rows: others }
    ].filter(function (g) { return g.rows.length; });

    var rosterHtml = groups.map(function (g) {
      return '<div class="roster-group"><h4>' + esc(g.title) + ' · ' + g.rows.length + '</h4><div class="roster-list">' +
        g.rows.map(function (p) {
          return '<a class="roster-row" href="profile.html?u=' + encodeURIComponent(p.username) + '">' +
            A.avatar({ username: p.username, profile: { avatar: p.avatar } }, 32) +
            '<span class="r-main"><b>@' + esc(p.username) + '</b><small>' + esc(roleName(p.role)) +
            (p.committee ? ' · ' + esc(p.committee) : '') + (p.year ? ' · ' + esc(p.year) : '') + '</small></span>' +
            (p.award ? '<span class="r-award">' + esc(p.award) + '</span>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('');

    var icsBtn = row.start_date && row.end_date ? '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>' : '';
    var siteLink = /^https?:\/\//.test(row.website || '') ? '<a class="button button-ghost button-small" href="' + esc(row.website) + '" target="_blank" rel="noopener noreferrer">Official website ↗</a>' : '';

    $('confRoot').innerHTML =
      '<div class="c-card"><div class="prof-top"><h2 style="font-size:26px;letter-spacing:-1px">' + esc(name) + '</h2>' +
        (row.status === 'approved' ? '<span class="mode-badge">On the calendar</span>' : (row.id ? '<span class="mode-badge">' + esc(row.status || 'Not on the calendar') + '</span>' : '<span class="mode-badge">From member profiles</span>')) + '</div>' +
        '<p class="prof-since">' + (when ? esc(when) + (place ? ' · ' + esc(place) : '') : (place ? esc(place) : 'No dates on the calendar yet')) + '</p>' +
        (row.description ? '<p class="prof-bio">' + esc(row.description) + '</p>' : '') +
        '<div class="btn-row">' + icsBtn + '<a class="button button-ghost button-small" href="people.html?conference=' + encodeURIComponent(name) + '">Search the people here</a>' + siteLink +
        '<a class="button button-ghost button-small" href="calendar.html">Open the calendar</a></div></div>' +
      '<div class="stat-row conf-stats" style="margin-top:14px"><div><small>PEOPLE</small><strong>' + people.length + '</strong></div><div><small>DELEGATES</small><strong>' + delegates.length + '</strong></div><div><small>CHAIRS / DAIS</small><strong>' + chairs.length + '</strong></div><div><small>AWARDS</small><strong>' + awards + '</strong></div></div>' +
      '<div class="conf-body" style="margin-top:14px"><div class="conf-roster">' +
        (rosterHtml || '<div class="people-empty">No one has listed this conference on their profile yet. If you were there, add it in <a class="text-link" href="profile.html?edit=1">your MUN experience</a> and you will appear here.</div>') +
      '</div><div class="conf-side">' +
        (commKeys.length ? '<div class="c-card"><div class="eyebrow">COMMITTEES</div><div class="committee-bars">' + commKeys.map(function (c) {
          return '<div class="committee-bar"><span>' + esc(c) + '</span><i style="width:' + Math.max(8, Math.round(committees[c] / maxComm * 60)) + 'px"></i><b>' + committees[c] + '</b></div>';
        }).join('') + '</div></div>' : '') +
        '<div class="c-card"><div class="eyebrow">ABOUT THIS PROFILE</div><p class="c-note">' +
          (row.start_date ? 'The dates come from the MOON calendar. ' : 'The dates are not on the calendar yet. ') +
          'The people list comes from what members add to their own profiles, so it only shows those with a MOON account. Confirm schedule, fees and registration with the organizers.' +
        '</p><div class="btn-row"><a class="button button-ghost button-small" href="submit-conference.html' + (row.id && UUID.test(row.id) ? '?id=' + encodeURIComponent(row.id) + '">Edit the calendar entry' : '">Add it to the calendar') + '</a></div></div>' +
      '</div></div>';

    var btn = $('icsBtn');
    if (btn) btn.addEventListener('click', function () { downloadIcs(row, name); });
  }

  function downloadIcs(row, name) {
    if (!row.start_date || !row.end_date) return;
    var end = parse(row.end_date); end.setUTCDate(end.getUTCDate() + 1);
    var clean = function (s) { return String(s || '').replace(/[\r\n,;]/g, ' '); };
    var ymd = function (s) { return String(s).replace(/-/g, ''); };
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOON MUN Morocco//Calendar//EN', 'BEGIN:VEVENT',
      'UID:' + clean(row.id || key(name)) + '@moon-mun', 'DTSTAMP:' + ymd(nowIso()) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(row.start_date), 'DTEND;VALUE=DATE:' + ymd(iso(end)),
      'SUMMARY:' + clean(name) + ' (MUN conference)',
      'LOCATION:' + clean([row.city, row.venue].filter(Boolean).join(', ')), 'END:VEVENT', 'END:VCALENDAR'];
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = String(name).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  load();
})();
