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
    notes: 5,
    /* no margin to spare below this width, so nothing is drawn there */
    minWidth: 1000,
    /* the largest a margin sticker gets, in px (it shrinks to fit the margin) */
    stickerSize: 96,
    /* every third sticker is allowed to be this big, but only where a whole
       block of the page is empty (the seams between sections). 0 turns the
       big ones off and leaves only the margin stickers. */
    bigSize: 128,
    /* which stickers to use, in order. Add a shape name to repeat it.
       'box' is the round box seen from above: our own box, not anybody’s. */
    shapes: ['wheel', 'wedge', 'knife', 'box', 'slice', 'round', 'wedge', 'wheel', 'box', 'knife', 'slice', 'round'],

    /* what the box lid says. One line for the script across the paper band,
       two for the small mark under it. Change these, nothing else. */
    boxLabel: 'Camembert',
    boxMark: 'MOON',
    boxMarkSub: 'MUN MOROCCO',

    /* Her words, exactly as she wrote them. Lower case, punctuation, missing
       apostrophes and all. Do not tidy these, and do not add anything that is
       not here: this is a public page and she is anonymous on purpose. */
    lines: [
      "i’m known as Camembert",
      "wait you can code?",
      "Scratch that, do you think what i’m building is good?",
      "they truly don’t check their mails..",
      "Do you see the hole in the mun community?",
      "i’m coming for the MUN community",
      "The 600dh delegate fees?",
      "outperform gavelling",
      "How good is your computer",
      "So moon can work offline?",
      "Taking a tad bit long",
      "Okay nvm",
      "Works?",
      "Done?",
      "You can talk",
      "Don’t answer yet",
      "Send me the link again",
      "Did you update the repo yet?",
      "my english is good isn’t it :(",
      "PISS ME OFFFFF",
      "classyyyyyyy",
      "lowkey, what’s the derivative of x*ln(x)",
      "Hey :(",
      "Nvm don’t pay attention to what i sent",
      "How cute :)",
      "i won 4 awards",
      "it’s intimate don’t you think?",
      "we’re missing a lot of practicality",
      "I’m impressed, but there’s still more work to do",
      "Don’t push one thing, look at multiple holes, fill them and then push.",
      "you know me and what i like",
      "Every second that passes i realize how many problems moon solves",
      "There’s no competition in morocco",
      "okay you keep working while i study math",
      "i want this to be built with love and intention",
      "we’ll work on it together",
      "Just wait",
      "i know i can"
    ],

    /* Which lines land on which page. The key is matched against the page
       address; anything unmatched takes the next few lines from the list. */
    pageLines: {
      'index': ["i’m known as Camembert", "wait you can code?", "classyyyyyyy", "Hey :(", "Nvm don’t pay attention to what i sent"],
      'calendar': ["The 600dh delegate fees?", "Taking a tad bit long", "Okay nvm"],
      'toolkit': ["i want this to be built with love and intention", "So moon can work offline?", "Works?", "Done?", "You can talk"],
      'boite-a-outils': ["How good is your computer", "Don’t answer yet", "Send me the link again", "Did you update the repo yet?"],
      'articles': ["my english is good isn’t it :(", "it’s intimate don’t you think?", "lowkey, what’s the derivative of x*ln(x)", "How cute :)"],
      'committee': ["i’m coming for the MUN community", "i won 4 awards", "PISS ME OFFFFF", "outperform gavelling", "Do you see the hole in the mun community?"]
    }
  };

  /* ---- the stickers: five die-cut shapes, drawn in the theme’s palette ---- */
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
    if (name === 'box') {
      /* a script face where the device has one (Brush Script / Segoe Script on
         Windows, Apple Chancery / Snell on Apple, Z003 chancery on Linux), and
         a plain serif italic where it does not */
      var script = "'Brush Script MT','Segoe Script','Apple Chancery','Snell Roundhand','URW Chancery L',cursive";
      var serif = "Georgia,'Times New Roman',serif";
      var sans = "Helvetica,Arial,sans-serif";
      return '<circle cx="50" cy="50" r="41" fill="' + RIND + '"/>' +
        '<circle cx="50" cy="50" r="36.5" fill="' + STRAW + '"/>' +
        '<circle cx="50" cy="50" r="36.5" fill="none" stroke="' + GOLD + '" stroke-width="1" opacity=".5"/>' +
        '<circle cx="50" cy="50" r="33.8" fill="none" stroke="' + BRONZE + '" stroke-width=".6" opacity=".3"/>' +
        '<path d="M21 41 q9 -8 20 -9" fill="none" stroke="' + BRONZE + '" stroke-width=".5" opacity=".25"/>' +
        '<path d="M79 41 q-9 -8 -20 -9" fill="none" stroke="' + BRONZE + '" stroke-width=".5" opacity=".25"/>' +
        '<rect x="11" y="37" width="78" height="26" fill="' + CREAM + '"/>' +
        '<rect x="11" y="37" width="78" height="1.3" fill="' + GOLD + '" opacity=".7"/>' +
        '<rect x="11" y="61.7" width="78" height="1.3" fill="' + GOLD + '" opacity=".7"/>' +
        '<path d="M19 58 q-5 -7 -1 -15" fill="none" stroke="' + BRONZE + '" stroke-width=".8" opacity=".55"/>' +
        '<path d="M81 58 q5 -7 1 -15" fill="none" stroke="' + BRONZE + '" stroke-width=".8" opacity=".55"/>' +
        '<ellipse cx="17.5" cy="50" rx="1.9" ry="1" fill="' + BRONZE + '" opacity=".45" transform="rotate(-28 17.5 50)"/>' +
        '<ellipse cx="18.6" cy="45.5" rx="1.9" ry="1" fill="' + BRONZE + '" opacity=".45" transform="rotate(-18 18.6 45.5)"/>' +
        '<ellipse cx="82.5" cy="50" rx="1.9" ry="1" fill="' + BRONZE + '" opacity=".45" transform="rotate(28 82.5 50)"/>' +
        '<ellipse cx="81.4" cy="45.5" rx="1.9" ry="1" fill="' + BRONZE + '" opacity=".45" transform="rotate(18 81.4 45.5)"/>' +
        '<text x="50" y="53" text-anchor="middle" font-family="' + script + '" font-size="13.5" textLength="62" lengthAdjust="spacingAndGlyphs" fill="' + INK + '">' + esc(CONFIG.boxLabel) + '</text>' +
        '<text x="50" y="73.5" text-anchor="middle" font-family="' + sans + '" font-size="4.6" letter-spacing="1.2" fill="' + BRONZE + '">' + esc(CONFIG.boxMark) + '</text>' +
        '<text x="50" y="79" text-anchor="middle" font-family="' + sans + '" font-size="3.2" letter-spacing=".9" fill="' + BRONZE + '" opacity=".8">' + esc(CONFIG.boxMarkSub) + '</text>';
    }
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
    var out = [], sy = window.scrollY || 0, clipCache = new Map();
    /* A row inside a scrolled list or a clipped panel still reports a rect for
       the part you cannot see, and covering empty space that happens to sit
       under a hidden row helps nobody. Clip each rect to its scrolling
       ancestors so only what is really on the page counts. */
    function clipOf(el) {
      if (clipCache.has(el)) return clipCache.get(el);
      var box = null, n = el.parentElement;
      while (n && n !== document.documentElement) {
        var cs = getComputedStyle(n);
        if (cs.overflow !== 'visible' || cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          var pr = n.getBoundingClientRect();
          if (pr.width > 1 && pr.height > 1) {
            box = box || { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
            box.l = Math.max(box.l, pr.left); box.r = Math.min(box.r, pr.right);
            box.t = Math.max(box.t, pr.top); box.b = Math.min(box.b, pr.bottom);
          }
        }
        n = n.parentElement;
      }
      clipCache.set(el, box);
      return box;
    }
    function push(el, r) {
      if (!r || r.width < 1 || r.height < 1) return;
      var l = r.left, t = r.top, rt = r.right, b = r.bottom, c = el ? clipOf(el) : null;
      if (c) { l = Math.max(l, c.l); rt = Math.min(rt, c.r); t = Math.max(t, c.t); b = Math.min(b, c.b); }
      if (rt - l < 2 || b - t < 2) return;
      out.push({ l: l, t: t + sy, r: rt, b: b + sy });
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
      for (var i = 0; i < rects.length; i++) push(el, rects[i]);
    }
    var els = document.querySelectorAll('a,button,input,select,textarea,label,img,svg,table,.cal-grid,.cal-card,.cal-side,.table-wrap,.tt-paper,.planner,.tt-build,.tt-gloss-item,.cal-day,.ticker,.site-header,.site-footer,.join-section,.cal-head,.cal-legend');
    for (var j = 0; j < els.length; j++) {
      if (els[j].closest('.cmb-layer')) continue;
      push(els[j], els[j].getBoundingClientRect());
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
    /* a sticker half off the screen reads as a bug, not as a sticker */
    if (sz > innerWidth - 16) return false;
    x = Math.min(Math.max(8, x), innerWidth - sz - 8);
    var el = document.createElement('div');
    el.className = 'cmb-sticker';
    el.setAttribute('data-shape', shape);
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
          var xs = [Math.max(8, Math.min(L + 18, innerWidth - big - 8)), Math.max(8, Math.min(R - big - 18, innerWidth - big - 8))];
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
        var onLeft = (s + (seed % 2)) % 2 === 0;
        /* the sticker has to fit between the page edge and the column, with the
           same 8px of air the text keeps: a bigger one would either hang off the
           screen or sit on the text */
        var room = (onLeft ? L - 16 : innerWidth - R - 16);
        var sz = Math.max(30, Math.min(CONFIG.stickerSize, room)) * (0.88 + rnd(s, 0.12));
        var x = onLeft ? L - sz - 8 : R + 8;
        x = Math.min(Math.max(8, x), innerWidth - sz - 8);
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
        var sides = first === 'l' ? ['l', 'r', 'm'] : ['r', 'l', 'm'];
        var done = false;
        /* first pass keeps the notes spread down the page; a second pass starts
           again from the top, so a page with one tight seam still gets its
           lines rather than losing them to a bad guess about where space is */
        for (var pass = 0; pass < 2 && !done; pass++) {
        for (var sIdx = 0; sIdx < 3 && !done; sIdx++) {
          var side2 = sides[sIdx];
          var widths = [noteW, Math.round(noteW * 0.82), Math.round(noteW * 0.7), Math.round(noteW * 0.56)];
          for (var wIdx = 0; wIdx < widths.length && !done; wIdx++) {
            var nw = widths[wIdx];
            var nx = side2 === 'l' ? L + 6 : side2 === 'r' ? R - nw - 6 : Math.round(L + (R - L) / 2 - nw / 2);
            if (nw > innerWidth - 16) continue;
            nx = Math.min(Math.max(8, nx), innerWidth - nw - 8);
            for (var k2 = 0; k2 < 60 && !done; k2++) {
              var ny = (pass === 0 ? nTop + q * step : nTop) + k2 * 28;
              if (ny + 110 > pageH - 110) break;
              var nh = Math.max(54, 42 + 17 * Math.ceil(text.length / 26));
              var nbox = { l: nx, t: ny, r: nx + nw, b: ny + nh };
              if (!isFree(rects, nbox, 7)) continue;
              if (!isFree(taken, nbox, 18)) continue;
              var note = document.createElement('div');
              note.className = 'cmb-note';
              note.style.cssText = 'left:' + Math.round(nx) + 'px;top:' + Math.round(ny) + 'px;width:' + Math.round(nw) + 'px;transform:rotate(' + (side2 === 'l' ? -1.6 : side2 === 'r' ? 1.4 : 0.6) + 'deg)';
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
