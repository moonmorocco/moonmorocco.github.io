/* MOON conference data.
   One list for the calendar, the homepage and the conference profiles, built
   from two layers:

     - conferences-2026-27.json, the static base. Every row carries the state
       of each fact: who confirmed the dates (the organiser, a listing site,
       nobody), whether a fee was published, and whether registration is open.
     - the `conferences` table in Supabase, written by organisers through
       submit-conference.html and reviewed by the MOON team.

   A database row wins on the fields it holds (name, dates, city, venue,
   website, description), so the calendar keeps what the site already has.
   The static layer always supplies the verification state: a row being
   approved says nothing about whether its dates or fee were ever confirmed.
   Static rows with no database row fill in the rest, so the calendar is
   complete even when the table is nearly empty.

   A row the static base marks `unverified` stays out of the calendar: it is
   not a conference anyone can plan around, and its venue is not repeated
   either. The calendar lists it separately as an unconfirmed claim. */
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

  function resolve(row, base) {
    row = row || {}; base = base || null;
    var e = {
      dbId: row.id || null,
      name: row.name || (base && base.name) || 'Conference',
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
      note: base ? (base.note || '') : ''
    };
    if (base && base.dates_state === 'unverified') e.venue = '';
    e.id = (base && base.id) || e.dbId || key(e.name);
    e.listed = e.dates_state !== 'unverified';
    return e;
  }

  function merge(rows) {
    return loadBase().then(function (b) {
      var idx = indexBase(b.rows), used = {}, out = [];
      (rows || []).forEach(function (r) {
        var base = idx[key(r.name)] || null;
        if (base) used[key(base.name)] = true;
        out.push(resolve(r, base));
      });
      b.rows.forEach(function (x) { if (!used[key(x.name)]) out.push(resolve(null, x)); });
      out.sort(function (a, c) { return String(a.start).localeCompare(String(c.start)) || a.name.localeCompare(c.name); });
      return out;
    });
  }

  async function load() {
    var rows = null;
    try {
      var A = window.MoonAuth;
      if (A) {
        /* The static layer is already on screen by the time this runs. If the
           account service is slow or unreachable, four seconds later the
           calendar keeps what it has instead of waiting forever. */
        var q = (async function () {
          var db = await A.db();
          if (!db) return null;
          var r = await db.from('conferences').select('id,name,start_date,end_date,city,venue,website,description').eq('status', 'approved').order('start_date', { ascending: true });
          return (!r.error && r.data) ? r.data : null;
        })();
        rows = await Promise.race([q, new Promise(function (res) { setTimeout(function () { res(null); }, 4000); })]);
      }
    } catch (e) { rows = null; }
    return merge(rows);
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
    money: money,
    todayIso: todayIso,
    parse: parse,
    iso: iso
  };
})();
