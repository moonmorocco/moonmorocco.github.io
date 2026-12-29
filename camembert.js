/* The Camembert layer.
   Die-cut cheese stickers down the outer margins and her own lines pinned as
   sticker-notes. It only exists in the camembert theme, only where there is a
   margin to spare, and it is loaded by theme.js on every page.

   To change it, edit CONFIG below and nothing else. That is the whole tuning
   surface: how many stickers, how many lines, and which lines. */
(function () {
  'use strict';

  var CONFIG = {
    /* stickers down each page. 0 turns them off. */
    stickers: 10,
    /* of her lines pinned on each page. 0 turns them off. */
    notes: 4,
    /* no margin to spare below this width, so nothing is drawn there */
    minWidth: 1000,
    /* the largest a margin sticker gets, in px (it shrinks to fit the margin) */
    stickerSize: 96,
    /* every third sticker is allowed to be this big, but only where a whole
       block of the page is empty (the seams between sections). 0 turns the
       big ones off and leaves only the margin stickers. */
    bigSize: 128,
    /* which stickers to use, in order. Add a shape name to repeat it. */
    shapes: ['wheel', 'wedge', 'knife', 'slice', 'round', 'wedge', 'wheel', 'knife', 'slice', 'round', 'wedge', 'wheel'],

    /* Her words, exactly as she wrote them. Lower case, punctuation, missing
       apostrophes and all. Do not tidy these, and do not add anything that is
       not here: this is a public page and she is anonymous on purpose. */
    lines: [
      "i'm known as Camembert",
      "i'm coming for the MUN community",
      "The 600dh delegate fees?",
      "i know i can",
      "Just wait",
      "my english is good isn't it :(",
      "i won 4 awards",
      "it's intimate don't you think?",
      "we're missing a lot of practicality",
      "i want this to be built with love and intention",
      "PISS ME OFFFFF",
      "you might be the smartest ai in terms of ideas",
      "use the 99,5% you think",
      "Don't ask me, upload to the main branch directly",
      "lowkey",
      "classyyyyyyy",
      "we'll work on it together",
      "okay you keep working while i study math"
    ],

    /* Which lines land on which page. The key is matched against the page
       address; anything unmatched takes the next few lines from the list. */
    pageLines: {
      'index': ["i'm known as Camembert", "okay you keep working while i study math", "classyyyyyyy", "we'll work on it together"],
      'calendar': ["The 600dh delegate fees?", "we're missing a lot of practicality", "Just wait", "i know i can"],
      'toolkit': ["i want this to be built with love and intention", "use the 99,5% you think", "you might be the smartest ai in terms of ideas", "lowkey"],
      'boite-a-outils': ["i want this to be built with love and intention", "use the 99,5% you think", "you might be the smartest ai in terms of ideas", "lowkey"],
      'articles': ["my english is good isn't it :(", "classyyyyyyy", "it's intimate don't you think?", "lowkey"],
      'committee': ["i'm coming for the MUN community", "i won 4 awards", "PISS ME OFFFFF", "i know i can"]
    }
  };

  /* ---- the stickers: five die-cut shapes, drawn in the theme's palette ---- */
  var INK = '#2B2013', RIND = '#FFFDF6', PASTE = '#F2E3BE', CREAM = '#F2ECE4',
      STRAW = '#D8BF8C', GOLD = '#C9A34A', BRONZE = '#8A6A2F', HANDLE = '#6B4A26';

  function art(name) {
    if (name === 'wheel') return '<circle cx="50" cy="50" r="41" fill="' + RIND + '"/>' +
      '<circle cx="50" cy="50" r="35.5" fill="none" stroke="' + GOLD + '" stroke-width="1.6" opacity=".75"/>' +
      '<circle cx="50" cy="50" r="32" fill="' + PASTE + '"/>' +
      '<circle cx="50" cy="50" r="32" fill="none" stroke="' + STRAW + '" stroke-width="1.6"/>' +
      '<ellipse cx="38" cy="43" rx="7" ry="4.6" fill="' + STRAW + '" opacity=".75"/>' +
      '<ellipse cx="60" cy="59" rx="9" ry="5.6" fill="' + STRAW + '" opacity=".6"/>' +
      '<ellipse cx="53" cy="34" rx="4.2" ry="3" fill="' + STRAW + '" opacity=".65"/>';
    if (name === 'wedge') return '<path d="M50 89 L17 35 A39 39 0 0 1 83 35 Z" fill="' + PASTE + '"/>' +
      '<path d="M17 35 A39 39 0 0 1 83 35" fill="none" stroke="' + RIND + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M17 35 A39 39 0 0 1 83 35" fill="none" stroke="' + GOLD + '" stroke-width="1" opacity=".45" transform="translate(0 6)"/>' +
      '<ellipse cx="50" cy="52" rx="6" ry="4" fill="' + STRAW + '" opacity=".55"/>';
    if (name === 'slice') return '<path d="M26 33 Q50 19 74 33 L50 89 Z" fill="' + PASTE + '"/>' +
      '<path d="M26 33 Q50 19 74 33" fill="none" stroke="' + RIND + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M31 40 Q50 29 69 40" fill="none" stroke="' + STRAW + '" stroke-width="1.2"/>';
    if (name === 'knife') return '<g transform="rotate(-22 50 50)">' +
      '<rect x="43" y="31" width="43" height="13" rx="3.5" fill="#E8E2D4"/>' +
      '<path d="M86 31 L95 37.5 L86 44 Z" fill="#E8E2D4"/>' +
      '<rect x="43" y="35" width="41" height="2" fill="' + RIND + '" opacity=".9"/>' +
      '<rect x="16" y="31.5" width="29" height="12" rx="6" fill="' + HANDLE + '"/>' +
      '<circle cx="25" cy="37.5" r="2.4" fill="' + BRONZE + '"/>' +
      '<circle cx="34" cy="37.5" r="2.4" fill="' + BRONZE + '"/></g>';
    /* the wrapped round */
    return '<circle cx="50" cy="50" r="38" fill="' + RIND + '"/>' +
      '<circle cx="50" cy="50" r="34" fill="none" stroke="' + STRAW + '" stroke-width="1" opacity=".7"/>' +
      '<rect x="14" y="42" width="72" height="16" fill="' + CREAM + '"/>' +
      '<rect x="14" y="42" width="72" height="1.4" fill="' + GOLD + '" opacity=".8"/>' +
      '<rect x="14" y="56.6" width="72" height="1.4" fill="' + GOLD + '" opacity=".8"/>' +
      '<circle cx="50" cy="50" r="3.4" fill="' + GOLD + '" opacity=".85"/>' +
      '<path d="M50 34 q7 -7 12 -1" fill="none" stroke="' + BRONZE + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M50 34 q-7 -7 -12 -1" fill="none" stroke="' + BRONZE + '" stroke-width="1.6" stroke-linecap="round"/>';
  }

  var LAYER = null, buildTimer = null, lastBuild = 0;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function pageHeight() {
    return Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  }

  /* Everything a sticker must never touch: the text itself, every control, and
     the blocks where a gap in the text is still not free ground (tables, the
     calendar, the builder). */
  function protectedRects() {
    var out = [], sy = window.scrollY || 0;
    function push(r) {
      if (r && r.width > 1 && r.height > 1) out.push({ l: r.left, t: r.top + sy, r: r.right, b: r.bottom + sy });
    }
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      var el = n.parentElement;
      if (!el || el.closest('.cmb-layer')) continue;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.15) continue;
      var range = document.createRange();
      range.selectNodeContents(n);
      var rects = range.getClientRects();
      for (var i = 0; i < rects.length; i++) push(rects[i]);
    }
    var els = document.querySelectorAll('a,button,input,select,textarea,label,img,svg,table,.cal-grid,.cal-card,.cal-side,.table-wrap,.tt-paper,.planner,.tt-build,.tt-gloss-item,.cal-day,.ticker,.site-header,.site-footer,.join-section,.cal-head,.cal-legend');
    for (var j = 0; j < els.length; j++) {
      if (els[j].closest('.cmb-layer')) continue;
      push(els[j].getBoundingClientRect());
    }
    return out;
  }

  function isFree(rects, box, pad) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (box.l < r.r + pad && box.r > r.l - pad && box.t < r.b + pad && box.b > r.t - pad) return false;
    }
    return true;
  }

  function linesForPage() {
    var path = (location.pathname || '/').toLowerCase();
    var keys = Object.keys(CONFIG.pageLines), pick = null;
    for (var i = 0; i < keys.length; i++) {
      if (path.indexOf(keys[i]) > -1) { pick = CONFIG.pageLines[keys[i]]; break; }
    }
    if (!pick) {
      var all = CONFIG.lines, start = hash(path) % all.length, out = [];
      for (var k = 0; k < all.length; k++) out.push(all[(start + k) % all.length]);
      pick = out;
    }
    var want = Math.max(0, Math.min(CONFIG.notes, pick.length));
    return pick.slice(0, want);
  }

  function addSticker(layer, x, y, sz, rot, shape) {
    var el = document.createElement('div');
    el.className = 'cmb-sticker';
    el.style.cssText = 'left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px;width:' + Math.round(sz) + 'px;height:' + Math.round(sz) + 'px;transform:rotate(' + rot + 'deg)';
    el.innerHTML = '<svg viewBox="0 0 100 100" focusable="false">' + art(shape) + '</svg>';
    layer.appendChild(el);
    return true;
  }

  function destroy() {
    if (LAYER && LAYER.parentNode) LAYER.parentNode.removeChild(LAYER);
    LAYER = null;
  }

  function build() {
    destroy();
    if (document.documentElement.dataset.theme !== 'camembert') return;
    if (innerWidth < CONFIG.minWidth) return;
    if (!CONFIG.stickers && !CONFIG.notes) return;

    var rects = protectedRects();
    var pageH = pageHeight();
    var layer = document.createElement('div');
    layer.className = 'cmb-layer';
    layer.setAttribute('aria-hidden', 'true');

    /* the reading column, so the margins are measured rather than guessed */
    var wraps = document.querySelectorAll('main .section-wrap, main .write-wrap, main > .hero');
    var L = Infinity, R = -Infinity;
    for (var i = 0; i < wraps.length; i++) {
      var b = wraps[i].getBoundingClientRect();
      if (b.width < 40) continue;
      L = Math.min(L, b.left); R = Math.max(R, b.right);
    }
    if (!isFinite(L)) { L = innerWidth * 0.1; R = innerWidth * 0.9; }
    var gutter = Math.min(L, innerWidth - R);

    var seed = hash(location.pathname || '/');
    function rnd(i, m) { return ((seed + i * 2654435761) % 1000) / 1000 * m; }

    var made = 0, top = 120, bottom = pageH - 140;
    if (CONFIG.stickers) {
      var span = (bottom - top) / Math.max(1, CONFIG.stickers), takenSt = [];
      for (var s = 0; s < CONFIG.stickers; s++) {
        var shape = CONFIG.shapes[s % CONFIG.shapes.length];
        var rot = Math.round((rnd(s + 3, 24) - 12) * 10) / 10;
        var placed = false;

        /* every third one is a big one, but only in a real gap in the column:
           the page is mostly text, so in practice that means the seams between
           sections, never over a line */
        if (CONFIG.bigSize && s % 3 === 0) {
          var big = Math.round(CONFIG.bigSize * (0.92 + rnd(s + 11, 0.08)));
          var xs = [L + 18, R - big - 18];
          for (var t2 = 0; t2 < 90 && !placed; t2++) {
            var by = top + t2 * 24 + rnd(s + 5, 60);
            if (by + big > bottom) break;
            for (var xi = 0; xi < 2 && !placed; xi++) {
              var bbox = { l: xs[xi], t: by, r: xs[xi] + big, b: by + big };
              if (!isFree(rects, bbox, 14) || !isFree(takenSt, bbox, 14)) continue;
              if (addSticker(layer, xs[xi], by, big, rot, shape)) { takenSt.push(bbox); placed = true; }
            }
          }
        }

        if (placed) { made++; continue; }

        /* otherwise a whole sticker, sized to the margin: a cut-off one reads
           as a smudge */
        var sz = Math.max(34, Math.min(CONFIG.stickerSize, gutter - 10)) * (0.88 + rnd(s, 0.12));
        var onLeft = (s + (seed % 2)) % 2 === 0;
        var x = onLeft ? L - sz - 8 : R + 8;
        var y = top + span * s + rnd(s + 7, Math.max(16, span * 0.55));
        for (var k = 0; k < 8 && !placed; k++) {
          var box = { l: x, t: y + k * 28, r: x + sz, b: y + k * 28 + sz };
          if (!isFree(rects, box, 4)) continue;
          if (addSticker(layer, x, box.t, sz, rot, shape)) { made++; placed = true; takenSt.push(box); }
        }
      }
    }

    /* her lines: small notes at the edge of the reading column, only where the
       column is empty at that height */
    if (CONFIG.notes) {
      var lines = linesForPage(), placed = 0, nTop = 200, taken = [];
      var step = Math.max(240, (pageH - 420) / Math.max(1, lines.length));
      for (var q = 0; q < lines.length; q++) {
        var text = lines[q];
        var noteW = Math.min(228, Math.max(168, (R - L) * 0.28));
        var first = (q + (seed % 2)) % 2 === 0 ? 'l' : 'r';
        var sides = first === 'l' ? ['l', 'r'] : ['r', 'l'];
        var done = false;
        for (var sIdx = 0; sIdx < 2 && !done; sIdx++) {
          var side2 = sides[sIdx];
          var widths = [noteW, Math.round(noteW * 0.82), Math.round(noteW * 0.7)];
          for (var wIdx = 0; wIdx < widths.length && !done; wIdx++) {
            var nw = widths[wIdx];
            var nx = side2 === 'l' ? L + 6 : R - nw - 6;
            for (var k2 = 0; k2 < 40 && !done; k2++) {
              var ny = nTop + q * step + k2 * 28;
              if (ny + 110 > pageH - 110) break;
              var nh = Math.max(54, 42 + 17 * Math.ceil(text.length / 26));
              var nbox = { l: nx, t: ny, r: nx + nw, b: ny + nh };
              if (!isFree(rects, nbox, 9)) continue;
              if (!isFree(taken, nbox, 18)) continue;
              var note = document.createElement('div');
              note.className = 'cmb-note';
              note.style.cssText = 'left:' + Math.round(nx) + 'px;top:' + Math.round(ny) + 'px;width:' + Math.round(nw) + 'px;transform:rotate(' + (side2 === 'l' ? -1.6 : 1.4) + 'deg)';
              note.innerHTML = '<p>' + esc(text) + '</p><span>Camembert</span>';
              layer.appendChild(note);
              taken.push(nbox);
              placed++;
              done = true;
            }
          }
        }
      }
    }

    layer.style.height = pageH + 'px';
    document.body.appendChild(layer);
    LAYER = layer;
  }

  function schedule() {
    clearTimeout(buildTimer);
    buildTimer = setTimeout(build, 180);
  }

  function start() {
    build();
    /* the theme can change from the switcher at any moment */
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) if (muts[i].attributeName === 'data-theme') { schedule(); return; }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    /* pages fill in after load (calendar, articles); rebuild once they settle */
    window.addEventListener('load', schedule);
    setTimeout(function () { if (Date.now() - lastBuild > 400) schedule(); }, 900);
    lastBuild = Date.now();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
