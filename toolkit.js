(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const toast = (m, ms) => window.showToast && window.showToast(m, ms);

  const store = {
    get(key, fallback) {
      try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const pad2 = n => String(n).padStart(2, '0');

  /* ---------- speech timer ---------- */
  (function timer() {
    const clock = $('ttClock');
    if (!clock) return;
    const KEY = 'moonToolkit.timer.v1';
    const bar = $('ttBar'), status = $('ttStatus'), startBtn = $('ttStart'),
          lenInput = $('ttLen'), soundBox = $('ttSound'), fullBtn = $('ttFull'),
          presets = $('ttPresets'), card = $('timer');

    const saved = store.get(KEY, {}) || {};
    let len = clamp(parseInt(saved.len, 10) || 60, 5, 3600);
    let sound = saved.sound !== false;

    let remaining = len * 1000;   // milliseconds left
    let endAt = 0;                // clock time the run ends
    let running = false;
    let phase = 'ready';          // ready | running | paused | time
    let ticker = null;
    let warned15 = false, warned5 = false;

    lenInput.value = len;
    soundBox.checked = sound;

    const persist = () => store.set(KEY, { len: len, sound: sound });
    const text = ms => {
      const total = Math.ceil(ms / 1000);
      return Math.floor(total / 60) + ':' + pad2(total % 60);
    };

    let audio = null;
    function tone(freq, dur, delay) {
      if (!sound) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        const osc = audio.createOscillator(), gain = audio.createGain();
        const at = audio.currentTime + (delay || 0);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(at); osc.stop(at + dur + 0.02);
      } catch (e) { /* audio unavailable */ }
    }

    /* The label follows the clock, so adding time clears a warning that no
       longer applies. */
    function refreshStatus() {
      const label = phase === 'time' ? 'Time'
        : remaining <= 5000 ? '5 seconds'
        : remaining <= 15000 ? '15 seconds'
        : phase === 'running' ? 'Speaking'
        : phase === 'paused' ? 'Paused'
        : 'Ready';
      if (status.textContent !== label) status.textContent = label;
      status.classList.toggle('warn', label === '15 seconds');
      status.classList.toggle('done', label === '5 seconds' || label === 'Time');
    }

    function paint() {
      clock.textContent = text(remaining);
      bar.style.width = clamp((remaining / (len * 1000)) * 100, 0, 100) + '%';
      clock.classList.toggle('warn', remaining <= 15000 && remaining > 5000);
      clock.classList.toggle('done', remaining <= 5000);
      presets.querySelectorAll('button').forEach(b => {
        b.classList.toggle('on', Number(b.dataset.sec) === len);
      });
      refreshStatus();
    }

    function stop() {
      running = false;
      clearInterval(ticker);
      ticker = null;
      startBtn.textContent = 'Start';
    }

    function loop() {
      remaining = endAt - performance.now();
      if (remaining <= 15000 && !warned15) {
        warned15 = true;
        tone(760, 0.16, 0);
        tone(760, 0.16, 0.2);
      }
      if (remaining <= 5000 && !warned5) {
        warned5 = true;
        tone(880, 0.12, 0);
        tone(880, 0.12, 0.16);
        tone(880, 0.12, 0.32);
      }
      if (remaining <= 0) {
        remaining = 0;
        stop();
        phase = 'time';
        tone(520, 0.7, 0);
        tone(390, 0.9, 0.55);
        paint();
        return;
      }
      paint();
    }

    function start() {
      if (running) {
        remaining = endAt - performance.now();
        stop();
        phase = 'paused';
        paint();
        return;
      }
      if (remaining <= 0) reset();
      phase = 'running';
      endAt = performance.now() + remaining;
      running = true;
      startBtn.textContent = 'Pause';
      ticker = setInterval(loop, 100);
      loop();
    }

    function reset() {
      stop();
      remaining = len * 1000;
      warned15 = warned5 = false;
      phase = 'ready';
      paint();
    }

    startBtn.addEventListener('click', start);
    $('ttReset').addEventListener('click', reset);

    $('ttPlus').addEventListener('click', () => {
      if (running) {
        endAt += 30000;
        warned15 = warned5 = false;
      } else {
        remaining += 30000;
        warned15 = remaining <= 15000;
        warned5 = remaining <= 5000;
        if (phase === 'time') phase = 'ready';
      }
      paint();
    });

    lenInput.addEventListener('change', () => {
      len = clamp(parseInt(lenInput.value, 10) || 60, 5, 3600);
      lenInput.value = len;
      persist();
      reset();
    });

    presets.addEventListener('click', e => {
      const b = e.target.closest('button[data-sec]');
      if (!b) return;
      len = Number(b.dataset.sec);
      lenInput.value = len;
      persist();
      reset();
    });

    soundBox.addEventListener('change', () => {
      sound = soundBox.checked;
      persist();
      if (sound) tone(660, 0.1, 0);
    });

    if (document.fullscreenEnabled && card && fullBtn) {
      fullBtn.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else card.requestFullscreen().catch(() => toast('Full screen is blocked in this browser.'));
      });
      document.addEventListener('fullscreenchange', () => {
        fullBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
      });
    } else if (fullBtn) {
      fullBtn.hidden = true;
    }

    /* Space and R work while the timer is on screen, so scrolling the page
       with the space bar never starts a countdown. */
    let onScreen = true;
    if (window.IntersectionObserver && card) {
      new IntersectionObserver(entries => {
        entries.forEach(entry => { onScreen = entry.isIntersecting; });
      }, { threshold: 0.25 }).observe(card);
    }

    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a' || e.target.isContentEditable) return;
      if (!onScreen) return;
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); start(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); reset(); }
    });

    paint();
  })();

  /* ---------- resolution and working paper ---------- */
  (function resolution() {
    const preHost = $('rsPre');
    if (!preHost) return;
    const KEY = 'moonToolkit.resolution.v1';
    const opHost = $('rsOp'), preview = $('rsPreview');

    const blankClause = kind => ({ opener: '', body: '', subs: kind === 'op' ? [] : undefined });
    const saved = store.get(KEY, null);
    const doc = saved && saved.meta ? saved : {
      meta: { committee: '', topic: '', sponsors: '', signatories: '' },
      pre: [blankClause('pre'), blankClause('pre')],
      op: [blankClause('op'), blankClause('op')]
    };
    if (!Array.isArray(doc.pre)) doc.pre = [];
    if (!Array.isArray(doc.op)) doc.op = [];

    const metaFields = [
      ['rs-committee', 'committee'],
      ['rs-topic', 'topic'],
      ['rs-sponsors', 'sponsors'],
      ['rs-signatories', 'signatories']
    ];

    const clean = s => String(s || '').replace(/\s+/g, ' ').trim().replace(/[\s,;:.]+$/, '');

    function letter(i) {
      let out = '', n = i;
      do { out = String.fromCharCode(97 + (n % 26)) + out; n = Math.floor(n / 26) - 1; } while (n >= 0);
      return out;
    }

    /* The document as an ordered list of lines. One source of truth for the
       preview, the clipboard and the download. */
    function lines() {
      const out = [];
      const m = doc.meta;
      [['Committee', m.committee], ['Topic', m.topic], ['Sponsors', m.sponsors], ['Signatories', m.signatories]]
        .forEach(([label, value]) => {
          if (String(value || '').trim()) out.push({ type: 'meta', label: label, value: String(value).trim() });
        });
      if (out.length) out.push({ type: 'gap' });

      const pre = doc.pre.filter(c => clean(c.opener) || clean(c.body));
      const op = doc.op.filter(c => clean(c.opener) || clean(c.body));
      const organ = String(m.committee || '').trim();

      if (organ) {
        out.push({ type: 'organ', opener: organ, punct: pre.length ? ',' : '' });
        out.push({ type: 'gap' });
      }

      pre.forEach(c => {
        out.push({ type: 'pre', opener: clean(c.opener), body: clean(c.body), punct: ',' });
      });

      op.forEach((c, i) => {
        const subs = (c.subs || []).map(clean).filter(Boolean);
        const last = i === op.length - 1;
        const num = op.length > 1 ? (i + 1) + '.' : '';
        const punct = subs.length ? ':' : (last ? '.' : ';');
        out.push({ type: 'op', opener: clean(c.opener), body: clean(c.body), num: num, punct: punct });
        subs.forEach((s, j) => {
          const lastSub = last && j === subs.length - 1;
          out.push({ type: 'sub', label: '(' + letter(j) + ')', body: s, punct: lastSub ? '.' : ';' });
        });
      });

      return out;
    }

    function body(c) {
      const head = c.opener ? c.opener + (c.body ? ' ' + c.body : '') : c.body;
      return head + c.punct;
    }

    function toText() {
      return lines().map(l => {
        if (l.type === 'gap') return '';
        if (l.type === 'meta') return l.label + ': ' + l.value;
        if (l.type === 'organ') return l.opener + l.punct;
        if (l.type === 'pre') return body(l);
        if (l.type === 'op') return (l.num ? l.num + ' ' : '') + body(l);
        return '    ' + l.label + ' ' + l.body + l.punct;
      }).join('\n');
    }

    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function toHtml() {
      const out = lines().map(l => {
        if (l.type === 'gap') return '<p style="margin:0;height:10px"></p>';
        if (l.type === 'meta') return '<p style="margin:0 0 4px"><strong>' + esc(l.label) + ':</strong> ' + esc(l.value) + '</p>';
        if (l.type === 'organ') return '<p style="margin:0 0 4px"><em>' + esc(l.opener) + '</em>' + esc(l.punct) + '</p>';
        if (l.type === 'pre') return '<p style="margin:0 0 4px">' + verb(l.opener) + esc(l.body ? (l.body + l.punct) : l.punct) + '</p>';
        if (l.type === 'op') return '<p style="margin:0 0 4px">' + (l.num ? esc(l.num) + ' ' : '') + verb(l.opener) + esc(l.body ? (l.body + l.punct) : l.punct) + '</p>';
        return '<p style="margin:0 0 4px 24px">' + esc(l.label + ' ' + l.body + l.punct) + '</p>';
      });
      return '<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:11pt;line-height:1.55">' + out.join('') + '</div>';
    }

    function verb(opener) {
      if (!opener) return '';
      return '<em>' + esc(opener) + '</em>' + (opener ? ' ' : '');
    }

    function renderPreview() {
      const list = lines();
      preview.textContent = '';
      const hasClause = list.some(l => l.type === 'pre' || l.type === 'op');
      if (!hasClause) {
        const p = document.createElement('p');
        p.className = 'tt-p-empty';
        p.textContent = 'Add a preambular or an operative clause and the document appears here, punctuated and numbered.';
        preview.appendChild(p);
        return;
      }
      list.forEach(l => {
        if (l.type === 'gap') {
          const gap = document.createElement('div');
          gap.className = 'tt-p-gap';
          preview.appendChild(gap);
          return;
        }
        const p = document.createElement('p');
        if (l.type === 'meta') {
          p.className = 'tt-p-meta';
          const strong = document.createElement('strong');
          strong.textContent = l.label + ':';
          p.appendChild(strong);
          p.appendChild(document.createTextNode(' ' + l.value));
        } else if (l.type === 'organ') {
          p.className = 'tt-p-organ';
          p.textContent = l.opener + l.punct;
        } else if (l.type === 'pre' || l.type === 'op') {
          if (l.type === 'op' && l.num) p.appendChild(document.createTextNode(l.num + ' '));
          if (l.opener) {
            const em = document.createElement('em');
            em.textContent = l.opener;
            p.appendChild(em);
            if (l.body) p.appendChild(document.createTextNode(' '));
          }
          p.appendChild(document.createTextNode((l.body || '') + l.punct));
        } else {
          p.className = 'tt-p-ind';
          p.textContent = l.label + ' ' + l.body + l.punct;
        }
        preview.appendChild(p);
      });
    }

    function save() { store.set(KEY, doc); }

    function renderClauses(kind, focusIndex) {
      const host = kind === 'pre' ? preHost : opHost;
      host.textContent = '';
      doc[kind].forEach((c, i) => {
        const li = document.createElement('li');
        li.className = 'tt-clause';
        li.dataset.kind = kind;
        li.dataset.i = String(i);

        const top = document.createElement('div');
        top.className = 'tt-clause-top';

        const opener = document.createElement('input');
        opener.type = 'text';
        opener.className = 'tt-opener';
        opener.value = c.opener || '';
        opener.placeholder = kind === 'pre' ? 'Recalling' : 'Calls upon';
        opener.setAttribute('list', kind === 'pre' ? 'ttPreVerbs' : 'ttOpVerbs');
        opener.setAttribute('autocomplete', 'off');
        opener.setAttribute('aria-label', (kind === 'pre' ? 'Preambular' : 'Operative') + ' clause ' + (i + 1) + ' opening word');
        top.appendChild(opener);

        const btns = document.createElement('div');
        btns.className = 'tt-clause-btns';
        [['up', '↑', 'Move clause up'], ['down', '↓', 'Move clause down'], ['del', '✕', 'Remove clause']]
          .forEach(([act, glyph, label]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.dataset.act = act;
            b.textContent = glyph;
            b.title = label;
            b.setAttribute('aria-label', label + ' ' + (i + 1));
            btns.appendChild(b);
          });
        top.appendChild(btns);
        li.appendChild(top);

        const bodyEl = document.createElement('textarea');
        bodyEl.className = 'tt-body';
        bodyEl.rows = 2;
        bodyEl.value = c.body || '';
        bodyEl.placeholder = kind === 'pre'
          ? 'the Universal Declaration of Human Rights and the covenants that followed it'
          : 'Member States to publish the legal basis for every online restriction';
        bodyEl.setAttribute('aria-label', 'Clause ' + (i + 1) + ' text');
        li.appendChild(bodyEl);

        if (kind === 'op') {
          const subs = document.createElement('div');
          subs.className = 'tt-subs';
          (c.subs || []).forEach((s, j) => {
            const row = document.createElement('div');
            row.className = 'tt-sub';
            row.dataset.j = String(j);
            const label = document.createElement('span');
            label.className = 'tt-sub-label';
            label.textContent = '(' + letter(j) + ')';
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'tt-sub-text';
            input.value = s || '';
            input.setAttribute('autocomplete', 'off');
            input.setAttribute('aria-label', 'Sub-clause ' + letter(j) + ' of clause ' + (i + 1));
            const del = document.createElement('button');
            del.type = 'button';
            del.dataset.act = 'subdel';
            del.dataset.j = String(j);
            del.textContent = '✕';
            del.title = 'Remove sub-clause';
            del.setAttribute('aria-label', 'Remove sub-clause ' + letter(j));
            row.appendChild(label); row.appendChild(input); row.appendChild(del);
            subs.appendChild(row);
          });
          const add = document.createElement('button');
          add.type = 'button';
          add.className = 'tt-sub-add';
          add.dataset.act = 'subadd';
          add.textContent = '+ Sub-clause';
          subs.appendChild(add);
          li.appendChild(subs);
        }

        host.appendChild(li);
      });

      if (typeof focusIndex === 'number' && doc[kind][focusIndex]) {
        const row = host.querySelector('.tt-clause[data-i="' + focusIndex + '"] .tt-opener');
        if (row) row.focus();
      }
    }

    function renderAll(focusKind, focusIndex) {
      renderClauses('pre', focusKind === 'pre' ? focusIndex : undefined);
      renderClauses('op', focusKind === 'op' ? focusIndex : undefined);
      renderPreview();
    }

    /* meta fields */
    metaFields.forEach(([id, key]) => {
      const el = $(id);
      if (!el) return;
      el.value = doc.meta[key] || '';
      el.addEventListener('input', () => {
        doc.meta[key] = el.value;
        renderPreview();
        save();
      });
    });

    function bindList(host) {
      host.addEventListener('input', e => {
        const li = e.target.closest('.tt-clause');
        if (!li) return;
        const clause = doc[li.dataset.kind][Number(li.dataset.i)];
        if (!clause) return;
        if (e.target.classList.contains('tt-opener')) clause.opener = e.target.value;
        else if (e.target.classList.contains('tt-body')) clause.body = e.target.value;
        else if (e.target.classList.contains('tt-sub-text')) {
          const j = Number(e.target.closest('.tt-sub').dataset.j);
          if (clause.subs) clause.subs[j] = e.target.value;
        } else return;
        renderPreview();
        save();
      });

      host.addEventListener('click', e => {
        const b = e.target.closest('button[data-act]');
        if (!b) return;
        const li = b.closest('.tt-clause');
        const kind = li.dataset.kind;
        const list = doc[kind];
        const i = Number(li.dataset.i);
        const act = b.dataset.act;

        if (act === 'up' && i > 0) {
          [list[i - 1], list[i]] = [list[i], list[i - 1]];
          renderAll(kind, i - 1);
        } else if (act === 'down' && i < list.length - 1) {
          [list[i + 1], list[i]] = [list[i], list[i + 1]];
          renderAll(kind, i + 1);
        } else if (act === 'del') {
          list.splice(i, 1);
          renderAll(kind, Math.min(i, list.length - 1));
        } else if (act === 'subadd') {
          list[i].subs = list[i].subs || [];
          list[i].subs.push('');
          renderAll(kind, i);
          const inputs = host.querySelectorAll('.tt-clause[data-i="' + i + '"] .tt-sub-text');
          if (inputs.length) inputs[inputs.length - 1].focus();
        } else if (act === 'subdel') {
          list[i].subs.splice(Number(b.dataset.j), 1);
          renderAll(kind, i);
        } else {
          return;
        }
        renderPreview();
        save();
      });
    }

    bindList(preHost);
    bindList(opHost);

    $('rsAddPre').addEventListener('click', () => {
      doc.pre.push(blankClause('pre'));
      renderAll('pre', doc.pre.length - 1);
      save();
    });
    $('rsAddOp').addEventListener('click', () => {
      doc.op.push(blankClause('op'));
      renderAll('op', doc.op.length - 1);
      save();
    });

    function empty() {
      return !lines().some(l => l.type === 'pre' || l.type === 'op');
    }

    async function copy() {
      if (empty()) { toast('Add a clause first.'); return; }
      const text = toText();
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new window.ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'text/html': new Blob([toHtml()], { type: 'text/html' })
          })]);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error('no clipboard');
        }
        toast('Resolution copied. The opening words paste in italic.');
      } catch (err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); toast('Resolution copied.'); }
        catch (e2) { toast('Copy is blocked in this browser. Select the preview instead.'); }
        ta.remove();
      }
    }

    $('rsCopy').addEventListener('click', copy);

    $('rsDownload').addEventListener('click', () => {
      if (empty()) { toast('Add a clause first.'); return; }
      const a = document.createElement('a');
      const name = (doc.meta.committee || 'draft-resolution').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      a.href = URL.createObjectURL(new Blob([toText() + '\n'], { type: 'text/plain' }));
      a.download = (name || 'draft-resolution') + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
    });

    renderAll();
  })();

  /* ---------- checklist ---------- */
  (function checklist() {
    const boxes = document.querySelectorAll('#checklist input[type=checkbox]');
    if (!boxes.length) return;
    const KEY = 'moonToolkit.checklist.v1';
    const done = store.get(KEY, {}) || {};
    boxes.forEach(box => {
      const key = box.dataset.k;
      box.checked = !!done[key];
      box.addEventListener('change', () => {
        done[key] = box.checked;
        store.set(KEY, done);
      });
    });
  })();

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
