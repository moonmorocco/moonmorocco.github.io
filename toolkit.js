(function () {
  const $ = (id) => document.getElementById(id);
  // Speech timer
  let total = 60, remaining = 60, timer = null;
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function draw() {
    $('tkDisplay').textContent = fmt(remaining);
    $('tkBar').style.width = (total ? (remaining / total) * 100 : 0) + '%';
    $('tkDisplay').classList.toggle('warn', remaining <= 10 && remaining > 0);
    $('tkDisplay').classList.toggle('done', remaining === 0);
  }
  function stop() { clearInterval(timer); timer = null; }
  $('tkStart').addEventListener('click', () => {
    if (timer) { stop(); $('tkStart').textContent = 'Resume'; return; }
    if (remaining === 0) remaining = total;
    $('tkStart').textContent = 'Pause';
    timer = setInterval(() => {
      remaining--; draw();
      if (remaining <= 0) { stop(); $('tkStart').textContent = 'Start'; window.showToast && window.showToast('Time is up!', 2200); }
    }, 1000);
  });
  $('tkReset').addEventListener('click', () => { stop(); remaining = total; $('tkStart').textContent = 'Start'; draw(); });
  $('tkPresets').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    stop(); total = remaining = Number(b.dataset.s); $('tkStart').textContent = 'Start';
    $('tkPresets').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw();
  }));
  draw();

  // Position paper planner
  const ids = [['pp-country', 'Country'], ['pp-committee', 'Committee'], ['pp-topic', 'Topic']];
  const secs = [['pp-bg', '1. Background'], ['pp-past', '2. Past international action'], ['pp-pos', '3. Country position'], ['pp-sol', '4. Proposed solutions'], ['pp-src', '5. Sources']];
  function outline() {
    let t = 'POSITION PAPER OUTLINE\n\n';
    ids.forEach(([id, l]) => { t += l + ': ' + ($(id).value.trim() || '—') + '\n'; });
    secs.forEach(([id, l]) => { t += '\n' + l + '\n' + ($(id).value.trim() || '—') + '\n'; });
    return t;
  }
  $('ppCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(outline()); window.showToast('Outline copied.'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = outline(); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); window.showToast('Outline copied.'); }
  });
  $('ppDownload').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([outline()], { type: 'text/plain' }));
    a.download = 'position-paper-outline.txt'; document.body.appendChild(a); a.click(); a.remove();
  });
  $('ppClear').addEventListener('click', () => { [...ids, ...secs].forEach(([id]) => { $(id).value = ''; }); });
})();
