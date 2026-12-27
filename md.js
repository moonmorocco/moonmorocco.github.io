/* Tiny, safe Markdown renderer for MOON articles.
   Supports: # ## ### headings, **bold**, *italic*, `code`, [links](https://...), ![images](https://...),
   - and 1. lists, > quotes, --- rules, ``` code blocks. All text is HTML-escaped first. */
window.MoonMD = (function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
    s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return s;
  }
  function render(md) {
    var lines = String(md || '').replace(/\r\n?/g, '\n').split('\n'), out = [], i = 0;
    function flushPara(buf) { if (buf.length) out.push('<p>' + buf.map(inline).join('<br>') + '</p>'); }
    var para = [];
    while (i < lines.length) {
      var L = lines[i], t = L.trim(), m;
      if (/^```/.test(t)) {
        flushPara(para); para = []; var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i].trim())) { code.push(lines[i]); i++; }
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>'); i++; continue;
      }
      if (!t) { flushPara(para); para = []; i++; continue; }
      if ((m = /^(#{1,3})\s+(.+)$/.exec(t))) { flushPara(para); para = []; var lv = Math.max(2, m[1].length); out.push('<h' + lv + '>' + inline(m[2]) + '</h' + lv + '>'); i++; continue; }
      if (/^(-{3,}|\*{3,})$/.test(t)) { flushPara(para); para = []; out.push('<hr>'); i++; continue; }
      if (/^>\s?/.test(t)) {
        flushPara(para); para = []; var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) { q.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + q.map(inline).join('<br>') + '</blockquote>'); continue;
      }
      if (/^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
        flushPara(para); para = []; var ol = /^\d+\./.test(t), items = [], re = ol ? /^\d+\.\s+/ : /^[-*]\s+/;
        while (i < lines.length && re.test(lines[i].trim())) { items.push(lines[i].trim().replace(re, '')); i++; }
        out.push('<' + (ol ? 'ol' : 'ul') + '>' + items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</' + (ol ? 'ol' : 'ul') + '>'); continue;
      }
      para.push(t); i++;
    }
    flushPara(para);
    return out.join('\n');
  }
  function readMinutes(md) { var w = String(md || '').trim().split(/\s+/).filter(Boolean).length; return Math.max(1, Math.round(w / 200)); }
  return { render: render, esc: esc, readMinutes: readMinutes };
})();
