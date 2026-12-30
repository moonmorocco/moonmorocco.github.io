# -*- coding: utf-8 -*-
"""Les dix pages de comité, en français.

Chaque comité est une donnée : les mêmes faits, les mêmes sujets, les mêmes
sources que la page anglaise, écrits en français. Le rendu est ici, une fois,
pour que les dix pages aient la même structure et les mêmes liens croisés.
"""

TAGS = {'video': 'Vidéo', 'website': 'Site', 'statement': 'Déclaration', 'article': 'Article', 'also': 'Aussi'}
TAG_CLASS = {'video': 'tag-video', 'website': 'tag-website', 'statement': 'tag-statement', 'article': 'tag-article', 'also': 'tag-website'}
GROUPS = {'videos': 'Vidéos', 'websites': 'Sites', 'statements': 'Déclarations et documents', 'articles': 'Articles et analyses'}
ORDER = ['articles', 'videos', 'websites', 'statements']

COMMITTEES = []

# L'ordre de l'académie : sert au fil précédent / suivant et à la liste des
# autres comités, en bas de chaque page.
ALL = [
    ('comite-csn.html', 'CSNU'), ('comite-spm.html', 'SPM'), ('comite-agnu.html', 'AGNU'),
    ('comite-cdh.html', 'CDH'), ('comite-oms.html', 'OMS'), ('comite-onu-femmes.html', 'ONU Femmes'),
    ('comite-ua.html', 'UA'), ('comite-ue.html', 'UE'), ('comite-unesco.html', 'UNESCO'),
    ('comite-pnue.html', 'PNUE'),
]


def others(slug):
    return [x for x in ALL if x[0] != slug]


def around(slug):
    i = [x[0] for x in ALL].index(slug)
    prev = ALL[(i - 1) % len(ALL)]
    nxt = ALL[(i + 1) % len(ALL)]
    return dict(prev=prev[0], prev_code=prev[1], next=nxt[0], next_code=nxt[1])


def esc(s):
    return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))


def src_rows(rows):
    out = []
    for kind, label, url in rows:
        out.append('<a class="src-row" href="%s" target="_blank" rel="noopener" hreflang="en">'
                   '<span class="src-tag %s">%s</span><span class="src-label">%s</span><b>&#8599;</b></a>'
                   % (url, TAG_CLASS[kind], TAGS[kind], esc(label)))
    return ''.join(out)


def groups_html(src):
    out = []
    for key in ORDER:
        rows = src.get(key) or []
        if rows:
            out.append('<div class="src-group"><h4>%s</h4>%s</div>' % (GROUPS[key], src_rows(rows)))
    return ''.join(out)


def paper_note(t):
    """Le lien vers la note de position, quand le sujet vient d'un délégué.
    La note est en anglais : le lien le dit, et porte hreflang."""
    p = t.get('paper')
    if not p:
        return ''
    return ('<p class="demo-note"><strong>Note de position :</strong> '
            '<a href="../%s" hreflang="en">%s</a></p>' % (p[0], esc(p[1])))


def body(c):
    facts = ''.join('<div class="fact"><small>%s</small><strong>%s</strong></div>' % (k, v) for k, v in c['facts'])
    tips = ''.join('<li>%s</li>' % t for t in c['tips'])
    all_topics = list(c['topics']) + list(PAPER_TOPICS.get(c['slug'], []))
    toc = ''.join('<a href="#topic-%d">%s %s</a>' % (i + 1, t['num'], esc(t['title'])) for i, t in enumerate(all_topics))
    topics = []
    for i, t in enumerate(all_topics):
        angles = ''.join('<li>%s</li>' % a for a in t['angles'])
        topics.append(
            '<article class="topic-card" id="topic-%d"><div class="topic-head"><span class="topic-num">%s</span><h3>%s</h3></div>'
            '<p class="topic-desc">%s</p>%s<div class="angles"><h4>Angles de débat</h4><ul>%s</ul></div>'
            '<div class="src-groups">%s</div></article>' % (i + 1, t['num'], esc(t['title']), esc(t['desc']), paper_note(t), angles, groups_html(t['src'])))
    also = ('<div class="general-sources"><div class="eyebrow">AUSSI À PRÉPARER</div><div class="src-group">%s</div></div>'
            % src_rows(c['also'])) if c.get('also') else ''
    useful = ('<div class="general-sources"><div class="eyebrow">UTILE POUR TOUS LES SUJETS</div><div class="src-group">%s</div></div>'
              % src_rows(c['useful'])) if c.get('useful') else ''
    stances = ('<p class="demo-note">%s</p>' % c['stances']) if c.get('stances') else ''
    lang = ''.join('<a class="button button-ghost" href="%s" hreflang="%s" lang="%s">%s</a>' % x for x in c['langs'])
    others = ''.join('<a href="%s">%s</a>' % (x[0], x[1]) for x in c['others'])
    return f'''  <main>
<section class="hero committee-hero section-wrap" id="home">
      <div class="hero-copy"><nav class="crumbs" aria-label="Fil d’Ariane"><a href="academie.html">Académie</a> <span>/</span> <span class="crumb-now">{c['code']}</span></nav><div class="eyebrow">COMITÉ {c['index']} SUR 10</div><h1>{c['code']} <span>sujets et ordres du jour.</span></h1><p class="hero-lede"><strong>{c['lead_strong']}</strong> {c['lead']}</p>
        <div class="hero-buttons"><a class="button button-primary" href="#topics">Aller aux sujets <span>↓</span></a><a class="button button-ghost" href="academie.html">Tous les comités</a>{lang}</div></div>
      <div class="hero-art" aria-hidden="true"><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="orbit orbit-c"></div>
        <div class="planet"><span style="font-size:48px">{c['code']}</span><small>MUN MOROCCO</small></div>
        <div class="orbit-dot dot-a"></div><div class="orbit-dot dot-b"></div><div class="orbit-dot dot-c"></div>
        </div>
    </section>
    <section class="ticker"><div><span>LA COMMUNAUTÉ MUN MAROCAINE</span><span>APPRENDRE AVEC UN BUT</span><span>DIRIGER AVEC IMPACT</span><span>LA COMMUNAUTÉ MUN MAROCAINE</span></div></section>
    <section class="resource-section about-band"><div class="section-wrap committee-body">
      <div class="facts-row">{facts}</div>
      <div class="committee-split">
        <div><div class="eyebrow">À PROPOS DE CE COMITÉ</div><p class="about-text">{c['about']}</p></div>
        <div class="tips-card"><div class="eyebrow">COMMENT SE PRÉPARER</div><ul>{tips}</ul></div>
      </div>
    </div></section>
    <section class="section-wrap committee-body" id="topics">
      <div class="topic-toc"><span>Aller au sujet</span>{toc}</div>
      <h2 class="eyebrow topics-eyebrow">SUJETS ET ORDRES DU JOUR LES PLUS COURANTS</h2>
      {stances}
      <div class="topic-list">{''.join(topics)}</div>
      {also}
      {useful}
      <p class="demo-note">Les liens ouvrent des sources officielles ou reconnues, en anglais le plus souvent. Les sujets évoluent vite : vérifiez chaque source pour les derniers développements avant d’écrire votre position.</p>
      <div class="committee-nav"><a href="{c['prev']}">← {c['prev_code']}</a><a href="academie.html">Tous les comités</a><a href="{c['next']}">{c['next_code']} →</a></div>
      <div class="other-committees"><span>Autres comités</span>{others}</div>
    </section>
    <section class="join-section"><div class="section-wrap join-inner"><div class="eyebrow">CONTINUER À EXPLORER</div><h2>Trouvez la salle <span>pour votre voix.</span></h2><p>Choisissez un autre comité, entraînez-vous avec la boîte à outils, ou regardez la prochaine conférence au calendrier.</p><div class="hero-buttons join-buttons"><a class="button button-primary" href="academie.html">Tous les comités</a><a class="button button-ghost" href="calendrier.html">Ouvrir le calendrier</a></div></div></section>
  </main>'''


def pages():
    out = {}
    for c in COMMITTEES:
        out[c['slug']] = dict(en_slug=c['en'], title=c['title'], desc=c['desc'], body=body(c))
    return out


from fr_com_data import EXTRA  # noqa: E402
from fr_papers_data import PAPER_TOPICS  # noqa: E402
COMMITTEES.extend(EXTRA)

PAGES = pages()
