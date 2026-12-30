/* MOON — les conférences en français.
   Les faits viennent de conferences-2026-27.json, le même fichier que la page
   anglaise : dates, lieu, frais et état des inscriptions y sont déjà rangés
   comme des données, pas comme des phrases. Ce fichier ne fait que les dire en
   français, et va chercher dans notes-conferences.json la prose qui, elle, est
   écrite pour la page française.

   Il n'y a pas de couche Supabase ici : la page française s'appuie sur la
   liste vérifiée qui est dans le dépôt. Les fiches détaillées et les
   vérifications restent sur la page anglaise, et chaque carte le dit. */
(function () {
  'use strict';
  var BASE = '../conferences-2026-27.json', NOTES = 'notes-conferences.json';
  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var NB = '\u00a0';

  function pad(n) { return String(n).padStart(2, '0'); }
  function parse(s) { var p = String(s || '').split('-').map(Number); return new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1)); }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function todayIso() { var n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function num(n) { return String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, NB); }

  /* 11 décembre 2026 */
  function date(s) { var d = parse(s); return d.getUTCDate() + NB + MONTHS[d.getUTCMonth()] + NB + d.getUTCFullYear(); }
  /* 11 déc. 2026 */
  function dateShort(s) { var d = parse(s); return d.getUTCDate() + NB + MONTHS_SHORT[d.getUTCMonth()] + NB + d.getUTCFullYear(); }

  /* « du 11 au 13 décembre 2026 », « du 30 janvier au 2 février 2027 », « le 11 décembre 2026 » */
  function range(a, b) {
    if (!a) return '';
    if (!b || a === b) return 'le ' + date(a);
    var x = parse(a), y = parse(b);
    if (x.getUTCMonth() === y.getUTCMonth() && x.getUTCFullYear() === y.getUTCFullYear()) {
      return 'du ' + x.getUTCDate() + ' au ' + y.getUTCDate() + NB + MONTHS[y.getUTCMonth()] + NB + y.getUTCFullYear();
    }
    if (x.getUTCFullYear() === y.getUTCFullYear()) {
      return 'du ' + x.getUTCDate() + NB + MONTHS[x.getUTCMonth()] + ' au ' + date(b);
    }
    return 'du ' + date(a) + ' au ' + date(b);
  }

  /* Version courte pour les cartes : « 11-13 déc. 2026 ». */
  function rangeShort(a, b) {
    if (!a) return '';
    if (!b || a === b) return dateShort(a);
    var x = parse(a), y = parse(b);
    if (x.getUTCMonth() === y.getUTCMonth() && x.getUTCFullYear() === y.getUTCFullYear()) {
      return x.getUTCDate() + '\u2013' + y.getUTCDate() + NB + MONTHS_SHORT[y.getUTCMonth()] + NB + y.getUTCFullYear();
    }
    if (x.getUTCFullYear() === y.getUTCFullYear()) {
      return x.getUTCDate() + NB + MONTHS_SHORT[x.getUTCMonth()] + ' \u2013 ' + dateShort(b);
    }
    return dateShort(a) + ' \u2013 ' + dateShort(b);
  }

  var UNITS = { 'per participant': 'par participant', 'per delegate': 'par délégué', 'per person': 'par personne' };

  function feeLabel(e) {
    var f = e.fee || {};
    if (f.state === 'published') {
      if (f.amount === 0) return 'Gratuit';
      return num(f.amount) + NB + (f.currency || 'MAD') + (f.unit ? NB + (UNITS[f.unit] || f.unit) : '');
    }
    if (f.state === 'third-party') return num(f.low) + '\u2013' + num(f.high) + NB + (f.currency || 'MAD') + ', sur un site d\u2019annonces uniquement';
    if (f.state === 'not-published') return 'Non publié';
    return 'Non indiqué';
  }
  function feeShort(e) {
    var f = e.fee || {};
    if (f.state === 'published') return f.amount === 0 ? 'Gratuit' : num(f.amount) + NB + (f.currency || 'MAD');
    if (f.state === 'third-party') return num(f.low) + '\u2013' + num(f.high) + NB + (f.currency || 'MAD');
    if (f.state === 'not-published') return 'Frais non publiés';
    return 'Frais non indiqués';
  }

  function regLabel(e, notes) {
    var r = e.registration || {}, t = todayIso(), who = (notes && notes.who) || r.who;
    if (r.state === 'opens') {
      if (!r.opens) return 'Pas encore ouvert';
      if (r.opens > t) return 'Ouvre le ' + dateShort(r.opens);
      if (r.opens === t) return 'Ouvre aujourd\u2019hui, le ' + dateShort(r.opens);
      return 'Ouvert depuis le ' + dateShort(r.opens);
    }
    if (r.state === 'open') return (r.opens && r.opens > t ? 'Ouvre le ' + dateShort(r.opens) : 'Ouvert') + (r.closes ? ' jusqu\u2019au ' + dateShort(r.closes) : '');
    if (r.state === 'restricted') return (who || 'Sur invitation') + (r.closes ? ', ferme le ' + dateShort(r.closes) : '');
    if (r.state === 'closed') return 'Fermé' + (r.closes ? ' depuis le ' + dateShort(r.closes) : '');
    if (r.state === 'not-open') return 'Pas encore ouvert';
    if (r.state === 'over') return 'Fermé, la conférence est passée';
    return 'Non indiqué';
  }
  function regShort(e, notes) {
    var r = e.registration || {}, t = todayIso(), who = (notes && notes.who) || r.who;
    if (r.state === 'opens') {
      if (!r.opens) return 'Pas encore ouvert';
      if (r.opens > t) return 'Ouvre le ' + dateShort(r.opens);
      if (r.opens === t) return 'Ouvre aujourd\u2019hui';
      return 'Ouvert';
    }
    if (r.state === 'open') return r.opens && r.opens > t ? 'Ouvre le ' + dateShort(r.opens) : 'Ouvert';
    if (r.state === 'restricted') return who || 'Sur invitation';
    if (r.state === 'closed') return 'Fermé';
    if (r.state === 'not-open') return 'Pas encore ouvert';
    if (r.state === 'over') return 'Terminé';
    return 'Inscriptions non indiquées';
  }

  function datesState(e) {
    switch (e.dates_state) {
      case 'confirmed': return 'Confirmé par l\u2019organisateur';
      case 'listing': return 'D\u2019après une annonce, pas l\u2019organisateur';
      case 'held': return 'Tenue';
      case 'unverified': return 'Non confirmé';
      default: return 'Non vérifié';
    }
  }
  function venueState(e) {
    switch (e.venue_state) {
      case 'confirmed': return 'Confirmé par l\u2019organisateur';
      case 'reported': return 'Rapporté, pas confirmé';
      case 'unconfirmed': return 'Non confirmé';
      default: return 'Non précisé';
    }
  }
  function place(e) { return e.city + (e.venue ? ' \u00b7 ' + e.venue : ' \u00b7 lieu non précisé'); }
  function daysUntil(s) { return Math.round((parse(s) - parse(todayIso())) / 86400000); }

  /* L'étiquette au-dessus des dates dit l'état de la conférence, donc les
     dates seules ne peuvent pas la faire : « cette semaine » au-dessus d'une
     conférence dont les inscriptions sont fermées depuis quinze jours se lit
     comme une invitation à s'inscrire, et la ligne en dessous doit le
     contredire. Une inscription fermée ou restreinte est dite à sa place, sauf
     pendant la conférence, où ce sont les dates qu'un délégué cherche. */
  function cardTag(e, today) {
    var t = today || todayIso(), r = e.registration || {};
    if (e.start <= t && e.end >= t) return 'EN CE MOMENT';
    if (r.state === 'closed') return 'INSCRIPTIONS FERM\u00c9ES';
    if (r.state === 'restricted') return 'INSCRIPTIONS RESTREINTES';
    return Math.round((parse(e.start) - parse(t)) / 86400000) <= 7 ? 'CETTE SEMAINE' : '\u00c0 NOTER';
  }

  var cache = null;
  function load() {
    if (cache) return cache;
    var base = fetch(BASE, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    var notes = fetch(NOTES, { cache: 'no-cache' }).then(function (r) { if (!r.ok) return { conferences: {} }; return r.json(); }).catch(function () { return { conferences: {} }; });
    cache = Promise.all([base, notes]).then(function (out) {
      var j = out[0] || {}, n = (out[1] && out[1].conferences) || {};
      var rows = (j.conferences || []).map(function (c) {
        var e = Object.assign({}, c);
        e.notes = n[c.id] || null;
        e.listed = e.dates_state !== 'unverified';
        if (e.dates_state === 'unverified') e.venue = '';
        e.id = e.id || c.name;
        return e;
      }).sort(function (a, b) { return String(a.start).localeCompare(String(b.start)) || String(a.name).localeCompare(String(b.name)); });
      return { checked: j.checked || null, rows: rows };
    });
    return cache;
  }

  window.MoonFR = {
    load: load, esc: esc, num: num, cap: cap, date: date, dateShort: dateShort, range: range, rangeShort: rangeShort,
    feeLabel: feeLabel, feeShort: feeShort, regLabel: regLabel, regShort: regShort,
    datesState: datesState, venueState: venueState, place: place, daysUntil: daysUntil, cardTag: cardTag,
    todayIso: todayIso, parse: parse, iso: iso, MONTHS: MONTHS, MONTHS_SHORT: MONTHS_SHORT, DAYS: DAYS
  };
})();
