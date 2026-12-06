const $ = (id) => document.getElementById(id);
const search = $('conferenceSearch'), city = $('cityFilter'), status = $('statusFilter');
function filterConferences(){
  const q = (search.value || '').toLowerCase().trim();
  document.querySelectorAll('.conference-card').forEach(card => {
    const matchesText = card.dataset.search.includes(q) || card.innerText.toLowerCase().includes(q);
    const matchesCity = !city.value || card.dataset.city === city.value;
    const matchesStatus = !status.value || card.dataset.status === status.value;
    card.hidden = !(matchesText && matchesCity && matchesStatus);
  });
}
[search,city,status].forEach(el => el.addEventListener('input',filterConferences));
$('year').textContent = new Date().getFullYear();
$('menuToggle').addEventListener('click', () => {
  const nav = $('mainNav'), open = nav.classList.toggle('open');
  $('menuToggle').setAttribute('aria-expanded', String(open));
  $('menuToggle').textContent = open ? '×' : '☰';
});
document.querySelectorAll('.main-nav a').forEach(a => a.addEventListener('click', () => {
  $('mainNav').classList.remove('open'); $('menuToggle').setAttribute('aria-expanded','false'); $('menuToggle').textContent='☰';
}));
let remaining = 60, interval = null;
function renderTimer(){ $('timerDisplay').textContent = `${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`; }
$('timerStart').addEventListener('click', () => {
  if(interval){ clearInterval(interval); interval=null; $('timerStart').textContent='Resume'; return; }
  if(remaining===0) remaining=60;
  $('timerStart').textContent='Pause';
  interval=setInterval(()=>{ remaining--; renderTimer(); if(remaining<=0){clearInterval(interval);interval=null;$('timerStart').textContent='Start'; $('toast').textContent='Time is up!';$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200); }},1000);
});
$('timerReset').addEventListener('click',()=>{clearInterval(interval);interval=null;remaining=60;renderTimer();$('timerStart').textContent='Start';});
$('languageBtn').addEventListener('click',()=>{ $('toast').textContent='French and Arabic versions are planned for a future release.'; $('toast').classList.add('show'); setTimeout(()=>$('toast').classList.remove('show'),2500); });
