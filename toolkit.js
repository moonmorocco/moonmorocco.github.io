(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const toast = (m, ms) => window.showToast && window.showToast(m, ms);

  /* ---------- position paper planner ---------- */
  const ids = [['pp-country', 'Country'], ['pp-committee', 'Committee'], ['pp-topic', 'Topic']];
  const secs = [['pp-bg', '1. Background'], ['pp-past', '2. Past international action'], ['pp-pos', '3. Country position'], ['pp-sol', '4. Proposed solutions'], ['pp-src', '5. Sources']];

  function outline() {
    let t = 'POSITION PAPER OUTLINE\n\n';
    ids.forEach(([id, l]) => { t += l + ': ' + ($(id).value.trim() || '—') + '\n'; });
    secs.forEach(([id, l]) => { t += '\n' + l + '\n' + ($(id).value.trim() || '—') + '\n'; });
    return t;
  }

  if (!$('ppCopy')) return;

  $('ppCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(outline()); toast('Outline copied.'); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = outline();
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      toast('Outline copied.');
    }
  });

  $('ppDownload').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([outline()], { type: 'text/plain' }));
    a.download = 'position-paper-outline.txt';
    document.body.appendChild(a); a.click(); a.remove();
  });

  $('ppClear').addEventListener('click', () => {
    ids.concat(secs).forEach(([id]) => { $(id).value = ''; });
  });
})();
