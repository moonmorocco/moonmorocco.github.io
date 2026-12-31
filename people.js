/* MOON member directory.
   Reads the same account data the profile page writes: a row in `profiles`
   plus one row per conference in `experiences` (conference, role, committee,
   year, award). Everything is filtered in the browser, so typing filters
   instantly and no query is sent per keystroke. */
(function () {
  'use strict';
  var A = window.MoonAuth, $ = function (id) { return document.getElementById(id); };
  if (!A || !$('peopleRoot')) return;
  var esc = A.esc, params = new URLSearchParams(location.search);

  var ROLE_ORDER = ['delegate', 'chair', 'secretariat', 'press', 'organizer', 'crisis', 'observer', 'other'];
  var ROLE_NAME = { delegate: 'Delegate', chair: 'Chair / dais', secretariat: 'Secretariat', press: 'Press', organizer: 'Organizer', crisis: 'Crisis', observer: 'Observer', other: 'Other' };
  var LEVEL = { new: 'New to MUN', beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

  var state = {
    q: params.get('q') || '',
    role: (params.get('role') || '').toLowerCase(),
    conf: params.get('conference') || params.get('conf') || '',
    committee: params.get('committee') || '',
    year: params.get('year') || ''
  };
  var people = [], loaded = false;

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

  function normalize(p) {
    var ex = (p.experiences || []).filter(function (x) { return x && x.conference; });
    var roles = {}, confs = {}, comms = {}, years = {};
    ex.forEach(function (x) {
      var k = roleKey(x.role);
      if (k) roles[k] = (roles[k] || 0) + 1;
      confs[x.conference] = (confs[x.conference] || 0) + 1;
      if (x.committee) comms[x.committee] = (comms[x.committee] || 0) + 1;
      if (x.year) years[x.year] = (years[x.year] || 0) + 1;
    });
    var hay = [p.username, p.bio || ''].concat(ex.map(function (x) {
      return [x.conference, x.role, x.committee, x.year, x.award].join(' ');
    })).join(' ').toLowerCase();
    return {
      username: p.username, bio: p.bio || '', level: p.level || '', avatar: p.avatar_url || null,
      ex: ex, roles: roles, confs: confs, comms: comms, years: years, hay: hay
    };
  }

  function matches(p) {
    if (state.role && !p.roles[state.role]) return false;
    if (state.conf && !p.confs[state.conf]) return false;
    if (state.committee && !p.comms[state.committee]) return false;
    if (state.year && !p.years[state.year]) return false;
    if (state.q) {
      var toks = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < toks.length; i++) if (p.hay.indexOf(toks[i]) === -1) return false;
    }
    return true;
  }

  function score(p) {
    if (!state.q) return 0;
    var q = state.q.toLowerCase(), u = p.username.toLowerCase();
    if (u === q) return 4;
    if (u.indexOf(q) === 0) return 3;
    if (u.indexOf(q) > -1) return 2;
    return 1;
  }

  function cardHtml(p) {
    var roles = ROLE_ORDER.filter(function (k) { return p.roles[k]; });
    var chips = roles.map(function (k) {
      return '<span class="tag-chip">' + esc(ROLE_NAME[k]) + (p.roles[k] > 1 ? ' ×' + p.roles[k] : '') + '</span>';
    }).join('');
    var ex = p.ex.slice().sort(function (a, b) { return (Number(b.year) || 0) - (Number(a.year) || 0); }).slice(0, 2);
    var rows = ex.map(function (x) {
      return '<li><b>' + esc(x.role || 'Participant') + '</b>' + (x.committee ? ' · ' + esc(x.committee) : '') + ' — ' + esc(x.conference) + (x.year ? ' ' + esc(x.year) : '') + (x.award ? ' · ' + esc(x.award) : '') + '</li>';
    }).join('');
    var url = 'profile.html?u=' + encodeURIComponent(p.username);
    return '<article class="person-card">' +
      '<a class="person-head" href="' + url + '">' + A.avatar({ username: p.username, profile: { avatar: p.avatar } }, 48) +
      '<span><strong>@' + esc(p.username) + '</strong><small>' + esc(LEVEL[p.level] || 'MOON member') + '</small></span></a>' +
      (p.bio ? '<p class="person-bio">' + esc(p.bio) + '</p>' : '') +
      (chips ? '<div class="person-tags">' + chips + '</div>' : '') +
      (rows ? '<ul class="person-exp">' + rows + '</ul>' : '<ul class="person-exp"><li class="empty">No conferences listed yet.</li></ul>') +
      '<a class="person-more" href="' + url + '">Open profile<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a></article>';
  }

  function render() {
    var list = people.filter(matches).sort(function (a, b) {
      var d = score(b) - score(a);
      return d !== 0 ? d : a.username.toLowerCase().localeCompare(b.username.toLowerCase());
    });
    var total = people.length;
    $('pCount').innerHTML = total === 0 ? '' :
      'Showing <b>' + list.length + '</b> of <b>' + total + '</b> ' + (total === 1 ? 'person' : 'people') + ' with a MOON profile.';
    if (total === 0) {
      $('peopleRoot').innerHTML = '<div class="people-empty">No member profiles yet. The directory fills up as delegates create their MOON profile and add the conferences they attended. <div class="btn-row"><a class="button button-primary button-small" href="login.html#signup">Create your profile</a><a class="button button-ghost button-small" href="profile.html">Open my profile</a></div></div>';
      return;
    }
    if (!list.length) {
      $('peopleRoot').innerHTML = '<div class="people-empty">No one matches that search yet. Try a shorter word, or clear the filters.<div class="btn-row"><button type="button" class="button button-ghost button-small" id="pReset">Clear filters</button></div></div>';
      var r = $('pReset'); if (r) r.addEventListener('click', clearAll);
      return;
    }
    /* A directory with one or two names in it looks unfinished rather than
       empty. The card below says what the page is for and how to add a name. */
    var invite = people.length < 3
      ? '<div class="invite-card"><h3>Your name belongs here</h3>' +
        '<p>Every profile on MOON is written by the person it describes: a photo, a line about yourself, and the conferences you were in, as delegate, chair or anything else.</p>' +
        '<a class="button button-primary button-small" href="login.html">Create your profile</a></div>'
      : '';
    $('peopleRoot').innerHTML = list.map(cardHtml).join('') + invite;
  }

  function syncUrl() {
    var q = new URLSearchParams();
    if (state.q) q.set('q', state.q);
    if (state.role) q.set('role', state.role);
    if (state.conf) q.set('conference', state.conf);
    if (state.committee) q.set('committee', state.committee);
    if (state.year) q.set('year', state.year);
    var qs = q.toString();
    history.replaceState(null, '', 'people.html' + (qs ? '?' + qs : ''));
  }

  function clearAll() {
    state = { q: '', role: '', conf: '', committee: '', year: '' };
    $('pSearch').value = ''; $('pRole').value = ''; $('pConf').value = ''; $('pCommittee').value = ''; $('pYear').value = '';
    syncUrl(); render();
  }

  function fillSelect(id, values, current, label) {
    var el = $(id); if (!el) return;
    el.innerHTML = '<option value="">' + label + '</option>' + values.map(function (v) {
      return '<option value="' + esc(v) + '"' + (String(v) === String(current) ? ' selected' : '') + '>' + esc(v) + '</option>';
    }).join('');
  }

  function facets() {
    var confs = {}, comms = {}, years = {};
    people.forEach(function (p) {
      Object.keys(p.confs).forEach(function (k) { confs[k] = 1; });
      Object.keys(p.comms).forEach(function (k) { comms[k] = 1; });
      Object.keys(p.years).forEach(function (k) { years[k] = 1; });
    });
    fillSelect('pConf', Object.keys(confs).sort(function (a, b) { return a.localeCompare(b); }), state.conf, 'Every conference');
    fillSelect('pCommittee', Object.keys(comms).sort(function (a, b) { return a.localeCompare(b); }), state.committee, 'Every committee');
    fillSelect('pYear', Object.keys(years).sort(function (a, b) { return b.localeCompare(a); }), state.year, 'Every year');

    var counts = {};
    people.forEach(function (p) { Object.keys(p.roles).forEach(function (k) { counts[k] = (counts[k] || 0) + 1; }); });
    var keys = ROLE_ORDER.filter(function (k) { return counts[k]; });
    $('pChips').innerHTML = keys.map(function (k) {
      return '<button type="button" class="tag-chip' + (state.role === k ? ' on' : '') + '" data-role="' + k + '">' + esc(ROLE_NAME[k]) + ' (' + counts[k] + ')</button>';
    }).join('');
    $('pChips').querySelectorAll('[data-role]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.role = state.role === b.dataset.role ? '' : b.dataset.role;
        $('pRole').value = state.role;
        $('pChips').querySelectorAll('[data-role]').forEach(function (x) { x.classList.toggle('on', x.dataset.role === state.role); });
        syncUrl(); render();
      });
    });
  }

  function wire() {
    var t = null;
    $('pSearch').addEventListener('input', function (e) {
      state.q = e.target.value;
      clearTimeout(t); t = setTimeout(function () { syncUrl(); render(); }, 120);
    });
    $('pRole').addEventListener('change', function (e) {
      state.role = e.target.value;
      $('pChips').querySelectorAll('[data-role]').forEach(function (x) { x.classList.toggle('on', x.dataset.role === state.role); });
      syncUrl(); render();
    });
    ['pConf', 'pCommittee', 'pYear'].forEach(function (id) {
      $(id).addEventListener('change', function (e) {
        var key = { pConf: 'conf', pCommittee: 'committee', pYear: 'year' }[id];
        state[key] = e.target.value;
        syncUrl(); render();
      });
    });
  }

  (async function () {
    $('pSearch').value = state.q;
    $('pRole').value = state.role;
    wire();
    await A.ready;
    if (A.mode() === 'offline') {
      $('pCount').textContent = '';
      $('peopleRoot').innerHTML = '<div class="people-empty">The member directory needs the shared account service, which is not reachable right now. Check your connection and refresh.</div>';
      return;
    }
    var db = await A.db();
    if (!db) {
      $('pCount').textContent = '';
      $('peopleRoot').innerHTML = '<div class="people-empty">Member profiles are stored in the shared account service, which is not configured on this copy of the site, so there is no one to search yet.<div class="btn-row"><a class="button button-ghost button-small" href="login.html">Open the account page</a></div></div>';
      return;
    }
    var r = await db.from('profiles')
      .select('id,username,bio,level,avatar_url,created_at,experiences(conference,role,committee,year,award)')
      .order('username', { ascending: true }).limit(1000);
    if (r.error) {
      $('pCount').textContent = '';
      $('peopleRoot').innerHTML = '<div class="people-empty">The directory could not load: ' + esc(r.error.message) + '</div>';
      return;
    }
    people = (r.data || []).map(normalize);
    loaded = true;
    facets(); render();
    /* The title stays put while the count moves: a directory whose tab reads
       "1 member" tells a visitor the place is empty before they open it. */
    document.title = 'Delegates and chairs — MOON MUN Morocco';
  })();
})();
