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
import unicodedata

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


SITE = "https://moonmorocco.github.io"


def rewrite_head(head, title, desc, path, other=None, other_lang=None, lang="en"):
    """Point a page's metadata at the page itself, and give it its hreflang pair.

    The template's head carries the Security Council's own title, description,
    canonical URL and og:url, so every page built from it has to say who it is.
    """
    url = SITE + "/" + path
    quoted = html.escape(desc, quote=True)
    head = re.sub(r"<title>.*?</title>", "<title>%s</title>" % esc(title), head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">',
                  '<meta name="description" content="%s">' % quoted, head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">',
                  '<meta property="og:title" content="%s">' % html.escape(title, quote=True),
                  head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">',
                  '<meta property="og:description" content="%s">' % quoted, head, count=1)
    head = re.sub(r'<meta property="og:url" content="[^"]*">',
                  '<meta property="og:url" content="%s">' % url, head, count=1)
    if other:
        other_url = SITE + "/" + other
        links = ('<link rel="alternate" hreflang="%s" href="%s">\n'
                 '  <link rel="alternate" hreflang="%s" href="%s">\n'
                 '  <link rel="alternate" hreflang="x-default" href="%s">\n  '
                 % (lang, url, other_lang, other_url, url))
        head = head.replace('<link rel="canonical"', links + '<link rel="canonical"', 1)
    head = re.sub(r'<link rel="canonical" href="[^"]*">',
                  '<link rel="canonical" href="%s">' % url, head, count=1)
    return head


def load_footer():
    """The footer and the toast every inner page ends with."""
    with open(TEMPLATE, encoding="utf-8") as fh:
        src = fh.read()
    fstart = src.index('<footer class="site-footer">')
    fend = src.index("</footer>", fstart) + len("</footer>")
    return src[fstart:fend]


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


# --------------------------------------------------------------- the ten committees
# The country view (build_countries.py) is built from the same data the ten
# country-positions pages are built from: the nine files in stances/, and
# unsc-stances.html itself, which is both the template above and the only home
# of the Security Council data. Nothing is retyped for the country view.

# The order the academy lists the committees in.
ACADEMY_ORDER = ["unsc", "mps", "unga", "unhrc", "who", "unwomen", "au", "eu", "unesco", "unep"]

# MPS simulates the Moroccan parliament: its eight "delegations" are parties,
# not countries. It has no country view, and the country page says so instead
# of leaving the committee out quietly.
NO_COUNTRY_VIEW = {
    "mps": {
        "en": "MPS simulates the Moroccan parliament, so its delegations are parties, not countries.",
        "fr": "Le SPM simule le Parlement marocain : ses d\u00e9l\u00e9gations sont des partis, pas des pays.",
    }
}

# Two names for one country, as the pages write them.
ALIASES = {"dr congo": "Democratic Republic of the Congo"}

STANCE_RE = re.compile(
    r'<article class="stance" id="[^"]*" data-country="([^"]+)" data-topic="[^"]*">\s*'
    r'<div class="stance-head"><h4>(.*?)</h4><span class="bloc">(.*?)</span></div>\s*'
    r'<div class="stance-body">\s*<p>(.*?)</p>\s*'
    r'<div class="stance-foot"><a class="stance-src" href="([^"]+)"[^>]*>(.*?)</a>'
    r'(?:<span class="flag">(.*?)</span>)?</div>',
    re.S,
)


def plain(markup):
    """The text a browser shows for a fragment of the pages: no entities left."""
    return html.unescape(markup).replace("&#8599;", "").replace("\u2197", "").strip()


def parse_unsc():
    """Read the Security Council positions back out of unsc-stances.html."""
    with open(TEMPLATE, encoding="utf-8") as fh:
        src = fh.read()
    body = src[src.index("<main>"):src.index("</main>")]

    shorts = {tid: plain(short)
              for tid, short in re.findall(
                  r'data-filter-topic="(topic-\d+)"[^>]*>\d\d ([^<]+)</button>', body)}

    topics = []
    parts = re.split(r'<article class="topic-card" id="(topic-\d+)">', body)[1:]
    for i in range(0, len(parts), 2):
        tid, block = parts[i], parts[i + 1]
        head = re.search(r'<div class="topic-head"><span class="topic-num">(\d+)</span>'
                         r'<h3>(.*?)</h3></div>', block, re.S)
        desc = re.search(r'<p class="topic-desc">(.*?)</p>', block, re.S)
        stances = []
        for m in STANCE_RE.finditer(block):
            slug, name, bloc, text, href, label, flag = m.groups()
            stances.append({
                "country": slug,
                "name": plain(name),
                "bloc": plain(bloc),
                "text": plain(text),
                "src": href,
                "src_label": plain(label),
                **(({"flag": plain(flag)}) if flag else {}),
            })
        topics.append({
            "id": tid,
            "n": head.group(1),
            "short": shorts[tid],
            "title": plain(head.group(2)),
            "desc": plain(desc.group(1)) if desc else "",
            "stances": stances,
        })

    sel = re.search(r'<select class="country-select" id="countrySelect"[^>]*>(.*?)</select>',
                    body, re.S).group(1)
    countries = [[v, plain(n)] for v, n in
                 re.findall(r'<option value="([^"]+)">([^<]+)</option>', sel) if v != "all"]

    assert len(topics) == 4, "unsc: expected four topics, parsed %d" % len(topics)
    assert len(countries) == 15, "unsc: expected fifteen delegations, parsed %d" % len(countries)
    total = sum(len(t["stances"]) for t in topics)
    assert total == 60, "unsc: expected 60 entries, parsed %d" % total
    assert ({canonical_name(n) for _, n in countries}
            == {canonical_name(s["name"]) for t in topics for s in t["stances"]}), \
        "unsc: the country filter and the entries disagree on the roster"
    return {
        "slug": "unsc", "label": "UNSC", "file": "unsc-stances.html",
        "committee": "committee-unsc.html", "topics": topics, "countries": countries,
    }


def load_committees():
    """The ten committees, in academy order, as the country view needs them."""
    found = {}
    for fn in sorted(os.listdir(DATA_DIR)):
        if not fn.endswith(".json"):
            continue
        with open(os.path.join(DATA_DIR, fn), encoding="utf-8") as fh:
            d = json.load(fh)
        found[d["slug"]] = {
            "slug": d["slug"],
            "label": d["committee_label"],
            "file": d["file"],
            "committee": d["committee"],
            "topics": [
                {
                    "id": t["id"], "n": t["n"], "short": t["short"],
                    "title": t["title"], "desc": t.get("desc", ""),
                    "stances": [dict(s) for s in t["stances"]],
                }
                for t in d["topics"]
            ],
            "countries": [list(c) for c in d["countries"]],
        }

    missing = [s for s in ACADEMY_ORDER if s != "unsc" and s not in found]
    assert not missing, "no stance data for: %s" % ", ".join(missing)
    return [parse_unsc()] + [found[s] for s in ACADEMY_ORDER if s != "unsc"]


def country_slug(name):
    """One key per country, from the name the pages use."""
    flat = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", flat.lower()).strip("-")


def canonical_name(name):
    return ALIASES.get(name.strip().lower(), name.strip())


def country_index(committees=None):
    """Every delegation the pages cover, with its entries committee by committee.

    Returns (committees, countries): committees in academy order, countries as a
    list sorted by name, each with the entries it has and the committees it has
    none in.
    """
    committees = committees if committees is not None else load_committees()
    view = [c for c in committees if c["slug"] not in NO_COUNTRY_VIEW]
    by_slug = {}
    for c in view:
        for t in c["topics"]:
            for s in t["stances"]:
                name = canonical_name(s["name"])
                key = country_slug(name)
                rec = by_slug.setdefault(key, {"slug": key, "name": name, "entries": {}})
                assert rec["name"] == name, "two names for one country: %s / %s" % (rec["name"], name)
                assert s.get("src"), "%s %s: an entry with no source" % (c["slug"], name)
                rec["entries"].setdefault(c["slug"], []).append({
                    "n": t["n"],
                    "topic": t["title"],
                    "bloc": s["bloc"],
                    "text": s["text"],
                    "src": s["src"],
                    "src_label": s["src_label"],
                    "flag": s.get("flag", ""),
                })

    for key, rec in by_slug.items():
        for c in view:
            got = rec["entries"].get(c["slug"], [])
            seen = [(e["n"], e["topic"]) for e in got]
            assert len({n for n, _ in seen}) == len(seen), (
                "%s in %s: two entries on one topic" % (rec["name"], c["slug"]))
            # A page can cover a delegation on some of its topics and not others.
            # Those topics are named on the country page, never filled in.
            have = {n for n, _ in seen}
            rec.setdefault("gaps", {})[c["slug"]] = [
                [t["n"], t["title"]] for t in c["topics"] if t["n"] not in have]

    countries = sorted(by_slug.values(), key=lambda r: r["name"])
    for rec in countries:
        rec["missing"] = [c["slug"] for c in view if c["slug"] not in rec["entries"]]
        rec["gaps"] = {k: v for k, v in rec["gaps"].items() if v}
    return view, countries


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
