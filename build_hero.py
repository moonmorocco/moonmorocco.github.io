#!/usr/bin/env python3
"""Construit le bandeau du haut de la page d'accueil à partir des données.

Le héros montrait une planète qui ne disait rien de MOON. Il montre
maintenant la seule chose qu'un visiteur peut faire ce soir: la prochaine
conférence où l'on peut s'inscrire, avec sa date, son lieu, son tarif et
l'état de chaque fait. Les mêmes données que le calendrier, lues depuis
conferences-2026-27.json.

    python3 build_hero.py

Écrit le bloc entre <!-- hero-board:start --> et <!-- hero-board:end -->
dans index.html. Relancer après toute mise à jour des données.
"""
import datetime
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'conferences-2026-27.json')
INDEX = os.path.join(ROOT, 'index.html')

START = '<!-- hero-board:start -->'
END = '<!-- hero-board:end -->'

MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
          'August', 'September', 'October', 'November', 'December']
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']


def parse(s):
    return datetime.date.fromisoformat(s)


def day_label(d):
    return '%s %d %s %d' % (DAYS[d.weekday()], d.day, MONTHS[d.month - 1], d.year)


def when_label(a, b):
    x, y = parse(a), parse(b)
    if x == y:
        return day_label(x)
    if (x.month, x.year) == (y.month, y.year):
        return '%s %d – %s %d %s %d' % (DAYS[x.weekday()], x.day, DAYS[y.weekday()],
                                        y.day, MONTHS[y.month - 1], y.year)
    return '%s – %s' % (day_label(x), day_label(y))


def money(n):
    return '{:,}'.format(n)


def fee_text(row):
    f = row.get('fee') or {}
    state = f.get('state')
    if state == 'free':
        return 'Free'
    if state == 'published':
        return '%s %s' % (money(f.get('amount') or 0), f.get('currency') or 'MAD')
    if state == 'third-party':
        low, high = f.get('low'), f.get('high')
        if low is not None and high is not None and low != high:
            return '%s–%s %s' % (money(low), money(high), f.get('currency') or 'MAD')
        return '%s %s' % (money(high if high is not None else low), f.get('currency') or 'MAD')
    return 'Not published'


def fee_note(row):
    f = row.get('fee') or {}
    if f.get('state') == 'third-party':
        return 'from a listing site, not the organiser'
    if f.get('state') == 'not-published':
        return 'the organiser has not published one'
    return ''


def dates_note(row):
    state = row.get('dates_state')
    return {
        'confirmed': 'confirmed by the organiser',
        'listing': 'from a listing, not the organiser',
        'held': 'reported after the fact',
    }.get(state, 'not checked')


def reg_note(row):
    r = row.get('registration') or {}
    if r.get('state') == 'open' and r.get('note'):
        return r['note']
    return ''


def pick(rows, today):
    """The next conference you can act on, and how many are still ahead."""
    ahead = [r for r in rows
             if r.get('start') and r.get('end')
             and parse(r['end']) >= today
             and r.get('dates_state') != 'unverified']
    ahead.sort(key=lambda r: r['start'])
    for r in ahead:
        if (r.get('registration') or {}).get('state') == 'open':
            return r, len(ahead)
    return (ahead[0] if ahead else None), len(ahead)


def build(row, ahead_count, checked):
    if not row:
        return (START + '\n'
                '      <aside class="hero-board">\n'
                '        <p class="hb-label">No conference is open for registration yet</p>\n'
                '        <p class="hb-foot">Dates and fees are checked against the organisers. '
                '<a class="text-link" href="calendar.html">Open the calendar</a>.</p>\n'
                '      </aside>\n'
                '      ' + END)
    name = row.get('name') or ''
    city = row.get('city') or ''
    venue = row.get('venue') or ''
    where = city + (' \u00b7 ' + venue if venue else '')
    checked_label = None
    if checked:
        d = parse(checked)
        checked_label = '%d %s %d' % (d.day, MONTHS[d.month - 1], d.year)
    facts = [('When', when_label(row['start'], row['end']), dates_note(row)),
             ('Fee', fee_text(row), fee_note(row)),
             ('Where', where, 'venue not stated' if not venue else '')]
    lines = []
    for key, value, note in facts:
        lines.append('          <div><dt>%s</dt><dd>%s%s</dd></div>' % (
            key, value, (' <span>%s</span>' % note) if note else ''))
    reg = reg_note(row)
    out = [START,
           '      <aside class="hero-board" aria-label="The next conference you can register for">',
           '        <p class="hb-label">Open for registration</p>',
           '        <a class="hb-name" href="conference.html?name=%s">%s</a>' % (
               name.replace(' ', '%%20'), name),
           '        <dl class="hb-facts">']
    out.extend(lines)
    out.append('        </dl>')
    if reg:
        out.append('        <p class="hb-note">%s</p>' % reg)
    out.append('        <p class="hb-foot">%d conference%s ahead this season%s.</p>' % (
        ahead_count, '' if ahead_count == 1 else 's',
        ', every date and fee checked on ' + checked_label if checked_label else ''))
    out.append('      </aside>')
    out.append('      ' + END)
    return '\n'.join(out)


def main():
    with open(DATA, encoding='utf-8') as fh:
        data = json.load(fh)
    today = datetime.date.today()
    row, count = pick(data.get('conferences') or [], today)
    block = build(row, count, data.get('checked'))
    with open(INDEX, encoding='utf-8') as fh:
        page = fh.read()
    if START in page and END in page:
        page = re.sub(re.escape(START) + r'.*?' + re.escape(END), block, page, flags=re.S)
    else:
        raise SystemExit('markers not found in index.html')
    with open(INDEX, 'w', encoding='utf-8') as fh:
        fh.write(page)
    print('hero board:', row.get('name') if row else 'none', '| ahead:', count)


if __name__ == '__main__':
    main()
