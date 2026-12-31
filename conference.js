/* MOON conference profiles.
   Four sources are joined here:
     - conferences-2026-27.json, the static base: every Moroccan conference
       with the state of its dates, fee and registration.
     - `conferences` in Supabase, the calendar rows written by organisers and
       reviewed by the MOON team. A row wins on the fields it holds; the
       static base still supplies the verification state.
     - `conference_facts` in Supabase, the dates, fee, registration state and
       venue an organiser published after claiming the page. The organiser is
       the one who knows these, so they win over both other layers.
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
  var MAIL = 'mailto:hello@moonmunmorocco.org?subject=';

  var registry = {}, baseIndex = {}, checked = null, peopleError = '', lastQuery = '';
  /* The organiser layer: facts already published, whether the claims tables
     answer at all, and the claims this visitor holds. */
  var factsIndex = {}, factsReady = null, me = null, myClaims = [];
  var claimOpen = false, factsOpen = false, busy = false, shown = null;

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
  function day(s) { return String(s || '').slice(0, 10); }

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
     the account service answers. The database rows, the organiser facts and
     the member list are folded in afterwards and the page is routed again. */
  async function load() {
    var base = await C.loadBase();
    checked = base.checked;
    baseIndex = C.indexBase(base.rows);
    base.rows.forEach(function (b) { var e = entry(b.name); e.base = b; });
    route();

    var db = null;
    try { if (A) db = await A.db(); } catch (err) { db = null; }

    if (db) {
      /* The base layer is already on screen. These four reads fill in the rest,
         and six seconds is as long as the page waits for them: a delegate on a
         slow connection keeps the profile it has instead of a spinner. */
      var results = await Promise.race([
        Promise.all([
          db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description,status').order('start_date', { ascending: true }).limit(1000),
          db.from('profiles').select('id,username,level,avatar_url,experiences(conference,role,committee,year,award)').order('username', { ascending: true }).limit(1000),
          db.from('conference_facts').select('*').limit(2000),
          A.current ? A.current() : null
        ]),
        new Promise(function (res) { setTimeout(function () { res(null); }, 6000); })
      ]);
      if (!results) {
        factsReady = false;
        route();
        return;
      }
      var confRes = results[0], profRes = results[1], factsRes = results[2];
      me = results[3] || null;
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
      /* No facts table means the organiser layer has not been set up yet. The
         page says so in plain words instead of offering a form that cannot
         save anything. */
      factsReady = !factsRes.error;
      (factsRes.data || []).forEach(function (f) {
        if (f && f.conference_key) factsIndex[f.conference_key] = f;
      });
      if (factsReady && me) {
        var cr = await db.from('conference_claims').select('*').eq('user_id', me.id);
        if (!cr.error) myClaims = cr.data || [];
      }
    } else {
      factsReady = false;
    }
    route();
  }

  function factsFor(e) { return factsIndex[key(e.name)] || null; }
  function claimFor(e) {
    var k = key(e.name);
    return myClaims.filter(function (c) { return c.conference_key === k && (c.status === 'pending' || c.status === 'approved'); })[0] || null;
  }
  function refusedClaimFor(e) {
    var k = key(e.name);
    return myClaims.filter(function (c) { return c.conference_key === k && (c.status === 'rejected' || c.status === 'revoked'); })[0] || null;
  }
  function view(e) { return C.resolve(e.row, e.base, factsFor(e)); }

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

  /* ---------- the season button ---------- */
  function seasonBtn(e) {
    var k = key(e.name), on = C.season.has(k);
    return '<button type="button" class="season-btn' + (on ? ' on' : '') + '" data-season="' + esc(k) + '" aria-pressed="' + on + '">' + (on ? 'In your season' : 'Add to season') + '</button>';
  }
  function bindSeason() {
    document.querySelectorAll('[data-season]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        var on = C.season.toggle(b.dataset.season);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        b.textContent = on ? 'In your season' : 'Add to season';
        if (window.showToast) window.showToast(on ? 'Added to your season.' : 'Removed from your season.');
      });
    });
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
      '<p class="demo-note">Each card says who confirmed the dates, whether the organisers published a fee, and whether registration is open. Where they published nothing, it says so. <a class="text-link" href="season.html">Your season</a> puts the ones you are considering side by side.</p>';

    var input = $('cSearch');
    function filter() {
      var q = input.value.toLowerCase().trim();
      var shownCount = 0;
      document.querySelectorAll('#confGrid .conf-card').forEach(function (card) {
        var hit = !q || (card.dataset.search || '').indexOf(q) > -1;
        card.hidden = !hit; if (hit) shownCount++;
      });
      $('cCount').textContent = shownCount + ' of ' + list.length + ' conference profiles.';
    }
    input.value = lastQuery;
    if (lastQuery) filter();
    input.addEventListener('input', function () { lastQuery = input.value; filter(); });
    bindSeason();
  }

  function card(e) {
    var v = view(e), people = e.people.length;
    var chairs = e.people.filter(function (p) { return p.group === 'Chairs and dais'; }).length;
    var href = 'conference.html?' + (v.dbId && UUID.test(v.dbId) ? 'id=' + encodeURIComponent(v.dbId) : 'name=' + encodeURIComponent(e.name));
    var when = v.start ? (v.listed ? (v.dates_state === 'held' ? 'Held ' : '') + C.rangeLabel(v.start, v.end) : 'Dates unconfirmed') : 'Dates not listed';
    var place = [v.city, v.venue].filter(Boolean).join(' \u00b7\u00a0');
    var meta = people ? people + (people === 1 ? ' person' : ' people') + (chairs ? ' \u00b7\u00a0' + chairs + ' chair' + (chairs === 1 ? '' : 's') : '') : '';
    var dl = C.deadline(v);
    return '<article class="conf-card" data-search="' + esc((e.name + ' ' + v.city + ' ' + v.venue).toLowerCase()) + '">' +
      '<a class="conf-card-link" href="' + href + '">' +
        '<h3>' + esc(e.name) + '</h3>' +
        '<p>' + esc(when) + (place ? ' \u00b7\u00a0' + esc(place) : '') + '</p>' +
        ((v.base || v.facts) ? '<p>' + esc(C.feeShort(v)) + ' \u00b7\u00a0' + esc(C.regShort(v)) + '</p>' : '') +
        (dl ? '<p class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</p>' : '') +
      '</a>' +
      '<div class="conf-card-foot"><span>' + esc(meta) + '</span>' + seasonBtn(e) + '</div></article>';
  }

  /* ---------- one conference ---------- */
  function factsCard(v) {
    var byOrg = !!v.facts;
    return '<div class="c-card"><div class="eyebrow">The facts</div><dl class="detail-facts">' +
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
      ((v.sources || []).length ? '<p class="c-note c-src">Sources: ' + v.sources.map(function (s) { return '<a class="text-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a>'; }).join('') + '</p>' : '') +
      '<p class="c-note">' + (byOrg
        ? 'Dates, fee, registration and venue published by the organiser on ' + esc(C.shortDate(day(v.facts_updated))) + '.'
        : 'Checked ' + (checked ? C.shortDate(checked) : 'against the organisers') + '. Where a fee or a date is marked as not published, the organiser has not published it.') + '</p>' +
      '</div>';
  }

  function renderProfile(e) {
    shown = e;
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
    var place = [v.city, v.venue].filter(Boolean).join(' \u00b7\u00a0');
    var total = v.listed ? daysBetween(v) : 0;
    var dl = C.deadline(v);

    document.title = name + ' \u2014 MOON MUN Morocco';
    $('confHero').innerHTML = '<div class="eyebrow"><a href="conference.html">Conference profiles</a> \u00b7\u00a0' + esc(name) + '</div>' +
      '<h1 class="page-title">' + esc(name) + '</h1>' +
      '<p class="section-lede">' + (when ? esc(when) : (v.start ? 'Dates unconfirmed' : 'Dates not listed')) + (place ? ' \u00b7\u00a0' + esc(place) : '') + (total > 1 ? ' \u00b7\u00a0' + total + ' days' : '') + '</p>' +
      (dl ? '<p class="deadline deadline-' + dl.tone + '">' + esc(dl.text) + '</p>' : '');

    var groups = [
      { title: 'Chairs and dais', rows: chairs },
      { title: 'Delegates', rows: delegates },
      { title: 'Other roles', rows: others }
    ].filter(function (g) { return g.rows.length; });

    var rosterHtml = groups.map(function (g) {
      return '<div class="roster-group"><h4>' + esc(g.title) + ' \u00b7\u00a0' + g.rows.length + '</h4><div class="roster-list">' +
        g.rows.map(function (p) {
          return '<a class="roster-row" href="profile.html?u=' + encodeURIComponent(p.username) + '">' +
            (A && A.avatar ? A.avatar({ username: p.username, profile: { avatar: p.avatar } }, 32) : '') +
            '<span class="r-main"><b>@' + esc(p.username) + '</b><small>' + esc(roleName(p.role)) +
            (p.committee ? ' \u00b7\u00a0' + esc(p.committee) : '') + (p.year ? ' \u00b7\u00a0' + esc(p.year) : '') + '</small></span>' +
            (p.award ? '<span class="r-award">' + esc(p.award) + '</span>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('');

    var icsBtn = v.listed && v.start && v.end && v.end >= C.todayIso() ? '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>' : '';
    var siteLink = /^https?:\/\//.test(v.website || '') ? '<a class="button button-ghost button-small" href="' + esc(v.website) + '" target="_blank" rel="noopener noreferrer">' + esc(v.website_label || 'Organiser page') + ' \u2197</a>' : '';
    /* A held conference already says so on the line below, and again under
       Registration in the facts. A third time, in a bordered pill, was the page
       clearing its throat. The badge stays for the states the date line cannot
       carry. */
    /* The hero above already prints the dates and the place. Repeating the same
       line at the top of the card was the page saying it twice in 200 pixels. */
    var since = when ? '' : '<p class="prof-since">' + (place ? esc(place) : 'No dates on the calendar yet') + '</p>';
    var badge = v.dates_state === 'held' ? ''
      : (v.facts ? 'Maintained by the organiser'
      : (!v.listed ? 'Unconfirmed, not on the calendar'
      : (v.status === 'approved' ? 'On the calendar' : (v.dbId ? (v.status || 'Not on the calendar') : (v.base ? 'On the calendar' : 'From member profiles')))));

    $('confRoot').innerHTML =
      '<div class="c-card">' + (badge ? '<div class="prof-top"><span class="mode-badge">' + esc(badge) + '</span></div>' : '') +
        since +
        (v.description && v.listed ? '<p class="prof-bio">' + esc(v.description) + '</p>' : '') +
        '<div class="btn-row">' + seasonBtn(e) + icsBtn + (people.length ? '<a class="button button-ghost button-small" href="people.html?conference=' + encodeURIComponent(name) + '">Search the people here</a>' : '') + siteLink +
        '<a class="button button-ghost button-small" href="conference.html?view=calendar">Open the calendar</a></div></div>' +
      (people.length
        ? '<div class="stat-row conf-stats" style="margin-top:14px"><div><small>People</small><strong>' + people.length + '</strong></div><div><small>Delegates</small><strong>' + delegates.length + '</strong></div><div><small>Chairs and dais</small><strong>' + chairs.length + '</strong></div><div><small>Awards</small><strong>' + awards + '</strong></div></div>'
        : '') +
      '<div class="conf-body" style="margin-top:14px"><div class="conf-roster">' +
        (rosterHtml || '<div class="people-empty"><strong>No one has listed ' + esc(name) + ' on their profile yet.</strong><br>This roster fills itself: each name here is a MOON member who added the conference to their own MUN experience. If you were in the room, add it and you will appear on this page.' +
          '<div class="btn-row"><a class="button button-primary button-small" href="profile.html?edit=1">Add my MUN experience</a>' + (v.base ? '' : '<a class="button button-ghost button-small" href="submit-conference.html">Put it on the calendar</a>') + '</div>' +
          (peopleError ? ' <span class="c-note">The people list could not load: ' + esc(peopleError) + '</span>' : '') + '</div>') +
      '</div><div class="conf-side">' +
        ((v.base || v.facts) ? factsCard(v) : '<div class="c-card"><div class="eyebrow">The facts</div><p class="c-note">This profile exists because members listed the conference in their own MUN experience. It has no entry on the calendar yet, so there are no dates, fee or registration to check. <a class="text-link" href="submit-conference.html">Add it to the calendar</a>.</p></div>') +
        organiserCard(e, v) +
        (commKeys.length ? '<div class="c-card"><div class="eyebrow">Committees</div><div class="committee-bars">' + commKeys.map(function (c) {
          return '<div class="committee-bar"><span>' + esc(c) + '</span><i style="width:' + Math.max(8, Math.round(committees[c] / maxComm * 60)) + 'px"></i><b>' + committees[c] + '</b></div>';
        }).join('') + '</div></div>' : '') +
      '</div></div>';

    var btn = $('icsBtn');
    if (btn) btn.addEventListener('click', function () { downloadIcs(v, name); });
    bindSeason();
    bindOrganiser(e, v);
  }

  /* ---------- the organiser’s side of the page ---------- */
  /* A claim is a request tied to a real account, and MOON checks it by hand
     against the organiser’s published contact before the page unlocks. That is
     the strongest check a static site with no server can make: nothing here
     can prove control of the organiser’s inbox or Instagram by itself. */
  function organiserCard(e, v) {
    var claim = claimFor(e), refused = refusedClaimFor(e), facts = factsFor(e);
    var head = '<div class="eyebrow">Organiser</div>';
    var body;

    if (factsReady === false) {
      return '<div class="c-card" id="organiserCard">' + head + '<p class="c-note">This page is built from the organiser\u2019s own pages and the listings that carry ' + esc(e.name) + '. If you organise it and something here is wrong, write to <a class="text-link" href="' + MAIL + encodeURIComponent('Correction: ' + e.name) + '">hello@moonmunmorocco.org</a>.</p></div>';
    }

    if (claim && claim.status === 'approved') {
      body = '<p class="c-note">You maintain this page. What you publish below is what delegates see, and every field carries the date you set it.</p>' +
        (factsOpen ? factsForm(e, v) : '<div class="btn-row"><button type="button" class="button button-primary button-small" id="orgEdit">' + (facts ? 'Edit the facts' : 'Publish the facts') + '</button><button type="button" class="button button-ghost button-small" id="orgDrop">Stop maintaining</button></div>');
    } else if (claim && claim.status === 'pending') {
      body = '<p class="c-note">Your claim is with the MOON team, sent ' + esc(C.shortDate(day(claim.created_at))) + '. MOON checks it against the organiser\u2019s published contact. Until then this page keeps the facts it has.</p>' +
        (claimOpen ? claimForm(e, v) : '<div class="btn-row"><button type="button" class="button button-ghost button-small" id="orgEditClaim">Change the claim</button><button type="button" class="button button-ghost button-small" id="orgWithdraw">Withdraw it</button></div>');
    } else if (claimOpen) {
      body = claimForm(e, v);
    } else if (!me) {
      body = '<p class="c-note">Organise ' + esc(e.name) + '? Log in and claim the page to keep its dates, fee, registration and venue right. MOON checks each claim against the organiser\u2019s published contact before it unlocks, so a claim is not a takeover.</p>' +
        '<div class="btn-row"><a class="button button-ghost button-small" href="login.html?next=' + encodeURIComponent(claimReturn(e, v)) + '">Log in to claim</a></div>';
    } else {
      body = (refused ? '<p class="c-note">' + (refused.status === 'revoked'
          ? 'MOON has ended your access to this page. Write to <a class="text-link" href="' + MAIL + encodeURIComponent('Access to ' + e.name) + '">hello@moonmunmorocco.org</a> if you should still be maintaining it.'
          : 'MOON could not verify your last claim, sent ' + esc(C.shortDate(day(refused.created_at))) + '. A contact MOON can check against the organiser\u2019s own page is what makes it work.') + '</p>' : '') +
        '<p class="c-note">' + (facts ? 'The organiser maintains this page. ' : '') + 'Organise this conference? Claim the page to keep its dates, fee, registration and venue right. MOON checks each claim against the organiser\u2019s published contact before it unlocks.</p>' +
        '<div class="btn-row"><button type="button" class="button button-ghost button-small" id="orgClaim">Claim this page</button></div>';
    }
    return '<div class="c-card" id="organiserCard">' + head + body + '</div>';
  }

  function claimReturn(e, v) {
    return 'conference.html?' + (v.dbId && UUID.test(v.dbId) ? 'id=' + encodeURIComponent(v.dbId) : 'name=' + encodeURIComponent(e.name));
  }

  function claimForm(e, v) {
    var claim = claimFor(e) || {};
    return '<p class="c-note">MOON checks a claim by hand against the organiser\u2019s own page before the page unlocks for you. Your account stays attached to the claim, and the check is recorded with it.</p>' +
      '<label class="c-field">Your role at ' + esc(e.name) + '<input id="clRole" maxlength="120" value="' + esc(claim.role || '') + '" placeholder="e.g. Secretary-General"></label>' +
      '<label class="c-field">Where MOON can check you<input id="clContact" maxlength="300" value="' + esc(claim.contact || '') + '" placeholder="The organiser\u2019s email, page or Instagram"></label>' +
      '<label class="c-field">Anything else (optional)<input id="clNote" maxlength="600" value="' + esc(claim.evidence || '') + '" placeholder="A link to the page where this conference is announced"></label>' +
      '<p class="form-msg" id="orgMsg" role="alert" aria-live="polite"></p>' +
      '<div class="btn-row"><button type="button" class="button button-primary button-small" id="orgSend">' + (claim.id ? 'Send the change' : 'Send the claim') + '</button><button type="button" class="button button-ghost button-small" id="orgCancel">Cancel</button></div>';
  }

  var REG_STATES = [['open', 'Open now'], ['opens', 'Opens on a date'], ['restricted', 'Open, but only for some people'], ['closed', 'Closed'], ['not-open', 'Not open yet, no date'], ['over', 'Over']];
  var REG_KEYS = REG_STATES.map(function (r) { return r[0]; });

  function factsForm(e, v) {
    var f = factsFor(e) || {};
    var feeState = f.fee_state || 'not-published';
    if (feeState === 'published' && Number(f.fee_amount) === 0) feeState = 'free';
    var amount = f.fee_amount != null && Number(f.fee_amount) !== 0 ? f.fee_amount : '';
    var regState = REG_KEYS.indexOf(f.reg_state) > -1 ? f.reg_state : (REG_KEYS.indexOf(v.registration && v.registration.state) > -1 ? v.registration.state : 'open');
    var feeOpts = [['not-published', 'Not published'], ['published', 'Published amount'], ['free', 'Free']].map(function (o) {
      return '<option value="' + o[0] + '"' + (feeState === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    var regOpts = REG_STATES.map(function (o) {
      return '<option value="' + o[0] + '"' + (regState === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    return '<div class="eyebrow" style="margin-top:16px">What you publish</div>' +
      '<p class="c-note">Leave a field empty and the page keeps what it had. Everything you set is shown as the organiser\u2019s own, with the date you set it.</p>' +
      '<div class="two-inputs"><label class="c-field">First day<input id="fxStart" type="date" value="' + esc(day(f.start_date || v.start)) + '"></label><label class="c-field">Last day<input id="fxEnd" type="date" value="' + esc(day(f.end_date || v.end)) + '"></label></div>' +
      '<div class="two-inputs"><label class="c-field">City<input id="fxCity" maxlength="60" value="' + esc(f.city || v.city) + '"></label><label class="c-field">Venue<input id="fxVenue" maxlength="100" value="' + esc(f.venue || v.venue) + '"></label></div>' +
      '<label class="c-field">Fee<select id="fxFeeState">' + feeOpts + '</select></label>' +
      '<div class="two-inputs"><label class="c-field">Amount<input id="fxAmount" type="number" min="0" step="1" value="' + esc(amount) + '" placeholder="e.g. 850"></label><label class="c-field">Currency<input id="fxCurrency" maxlength="4" value="' + esc(f.fee_currency || 'MAD') + '"></label></div>' +
      '<label class="c-field">What the fee covers (optional)<input id="fxFeeNote" maxlength="200" value="' + esc(f.fee_note || '') + '" placeholder="e.g. Sessions, catering and materials included"></label>' +
      '<label class="c-field">Registration<select id="fxRegState">' + regOpts + '</select></label>' +
      '<div class="two-inputs"><label class="c-field">Opens on (if it has not opened)<input id="fxOpens" type="date" value="' + esc(day(f.reg_opens)) + '"></label><label class="c-field">Closes on (if there is a date)<input id="fxCloses" type="date" value="' + esc(day(f.reg_closes)) + '"></label></div>' +
      '<label class="c-field">Who can register (if not everyone)<input id="fxWho" maxlength="120" value="' + esc(f.reg_who || '') + '" placeholder="e.g. Schools only"></label>' +
      '<label class="c-field">Registration note (optional)<input id="fxRegNote" maxlength="300" value="' + esc(f.reg_note || '') + '" placeholder="e.g. Through the five participating schools"></label>' +
      '<p class="form-msg" id="orgMsg" role="alert" aria-live="polite"></p>' +
      '<div class="btn-row"><button type="button" class="button button-primary button-small" id="orgSave">Publish</button><button type="button" class="button button-ghost button-small" id="orgCancel">Cancel</button></div>';
  }

  function orgMsg(t, ok) {
    var m = $('orgMsg');
    if (m) { m.textContent = t || ''; m.className = 'form-msg' + (ok ? ' ok' : ''); }
  }

  function bindOrganiser(e, v) {
    var on = function (id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); };
    on('orgClaim', 'click', function () { claimOpen = true; factsOpen = false; renderProfile(e); });
    on('orgEditClaim', 'click', function () { claimOpen = true; renderProfile(e); });
    on('orgEdit', 'click', function () { factsOpen = true; claimOpen = false; renderProfile(e); });
    on('orgCancel', 'click', function () { claimOpen = false; factsOpen = false; renderProfile(e); });
    on('orgSend', 'click', function () { sendClaim(e, v); });
    on('orgSave', 'click', function () { saveFacts(e, v); });
    on('orgWithdraw', 'click', function () { dropClaim(e, 'Your claim is withdrawn.'); });
    on('orgDrop', 'click', function () { dropClaim(e, 'You no longer maintain this page.'); });
  }

  async function sendClaim(e, v) {
    if (busy) return;
    var role = ($('clRole') || {}).value || '', contact = ($('clContact') || {}).value || '', note = ($('clNote') || {}).value || '';
    role = role.trim(); contact = contact.trim(); note = note.trim();
    if (role.length < 2) return orgMsg('Say what your role at the conference is.');
    if (contact.length < 3) return orgMsg('Give MOON something it can check you against.');
    if (!me) return orgMsg('Log in first.');
    busy = true;
    var btn = $('orgSend'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending\u2026';
    var db = await A.db();
    var claim = claimFor(e);
    var r;
    if (claim && claim.id) {
      r = await db.from('conference_claims').update({ role: role, contact: contact, evidence: note }).eq('id', claim.id);
    } else {
      r = await db.from('conference_claims').insert({
        conference_key: key(e.name), conference_name: v.name || e.name,
        user_id: me.id, role: role, contact: contact, evidence: note, status: 'pending'
      });
    }
    busy = false;
    if (r.error) {
      orgMsg(/duplicate|unique/i.test(r.error.message) ? 'You already have a claim on this page.' : 'Could not send: ' + r.error.message);
      btn.disabled = false; btn.textContent = label; return;
    }
    var cr = await db.from('conference_claims').select('*').eq('user_id', me.id);
    if (!cr.error) myClaims = cr.data || [];
    claimOpen = false;
    renderProfile(e);
    if (window.showToast) window.showToast('Claim sent. MOON checks it against the organiser\u2019s page.');
  }

  async function dropClaim(e, done) {
    var claim = claimFor(e);
    if (!claim || !claim.id || busy) return;
    busy = true;
    var db = await A.db();
    var r = await db.from('conference_claims').delete().eq('id', claim.id);
    busy = false;
    if (r.error) { orgMsg('Could not do that: ' + r.error.message); return; }
    myClaims = myClaims.filter(function (c) { return c.id !== claim.id; });
    claimOpen = false; factsOpen = false;
    renderProfile(e);
    if (window.showToast) window.showToast(done);
  }

  async function saveFacts(e, v) {
    if (busy) return;
    var val = function (id) { var el = $(id); return el ? String(el.value || '').trim() : ''; };
    var start = val('fxStart'), end = val('fxEnd');
    var feeState = val('fxFeeState'), amount = val('fxAmount'), currency = (val('fxCurrency') || 'MAD').toUpperCase();
    var regState = val('fxRegState'), opens = val('fxOpens'), closes = val('fxCloses'), who = val('fxWho');
    if (start && end && end < start) return orgMsg('The last day cannot be before the first day.');
    if (feeState === 'published' && (amount === '' || isNaN(Number(amount)) || Number(amount) < 0)) return orgMsg('Enter the amount, or choose Free.');
    if (currency && !/^[A-Z]{2,4}$/.test(currency)) return orgMsg('Use a currency code, for example MAD.');
    if (opens && closes && closes < opens) return orgMsg('Registration cannot close before it opens.');
    if (regState === 'restricted' && who.length < 2) return orgMsg('Say who can register.');
    if (!me) return orgMsg('Log in first.');

    var row = {
      conference_key: key(e.name),
      conference_name: v.name || e.name,
      claimed_by: me.id,
      start_date: start || null,
      end_date: end || null,
      city: val('fxCity') || null,
      venue: val('fxVenue') || null,
      fee_state: feeState,
      fee_amount: feeState === 'free' ? 0 : (feeState === 'published' ? Number(amount) : null),
      fee_currency: currency || 'MAD',
      fee_note: val('fxFeeNote') || null,
      reg_state: regState,
      reg_opens: opens || null,
      reg_closes: closes || null,
      reg_who: who || null,
      reg_note: val('fxRegNote') || null
    };
    if (row.start_date && row.end_date && row.end_date < row.start_date) return orgMsg('The last day cannot be before the first day.');
    busy = true;
    var btn = $('orgSave'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Publishing\u2026';
    var db = await A.db();
    var r = await db.from('conference_facts').upsert(row, { onConflict: 'conference_key' }).select();
    busy = false;
    if (r.error) {
      orgMsg(/policy|permission|denied/i.test(r.error.message) ? 'The database refused that. Your claim may no longer be approved.' : 'Could not publish: ' + r.error.message);
      btn.disabled = false; btn.textContent = label; return;
    }
    if (r.data && r.data[0]) factsIndex[key(e.name)] = r.data[0];
    factsOpen = false;
    renderProfile(e);
    if (window.showToast) window.showToast('Published. The page now carries the organiser\u2019s own facts.');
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
