const $ = (id) => document.getElementById(id);
function showToast(msg, ms = 2400) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(showToast._t); showToast._t = setTimeout(() => t.classList.remove('show'), ms);
}
window.showToast = showToast;

// Shared: year, mobile menu, language button
if ($('year')) $('year').textContent = new Date().getFullYear();
if ($('menuToggle') && $('mainNav')) {
  $('menuToggle').addEventListener('click', () => {
    const open = $('mainNav').classList.toggle('open');
    $('menuToggle').setAttribute('aria-expanded', String(open));
    $('menuToggle').textContent = open ? '×' : '☰';
  });
  document.querySelectorAll('.main-nav a').forEach(a => a.addEventListener('click', () => {
    $('mainNav').classList.remove('open'); $('menuToggle').setAttribute('aria-expanded', 'false'); $('menuToggle').textContent = '☰';
  }));
}
if ($('languageBtn')) $('languageBtn').addEventListener('click', () => showToast('French and Arabic versions are planned for a future release.'));

// Home page: conference search
const search = $('conferenceSearch');
if (search) {
  search.addEventListener('input', () => {
    const q = search.value.toLowerCase().trim();
    document.querySelectorAll('.conference-card').forEach(card => {
      card.hidden = !((card.dataset.search || '').includes(q) || card.innerText.toLowerCase().includes(q));
    });
  });
}

// Home page: small speech timer
if ($('timerDisplay')) {
  let remaining = 60, interval = null;
  const render = () => { $('timerDisplay').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`; };
  $('timerStart').addEventListener('click', () => {
    if (interval) { clearInterval(interval); interval = null; $('timerStart').textContent = 'Resume'; return; }
    if (remaining === 0) remaining = 60;
    $('timerStart').textContent = 'Pause';
    interval = setInterval(() => {
      remaining--; render();
      if (remaining <= 0) { clearInterval(interval); interval = null; $('timerStart').textContent = 'Start'; showToast('Time is up!', 2200); }
    }, 1000);
  });
  $('timerReset').addEventListener('click', () => { clearInterval(interval); interval = null; remaining = 60; render(); $('timerStart').textContent = 'Start'; });
}
