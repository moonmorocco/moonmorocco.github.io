(function () {
  const EVENTS = [
    { id: 'lmun', name: 'LMUN', start: '2026-12-11', end: '2026-12-13', cls: 'ev-lmun',
      city: 'Fes', venue: 'EUROMED',
      note: 'Three days of committee sessions, Friday to Sunday.' },
    { id: 'voxmun', name: 'VOXMUN', start: '2027-01-29', end: '2027-01-31', cls: 'ev-vox',
      city: 'Rabat', venue: 'UIR',
      note: 'Runs the same weekend as PULSEMUN.' },
    { id: 'pulsemun', name: 'PULSEMUN', start: '2027-01-29', end: '2027-01-31', cls: 'ev-pulse',
      city: 'Rabat', venue: null,
      note: 'Runs the same weekend as VOXMUN.' }
  ];
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const now = new Date();
  const todayIso = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  const fmt = s => { const d = parse(s); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); };
  const range = e => fmt(e.start) + ' – ' + fmt(e.end);
  const place = e => e.city + ' \u00b7 ' + (e.venue || 'venue to be confirmed');
  const daysUntil = s => Math.round((parse(s) - parse(todayIso)) / 86400000);

  let view = { y: now.getFullYear(), m: now.getMonth() };
  let selected = null;

  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calTitle');
  const upcoming = document.getElementById('calUpcoming');
  const detail = document.getElementById('calDetail');
  const legend = document.getElementById('calLegend');
  if (!grid) return;

  function eventsOn(day) { return EVENTS.filter(e => day >= e.start && day <= e.end); }

  function render() {
    title.textContent = MONTHS[view.m] + ' ' + view.y;
    grid.innerHTML = '';
    DOW.forEach(d => { const c = document.createElement('div'); c.className = 'cal-dow'; c.textContent = d; c.setAttribute('role', 'columnheader'); grid.appendChild(c); });
    const first = new Date(Date.UTC(view.y, view.m, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
    for (let i = 0; i < cells; i++) {
      const d = new Date(Date.UTC(view.y, view.m, 1 - offset + i));
      const key = iso(d), col = i % 7;
      const cell = document.createElement('div');
      cell.className = 'cal-day' + (d.getUTCMonth() !== view.m ? ' out' : '') + (key === todayIso ? ' today' : '');
      cell.setAttribute('role', 'gridcell');
      const num = document.createElement('span'); num.className = 'cal-num'; num.textContent = d.getUTCDate(); cell.appendChild(num);
      eventsOn(key).forEach(ev => {
        const b = document.createElement('button');
        b.type = 'button';
        const contL = key > ev.start && col !== 0, contR = key < ev.end && col !== 6;
        b.className = 'cal-event ' + ev.cls + (contL ? ' cont-l' : '') + (contR ? ' cont-r' : '') + (selected === ev.id ? ' sel' : '');
        const showLabel = key === ev.start || col === 0 || d.getUTCDate() === 1;
        b.textContent = showLabel ? ev.name : '\u00a0';
        b.setAttribute('aria-label', ev.name + ', ' + range(ev));
        b.addEventListener('click', () => select(ev.id));
        cell.appendChild(b);
      });
      grid.appendChild(cell);
    }
    legend.innerHTML = EVENTS.map(e => '<button type="button" class="legend-item" data-id="' + e.id + '"><i class="' + e.cls + '"></i>' + e.name + '</button>').join('');
    legend.querySelectorAll('button').forEach(b => b.addEventListener('click', () => select(b.dataset.id, true)));
  }

  function renderUpcoming() {
    const list = EVENTS.slice().sort((a, b) => a.start.localeCompare(b.start));
    upcoming.innerHTML = list.map(e => {
      const du = daysUntil(e.start);
      const when = e.end < todayIso ? 'Finished' : (du <= 0 ? 'Happening now' : (du === 1 ? 'Tomorrow' : 'In ' + du + ' days'));
      return '<button type="button" class="up-item" data-id="' + e.id + '"><i class="' + e.cls + '"></i><span><strong>' + e.name + '</strong><small>' + range(e) + '</small><small>\u2316 ' + place(e) + '</small></span><em>' + when + '</em></button>';
    }).join('');
    upcoming.querySelectorAll('button').forEach(b => b.addEventListener('click', () => select(b.dataset.id, true)));
  }

  function renderDetail() {
    const e = EVENTS.find(x => x.id === selected);
    if (!e) {
      detail.innerHTML = '<div class="eyebrow">EVENT DETAILS</div><p class="detail-empty">Select an event on the calendar to see its details.</p>';
      return;
    }
    const nights = daysUntil(e.end) - daysUntil(e.start) + 1;
    detail.innerHTML = '<div class="eyebrow">EVENT DETAILS</div><h3 class="detail-name">' + e.name + '</h3>' +
      '<p class="detail-dates">' + range(e) + '</p><p class="detail-place">\u2316 ' + place(e) + '</p><p class="detail-note">' + e.note + ' ' + nights + ' days in total.</p>' +
      '<p class="detail-note muted">' + (e.venue ? '' : 'The venue is not confirmed yet. ') + 'Schedule, fees and registration: check the organizers\u2019 official channels.</p>' +
      '<button type="button" class="button button-ghost button-small" id="icsBtn">Add to my calendar (.ics)</button>';
    document.getElementById('icsBtn').addEventListener('click', () => downloadIcs(e));
  }

  function downloadIcs(e) {
    const end = parse(e.end); end.setUTCDate(end.getUTCDate() + 1);
    const ymd = s => s.replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOON MUN Morocco//Calendar//EN', 'BEGIN:VEVENT',
      'UID:' + e.id + '-' + e.start + '@moon-mun', 'DTSTAMP:' + ymd(todayIso) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(e.start), 'DTEND;VALUE=DATE:' + ymd(iso(end)),
      'SUMMARY:' + e.name + ' (MUN conference)', 'LOCATION:' + e.city + (e.venue ? ', ' + e.venue : ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = e.id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function select(id, jump) {
    selected = id;
    if (jump) { const d = parse(EVENTS.find(x => x.id === id).start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
    render(); renderDetail();
  }

  function shift(n) { const d = new Date(Date.UTC(view.y, view.m + n, 1)); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; render(); }
  document.getElementById('calPrev').addEventListener('click', () => shift(-1));
  document.getElementById('calNext').addEventListener('click', () => shift(1));
  document.getElementById('calToday').addEventListener('click', () => { view = { y: now.getFullYear(), m: now.getMonth() }; render(); });

  // Open on the month of the next event if this month has none
  const next = EVENTS.slice().sort((a, b) => a.start.localeCompare(b.start)).find(e => e.end >= todayIso);
  const monthHas = EVENTS.some(e => parse(e.start).getUTCMonth() === view.m && parse(e.start).getUTCFullYear() === view.y);
  if (!monthHas && next) { const d = parse(next.start); view = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }
  render(); renderUpcoming(); renderDetail();
})();
