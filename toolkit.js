(function () {
  'use strict';
  const D = window.MOON_DATA || { countries: [], observers: [], eu: [], p5: [], committees: {} };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'moonConsole.v1';
  const toast = (m, ms) => window.showToast && window.showToast(m, ms);

  const MOTION_TYPES = [
    { k: 'adjourn', label: 'Adjourn the meeting', p: 1 },
    { k: 'close', label: 'Close debate', p: 2 },
    { k: 'unmod', label: 'Unmoderated caucus', p: 3 },
    { k: 'mod', label: 'Moderated caucus', p: 4 },
    { k: 'agenda', label: 'Set the agenda', p: 5 },
    { k: 'other', label: 'Other motion', p: 6 }
  ];
  const RULES = {
    simple: 'Simple majority (more For than Against, abstentions ignored)',
    majority: 'Majority of members present (more than half of those present)',
    twothirds: 'Two-thirds majority (of For and Against votes)'
  };
  const TABS = ['setup', 'roll', 'debate', 'motions', 'vote', 'log'];

  function blank() {
    return {
      committee: '', session: '', preset: '', agendas: [], currentAgenda: null, delegates: [], speakers: [],
      speakerTime: 60, timer: { who: null, label: '', limit: 60, remaining: 60, kind: 'speech' },
      mod: null, unmod: null, motions: [], vote: { subject: 'custom', custom: '', rule: 'simple', votes: {} },
      log: [], seq: 1, tab: 'setup', sound: true
    };
  }
  let S = blank();
  try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(blank(), JSON.parse(r)); } catch (e) { /* storage unavailable */ }
  let running = false, unmodRunning = false, clearArm = false, resetArm = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  const pad = n => String(n).padStart(2, '0');
  const fmt = sec => pad(Math.floor(Math.max(sec, 0) / 60)) + ':' + pad(Math.max(sec, 0) % 60);
  const nameOf = id => (S.delegates.find(d => d.id === id) || {}).name || '';
  const present = () => S.delegates.filter(d => d.st !== 'absent');
  const agendaOf = id => (S.agendas.find(a => a.id === id) || {}).title || '';
  const log = text => { S.log.unshift({ t: Date.now(), text }); if (S.log.length > 500) S.log.length = 500; };
  const clock = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
  const opt = (v, l, sel) => '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>';

  /* ---------- sound ---------- */
  let ac = null;
  function tone(freq, dur, when, vol, type) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.2, ac.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
      o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + when); o.stop(ac.currentTime + when + dur);
    } catch (e) { /* audio unavailable */ }
  }
  const beep = () => { tone(880, 0.25, 0, 0.25); tone(880, 0.25, 0.35, 0.25); tone(660, 0.45, 0.7, 0.25); };
  const knock = n => { for (let i = 0; i < n; i++) tone(120, 0.12, i * 0.22, 0.6, 'square'); };

  /* ---------- timer logic ---------- */
  function setSpeaker(id, limit, kind) {
    S.timer = { who: id, label: nameOf(id), limit, remaining: limit, kind: kind || 'speech' };
  }
  function speechLimit() { return S.mod ? Math.max(Math.min(S.mod.per, S.mod.remaining), 1) : S.speakerTime; }
  function nextSpeaker() {
    if (!S.speakers.length) { toast('The speakers list is empty.'); return; }
    const id = S.speakers.shift();
    setSpeaker(id, speechLimit()); running = true;
    log('Speaker: ' + nameOf(id) + ' has the floor (' + fmt(S.timer.limit) + ')');
    renderAll();
  }
  function speakNow(id) {
    S.speakers = S.speakers.filter(x => x !== id);
    setSpeaker(id, speechLimit()); running = true;
    log('Speaker: ' + nameOf(id) + ' has the floor (' + fmt(S.timer.limit) + ')');
    renderAll();
  }
  function startPause() {
    if (!S.timer.who) { nextSpeaker(); return; }
    if (S.timer.remaining <= 0) { S.timer.remaining = S.timer.limit; }
    running = !running; tickUI(); save();
  }
  function resetTimer() { S.timer.remaining = S.timer.limit; running = false; tickUI(); save(); }
  function endSpeech(msg) {
    if (msg) log(msg);
    S.timer = { who: null, label: '', limit: S.speakerTime, remaining: S.speakerTime, kind: 'speech' };
    running = false; renderAll();
  }
  function yieldChair() {
    if (!S.timer.who) return;
    endSpeech(S.timer.label + ' yielded the floor to the Chair (' + fmt(S.timer.remaining) + ' left)');
  }
  function yieldDelegate() {
    const sel = $('yTarget'); if (!S.timer.who || !sel || !sel.value) { toast('Choose a delegate to yield to.'); return; }
    if (S.timer.remaining <= 0) { toast('No time left to yield.'); return; }
    const from = S.timer.label, left = S.timer.remaining, wasRunning = running;
    setSpeaker(sel.value, left, 'speech'); running = wasRunning;
    log(from + ' yielded ' + fmt(left) + ' to ' + nameOf(sel.value));
    renderAll();
  }
  function yieldQuestions() {
    if (!S.timer.who) return;
    S.timer.kind = 'questions';
    log(S.timer.label + ' yielded the remaining time (' + fmt(S.timer.remaining) + ') to questions');
    renderAll();
  }
  function timeUp() {
    running = false; beep();
    log((S.timer.label || 'Speaker') + ': time elapsed');
    toast('Time is up' + (S.timer.label ? ' for ' + S.timer.label : '') + '.', 3000);
    renderAll();
  }

  function tick() {
    let changed = false;
    if (running && S.timer.who) {
      S.timer.remaining--; changed = true;
      if (S.mod) {
        S.mod.remaining--;
        if (S.mod.remaining <= 0) {
          S.mod.remaining = 0; running = false; beep();
          log('Moderated caucus ended: total time elapsed (' + S.mod.topic + ')'); toast('The caucus time is up.', 3000);
          S.mod = null; renderAll(); save(); return;
        }
      }
      if (S.timer.remaining <= 0) { S.timer.remaining = 0; timeUp(); save(); return; }
    }
    if (unmodRunning && S.unmod) {
      S.unmod.remaining--; changed = true;
      if (S.unmod.remaining <= 0) {
        S.unmod.remaining = 0; unmodRunning = false; beep();
        log('Unmoderated caucus ended'); toast('The unmoderated caucus is over.', 3000); renderAll();
      }
    }
    if (changed) { tickUI(); save(); }
  }
  setInterval(tick, 1000);

  function tickUI() {
    const t = S.timer;
    if ($('tDisp')) {
      $('tDisp').textContent = fmt(t.remaining);
      $('tDisp').classList.toggle('warn', t.remaining <= 10 && t.remaining > 0);
      $('tDisp').classList.toggle('done', !!t.who && t.remaining === 0);
      $('tBar').style.width = (t.limit ? (t.remaining / t.limit) * 100 : 0) + '%';
      $('tName').textContent = t.who ? t.label + (t.kind === 'questions' ? ' · taking questions' : '') : 'No one has the floor';
      $('bStart').textContent = running ? 'Pause' : (t.who && t.remaining < t.limit && t.remaining > 0 ? 'Resume' : 'Start');
    }
    if ($('modRem') && S.mod) $('modRem').textContent = fmt(S.mod.remaining);
    if ($('unDisp') && S.unmod) $('unDisp').textContent = fmt(S.unmod.remaining);
    if ($('unStart')) $('unStart').textContent = unmodRunning ? 'Pause' : 'Start';
    renderBar();
  }

  /* ---------- motions ---------- */
  function motionLabel(m) { return (MOTION_TYPES.find(t => t.k === m.type) || {}).label || m.type; }
  function motionDetail(m) {
    if (m.type === 'mod') return m.topic + ' · ' + m.total + ' min total · ' + m.per + ' s per speaker';
    if (m.type === 'unmod') return m.total + ' min';
    if (m.type === 'agenda') return agendaOf(m.agendaId) || 'Agenda item';
    return m.note || '';
  }
  function applyMotion(m, passed) {
    m.status = passed ? 'passed' : 'failed';
    log('Motion ' + (passed ? 'PASSED' : 'FAILED') + ': ' + motionLabel(m) + (motionDetail(m) ? ' (' + motionDetail(m) + ')' : '') + (m.by ? ', by ' + nameOf(m.by) : ''));
    if (!passed) return;
    if (m.type === 'mod') { S.mod = { topic: m.topic, total: m.total * 60, remaining: m.total * 60, per: m.per }; S.unmod = null; unmodRunning = false; S.tab = 'debate'; }
    else if (m.type === 'unmod') { S.unmod = { total: m.total * 60, remaining: m.total * 60 }; S.mod = null; unmodRunning = false; S.tab = 'debate'; }
    else if (m.type === 'agenda') { S.currentAgenda = m.agendaId; S.tab = 'debate'; }
    else if (m.type === 'close') { S.mod = null; S.unmod = null; unmodRunning = false; S.tab = 'vote'; log('Debate closed: moving to voting procedure'); }
    else if (m.type === 'adjourn') { running = false; unmodRunning = false; knock(3); log('Meeting adjourned'); }
  }

  /* ---------- rendering ---------- */
  function renderBar() {
    const bar = $('consoleBar'); if (!bar) return;
    const p = present().length;
    bar.innerHTML = '<div><strong>' + esc(S.committee || 'Untitled committee') + '</strong><small>' + esc(S.session || 'Session not named') + '</small></div>' +
      '<div class="bar-stat"><small>AGENDA</small><strong>' + esc(agendaOf(S.currentAgenda) || 'Not set') + '</strong></div>' +
      '<div class="bar-stat"><small>PRESENT</small><strong>' + p + ' / ' + S.delegates.length + '</strong></div>' +
      '<div class="bar-stat"><small>FLOOR</small><strong>' + esc(S.timer.who ? S.timer.label : (S.mod ? 'Moderated caucus' : (S.unmod ? 'Unmoderated caucus' : 'Formal debate'))) + '</strong></div>' +
      '<div class="bar-actions"><button type="button" class="button button-primary button-small" data-act="gavel">Gavel</button><button type="button" class="button button-ghost button-small" data-act="sound">Sound: ' + (S.sound ? 'on' : 'off') + '</button></div>';
  }

  function renderSetup() {
    const presets = Object.keys(D.committees).map(k => opt(k, D.committees[k].short + ' — ' + D.committees[k].name, S.preset === k)).join('');
    const agendas = S.agendas.map(a => '<li><span>' + esc(a.title) + (a.id === S.currentAgenda ? ' <em class="tag-now">current</em>' : '') + '</span><button type="button" class="x-btn" data-act="delAgenda" data-id="' + a.id + '" aria-label="Remove">×</button></li>').join('') || '<li class="empty">No agenda items yet.</li>';
    const chips = S.delegates.map(d => '<span class="chip">' + esc(d.name) + '<button type="button" class="x-btn" data-act="delDelegate" data-id="' + d.id + '" aria-label="Remove ' + esc(d.name) + '">×</button></span>').join('') || '<span class="empty">No delegations yet. Add countries below.</span>';
    const dl = D.countries.concat(D.observers).map(c => '<option value="' + esc(c) + '">').join('');
    $('p-setup').innerHTML =
      '<div class="c-grid two"><div class="c-card"><div class="eyebrow">SESSION</div>' +
      '<label class="c-field">Committee name<input id="fCommittee" value="' + esc(S.committee) + '" placeholder="e.g. UNHRC"></label>' +
      '<label class="c-field">Conference or session<input id="fSession" value="' + esc(S.session) + '" placeholder="e.g. LMUN 2026, Session 1"></label>' +
      '<label class="c-field">Load agenda items from an Academy committee<select id="fPreset"><option value="">Choose a committee…</option>' + presets + '</select></label>' +
      '<button type="button" class="button button-ghost button-small" data-act="loadPreset">Load topics as agenda items</button></div>' +
      '<div class="c-card"><div class="eyebrow">AGENDA ITEMS</div><div class="add-row"><input id="fAgenda" placeholder="Add an agenda item"><button type="button" class="button button-primary button-small" data-act="addAgenda">Add</button></div><ul class="c-list">' + agendas + '</ul></div></div>' +
      '<div class="c-card"><div class="eyebrow">DELEGATIONS (' + S.delegates.length + ')</div>' +
      '<div class="add-row"><input id="fCountry" list="countryList" placeholder="Search a country, or type a custom delegation" autocomplete="off"><button type="button" class="button button-primary button-small" data-act="addCountry">Add</button></div><datalist id="countryList">' + dl + '</datalist>' +
      '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="addAll">All UN members (193)</button><button type="button" class="button button-ghost button-small" data-act="addEU">EU members (27)</button><button type="button" class="button button-ghost button-small" data-act="addP5">Permanent 5</button><button type="button" class="button button-ghost button-small" data-act="clearDelegates">Clear all</button></div>' +
      '<div class="chips">' + chips + '</div></div>' +
      '<div class="c-card"><div class="eyebrow">NEW SESSION</div><p class="c-note">Clears the roll, speakers, motions, votes and log, but keeps your setup.</p><button type="button" class="button button-ghost button-small" data-act="resetSession">' + (resetArm ? 'Click again to confirm' : 'Reset session') + '</button></div>';
  }

  function renderRoll() {
    const ds = S.delegates, p = ds.filter(d => d.st !== 'absent').length, pv = ds.filter(d => d.st === 'pv').length;
    if (!ds.length) { $('p-roll').innerHTML = '<div class="c-card"><p class="empty">Add delegations in Setup to take roll.</p></div>'; return; }
    const rows = ds.map(d => '<div class="roll-row"><span class="roll-name">' + esc(d.name) + '</span><span class="seg">' +
      [['absent', 'Absent'], ['present', 'Present'], ['pv', 'Present & voting']].map(([k, l]) => '<button type="button" class="' + (d.st === k ? 'on ' : '') + 'st-' + k + '" data-act="setStatus" data-id="' + d.id + '" data-st="' + k + '">' + l + '</button>').join('') + '</span></div>').join('');
    $('p-roll').innerHTML = '<div class="c-card"><div class="stat-row"><div><small>PRESENT</small><strong>' + p + '</strong></div><div><small>PRESENT &amp; VOTING</small><strong>' + pv + '</strong></div><div><small>ABSENT</small><strong>' + (ds.length - p) + '</strong></div><div><small>SIMPLE MAJORITY</small><strong>' + (p ? Math.floor(p / 2) + 1 : 0) + '</strong></div><div><small>TWO-THIRDS</small><strong>' + Math.ceil(p * 2 / 3) + '</strong></div></div>' +
      '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="allPresent">Mark all present</button><button type="button" class="button button-ghost button-small" data-act="allAbsent">Reset roll</button></div><div class="roll-list">' + rows + '</div></div>';
  }

  function renderDebate() {
    const pres = present();
    if (!pres.length) { $('p-debate').innerHTML = '<div class="c-card"><p class="empty">Take roll first: mark at least one delegation as present.</p></div>'; return; }
    const agOpts = '<option value="">No agenda set</option>' + S.agendas.map(a => opt(a.id, a.title, a.id === S.currentAgenda)).join('');
    const addOpts = '<option value="">Add to speakers list…</option>' + pres.filter(d => !S.speakers.includes(d.id)).map(d => opt(d.id, d.name)).join('');
    const yOpts = '<option value="">Choose a delegate…</option>' + pres.filter(d => d.id !== S.timer.who).map(d => opt(d.id, d.name)).join('');
    const presets = [30, 45, 60, 90, 120, 180].map(s => '<button type="button" class="' + (S.speakerTime === s ? 'on' : '') + '" data-act="speechTime" data-s="' + s + '"' + (S.mod ? ' disabled' : '') + '>' + fmt(s) + '</button>').join('');
    const list = S.speakers.map((id, i) => '<li><span class="q-num">' + (i + 1) + '</span><span class="q-name">' + esc(nameOf(id)) + '</span><span class="q-btns"><button type="button" data-act="speakNow" data-id="' + id + '" title="Give the floor now">Speak</button><button type="button" data-act="up" data-id="' + id + '" aria-label="Move up">↑</button><button type="button" data-act="down" data-id="' + id + '" aria-label="Move down">↓</button><button type="button" data-act="rmSpeaker" data-id="' + id + '" aria-label="Remove">×</button></span></li>').join('') || '<li class="empty">The speakers list is empty.</li>';
    let caucus = '';
    if (S.mod) caucus = '<div class="c-card caucus"><div class="eyebrow">MODERATED CAUCUS</div><h3>' + esc(S.mod.topic) + '</h3><div class="caucus-row"><div><small>TOTAL LEFT</small><strong id="modRem">' + fmt(S.mod.remaining) + '</strong></div><div><small>PER SPEAKER</small><strong>' + fmt(S.mod.per) + '</strong></div></div><button type="button" class="button button-ghost button-small" data-act="endMod">End caucus</button></div>';
    else if (S.unmod) caucus = '<div class="c-card caucus"><div class="eyebrow">UNMODERATED CAUCUS</div><div class="timer-big small" id="unDisp">' + fmt(S.unmod.remaining) + '</div><div class="btn-row"><button type="button" class="button button-primary button-small" id="unStart" data-act="unStart">' + (unmodRunning ? 'Pause' : 'Start') + '</button><button type="button" class="button button-ghost button-small" data-act="unPlus">+1 min</button><button type="button" class="button button-ghost button-small" data-act="endUnmod">End caucus</button></div></div>';
    $('p-debate').innerHTML =
      '<div class="c-card status-card"><label class="c-field inline">Agenda item<select id="fCurAgenda">' + agOpts + '</select></label><span class="mode-badge">' + (S.mod ? 'Moderated caucus' : (S.unmod ? 'Unmoderated caucus' : 'Formal debate')) + '</span></div>' +
      '<div class="c-grid timer-grid"><div class="c-card timer-card2"><div class="eyebrow">DELEGATE TIMER</div><div class="spk-name" id="tName"></div><div class="timer-big" id="tDisp">01:00</div><div class="timer-bar"><div id="tBar"></div></div>' +
      '<div class="preset-row">' + presets + '</div>' +
      '<div class="btn-row center"><button type="button" class="button button-primary" id="bStart" data-act="start">Start</button><button type="button" class="button button-ghost" data-act="resetT">Reset</button><button type="button" class="button button-ghost" data-act="next">Next speaker</button></div>' +
      '<div class="yield-box"><div class="eyebrow">YIELD</div><div class="yield-row"><button type="button" class="button button-ghost button-small" data-act="yChair"' + (S.timer.who ? '' : ' disabled') + '>Yield to Chair</button><button type="button" class="button button-ghost button-small" data-act="yQ"' + (S.timer.who ? '' : ' disabled') + '>Yield to questions</button></div><div class="yield-row"><select id="yTarget">' + yOpts + '</select><button type="button" class="button button-ghost button-small" data-act="yDel"' + (S.timer.who ? '' : ' disabled') + '>Yield time to delegate</button></div></div></div>' +
      '<div class="c-stack"><div class="c-card"><div class="eyebrow">SPEAKERS LIST (' + S.speakers.length + ')</div><div class="add-row"><select id="fAddSpeaker">' + addOpts + '</select></div><ol class="q-list">' + list + '</ol><button type="button" class="button button-ghost button-small" data-act="clearSpeakers">Clear list</button></div>' + caucus + '</div></div>';
    tickUI();
  }

  function renderMotions() {
    const pres = present();
    const types = MOTION_TYPES.map(t => opt(t.k, t.label)).join('');
    const proposers = '<option value="">Proposed by (optional)</option>' + pres.map(d => opt(d.id, d.name)).join('');
    const ags = S.agendas.map(a => opt(a.id, a.title)).join('') || '<option value="">Add agenda items in Setup</option>';
    const pending = S.motions.filter(m => m.status === 'pending'), done = S.motions.filter(m => m.status !== 'pending');
    const row = m => '<li class="motion-row ' + m.status + '"><div><strong>' + esc(motionLabel(m)) + '</strong><small>' + esc(motionDetail(m)) + (m.by ? ' · ' + esc(nameOf(m.by)) : '') + '</small></div><div class="q-btns">' +
      (m.status === 'pending' ? '<button type="button" data-act="voteMotion" data-id="' + m.id + '">Vote</button><button type="button" data-act="passMotion" data-id="' + m.id + '">Pass</button><button type="button" data-act="failMotion" data-id="' + m.id + '">Fail</button>' : '<span class="res-tag ' + m.status + '">' + m.status + '</span>') +
      '<button type="button" data-act="rmMotion" data-id="' + m.id + '" aria-label="Remove">×</button></div></li>';
    $('p-motions').innerHTML =
      '<div class="c-grid two"><div class="c-card"><div class="eyebrow">NEW MOTION</div>' +
      '<label class="c-field">Motion<select id="mType">' + types + '</select></label>' +
      '<label class="c-field">Proposed by<select id="mBy">' + proposers + '</select></label>' +
      '<div data-for="mod"><label class="c-field">Topic of the caucus<input id="mTopic" placeholder="e.g. Humanitarian access"></label><div class="two-inputs"><label class="c-field">Total time (minutes)<input id="mTotal" type="number" min="1" value="10"></label><label class="c-field">Speaking time (seconds)<input id="mPer" type="number" min="10" value="45"></label></div></div>' +
      '<div data-for="unmod" hidden><label class="c-field">Duration (minutes)<input id="mUnmod" type="number" min="1" value="5"></label></div>' +
      '<div data-for="agenda" hidden><label class="c-field">Agenda item<select id="mAgenda">' + ags + '</select></label></div>' +
      '<div data-for="other" hidden><label class="c-field">Note<input id="mNote" placeholder="e.g. Introduce draft resolution 1.1"></label></div>' +
      '<button type="button" class="button button-primary button-small" data-act="addMotion">Add motion to the floor</button></div>' +
      '<div class="c-card"><div class="eyebrow">MOTIONS ON THE FLOOR (' + pending.length + ')</div><ul class="motion-list">' + (pending.map(row).join('') || '<li class="empty">No motions on the floor.</li>') + '</ul><button type="button" class="button button-ghost button-small" data-act="sortMotions">Sort by suggested order</button><p class="c-note">Suggested order is from most to least disruptive. Your rules of procedure decide the actual order.</p>' +
      (done.length ? '<div class="eyebrow done-eyebrow">DECIDED</div><ul class="motion-list">' + done.map(row).join('') + '</ul>' : '') + '</div></div>';
    toggleMotionFields();
  }
  function toggleMotionFields() {
    const t = $('mType'); if (!t) return;
    document.querySelectorAll('#p-motions [data-for]').forEach(el => { el.hidden = el.dataset.for !== t.value; });
  }

  function tally() {
    const v = S.vote.votes, pres = present().map(d => d.id);
    let f = 0, a = 0, x = 0;
    pres.forEach(id => { if (v[id] === 'f') f++; else if (v[id] === 'a') a++; else if (v[id] === 'x') x++; });
    const cast = f + a + x, p = pres.length;
    let passes = false, need = '';
    if (S.vote.rule === 'simple') { passes = f > a; need = 'More For than Against'; }
    else if (S.vote.rule === 'majority') { passes = f > p / 2; need = (Math.floor(p / 2) + 1) + ' For needed'; }
    else { passes = f > 0 && f >= (2 / 3) * (f + a); need = 'At least ' + Math.ceil((2 / 3) * (f + a)) + ' of ' + (f + a); }
    return { f, a, x, cast, p, passes, need };
  }
  function renderVote() {
    const pres = present();
    if (!pres.length) { $('p-vote').innerHTML = '<div class="c-card"><p class="empty">Take roll first: mark at least one delegation as present.</p></div>'; return; }
    const pending = S.motions.filter(m => m.status === 'pending');
    const subjects = pending.map(m => opt('m:' + m.id, 'Motion: ' + motionLabel(m) + (motionDetail(m) ? ' (' + motionDetail(m) + ')' : ''), S.vote.subject === 'm:' + m.id)).join('') + opt('custom', 'Other item (draft resolution, amendment…)', S.vote.subject === 'custom');
    const rules = Object.keys(RULES).map(k => opt(k, RULES[k], S.vote.rule === k)).join('');
    const t = tally();
    const rows = pres.map(d => {
      const cur = S.vote.votes[d.id];
      const btn = (k, l, dis) => '<button type="button" class="vb-' + k + (cur === k ? ' on' : '') + '" data-act="cast" data-id="' + d.id + '" data-v="' + k + '"' + (dis ? ' disabled title="Present and voting delegates cannot abstain"' : '') + '>' + l + '</button>';
      return '<div class="roll-row"><span class="roll-name">' + esc(d.name) + (d.st === 'pv' ? ' <em class="tag-now">P&amp;V</em>' : '') + '</span><span class="seg">' + btn('f', 'For') + btn('a', 'Against') + btn('x', 'Abstain', d.st === 'pv') + '</span></div>';
    }).join('');
    $('p-vote').innerHTML = '<div class="c-card"><div class="eyebrow">VOTING PROCEDURE</div><div class="c-grid two flat"><label class="c-field">Subject of the vote<select id="vSubject">' + subjects + '</select></label><label class="c-field">Required majority<select id="vRule">' + rules + '</select></label></div>' +
      (S.vote.subject === 'custom' ? '<label class="c-field">Describe the item<input id="vCustom" value="' + esc(S.vote.custom) + '" placeholder="e.g. Draft Resolution 1.1"></label>' : '') +
      '<div class="tally"><div class="t-for"><small>FOR</small><strong>' + t.f + '</strong></div><div class="t-against"><small>AGAINST</small><strong>' + t.a + '</strong></div><div class="t-abs"><small>ABSTAIN</small><strong>' + t.x + '</strong></div><div class="t-res ' + (t.cast ? (t.passes ? 'pass' : 'fail') : '') + '"><small>' + (t.cast ? esc(t.need) : 'NO VOTES YET') + '</small><strong>' + (t.cast ? (t.passes ? 'Passes' : 'Fails') : '—') + '</strong></div></div>' +
      '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="record"' + (t.cast ? '' : ' disabled') + '>Record result</button><button type="button" class="button button-ghost button-small" data-act="resetVotes">Reset votes</button><button type="button" class="button button-ghost button-small" data-act="allFor">Everyone For</button></div>' +
      '<div class="roll-list">' + rows + '</div></div>';
  }

  function renderLog() {
    const items = S.log.map(l => '<li><time>' + clock(l.t) + '</time><span>' + esc(l.text) + '</span></li>').join('') || '<li class="empty">Nothing logged yet. Roll calls, speeches, yields, motions and votes appear here.</li>';
    $('p-log').innerHTML = '<div class="c-card"><div class="eyebrow">SESSION LOG (' + S.log.length + ')</div><div class="btn-row"><button type="button" class="button button-primary button-small" data-act="exportLog">Download .txt</button><button type="button" class="button button-ghost button-small" data-act="clearLog">' + (clearArm ? 'Click again to confirm' : 'Clear log') + '</button></div><ul class="log-list">' + items + '</ul></div>';
  }

  function showTab() {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    document.querySelectorAll('.console-panel').forEach(p => { p.hidden = p.id !== 'p-' + S.tab; });
  }
  function renderAll() {
    renderBar(); renderSetup(); renderRoll(); renderDebate(); renderMotions(); renderVote(); renderLog(); showTab();
    save();
  }

  /* ---------- actions ---------- */
  const uid = () => 'x' + (S.seq++);
  function addDelegate(name) {
    name = name.trim(); if (!name) return false;
    if (S.delegates.some(d => d.name.toLowerCase() === name.toLowerCase())) { toast(name + ' is already added.'); return false; }
    S.delegates.push({ id: uid(), name, st: 'absent' }); return true;
  }
  function addMany(list) { let n = 0; list.forEach(c => { if (!S.delegates.some(d => d.name === c)) { S.delegates.push({ id: uid(), name: c, st: 'absent' }); n++; } }); toast(n + ' delegations added.'); }

  const actions = {
    gavel() { knock(1); log('Gavel: the Chair calls the committee to order'); toast('Order in the committee.'); renderLog(); save(); },
    sound() { S.sound = !S.sound; renderAll(); },
    loadPreset() {
      const k = $('fPreset').value; if (!k) { toast('Choose a committee first.'); return; }
      S.preset = k; if (!S.committee) S.committee = D.committees[k].short;
      D.committees[k].topics.forEach(t => { if (!S.agendas.some(a => a.title === t)) S.agendas.push({ id: uid(), title: t }); });
      if (!S.currentAgenda && S.agendas.length) S.currentAgenda = S.agendas[0].id;
      toast('Agenda items loaded.'); renderAll();
    },
    addAgenda() { const i = $('fAgenda'); const t = i.value.trim(); if (!t) return; S.agendas.push({ id: uid(), title: t }); if (!S.currentAgenda) S.currentAgenda = S.agendas[0].id; renderAll(); },
    delAgenda(id) { S.agendas = S.agendas.filter(a => a.id !== id); if (S.currentAgenda === id) S.currentAgenda = S.agendas[0] ? S.agendas[0].id : null; renderAll(); },
    addCountry() { const i = $('fCountry'); if (addDelegate(i.value)) renderAll(); else i.value = ''; },
    addAll() { addMany(D.countries.concat(D.observers)); renderAll(); },
    addEU() { addMany(D.eu); renderAll(); },
    addP5() { addMany(D.p5); renderAll(); },
    clearDelegates() { S.delegates = []; S.speakers = []; S.vote.votes = {}; endSpeech(); },
    delDelegate(id) { S.delegates = S.delegates.filter(d => d.id !== id); S.speakers = S.speakers.filter(x => x !== id); delete S.vote.votes[id]; if (S.timer.who === id) { endSpeech(); return; } renderAll(); },
    resetSession() {
      if (!resetArm) { resetArm = true; renderSetup(); setTimeout(() => { resetArm = false; renderSetup(); }, 4000); return; }
      resetArm = false; S.delegates.forEach(d => { d.st = 'absent'; }); S.speakers = []; S.motions = []; S.mod = null; S.unmod = null; S.log = [];
      S.vote = { subject: 'custom', custom: '', rule: 'simple', votes: {} }; unmodRunning = false; endSpeech(); toast('New session started.');
    },
    setStatus(id, el) { const d = S.delegates.find(x => x.id === id); if (!d) return; const was = d.st; d.st = el.dataset.st; if (d.st === 'absent') { S.speakers = S.speakers.filter(x => x !== id); delete S.vote.votes[id]; } if (was !== d.st) log('Roll call: ' + d.name + ' is ' + ({ absent: 'absent', present: 'present', pv: 'present and voting' })[d.st]); renderAll(); },
    allPresent() { S.delegates.forEach(d => { if (d.st === 'absent') d.st = 'present'; }); log('Roll call: all delegations marked present'); renderAll(); },
    allAbsent() { S.delegates.forEach(d => { d.st = 'absent'; }); S.speakers = []; S.vote.votes = {}; renderAll(); },
    speechTime(id, el) { S.speakerTime = Number(el.dataset.s); if (!running && !S.mod) { S.timer.limit = S.speakerTime; S.timer.remaining = S.speakerTime; } renderAll(); },
    start() { startPause(); },
    resetT() { resetTimer(); },
    next() { nextSpeaker(); },
    yChair() { yieldChair(); }, yDel() { yieldDelegate(); }, yQ() { yieldQuestions(); },
    speakNow(id) { speakNow(id); },
    up(id) { const i = S.speakers.indexOf(id); if (i > 0) { [S.speakers[i - 1], S.speakers[i]] = [S.speakers[i], S.speakers[i - 1]]; renderAll(); } },
    down(id) { const i = S.speakers.indexOf(id); if (i > -1 && i < S.speakers.length - 1) { [S.speakers[i + 1], S.speakers[i]] = [S.speakers[i], S.speakers[i + 1]]; renderAll(); } },
    rmSpeaker(id) { S.speakers = S.speakers.filter(x => x !== id); renderAll(); },
    clearSpeakers() { S.speakers = []; renderAll(); },
    endMod() { log('Moderated caucus ended by the Chair'); S.mod = null; renderAll(); },
    unStart() { unmodRunning = !unmodRunning; tickUI(); },
    unPlus() { if (S.unmod) { S.unmod.remaining += 60; tickUI(); save(); } },
    endUnmod() { log('Unmoderated caucus ended by the Chair'); S.unmod = null; unmodRunning = false; renderAll(); },
    addMotion() {
      const type = $('mType').value, m = { id: uid(), type, by: $('mBy').value || null, status: 'pending' };
      if (type === 'mod') { m.topic = $('mTopic').value.trim() || 'General debate'; m.total = Math.max(1, Number($('mTotal').value) || 10); m.per = Math.max(10, Number($('mPer').value) || 45); }
      else if (type === 'unmod') { m.total = Math.max(1, Number($('mUnmod').value) || 5); }
      else if (type === 'agenda') { m.agendaId = $('mAgenda').value; if (!m.agendaId) { toast('Add an agenda item in Setup first.'); return; } }
      else { m.note = $('mNote').value.trim(); }
      S.motions.push(m); log('Motion on the floor: ' + motionLabel(m) + (motionDetail(m) ? ' (' + motionDetail(m) + ')' : '') + (m.by ? ', by ' + nameOf(m.by) : '')); renderAll();
    },
    sortMotions() { const p = k => (MOTION_TYPES.find(t => t.k === k) || { p: 9 }).p; S.motions.sort((a, b) => p(a.type) - p(b.type)); renderAll(); },
    voteMotion(id) { S.vote = { subject: 'm:' + id, custom: '', rule: S.vote.rule, votes: {} }; S.tab = 'vote'; renderAll(); },
    passMotion(id) { const m = S.motions.find(x => x.id === id); if (m) { applyMotion(m, true); renderAll(); } },
    failMotion(id) { const m = S.motions.find(x => x.id === id); if (m) { applyMotion(m, false); renderAll(); } },
    rmMotion(id) { S.motions = S.motions.filter(m => m.id !== id); renderAll(); },
    cast(id, el) { const v = el.dataset.v; if (S.vote.votes[id] === v) delete S.vote.votes[id]; else S.vote.votes[id] = v; renderVote(); save(); },
    allFor() { present().forEach(d => { S.vote.votes[d.id] = 'f'; }); renderVote(); save(); },
    resetVotes() { S.vote.votes = {}; renderVote(); save(); },
    record() {
      const t = tally(); const subj = S.vote.subject;
      const m = subj.startsWith('m:') ? S.motions.find(x => x.id === subj.slice(2)) : null;
      const label = m ? motionLabel(m) : (S.vote.custom.trim() || 'Item');
      log('Vote on ' + label + ': ' + t.f + ' for, ' + t.a + ' against, ' + t.x + ' abstaining → ' + (t.passes ? 'PASSES' : 'FAILS'));
      if (m) applyMotion(m, t.passes);
      S.vote.votes = {}; if (m) S.vote.subject = 'custom'; toast(label + (t.passes ? ' passes.' : ' fails.')); renderAll();
    },
    exportLog() {
      const head = (S.committee || 'Committee') + (S.session ? ' — ' + S.session : '') + '\nAgenda: ' + (agendaOf(S.currentAgenda) || 'not set') + '\n\n';
      const text = head + S.log.slice().reverse().map(l => clock(l.t) + '  ' + l.text).join('\n') + '\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'session-log.txt';
      document.body.appendChild(a); a.click(); a.remove();
    },
    clearLog() { if (!clearArm) { clearArm = true; renderLog(); setTimeout(() => { clearArm = false; renderLog(); }, 4000); return; } clearArm = false; S.log = []; renderAll(); }
  };

  const root = $('console');
  if (!root) return;
  root.addEventListener('click', e => {
    const tab = e.target.closest('.tab-btn');
    if (tab) { S.tab = tab.dataset.tab; showTab(); save(); return; }
    const b = e.target.closest('[data-act]');
    if (b && actions[b.dataset.act] && !b.disabled) actions[b.dataset.act](b.dataset.id, b);
  });
  root.addEventListener('input', e => {
    if (e.target.id === 'fCommittee') { S.committee = e.target.value; renderBar(); save(); }
    else if (e.target.id === 'fSession') { S.session = e.target.value; renderBar(); save(); }
    else if (e.target.id === 'vCustom') { S.vote.custom = e.target.value; save(); }
  });
  root.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'fPreset') { S.preset = e.target.value; save(); }
    else if (id === 'fCurAgenda') { S.currentAgenda = e.target.value || null; if (S.currentAgenda) log('Agenda item: ' + agendaOf(S.currentAgenda)); renderAll(); }
    else if (id === 'fAddSpeaker') { if (e.target.value) { S.speakers.push(e.target.value); log('Speakers list: ' + nameOf(e.target.value) + ' added'); renderAll(); } }
    else if (id === 'mType') toggleMotionFields();
    else if (id === 'vSubject') { S.vote.subject = e.target.value; S.vote.votes = {}; renderAll(); }
    else if (id === 'vRule') { S.vote.rule = e.target.value; renderAll(); }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'fCountry') { e.preventDefault(); actions.addCountry(); }
    if (e.key === 'Enter' && e.target.id === 'fAgenda') { e.preventDefault(); actions.addAgenda(); }
  });
  document.addEventListener('keydown', e => {
    if (S.tab !== 'debate' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
    if (e.code === 'Space') { e.preventDefault(); startPause(); }
    else if (e.key === 'n' || e.key === 'N') nextSpeaker();
  });

  if (!TABS.includes(S.tab)) S.tab = 'setup';
  S.timer.remaining = Math.min(S.timer.remaining, S.timer.limit);
  renderAll();

  /* ---------- position paper planner ---------- */
  const ids = [['pp-country', 'Country'], ['pp-committee', 'Committee'], ['pp-topic', 'Topic']];
  const secs = [['pp-bg', '1. Background'], ['pp-past', '2. Past international action'], ['pp-pos', '3. Country position'], ['pp-sol', '4. Proposed solutions'], ['pp-src', '5. Sources']];
  function outline() {
    let t = 'POSITION PAPER OUTLINE\n\n';
    ids.forEach(([id, l]) => { t += l + ': ' + ($(id).value.trim() || '—') + '\n'; });
    secs.forEach(([id, l]) => { t += '\n' + l + '\n' + ($(id).value.trim() || '—') + '\n'; });
    return t;
  }
  if ($('ppCopy')) {
    $('ppCopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(outline()); toast('Outline copied.'); }
      catch (e) { const ta = document.createElement('textarea'); ta.value = outline(); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Outline copied.'); }
    });
    $('ppDownload').addEventListener('click', () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([outline()], { type: 'text/plain' }));
      a.download = 'position-paper-outline.txt'; document.body.appendChild(a); a.click(); a.remove();
    });
    $('ppClear').addEventListener('click', () => { ids.concat(secs).forEach(([id]) => { $(id).value = ''; }); });
  }
})();
