/* MOON — planificateur de note de position, en français.
   Le même plan que toolkit.js, avec ses propres libellés : le texte copié ou
   téléchargé doit être lisible par un élève francophone. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var toast = function (m, ms) { if (window.showToast) window.showToast(m, ms); };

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
