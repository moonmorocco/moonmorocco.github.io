/* MOON conference data.
   One list for the calendar, the homepage and the conference profiles, built
   from three layers:

     - conferences-2026-27.json, the static base. Every row carries the state
       of each fact: who confirmed the dates (the organiser, a listing site,
       nobody), whether a fee was published, and whether registration is open.
     - the `conferences` table in Supabase, written by organisers through
       submit-conference.html and reviewed by the MOON team.
     - `conference_facts` in Supabase: the dates, fee, registration state and
       venue an organiser published after claiming the conference page. An
       organiser is the one who knows these, so this layer wins over the other
       two on every field it holds, and the page says the organiser supplied it.

   A database row wins on the fields it holds (name, dates, city, venue,
   website, description), so the calendar keeps what the site already has.
   The static layer always supplies the verification state: a row being
   approved says nothing about whether its dates or fee were ever confirmed.
   Static rows with no database row fill in the rest, so the calendar is
   complete even when the table is nearly empty.

   A row the static base marks `unverified` stays out of the calendar: it is
   not a conference anyone can plan around, and its venue is not repeated
   either. The calendar lists it separately as an unconfirmed claim. An
   organiser who publishes its dates makes it a confirmed conference. */
(function () {
  'use strict';
  var DATA_URL = 'conferences-2026-27.json';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var basePromise = null;

  function key(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function parse(s) { var p = String(s || '').split('-').map(Number); return new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1)); }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function todayIso() { var n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); }
  function dayLabel(s) { var d = parse(s); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); }
  function shortDate(s) { var d = parse(s); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); }
  function rangeLabel(a, b) {
    if (!a) return '';
    if (!b || a === b) return dayLabel(a);
    var x = parse(a), y = parse(b);
    if (x.getUTCMonth() === y.getUTCMonth() && x.getUTCFullYear() === y.getUTCFullYear()) {
      return DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' – ' + DAYS[y.getUTCDay()] + ' ' + y.getUTCDate() + ' ' + MONTHS[y.getUTCMonth()].slice(0, 3) + ' ' + y.getUTCFullYear();
    }
    if (x.getUTCFullYear() === y.getUTCFullYear()) {
      return DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MONTHS[x.getUTCMonth()].slice(0, 3) + ' – ' + dayLabel(b);
    }
    return dayLabel(a) + ' – ' + dayLabel(b);
  }
  function money(n, cur) { return String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ' + (cur || 'MAD'); }

  function loadBase() {
    if (!basePromise) {
      basePromise = fetch(DATA_URL, { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { return { checked: j.checked || null, rows: j.conferences || [] }; })
        .catch(function () { return { checked: null, rows: [] }; });
    }
    return basePromise;
  }

  function indexBase(rows) {
    var m = {};
    rows.forEach(function (b) {
      m[key(b.name)] = b;
      (b.aliases || []).forEach(function (a) { m[key(a)] = b; });
    });
    return m;
  }

  /* What an organiser published, in the same shape the static base uses, so
     every label on the site reads it the same way. The static base says a
     conference with no entry fee is `published` with amount 0, which feeLabel
     and feeShort print as "Free", and a fee only a listing site carries is
     `third-party` with low and high. The organiser form has its own name for
     the first ('free') and the table has its own columns for the range, so
     both are mapped onto the shape the labels already know. */
  function factsFee(f) {
    if (!f) return null;
    var cur = f.fee_currency || 'MAD';
    if (f.fee_state === 'published' || f.fee_state === 'free') {
      return {
        state: 'published',
        amount: f.fee_state === 'free' ? 0 : (f.fee_amount == null ? null : Number(f.fee_amount)),
        currency: cur,
        unit: f.fee_unit || '',
        note: f.fee_note || '',
        by_organiser: true
      };
    }
    if (f.fee_state === 'third-party') {
      var low = f.fee_low == null ? null : Number(f.fee_low);
      var high = f.fee_high == null ? null : Number(f.fee_high);
      /* A range with neither end is not a range. Say the fee was not published
         rather than print "0-0". */
      if (low == null && high == null) return { state: 'not-published', note: f.fee_note || '', by_organiser: true };
      if (low == null) low = high;
      if (high == null) high = low;
      return { state: 'third-party', low: low, high: high, currency: cur, note: f.fee_note || '', by_organiser: true };
    }
    if (f.fee_state === 'not-published') return { state: 'not-published', note: f.fee_note || '', by_organiser: true };
    return null;
  }
  function factsReg(f) {
    if (!f || !f.reg_state) return null;
    var r = { state: f.reg_state, note: f.reg_note || '', by_organiser: true };
    if (f.reg_opens) r.opens = f.reg_opens;
    if (f.reg_closes) r.closes = f.reg_closes;
    if (f.reg_who) r.who = f.reg_who;
    return r;
  }

  function resolve(row, base, facts) {
    row = row || {}; base = base || null; facts = facts || null;
    var e = {
      dbId: row.id || null,
      name: row.name || (base && base.name) || (facts && facts.conference_name) || 'Conference',
      start: row.start_date || row.start || (base && base.start) || '',
      end: row.end_date || row.end || (base && base.end) || '',
      city: row.city || (base && base.city) || '',
      venue: row.venue || (base && base.venue) || '',
      website: row.website || (base && base.website) || '',
      website_label: (base && base.website_label) || '',
      description: row.description || '',
      status: row.status || '',
      base: base,
      dates_state: base ? (base.dates_state || 'unlisted') : 'unlisted',
      dates_note: base ? (base.dates_note || '') : '',
      venue_state: base ? (base.venue_state || 'not-stated') : 'not-stated',
      audience: base ? (base.audience || '') : '',
      organizer: base ? (base.organizer || '') : '',
      fee: (base && base.fee) || { state: 'unknown' },
      registration: (base && base.registration) || { state: 'unknown' },
      sources: (base && base.sources) || [],
      note: base ? (base.note || '') : '',
      facts: facts || null,
      facts_updated: (facts && facts.updated_at) || ''
    };
    if (base && base.dates_state === 'unverified') e.venue = '';

    /* The organiser layer. Only the fields it actually holds change; the rest
       keeps whatever the other two layers said. */
    if (facts) {
      if (facts.start_date) e.start = facts.start_date;
      if (facts.end_date) e.end = facts.end_date;
      if (facts.city) e.city = facts.city;
      if (facts.venue) e.venue = facts.venue;
      if (facts.start_date || facts.end_date) {
        e.dates_state = 'confirmed';
        e.dates_note = '';
      }
      if (facts.venue) e.venue_state = 'confirmed';
      var ff = factsFee(facts), fr = factsReg(facts);
      if (ff) e.fee = ff;
      if (fr) e.registration = fr;
    }

    e.id = (base && base.id) || e.dbId || key(e.name);
    e.listed = e.dates_state !== 'unverified';
    return e;
  }

  function merge(rows, facts) {
    return loadBase().then(function (b) {
      var idx = indexBase(b.rows), used = {}, out = [];
      (rows || []).forEach(function (r) {
        var base = idx[key(r.name)] || null;
        if (base) used[key(base.name)] = true;
        out.push(resolve(r, base, facts ? facts[key(base ? base.name : r.name)] : null));
      });
      b.rows.forEach(function (x) { if (!used[key(x.name)]) out.push(resolve(null, x, facts ? facts[key(x.name)] : null)); });
      out.sort(function (a, c) { return String(a.start).localeCompare(String(c.start)) || a.name.localeCompare(c.name); });
      return out;
    });
  }

  async function load() {
    var rows = null, facts = null;
    try {
      var A = window.MoonAuth;
      if (A) {
        /* The static layer is already on screen by the time this runs. If the
           account service is slow or unreachable, four seconds later the
           calendar keeps what it has instead of waiting forever. */
        var q = (async function () {
          var db = await A.db();
          if (!db) return null;
          var out = await Promise.all([
            db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description').eq('status', 'approved').order('start_date', { ascending: true }),
            db.from('conference_facts').select('*').limit(2000)
          ]);
          var c = out[0], f = out[1], m = {};
          if (!f.error) (f.data || []).forEach(function (x) { if (x && x.conference_key) m[x.conference_key] = x; });
          return { rows: (!c.error && c.data) ? c.data : null, facts: m };
        })();
        var got = await Promise.race([q, new Promise(function (res) { setTimeout(function () { res(null); }, 4000); })]);
        if (got) { rows = got.rows; facts = got.facts; }
      }
    } catch (e) { rows = null; facts = null; }
    return merge(rows, facts);
  }

  /* ---------- how each fact is said ---------- */
  function datesStateLabel(e) {
    switch (e.dates_state) {
      case 'confirmed': return 'Confirmed by the organiser';
      case 'listing': return 'From a listing, not the organiser';
      case 'held': return 'Held';
      case 'unverified': return 'Unconfirmed';
      default: return 'Not checked';
    }
  }
  function feeLabel(e) {
    var f = e.fee || {};
    if (f.state === 'published') return f.amount === 0 ? 'Free' : money(f.amount, f.currency) + (f.unit ? ' ' + f.unit : '');
    if (f.state === 'third-party') return String(f.low).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '–' + money(f.high, f.currency) + ', on a listing site only';
    if (f.state === 'not-published') return 'Not published';
    return 'Not listed';
  }
  function feeShort(e) {
    var f = e.fee || {};
    if (f.state === 'published') return f.amount === 0 ? 'Free' : money(f.amount, f.currency);
    if (f.state === 'third-party') return String(f.low).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '–' + money(f.high, f.currency);
    if (f.state === 'not-published') return 'Fee not published';
    return 'Fee not listed';
  }
  function regLabel(e, today) {
    var r = e.registration || {}, t = today || todayIso();
    /* A window with a closing date behind it is closed, whatever the row still
       says. A state left at open, opens or restricted after its own deadline is
       the same stale claim as a badge nobody re-read. */
    if (r.closes && r.closes < t && (r.state === 'open' || r.state === 'opens' || r.state === 'restricted')) {
      return 'Closed since ' + shortDate(r.closes);
    }
    if (r.state === 'opens') {
      if (!r.opens) return 'Not open yet';
      if (r.opens > t) return 'Opens ' + shortDate(r.opens);
      if (r.opens === t) return 'Opens today, ' + shortDate(r.opens);
      return 'Open since ' + shortDate(r.opens);
    }
    if (r.state === 'open') return (r.opens && r.opens > t ? 'Opens ' + shortDate(r.opens) : 'Open') + (r.closes ? ' until ' + shortDate(r.closes) : '');
    if (r.state === 'restricted') return (r.who || 'By invitation') + (r.closes ? ', closes ' + shortDate(r.closes) : '');
    if (r.state === 'closed') return 'Closed' + (r.closes ? ' since ' + shortDate(r.closes) : '');
    if (r.state === 'not-open') return 'Not open yet';
    if (r.state === 'over') return 'Closed, the conference is over';
    return 'Unknown';
  }
  function regShort(e, today) {
    var r = e.registration || {}, t = today || todayIso();
    if (r.closes && r.closes < t && (r.state === 'open' || r.state === 'opens' || r.state === 'restricted')) {
      return 'Closed';
    }
    if (r.state === 'opens') {
      if (!r.opens) return 'Not open yet';
      if (r.opens > t) return 'Opens ' + shortDate(r.opens);
      if (r.opens === t) return 'Opens today';
      return 'Open';
    }
    if (r.state === 'open') return r.opens && r.opens > t ? 'Opens ' + shortDate(r.opens) : 'Open';
    if (r.state === 'restricted') return r.who || 'By invitation';
    if (r.state === 'closed') return 'Closed';
    if (r.state === 'not-open') return 'Not open yet';
    if (r.state === 'over') return 'Over';
    return 'Registration not listed';
  }
  function venueLabel(e) {
    if (!e.venue) return 'Not stated';
    return e.venue;
  }

  /* ---------- the deadline, in days ---------- */
  function daysBetween(a, b) { return Math.round((parse(a) - parse(b || todayIso())) / 86400000); }

  /* Registration closing is the thing a delegate finds out about too late, so
     every card says how long is left without being opened. Returns null when
     no date is published: "open" with no closing date is not a countdown, and
     inventing one would be worse than saying nothing. */
  function deadline(e, today) {
    var t = today || todayIso(), r = e.registration || {}, d;
    function inDays(n) { return n === 1 ? 'tomorrow' : 'in ' + n + ' days'; }
    if (r.state === 'over') return null;
    if (r.opens && r.opens > t && (r.state === 'open' || r.state === 'opens' || r.state === 'restricted')) {
      d = daysBetween(r.opens, t);
      return { tone: d <= 7 ? 'soon' : 'wait', days: d, text: 'Registration opens ' + inDays(d) };
    }
    if (r.opens && r.opens === t && r.state === 'opens') return { tone: 'soon', days: 0, text: 'Registration opens today' };
    if (r.closes) {
      d = daysBetween(r.closes, t);
      if (d > 0) return { tone: d <= 7 ? 'soon' : 'open', days: d, text: 'Registration closes ' + inDays(d) };
      if (d === 0) return { tone: 'soon', days: 0, text: 'Registration closes today' };
      if (r.state === 'closed' || r.state === 'open' || r.state === 'restricted') {
        return { tone: 'past', days: d, text: 'Registration closed ' + (d === -1 ? 'yesterday' : Math.abs(d) + ' days ago') };
      }
    }
    return null;
  }

  /* Only a real time signal earns a label over the dates; the registration
     state is already the status line at the bottom of the card, and saying it
     twice, or printing SAVE THE DATE on every card, is decoration. */
  function cardTag(e, today) {
    var t = today || todayIso(), r = e.registration || {};
    if (e.start <= t && e.end >= t) return 'Happening now';
    return daysBetween(e.start, t) <= 7 ? 'This week' : '';
  }

  /* ---------- what a fee can be counted as ---------- */
  /* A total that treated an unpublished fee as zero would understate the cost
     of going, so the season view asks this instead of reading a number. */
  function feeCount(e) {
    var f = e.fee || {};
    if (f.state === 'published' && f.amount != null) {
      return { kind: f.amount === 0 ? 'free' : 'amount', amount: Number(f.amount), currency: f.currency || 'MAD' };
    }
    if (f.state === 'third-party') return { kind: 'range', low: Number(f.low), high: Number(f.high), currency: f.currency || 'MAD' };
    if (f.state === 'not-published') return { kind: 'unpublished' };
    return { kind: 'unlisted' };
  }

  /* ---------- the season: conferences one visitor is considering ---------- */
  /* Kept in this browser, not in an account: it is a shortlist, not a profile,
     and asking a delegate to sign up before they can compare three dates would
     lose more than it keeps. */
  var SEASON = 'moonSeason.v1';
  function seasonList() {
    try {
      var a = JSON.parse(localStorage.getItem(SEASON));
      return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string' && x; }) : [];
    } catch (e) { return []; }
  }
  function seasonSave(a) { try { localStorage.setItem(SEASON, JSON.stringify(a)); } catch (e) { /* private mode */ } }
  function seasonHas(k) { return seasonList().indexOf(k) > -1; }
  function seasonToggle(k) {
    var a = seasonList(), i = a.indexOf(k);
    if (i > -1) a.splice(i, 1); else a.push(k);
    seasonSave(a); return i === -1;
  }
  function seasonRemove(k) { seasonSave(seasonList().filter(function (x) { return x !== k; })); }

  window.MoonConferences = {
    load: load,
    merge: merge,
    resolve: resolve,
    loadBase: loadBase,
    indexBase: indexBase,
    key: key,
    rangeLabel: rangeLabel,
    dayLabel: dayLabel,
    shortDate: shortDate,
    datesStateLabel: datesStateLabel,
    feeLabel: feeLabel,
    feeShort: feeShort,
    regLabel: regLabel,
    regShort: regShort,
    venueLabel: venueLabel,
    deadline: deadline,
    cardTag: cardTag,
    daysBetween: daysBetween,
    feeCount: feeCount,
    money: money,
    todayIso: todayIso,
    parse: parse,
    iso: iso,
    season: {
      list: seasonList,
      has: seasonHas,
      toggle: seasonToggle,
      remove: seasonRemove
    }
  };
})();
