#!/usr/bin/env python3
"""Generate country.html: one delegation across every committee that has a
country view.

The page is a view of the country-positions data, not a second copy of it.
Everything it shows comes from build_stances.load_committees(), which reads the
nine files in stances/ and unsc-stances.html. Correct a position there and the
country view follows; nothing on this page is typed by hand.

    python3 build_countries.py

Writes country.html. The French edition of the same page is written by
build_fr.py from the same payload, so the two never drift apart.
"""
import html
import json
import os

import build_stances as S

BASE = os.path.dirname(os.path.abspath(__file__))
SITE = "https://moonmorocco.github.io"
PAGE = "country.html"
FR_PAGE = "fr/positions-pays.html"

UI = {
    "en": {
        "lang": "en",
        "crumb": "Country positions",
        "crumbPick": "Pick a country",
        "eyebrow": "Country by country",
        "pickTitle": "Where does your <span>delegation stand?</span>",
        "pickLede": "Pick your country and see, committee by committee, where that delegation stands, topic by topic, with one source for every entry.",
        "pickTitleShort": "Pick your country",
        "titleTpl": "Where <span>{name}</span> stands.",
        "ledeTpl": "{name} appears in {committees} of the {total} committees that have a country view. Every entry below keeps its single source.",
        "factsCommittees": "Committees",
        "factsEntries": "Entries",
        "factsSources": "Sources",
        "factsMissing": "Not covered",
        "factsCountries": "Countries",
        "factsOnePerEntry": "one per entry",
        "countTpl": "Showing {n} entries across {c} committees.",
        "metaTpl": "{topics} topics, {entries} with an entry for {name}.",
        "missingTpl": "No entry for {name} in {label} on this site. The {label} page covers {delegations} delegations.",
        "gapsTpl": "No entry for {name} on {topics}.",
        "committeeLink": "All {label} positions",
        "pageLink": "{label} topics",
        "switch": "Country",
        "choose": "Choose your delegation",
        "all": "All countries",
        "notFound": "This site has no country positions for that delegation.",
        "pickList": "Every delegation this page covers",
        "ofTotal": "{n} of {total}",
        "and": "and",
        "mpsNote": "MPS is not on this page: it simulates the Moroccan parliament, so its delegations are parties, not countries.",
        "method": [
            "Every entry here is copied from the committee's own country-positions page: the same stance, the same single source, nothing added. The page is generated from those ten pages, so a correction made there appears here too.",
            "A committee a delegation does not appear in is named as not covered, and a topic it has no entry on is named too. Nothing is filled in to make a delegation look complete.",
            "MPS simulates the Moroccan parliament, so its eight delegations are parties rather than countries. It has no country view and is not counted in the nine above.",
        ],
        "demoNote": "This page carries its own data and needs no connection once loaded. Nothing on it tracks you.",
    },
    "fr": {
        "lang": "fr",
        "crumb": "Positions des pays",
        "crumbPick": "Choisir un pays",
        "eyebrow": "Pays par pays",
        "pickTitle": "Où en est votre <span>délégation ?</span>",
        "pickLede": "Choisissez votre pays et voyez, comité par comité, la position de cette délégation, sujet par sujet, avec une source pour chaque entrée.",
        "pickTitleShort": "Choisissez votre pays",
        "titleTpl": "<span>{name}</span> : la position de la délégation.",
        "ledeTpl": "{name} figure dans {committees} des {total} comités qui ont une vue par pays. Chaque entrée ci-dessous garde sa source unique.",
        "factsCommittees": "Comités",
        "factsEntries": "Entrées",
        "factsSources": "Sources",
        "factsMissing": "Non couverts",
        "factsCountries": "Pays",
        "factsOnePerEntry": "une par entrée",
        "countTpl": "{n} entrées dans {c} comités.",
        "metaTpl": "{topics} sujets, dont {entries} avec une entrée pour {name}.",
        "missingTpl": "Aucune entrée pour {name} au comité {label} sur ce site. La page {label} couvre {delegations} délégations.",
        "gapsTpl": "Aucune entrée pour {name} sur les sujets {topics}.",
        "committeeLink": "Toutes les positions {label}",
        "pageLink": "Sujets du comité {label}",
        "switch": "Pays",
        "choose": "Choisir votre délégation",
        "all": "Tous les pays",
        "notFound": "Ce site n’a pas de positions par pays pour cette délégation.",
        "pickList": "Toutes les délégations couvertes",
        "ofTotal": "{n} sur {total}",
        "and": "et",
        "mpsNote": "Le SPM n’est pas sur cette page : il simule le Parlement marocain, donc ses délégations sont des partis, pas des pays.",
        "method": [
            "Chaque entrée est reprise de la page des positions du comité : même position, même source unique, rien d’ajouté. La page est générée à partir de ces dix pages ; une correction faite là-bas apparaît ici.",
            "Un comité où la délégation n’apparaît pas est signalé comme non couvert, et un sujet sans entrée l’est aussi. Rien n’est complété pour faire croire à une délégation complète.",
            "Le SPM simule le Parlement marocain : ses huit délégations sont des partis, pas des pays. Il n’a pas de vue par pays et n’est pas compté dans les neuf ci-dessus.",
            "Les positions elles-mêmes ne sont publiées qu’en anglais : le texte des entrées reste donc en anglais, sous les intitulés français.",
        ],
        "demoNote": "Cette page porte ses propres données et n’a besoin d’aucune connexion une fois chargée. Rien ici ne vous suit.",
    },
}

# The French edition's own terms for the committees that have a country view,
# and its own pages, in the same order as build_stances.ACADEMY_ORDER (MPS has
# no country view, so it is not here).
FR_TERMS = [
    ("comite-csn.html", "CSNU", "committee-unsc.html"),
    ("comite-agnu.html", "AGNU", "committee-unga.html"),
    ("comite-cdh.html", "CDH", "committee-unhrc.html"),
    ("comite-oms.html", "OMS", "committee-who.html"),
    ("comite-onu-femmes.html", "ONU Femmes", "committee-unwomen.html"),
    ("comite-ua.html", "UA", "committee-au.html"),
    ("comite-ue.html", "UE", "committee-eu.html"),
    ("comite-unesco.html", "UNESCO", "committee-unesco.html"),
    ("comite-pnue.html", "PNUE", "committee-unep.html"),
]


def french_topics():
    """The French topic titles the French committee pages already carry.

    They are matched to the English topics by committee and topic number; the
    numbers agree on all ten committees (build_countries asserts it).
    """
    import fr_committees  # noqa: F401  (fr_com_data imports from it)
    import fr_com_data
    return {e["en"]: {t["num"]: t["title"] for t in e["topics"]} for e in fr_com_data.EXTRA}


def payload(lang="en"):
    """Everything the country view shows, in one object for one language."""
    committees, countries = S.country_index()
    ui = UI[lang]
    fr = lang == "fr"

    if fr:
        topics_fr = french_topics()
        assert len(FR_TERMS) == len(committees), (len(FR_TERMS), len(committees))

    out_committees = []
    for i, c in enumerate(committees):
        if fr:
            page, label, en_file = FR_TERMS[i]
            assert en_file == c["committee"], (en_file, c["committee"])
            titles = topics_fr[en_file]
            topics = [[t["n"], titles[t["n"]]] for t in c["topics"]]
            out_committees.append({
                "label": label,
                "stance": "../" + c["file"],
                "page": page,
                "topics": topics,
            })
        else:
            out_committees.append({
                "label": c["label"],
                "stance": c["file"],
                "page": c["committee"],
                "topics": [[t["n"], t["title"]] for t in c["topics"]],
            })

    # A country's entries are keyed by committee position, and each entry is
    # [topic number, bloc, stance text, source URL, source label, flag].
    out_countries = []
    for rec in countries:
        entries = {}
        for i, c in enumerate(committees):
            got = rec["entries"].get(c["slug"])
            if not got:
                continue
            entries[str(i)] = [[e["n"], e["bloc"], e["text"], e["src"], e["src_label"], e["flag"]]
                               for e in got]
        gaps = {}
        for i, c in enumerate(committees):
            lost = rec.get("gaps", {}).get(c["slug"])
            if lost and c["slug"] in rec["entries"]:
                gaps[str(i)] = [n for n, _ in lost]
        out_countries.append({
            "slug": rec["slug"],
            "name": rec["name"],
            "e": entries,
            "g": gaps,
            "missing": [i for i, c in enumerate(committees) if c["slug"] not in rec["entries"]],
            "delegations": {str(i): len(c["countries"]) for i, c in enumerate(committees)},
        })

    return {
        "lang": lang,
        "page": PAGE if not fr else "positions-pays.html",
        "ui": ui,
        "committees": out_committees,
        "countries": out_countries,
        "total": {
            "committees": len(committees),
            "countries": len(countries),
            "entries": sum(len(v) for rec in countries for v in rec["entries"].values()),
        },
    }


OPTIONS_START = "<!-- country-options:start -->"
OPTIONS_END = "<!-- country-options:end -->"


def options_markup(lang="en", indent="            "):
    """The <option> rows of a country picker, from the same index as the page."""
    _, countries = S.country_index()
    rows = [indent + '<option value="">%s</option>' % esc(UI[lang]["choose"])]
    rows += [indent + '<option value="%s">%s</option>' % (esc(c["slug"]), esc(c["name"]))
             for c in countries]
    return "\n".join(rows)


def fill_options(markup, lang="en", indent="            "):
    """Replace the marked block of a picker with the countries the pages cover.

    A country typed into a picker by hand is a country that can outlive the
    data, so the pickers carry no list of their own.
    """
    start = markup.index(OPTIONS_START) + len(OPTIONS_START)
    end = markup.index(OPTIONS_END)
    return markup[:start] + "\n" + options_markup(lang, indent) + "\n" + indent[:len(indent) - 2] + markup[end:]


def sync_academy():
    """Keep academy.html's country picker listing exactly the covered countries."""
    path = os.path.join(BASE, "academy.html")
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    if OPTIONS_START not in src:
        return 0
    new = fill_options(src, "en")
    if new != src:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(new)
    return len(S.country_index()[1])


def embed(data):
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    # The site's prose uses a typographic apostrophe. JSON keys are double quoted,
    # so a plain replace only reaches the text a reader sees.
    blob = blob.replace("'", "\u2019")
    blob = blob.replace("</", "<\\/")
    return ('<script type="application/json" id="countryData">' + blob + "</script>")


def esc(text):
    return html.escape(text, quote=True)


def page_markup(lang="en"):
    """The <main> of the page. The script fills it from the data above."""
    ui = UI[lang]
    if lang == "fr":
        academy = "academie.html"
        home = "index.html"
        join = "index.html#join"
    else:
        academy = "academy.html"
        home = "index.html"
        join = "index.html#join"

    out = []
    a = out.append
    a('    <section class="section-wrap page-hero">')
    a('      <nav class="crumbs" aria-label="Breadcrumb"><a href="%s">%s</a> <span>/</span> '
      '<span class="crumb-now" id="cvCrumb">%s</span></nav>'
      % (academy, "Académie" if lang == "fr" else "Academy", esc(ui["crumbPick"])))
    a('      <div class="eyebrow" id="cvEyebrow">%s</div>' % esc(ui["eyebrow"]))
    a('      <h1 class="page-title" id="cvTitle">%s</h1>' % ui["pickTitle"])
    a('      <p class="section-lede" id="cvLede">%s</p>' % esc(ui["pickLede"]))
    a('    </section>')
    a('')
    a('    <section class="section-wrap">')
    a('      <div class="facts-row" id="cvFacts"></div>')
    a('    </section>')
    a('')
    a('    <div class="stance-bar">')
    a('      <div class="section-wrap">')
    a('        <div class="row row-country">')
    a('          <label class="lbl" for="countrySwitch">%s</label>' % esc(ui["switch"]))
    a('          <select class="country-select" id="countrySwitch"></select>')
    a('          <a class="country-all" id="cvAll" href="%s">%s</a>'
      % (PAGE if lang == "en" else "positions-pays.html", esc(ui["all"])))
    a('        </div>')
    a('      </div>')
    a('    </div>')
    a('')
    a('    <section class="section-wrap committee-body">')
    a('      <p class="stance-count" id="cvCount"></p>')
    a('      <div class="topic-list" id="cvList"></div>')
    a('      <noscript><p class="detail-empty">%s</p></noscript>'
      % ("Cette page a besoin de JavaScript pour afficher un pays. Chaque page de "
         "positions d’un comité fonctionne sans : <a href=\"academie.html\">tous les comités</a>."
         if lang == "fr" else
         "This page needs JavaScript to show a country. Each committee’s country "
         "positions page works without it: <a href=\"academy.html\">all committees</a>."))
    a('      <div class="method">')
    a('        <div class="eyebrow">%s</div>' % ("Comment cette page est faite" if lang == "fr"
                                               else "HOW THIS PAGE WAS BUILT"))
    for para in ui["method"]:
        a('        <p>%s</p>' % esc(para))
    a('        <p class="demo-note">%s</p>' % esc(ui["demoNote"]))
    a('      </div>')
    a('      <div class="committee-nav"><a href="%s">%s</a>'
      '<a href="%s">%s</a></div>'
      % (academy, "All committees" if lang == "en" else "Tous les comités",
         home, "Home" if lang == "en" else "Accueil"))
    a('    </section>')
    return "\n".join(out)


def build_page():
    """country.html, in the site's own head, header and footer."""
    head, header, footer = S.load_template()[0], S.load_template()[1], S.load_footer()
    title = "Country positions — every delegation, committee by committee — MOON MUN Morocco"
    desc = ("Pick your delegation and see where it stands on each committee's topics, "
            "with one source for every entry.")
    head = S.rewrite_head(head, title=title, desc=desc, path=PAGE, other=FR_PAGE,
                          other_lang="fr", lang="en")
    head = head.replace('<link rel="stylesheet" href="styles.css">',
                        '<link rel="stylesheet" href="styles.css">\n'
                        '  <link rel="stylesheet" href="fr/fr.css">')
    head = head.replace('<link rel="stylesheet" href="stances.css">',
                        '<link rel="stylesheet" href="stances.css">\n'
                        '  <script src="country-view.js" defer></script>')
    tail = ("\n  <footer class=\"site-footer\">" + footer.split('<footer class="site-footer">', 1)[1]
            + "\n  <div class=\"toast\" id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n"
            "  <script src=\"nav.js\"></script>\n"
            "  <script src=\"fr/fr-nav.js\"></script>\n"
            "  <script src=\"supabase-config.js\"></script>\n"
            "  <script src=\"views.js\"></script>\n</body>\n</html>\n")
    return (head + "</head>\n<body>\n  " + header + "\n  <main>\n"
            + page_markup("en") + "\n  </main>" + tail)


def main():
    page = build_page()
    page = page.replace("</main>", "</main>\n  " + embed(payload("en")), 1)
    with open(os.path.join(BASE, PAGE), "w", encoding="utf-8") as fh:
        fh.write(page)
    sync_academy()
    data = payload("en")
    print("%s: %d countries, %d committees, %d entries, %d KB"
          % (PAGE, data["total"]["countries"], data["total"]["committees"],
             data["total"]["entries"], len(page.encode("utf-8")) // 1024))


if __name__ == "__main__":
    main()
