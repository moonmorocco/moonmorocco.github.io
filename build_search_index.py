#!/usr/bin/env python3
"""Construit l'index de recherche du site.

    python3 build_search_index.py

Écrit deux fichiers : search-index.json (édition anglaise) et
fr/search-index.json (édition française). search.js les lit dans le navigateur
et cherche dedans, donc la recherche marche sans serveur et sans Supabase.

Relancer après toute page, tout guide, tout sujet ou toute conférence ajoutés.
Les entrées viennent de ce qui est déjà sur le site, jamais d'une liste écrite
à la main : un titre de page, sa description, les conférences du fichier de
données, les guides et les notes de position du dépôt, les sujets de l'académie
et les positions par pays.

Ce que l'index ne contient pas, volontairement : le texte entier des guides.
Chercher « Hormuz » doit trouver le sujet qui en parle, pas les quatorze guides
qui pourraient le citer ; le résumé de chaque entrée suffit pour ça.
"""
import datetime
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))

SKIP = {'404.html', 'articles.html', 'calendar.html', 'opportunities.html',
        'search.html', 'write.html', 'review-conferences.html', 'login.html',
        'profile.html', 'article.html', 'articles.html', 'people.html',
        'season.html', 'insights.html', 'submit-conference.html'}

COMMITTEE_PAGE = {'mps': 'committee-mps-en.html'}


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as fh:
        return fh.read()


def text_of(html, pattern):
    m = re.search(pattern, html, re.S)
    if not m:
        return ''
    s = re.sub(r'<[^>]+>', '', m.group(1))
    s = (s.replace('&amp;', '&').replace('&#x27;', "'").replace('&nbsp;', ' ')
          .replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"'))
    return re.sub(r'\s+', ' ', s).strip()


def title_of(html):
    t = text_of(html, r'<title>(.*?)</title>')
    return re.sub(r'\s+[—–-]\s+MOON.*$', '', t).strip()


def desc_of(html):
    m = re.search(r'<meta name="description" content="([^"]*)"', html)
    return (m.group(1).replace('&amp;', '&').replace('&#x27;', "'") if m else '')


def pages(prefix, files, kind_label):
    out = []
    for f in files:
        if f in SKIP:
            continue
        html = read(f)
        if 'http-equiv="refresh"' in html:
            continue
        title = title_of(html) or f
        desc = desc_of(html)
        h1 = text_of(html, r'<h1[^>]*>(.*?)</h1>')
        out.append({
            't': title, 's': desc or h1, 'u': f.replace(prefix, '', 1) if prefix else f,
            'k': 'page', 'g': kind_label,
            'w': (h1 + ' ' + f.replace('.html', '').replace('-', ' ')),
        })
    return out


def guides(path, lang):
    src = read(path)
    out = []
    for m in re.finditer(r'id:\s*"([^"]+)",\s*\n\s*title:\s*"([^"]+)",\s*\n\s*summary:\s*"([^"]*)",\s*\n\s*tags:\s*\[([^\]]*)\]', src):
        gid, title, summary, tags = m.group(1), m.group(2), m.group(3), m.group(4)
        tags = re.findall(r'"([^"]+)"', tags)
        base = 'fr/article.html' if lang == 'fr' else 'article.html'
        out.append({
            't': title, 's': summary, 'u': base + '?id=' + gid,
            'k': 'guide', 'g': 'The Library' if lang == 'en' else 'La bibliothèque',
            'w': ' '.join(tags),
        })
    return out


def papers(path, lang):
    src = read(path)
    out = []
    for m in re.finditer(r'id:\s*"([^"]+)",\s*\n\s*kind:\s*"paper",\s*\n\s*title:\s*"([^"]+)",\s*\n\s*summary:\s*"([^"]*)",(.*?)body:', src, re.S):
        pid, title, summary, mid = m.group(1), m.group(2), m.group(3), m.group(4)

        def field(name):
            mm = re.search(r'\b' + name + r':\s*"([^"]*)"', mid)
            return mm.group(1) if mm else ''
        committee, country, topic = field('committee_label') or field('committee'), field('country'), field('topic')
        base = 'fr/article.html' if lang == 'fr' else 'article.html'
        out.append({
            't': title, 's': (summary + ' ' + committee + ' ' + country + ' ' + topic).strip(),
            'u': base + '?id=' + pid, 'k': 'paper',
            'g': 'Position papers' if lang == 'en' else 'Notes de position',
            'w': committee + ' ' + country + ' ' + topic,
        })
    return out


def conferences(lang):
    data = json.load(open(os.path.join(ROOT, 'conferences-2026-27.json'), encoding='utf-8'))
    notes = {}
    try:
        notes = json.load(open(os.path.join(ROOT, 'fr', 'notes-conferences.json'), encoding='utf-8')).get('conferences', {})
    except FileNotFoundError:
        pass
    out = []
    for r in data['conferences']:
        name = r.get('name') or ''
        city = r.get('city') or ''
        venue = r.get('venue') or ''
        note = (notes.get(r.get('id'), {}) or {}).get('note', '') if lang == 'fr' else (r.get('note') or '')
        if lang == 'fr':
            url = 'fr/calendrier.html'
            group = 'Conférences'
        else:
            url = 'conference.html?name=' + name.replace(' ', '%20')
            group = 'Conferences'
        out.append({
            't': name, 's': (city + ' · ' + (venue or '') + ' ' + note)[:260].strip(),
            'u': url, 'k': 'conference', 'g': group,
            'w': ' '.join([r.get('full') or '', ' '.join(r.get('aliases') or []), city, venue]),
        })
    return out


def topics(lang):
    data = json.load(open(os.path.join(ROOT, 'academy-topics-2026-27.json'), encoding='utf-8'))
    out = []
    for c in data.get('committees', []):
        page = COMMITTEE_PAGE.get(c['id'], 'committee-%s.html' % c['id'])
        if lang == 'fr':
            page = 'fr/comite-%s.html' % c['id'] if c['id'] != 'mps' else 'fr/comite-spm.html'
            group = 'Sujets de l’académie'
        else:
            group = 'Academy topics'
        for t in c.get('topics', []):
            out.append({
                't': t.get('title', ''), 's': (c.get('name', '') + ' · ' + (t.get('runs') or '')).strip(),
                'u': page, 'k': 'topic', 'g': group, 'w': c.get('name', '') + ' ' + c.get('id', ''),
            })
    return out


def countries(lang):
    html = read('academy.html')
    out = []
    for slug, name in re.findall(r'<option value="([a-z-]+)">([^<]+)</option>', html):
        out.append({
            't': name, 's': 'Country position, committee by committee.' if lang == 'en' else 'Position du pays, comité par comité.',
            'u': 'country.html?c=' + slug, 'k': 'country',
            'g': 'Country positions' if lang == 'en' else 'Positions par pays', 'w': 'country position ' + slug.replace('-', ' '),
        })
    return out


def main():
    en_files = sorted(f for f in os.listdir(ROOT) if f.endswith('.html'))
    fr_files = sorted('fr/' + f for f in os.listdir(os.path.join(ROOT, 'fr')) if f.endswith('.html'))

    en = (pages('', en_files, 'Pages') + conferences('en') + topics('en')
          + guides('guides.js', 'en') + papers('papers.js', 'en') + countries('en'))
    fr = (pages('fr/', fr_files, 'Pages') + conferences('fr') + topics('fr')
          + guides('fr/fr-guides.js', 'fr') + papers('papers.js', 'fr'))

    stamp = datetime.date.today().isoformat()
    for path, entries, lang in (('search-index.json', en, 'en'), ('fr/search-index.json', fr, 'fr')):
        payload = {'generated': stamp, 'lang': lang, 'count': len(entries), 'entries': entries}
        with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as fh:
            json.dump(payload, fh, ensure_ascii=False, separators=(',', ':'))
        print(path, len(entries), 'entries')


if __name__ == '__main__':
    main()
