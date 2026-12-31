#!/usr/bin/env python3
"""Génère l'édition française de MOON sous /fr/.

Chaque page française reprend l'en-tête, le pied de page et les balises
hreflang du site anglais, avec le même balisage et les mêmes classes : seul le
contenu change. Le gabarit est ici pour que les quinze pages restent d'accord
entre elles (paire hreflang, canonique, fil d'Ariane, liens de langue).

    python3 build_fr.py

Écrit fr/index.html, fr/calendrier.html, fr/academie.html,
fr/boite-a-outils.html et les dix pages de comité, plus les deux pages de
renvoi (fr/articles.html, qui rejoint l'académie).
"""
import html
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'fr')
SITE = 'https://moonmorocco.github.io'

BRAND = ('<span class="brand-mark" aria-hidden="true"><svg viewBox="6 2 60 60" xmlns="http://www.w3.org/2000/svg" focusable="false">'
         '<circle class="lg" cx="30" cy="36" r="22" fill="none" stroke-width="2.5"/>'
         '<ellipse class="lg" cx="30" cy="36" rx="9" ry="22" fill="none" stroke-width="2.5"/>'
         '<line class="lg" x1="8" y1="36" x2="52" y2="36" stroke-width="2.5"/>'
         '<path class="lg2" d="M12,27 Q30,32 48,27 M12,45 Q30,40 48,45" fill="none" stroke-width="2"/>'
         '<g transform="translate(10.5,-2.6) scale(0.3)"><path class="lm" d="M155,29 A34 34 0 1 0 155,95 A40 40 0 0 1 155,29 Z"/></g>'
         '</svg></span><span class="brand-copy"><strong>MOON</strong><small>MUN MOROCCO</small></span>')

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap">\n'
         '  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'">\n'
         '  <noscript><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>')


def head(fr_slug, en_slug, title, desc, extra=''):
    """fr_slug : 'index.html' ou 'comite-csn.html' ; en_slug : 'index.html' ou 'committee-unsc.html'."""
    fr_url = SITE + '/fr/' + ('' if fr_slug == 'index.html' else fr_slug)
    en_url = SITE + '/' + en_slug
    return f'''<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#08050f">
  <link rel="icon" href="../favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="../icon-192.png">
  <meta name="description" content="{html.escape(desc, quote=True)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MOON - MUN Morocco">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:locale:alternate" content="en_GB">
  <meta property="og:title" content="{html.escape(title, quote=True)}">
  <meta property="og:description" content="{html.escape(desc, quote=True)}">
  <meta property="og:url" content="{fr_url}">
  <meta property="og:image" content="{SITE}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="{fr_url}">
  <link rel="alternate" hreflang="fr" href="{fr_url}">
  <link rel="alternate" hreflang="en" href="{en_url}">
  <link rel="alternate" hreflang="x-default" href="{en_url}">
  <title>{html.escape(title)}</title>
  {FONTS}
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="fr.css">
  <script src="../theme.js"></script>
  <link rel="manifest" href="../manifest.json">{extra}
</head>
<body>'''


def header(join_href='index.html#join', join='Rejoindre la communauté', brand_href='index.html'):
    return f'''  <header class="site-header">
    <a class="brand" href="{brand_href}" aria-label="Accueil MOON">{BRAND}</a>
    <button class="menu-toggle" id="menuToggle" aria-label="Ouvrir le menu" aria-expanded="false"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><line x1="3" y1="6" x2="17" y2="6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="3" y1="10" x2="17" y2="10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="3" y1="14" x2="17" y2="14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <div class="header-actions"><a class="button button-small button-outline" href="{join_href}">{join}</a></div>
  </header>'''


def footer():
    return f'''  <footer class="site-footer"><div class="footer-top"><a class="brand" href="index.html" aria-label="Accueil MOON">{BRAND}</a></div>
    
    <nav class="footer-nav" aria-label="Pied de page"><a href="index.html">Accueil</a><a href="calendrier.html">Conférences</a><a href="academie.html">Académie</a><a href="boite-a-outils.html">Commandes de séance</a><a href="../resources.html" hreflang="en">Ressources</a><a href="../people.html" hreflang="en">Membres</a></nav>
    <div class="footer-bottom"><span>© <span id="year"></span> MOON — MUN Morocco. Projet communautaire indépendant. <a href="../index.html" hreflang="en">Édition anglaise</a></span></div></footer>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>'''


def scripts(*names):
    # ../views.js last: it counts the visit and must never hold up the page. It
    # is written here so a rebuild of the French edition never drops it, and
    # ../supabase-config.js comes with it because the counter reads its key.
    tags = ('fr-nav.js',) + names + ('../supabase-config.js', '../views.js')
    return '\n'.join('  <script src="%s"></script>' % n for n in tags)


def page(fr_slug, en_slug, title, desc, body, extra_scripts=(), extra_head='', join=None):
    parts = [head(fr_slug, en_slug, title, desc, extra_head)]
    parts.append(header(**join) if join else header())
    parts.append(body)
    parts.append(footer())
    parts.append(scripts(*extra_scripts))
    parts.append('</body>\n</html>\n')
    return '\n'.join(parts)


def write(slug, markup):
    path = os.path.join(OUT, slug)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(markup)
    print('  %-26s %6d octets' % (slug, len(markup.encode('utf-8'))))


def country_page():
    """La vue par pays, à partir des mêmes données que country.html.

    Le texte des positions n'existe qu'en anglais : la page est en français,
    les entrées gardent leur source et leur texte anglais, et elle le dit.
    """
    import build_countries as countries
    title = 'Positions des pays — chaque délégation, comité par comité — MOON MUN Maroc'
    desc = ('Choisissez votre délégation et voyez sa position sur les sujets de chaque '
            'comité, avec une source pour chaque entrée.')
    body = '  <main>\n' + countries.page_markup('fr') + '\n  </main>'
    markup = page('positions-pays.html', 'country.html', title, desc, body,
                  extra_scripts=('../country-view.js',))
    return markup.replace('</main>', '</main>\n  ' + countries.embed(countries.payload('fr')), 1)


def redirect(slug, target, title, line):
    """Une page qui n'existe plus et qui renvoie, sans perdre les liens déjà partagés."""
    markup = f'''<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)}</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="{SITE}/{target}">
  <meta http-equiv="refresh" content="0; url={target}">
  <script>location.replace('{target}');</script>
  <style>body{{margin:0;background:#0b0714;color:#f6f2fc;font:16px/1.7 system-ui,sans-serif}}main{{max-width:36rem;margin:18vh auto;padding:0 6%}}a{{color:#c9b5e8}}</style>
</head>
<body>
  <main>
    <h1>{html.escape(title)}</h1>
    <p>{line}</p>
  </main>
</body>
</html>
'''
    write(slug, markup)


def main():
    import fr_content
    import fr_committees
    import build_countries as countries
    print('Pages françaises :')
    for slug, kwargs in fr_content.PAGES.items():
        kw = dict(kwargs)
        # Les sélecteurs de pays portent la liste écrite par build_countries.py.
        if countries.OPTIONS_START in kw['body']:
            kw['body'] = countries.fill_options(kw['body'], 'fr')
        write(slug, page(slug, **kw))
    for slug, kwargs in fr_committees.PAGES.items():
        write(slug, page(slug, **kwargs))
    write('positions-pays.html', country_page())
    # La bibliothèque est passée dans l'académie : la page reste, en renvoi.
    redirect('articles.html', 'academie.html#library',
             'La bibliothèque est maintenant dans l’académie',
             'Les guides et les notes de position sont désormais sur la page de l’académie, avec les guides de comité. <a href="academie.html#library">Ouvrir l’académie</a>.')
    # Le bandeau du haut est écrit par build_hero.py dans les deux éditions.
    # Ce script réécrit fr/index.html, donc on le relance ici pour que le
    # bandeau ne disparaisse pas à chaque génération.
    import build_hero
    build_hero.main()
    print('Terminé.')


if __name__ == '__main__':
    main()
