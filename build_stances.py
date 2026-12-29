#!/usr/bin/env python3
"""Generate committee country-position pages from the UNSC page template.

The header markup, footer and the filter script are copied verbatim from
unsc-stances.html at the base commit, because the site navigation is being
restructured in a separate change. Only the <head> metadata and <main> body
are regenerated.
"""
import html
import json
import os
import re
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(BASE, "unsc-stances.html")
DATA_DIR = os.path.join(BASE, "stances")


def load_template():
    with open(TEMPLATE, encoding="utf-8") as fh:
        src = fh.read()
    head_end = src.index("</head>")
    head = src[:head_end]
    hstart = src.index('<header class="site-header">')
    hend = src.index("</header>", hstart) + len("</header>")
    header = src[hstart:hend]
    mstart = src.index("</main>")
    tail = src[mstart:]
    return head, header, tail


def esc(text):
    return html.escape(text, quote=False)


def build_main(d):
    topics = d["topics"]
    total = sum(len(t["stances"]) for t in topics)
    ncount = len(d["countries"])
    out = []
    a = out.append

    a('    <section class="section-wrap page-hero">')
    a('      <nav class="crumbs" aria-label="Breadcrumb"><a href="academy.html">Academy</a> '
      f'<span>/</span> <a href="{d["committee"]}">{esc(d["committee_label"])}</a> '
      '<span>/</span> <span class="crumb-now">Country positions</span></nav>')
    a(f'      <div class="eyebrow">{esc(d["eyebrow"])}</div>')
    a(f'      <h1 class="page-title">{d["h1"]}</h1>')
    a(f'      <p class="section-lede">{esc(d["lede"])}</p>')
    a('    </section>')
    a('')
    a('    <section class="section-wrap">')
    a('      <div class="facts-row">')
    for label, value in d["facts"]:
        a(f'        <div class="fact"><small>{esc(label)}</small><strong>{esc(value)}</strong></div>')
    a('      </div>')
    a(f'      <p class="roster">{d["roster"]}</p>')
    a('    </section>')
    a('')
    a('    <div class="stance-bar">')
    a('      <div class="section-wrap">')
    a('        <div class="row"><span class="lbl">Topic</span>')
    a('          <span class="topic-chips">')
    a('          <button class="chip" type="button" data-filter-topic="all" aria-pressed="true">All topics</button>')
    for t in topics:
        a(f'<button class="chip" type="button" data-filter-topic="{t["id"]}" aria-pressed="false">'
          f'{esc(t["n"])} {esc(t["short"])}</button>')
    a('          </span>')
    a('          <select class="country-select" id="topicSelect" aria-label="Filter by topic">')
    a(f'            <option value="all">All {d["topics_word"]} topics</option>')
    for t in topics:
        a(f'            <option value="{t["id"]}">{esc(t["n"])} {esc(t["short"])}</option>')
    a('          </select>')
    a('        </div>')
    a('        <div class="row"><span class="lbl">Country</span>')
    a('          <select class="country-select" id="countrySelect" aria-label="Filter by country">')
    a(f'            <option value="all">All {ncount} delegations</option>')
    for slug, name in d["countries"]:
        a(f'            <option value="{slug}">{esc(name)}</option>')
    a('          </select>')
    a('        </div>')
    a('      </div>')
    a('    </div>')
    a('')
    a('    <section class="section-wrap committee-body">')
    a(f'      <p class="stance-count" id="stanceCount">Showing {total} of {total} entries.</p>')
    a('      <div class="topic-list" id="topicList">')
    for t in topics:
        a(f'      <article class="topic-card" id="{t["id"]}">')
        a(f'        <div class="topic-head"><span class="topic-num">{esc(t["n"])}</span><h3>{esc(t["title"])}</h3></div>')
        a(f'        <p class="topic-desc">{t["desc"]}</p>')
        a('        <div class="stances">')
        for s in t["stances"]:
            a(f'        <article class="stance" id="{s["country"]}-{t["n"].lstrip("0")}" data-country="{s["country"]}" data-topic="{t["id"]}">')
            a(f'          <div class="stance-head"><h4>{esc(s["name"])}</h4><span class="bloc">{esc(s["bloc"])}</span></div>')
            a('          <div class="stance-body">')
            a(f'            <p>{esc(s["text"])}</p>')
            flag = f'<span class="flag">{esc(s["flag"])}</span>' if s.get("flag") else ""
            a(f'            <div class="stance-foot"><a class="stance-src" href="{s["src"]}" target="_blank" rel="noopener">'
              f'{esc(s["src_label"])} &#8599;</a>{flag}</div>')
            a('          </div>')
            a('        </article>')
        a('        </div>')
        a('      </article>')
    a('      </div>')
    a('')
    a('      <div class="legend">')
    for flag, meaning in d["legend"]:
        a(f'        <span><span class="flag">{esc(flag)}</span> {esc(meaning)}</span>')
    a('      </div>')
    a('')
    a('      <div class="method">')
    a('        <div class="eyebrow">HOW THIS WAS BUILT</div>')
    for para in d["method"]:
        a(f'        <p>{para}</p>')
    a('        <p class="demo-note">This page carries its own styling and needs no connection once loaded. '
      'Nothing on it tracks you.</p>')
    a('      </div>')
    a('')
    a(f'      <div class="committee-nav"><a href="{d["committee"]}">{esc(d["committee_label"])} topics</a>'
      '<a href="academy.html">All committees</a></div>')
    a('    </section>')
    return "\n".join(out), total


def build_page(d, head, header, tail):
    main, total = build_main(d)
    new_head = head
    new_head = re.sub(r"<title>.*?</title>", f"<title>{esc(d['title'])}</title>", new_head, count=1, flags=re.S)
    new_head = re.sub(r'<meta name="description" content="[^"]*">',
                      f'<meta name="description" content="{d["meta"]}">', new_head, count=1)
    new_tail = tail.replace("' of 60 entries.'", f"' of {total} entries.'")
    assert new_tail != tail, "count placeholder not found in template script"
    return new_head + "</head>\n<body>\n  " + header + "\n  <main>\n" + main + "\n  " + new_tail


def main():
    head, header, tail = load_template()
    files = sorted(f for f in os.listdir(DATA_DIR) if f.endswith(".json"))
    for fn in files:
        with open(os.path.join(DATA_DIR, fn), encoding="utf-8") as fh:
            d = json.load(fh)
        page = build_page(d, head, header, tail)
        out = os.path.join(BASE, d["file"])
        with open(out, "w", encoding="utf-8") as fh:
            fh.write(page)
        total = sum(len(t["stances"]) for t in d["topics"])
        print(f"{d['file']}: {total} entries, {len(d['countries'])} delegations, {len(page)//1024} KB")


if __name__ == "__main__":
    main()
