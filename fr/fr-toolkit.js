/* MOON — la boîte à outils en français : minuteur de parole, constructeur de
   résolution, liste de contrôle et planificateur de note de position.
   Le même comportement que toolkit.js, avec ses propres libellés : tout ce que
   la page affiche, copie ou télécharge doit être lisible par un élève
   francophone. Rien ne quitte le navigateur. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var toast = function (m, ms) { if (window.showToast) window.showToast(m, ms); };

  var store = {
    get: function (key, fallback) {
      try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible */ }
    }
  };

  var clamp = function (n, lo, hi) { return Math.min(hi, Math.max(lo, n)); };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  /* ---------- minuteur de parole ---------- */
  (function timer() {
    var clock = $('ttClock');
    if (!clock) return;
    var KEY = 'moonToolkit.timer.v1';
    var bar = $('ttBar'), status = $('ttStatus'), startBtn = $('ttStart'),
        lenInput = $('ttLen'), soundBox = $('ttSound'), fullBtn = $('ttFull'),
        presets = $('ttPresets'), card = $('timer');

    var saved = store.get(KEY, {}) || {};
    var len = clamp(parseInt(saved.len, 10) || 60, 5, 3600);
    var sound = saved.sound !== false;

    var remaining = len * 1000;   /* millisecondes restantes */
    var endAt = 0;                /* heure de fin de la série en cours */
    var running = false;
    var phase = 'ready';          /* ready | running | paused | time */
    var ticker = null;
    var warned15 = false, warned5 = false;

    lenInput.value = len;
    soundBox.checked = sound;

    var persist = function () { store.set(KEY, { len: len, sound: sound }); };
    var text = function (ms) {
      var total = Math.ceil(ms / 1000);
      return Math.floor(total / 60) + ':' + pad2(total % 60);
    };

    var audio = null;
    function tone(freq, dur, delay) {
      if (!sound) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        var osc = audio.createOscillator(), gain = audio.createGain();
        var at = audio.currentTime + (delay || 0);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(at); osc.stop(at + dur + 0.02);
      } catch (e) { /* audio indisponible */ }
    }

    /* Le libellé suit l’horloge : ajouter du temps efface un avertissement qui
       ne s’applique plus. */
    function refreshStatus() {
      var label = phase === 'time' ? 'Temps écoulé'
        : remaining <= 5000 ? '5 secondes'
        : remaining <= 15000 ? '15 secondes'
        : phase === 'running' ? 'En cours'
        : phase === 'paused' ? 'En pause'
        : 'Prêt';
      if (status.textContent !== label) status.textContent = label;
      status.classList.toggle('warn', label === '15 secondes');
      status.classList.toggle('done', label === '5 secondes' || label === 'Temps écoulé');
    }

    function paint() {
      clock.textContent = text(remaining);
      bar.style.width = clamp((remaining / (len * 1000)) * 100, 0, 100) + '%';
      clock.classList.toggle('warn', remaining <= 15000 && remaining > 5000);
      clock.classList.toggle('done', remaining <= 5000);
      presets.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('on', Number(b.dataset.sec) === len);
      });
      refreshStatus();
    }

    function stop() {
      running = false;
      clearInterval(ticker);
      ticker = null;
      startBtn.textContent = 'Démarrer';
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

    $('ttPlus').addEventListener('click', function () {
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

    lenInput.addEventListener('change', function () {
      len = clamp(parseInt(lenInput.value, 10) || 60, 5, 3600);
      lenInput.value = len;
      persist();
      reset();
    });

    presets.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-sec]');
      if (!b) return;
      len = Number(b.dataset.sec);
      lenInput.value = len;
      persist();
      reset();
    });

    soundBox.addEventListener('change', function () {
      sound = soundBox.checked;
      persist();
      if (sound) tone(660, 0.1, 0);
    });

    if (document.fullscreenEnabled && card && fullBtn) {
      fullBtn.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else card.requestFullscreen().catch(function () { toast('Le plein écran est bloqué dans ce navigateur.'); });
      });
      document.addEventListener('fullscreenchange', function () {
        fullBtn.textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
      });
    } else if (fullBtn) {
      fullBtn.hidden = true;
    }

    /* La barre d’espace et la touche R ne répondent que si le minuteur est à
       l’écran : faire défiler la page avec la barre d’espace ne doit jamais
       lancer un compte à rebours. */
    var onScreen = true;
    if (window.IntersectionObserver && card) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { onScreen = entry.isIntersecting; });
      }, { threshold: 0.25 }).observe(card);
    }

    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a' || e.target.isContentEditable) return;
      if (!onScreen) return;
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); start(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); reset(); }
    });

    paint();
  })();

  /* ---------- projet de résolution et document de travail ---------- */
  (function resolution() {
    var preHost = $('rsPre');
    if (!preHost) return;
    var KEY = 'moonToolkit.resolution.v1';
    var opHost = $('rsOp'), preview = $('rsPreview');

    var blankClause = function (kind) { return { opener: '', body: '', subs: kind === 'op' ? [] : undefined }; };
    var saved = store.get(KEY, null);
    var doc = saved && saved.meta ? saved : {
      meta: { committee: '', topic: '', sponsors: '', signatories: '' },
      pre: [blankClause('pre'), blankClause('pre')],
      op: [blankClause('op'), blankClause('op')]
    };
    if (!Array.isArray(doc.pre)) doc.pre = [];
    if (!Array.isArray(doc.op)) doc.op = [];

    var metaFields = [
      ['rs-committee', 'committee', 'Comité'],
      ['rs-topic', 'topic', 'Sujet'],
      ['rs-sponsors', 'sponsors', 'Parrains'],
      ['rs-signatories', 'signatories', 'Signataires']
    ];

    var clean = function (s) {
      return String(s || '').replace(/\s+/g, ' ').trim().replace(/[\s,;:.]+$/, '');
    };

    function letter(i) {
      var out = '', n = i;
      do { out = String.fromCharCode(97 + (n % 26)) + out; n = Math.floor(n / 26) - 1; } while (n >= 0);
      return out;
    }

    /* Le document, ligne par ligne. Une seule source de vérité pour l’aperçu,
       le presse-papiers et le téléchargement. */
    function lines() {
      var out = [];
      var m = doc.meta;
      metaFields.forEach(function (f) {
        var value = m[f[1]];
        if (String(value || '').trim()) out.push({ type: 'meta', label: f[2], value: String(value).trim() });
      });
      if (out.length) out.push({ type: 'gap' });

      var pre = doc.pre.filter(function (c) { return clean(c.opener) || clean(c.body); });
      var op = doc.op.filter(function (c) { return clean(c.opener) || clean(c.body); });
      var organ = String(m.committee || '').trim();

      if (organ) {
        out.push({ type: 'organ', opener: organ, punct: pre.length ? ',' : '' });
        out.push({ type: 'gap' });
      }

      pre.forEach(function (c) {
        out.push({ type: 'pre', opener: clean(c.opener), body: clean(c.body), punct: ',' });
      });

      op.forEach(function (c, i) {
        var subs = (c.subs || []).map(clean).filter(Boolean);
        var last = i === op.length - 1;
        var num = op.length > 1 ? (i + 1) + '.' : '';
        var punct = subs.length ? ':' : (last ? '.' : ';');
        out.push({ type: 'op', opener: clean(c.opener), body: clean(c.body), num: num, punct: punct });
        subs.forEach(function (s, j) {
          var lastSub = last && j === subs.length - 1;
          out.push({ type: 'sub', label: '(' + letter(j) + ')', body: s, punct: lastSub ? '.' : ';' });
        });
      });

      return out;
    }

    function body(c) {
      var head = c.opener ? c.opener + (c.body ? ' ' + c.body : '') : c.body;
      return head + c.punct;
    }

    function toText() {
      return lines().map(function (l) {
        if (l.type === 'gap') return '';
        if (l.type === 'meta') return l.label + ' : ' + l.value;
        if (l.type === 'organ') return l.opener + l.punct;
        if (l.type === 'pre') return body(l);
        if (l.type === 'op') return (l.num ? l.num + ' ' : '') + body(l);
        return '    ' + l.label + ' ' + l.body + l.punct;
      }).join('\n');
    }

    var esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };

    function toHtml() {
      var out = lines().map(function (l) {
        if (l.type === 'gap') return '<p style="margin:0;height:10px"></p>';
        if (l.type === 'meta') return '<p style="margin:0 0 4px"><strong>' + esc(l.label) + ' :</strong> ' + esc(l.value) + '</p>';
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
      var list = lines();
      preview.textContent = '';
      var hasClause = list.some(function (l) { return l.type === 'pre' || l.type === 'op'; });
      if (!hasClause) {
        var empty = document.createElement('p');
        empty.className = 'tt-p-empty';
        empty.textContent = 'Ajoutez une clause du préambule ou du dispositif : le document apparaît ici, ponctué et numéroté.';
        preview.appendChild(empty);
        return;
      }
      list.forEach(function (l) {
        if (l.type === 'gap') {
          var gap = document.createElement('div');
          gap.className = 'tt-p-gap';
          preview.appendChild(gap);
          return;
        }
        var p = document.createElement('p');
        if (l.type === 'meta') {
          p.className = 'tt-p-meta';
          var strong = document.createElement('strong');
          strong.textContent = l.label + ' :';
          p.appendChild(strong);
          p.appendChild(document.createTextNode(' ' + l.value));
        } else if (l.type === 'organ') {
          p.className = 'tt-p-organ';
          p.textContent = l.opener + l.punct;
        } else if (l.type === 'pre' || l.type === 'op') {
          if (l.type === 'op' && l.num) p.appendChild(document.createTextNode(l.num + ' '));
          if (l.opener) {
            var em = document.createElement('em');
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
      var host = kind === 'pre' ? preHost : opHost;
      var words = kind === 'pre' ? 'préambule' : 'dispositif';
      host.textContent = '';
      doc[kind].forEach(function (c, i) {
        var li = document.createElement('li');
        li.className = 'tt-clause';
        li.dataset.kind = kind;
        li.dataset.i = String(i);

        var top = document.createElement('div');
        top.className = 'tt-clause-top';

        var opener = document.createElement('input');
        opener.type = 'text';
        opener.className = 'tt-opener';
        opener.value = c.opener || '';
        opener.placeholder = kind === 'pre' ? 'Rappelant' : 'Prie';
        opener.setAttribute('list', kind === 'pre' ? 'ttPreVerbs' : 'ttOpVerbs');
        opener.setAttribute('autocomplete', 'off');
        opener.setAttribute('aria-label', 'Mot d’attaque de la clause ' + (i + 1) + ' du ' + words);
        top.appendChild(opener);

        var btns = document.createElement('div');
        btns.className = 'tt-clause-btns';
        [['up', '↑', 'Monter la clause'], ['down', '↓', 'Descendre la clause'], ['del', '✕', 'Retirer la clause']]
          .forEach(function (b) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.act = b[0];
            btn.textContent = b[1];
            btn.title = b[2];
            btn.setAttribute('aria-label', b[2] + ' ' + (i + 1));
            btns.appendChild(btn);
          });
        top.appendChild(btns);
        li.appendChild(top);

        var bodyEl = document.createElement('textarea');
        bodyEl.className = 'tt-body';
        bodyEl.rows = 2;
        bodyEl.value = c.body || '';
        bodyEl.placeholder = kind === 'pre'
          ? 'la Déclaration universelle des droits de l’homme et les pactes qui l’ont suivie'
          : 'aux États Membres de publier la base juridique de toute restriction en ligne';
        bodyEl.setAttribute('aria-label', 'Texte de la clause ' + (i + 1) + ' du ' + words);
        li.appendChild(bodyEl);

        if (kind === 'op') {
          var subs = document.createElement('div');
          subs.className = 'tt-subs';
          (c.subs || []).forEach(function (s, j) {
            var row = document.createElement('div');
            row.className = 'tt-sub';
            row.dataset.j = String(j);
            var label = document.createElement('span');
            label.className = 'tt-sub-label';
            label.textContent = '(' + letter(j) + ')';
            var input = document.createElement('input');
            input.type = 'text';
            input.className = 'tt-sub-text';
            input.value = s || '';
            input.setAttribute('autocomplete', 'off');
            input.setAttribute('aria-label', 'Sous-clause (' + letter(j) + ') de la clause ' + (i + 1));
            var del = document.createElement('button');
            del.type = 'button';
            del.dataset.act = 'subdel';
            del.dataset.j = String(j);
            del.textContent = '✕';
            del.title = 'Retirer la sous-clause';
            del.setAttribute('aria-label', 'Retirer la sous-clause (' + letter(j) + ')');
            row.appendChild(label); row.appendChild(input); row.appendChild(del);
            subs.appendChild(row);
          });
          var add = document.createElement('button');
          add.type = 'button';
          add.className = 'tt-sub-add';
          add.dataset.act = 'subadd';
          add.textContent = '+ Sous-clause';
          subs.appendChild(add);
          li.appendChild(subs);
        }

        host.appendChild(li);
      });

      if (typeof focusIndex === 'number' && doc[kind][focusIndex]) {
        var row = host.querySelector('.tt-clause[data-i="' + focusIndex + '"] .tt-opener');
        if (row) row.focus();
      }
    }

    function renderAll(focusKind, focusIndex) {
      renderClauses('pre', focusKind === 'pre' ? focusIndex : undefined);
      renderClauses('op', focusKind === 'op' ? focusIndex : undefined);
      renderPreview();
    }

    /* les champs d’en-tête */
    metaFields.forEach(function (f) {
      var el = $(f[0]);
      if (!el) return;
      el.value = doc.meta[f[1]] || '';
      el.addEventListener('input', function () {
        doc.meta[f[1]] = el.value;
        renderPreview();
        save();
      });
    });

    function bindList(host) {
      host.addEventListener('input', function (e) {
        var li = e.target.closest('.tt-clause');
        if (!li) return;
        var clause = doc[li.dataset.kind][Number(li.dataset.i)];
        if (!clause) return;
        if (e.target.classList.contains('tt-opener')) clause.opener = e.target.value;
        else if (e.target.classList.contains('tt-body')) clause.body = e.target.value;
        else if (e.target.classList.contains('tt-sub-text')) {
          var j = Number(e.target.closest('.tt-sub').dataset.j);
          if (clause.subs) clause.subs[j] = e.target.value;
        } else return;
        renderPreview();
        save();
      });

      host.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-act]');
        if (!b) return;
        var li = b.closest('.tt-clause');
        var kind = li.dataset.kind;
        var list = doc[kind];
        var i = Number(li.dataset.i);
        var act = b.dataset.act;

        if (act === 'up' && i > 0) {
          var up = list[i - 1]; list[i - 1] = list[i]; list[i] = up;
          renderAll(kind, i - 1);
        } else if (act === 'down' && i < list.length - 1) {
          var down = list[i + 1]; list[i + 1] = list[i]; list[i] = down;
          renderAll(kind, i + 1);
        } else if (act === 'del') {
          list.splice(i, 1);
          renderAll(kind, Math.min(i, list.length - 1));
        } else if (act === 'subadd') {
          list[i].subs = list[i].subs || [];
          list[i].subs.push('');
          renderAll(kind, i);
          var inputs = host.querySelectorAll('.tt-clause[data-i="' + i + '"] .tt-sub-text');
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

    $('rsAddPre').addEventListener('click', function () {
      doc.pre.push(blankClause('pre'));
      renderAll('pre', doc.pre.length - 1);
      save();
    });
    $('rsAddOp').addEventListener('click', function () {
      doc.op.push(blankClause('op'));
      renderAll('op', doc.op.length - 1);
      save();
    });

    function empty() {
      return !lines().some(function (l) { return l.type === 'pre' || l.type === 'op'; });
    }

    function copy() {
      if (empty()) { toast('Ajoutez d’abord une clause.'); return; }
      var text = toText();
      var done = function () { toast('Résolution copiée. Les mots d’attaque se collent en italique.'); };
      var plain = function () { toast('Résolution copiée.'); };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); plain(); }
        catch (e2) { toast('La copie est bloquée dans ce navigateur. Sélectionnez l’aperçu à la main.'); }
        ta.remove();
      };

      if (navigator.clipboard && window.ClipboardItem) {
        navigator.clipboard.write([new window.ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([toHtml()], { type: 'text/html' })
        })]).then(done, fallback);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(plain, fallback);
      } else {
        fallback();
      }
    }

    $('rsCopy').addEventListener('click', copy);

    $('rsDownload').addEventListener('click', function () {
      if (empty()) { toast('Ajoutez d’abord une clause.'); return; }
      var a = document.createElement('a');
      /* Les accents ne survivent pas au nom de fichier : « Comité » doit donner
         « comite », pas « comit ». */
      var raw = doc.meta.committee || '';
      if (raw.normalize) raw = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var name = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      a.href = URL.createObjectURL(new Blob([toText() + '\n'], { type: 'text/plain;charset=utf-8' }));
      a.download = (name || 'projet-de-resolution') + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
    });

    renderAll();
  })();

  /* ---------- liste de contrôle ---------- */
  (function checklist() {
    var boxes = document.querySelectorAll('#checklist input[type=checkbox]');
    if (!boxes.length) return;
    var KEY = 'moonToolkit.checklist.v1';
    var done = store.get(KEY, {}) || {};
    boxes.forEach(function (box) {
      var key = box.dataset.k;
      box.checked = !!done[key];
      box.addEventListener('change', function () {
        done[key] = box.checked;
        store.set(KEY, done);
      });
    });
  })();

  /* ---------- planificateur de note de position ---------- */
  var ids = [['pp-country', 'Pays ou délégation'], ['pp-committee', 'Comité'], ['pp-topic', 'Sujet']];
  var secs = [
    ['pp-bg', '1. Contexte'],
    ['pp-past', '2. Action internationale passée'],
    ['pp-pos', '3. Position du pays'],
    ['pp-sol', '4. Solutions proposées'],
    ['pp-src', '5. Sources']
  ];

  function outline() {
    var t = 'PLAN DE NOTE DE POSITION\n\n';
    ids.forEach(function (x) { t += x[1] + ' : ' + ($(x[0]).value.trim() || '—') + '\n'; });
    secs.forEach(function (x) { t += '\n' + x[1] + '\n' + ($(x[0]).value.trim() || '—') + '\n'; });
    return t;
  }

  if (!$('ppCopy')) return;

  $('ppCopy').addEventListener('click', async function () {
    try { await navigator.clipboard.writeText(outline()); toast('Plan copié.'); }
    catch (e) {
      var ta = document.createElement('textarea');
      ta.value = outline();
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      toast('Plan copié.');
    }
  });

  $('ppDownload').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([outline()], { type: 'text/plain;charset=utf-8' }));
    a.download = 'plan-note-de-position.txt';
    document.body.appendChild(a); a.click(); a.remove();
  });

  $('ppClear').addEventListener('click', function () {
    ids.concat(secs).forEach(function (x) { $(x[0]).value = ''; });
  });
})();
