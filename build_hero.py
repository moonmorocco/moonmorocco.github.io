#!/usr/bin/env python3
"""Construit le haut de la page d'accueil à partir des données.

Deux blocs, tous les deux écrits depuis conferences-2026-27.json, donc ils ne
peuvent pas contredire le calendrier :

  <!-- hero-board:start -->       la prochaine conférence où l'on peut
                                  s'inscrire, avec l'état de chaque fait
  <!-- conference-cards:start --> les trois prochaines, en HTML statique

Le second bloc existe pour que la page ne soit pas vide avant que JavaScript
ne tourne. home-events.js le remplace par les mêmes cartes dès qu'il a les
données fusionnées avec Supabase, donc ce qui est écrit ici est un premier
rendu, pas une seconde source de vérité.

    python3 build_hero.py

Relancer après toute mise à jour des données.
"""
import datetime
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'conferences-2026-27.json')
INDEX = os.path.join(ROOT, 'index.html')
INDEX_FR = os.path.join(ROOT, 'fr', 'index.html')
CALENDAR_FR = os.path.join(ROOT, 'fr', 'calendrier.html')

START = '<!-- hero-board:start -->'
END = '<!-- hero-board:end -->'
CARDS_START = '<!-- conference-cards:start -->'
CARDS_END = '<!-- conference-cards:end -->'

# The home page does not promote PULSEMUN. Malak's instruction on 1 January
# was "NO FREE PROMOTING": the row stays in the data file and on the Conferences
# page, where it is one line among ten, and the home page carries none of it.
HOME_EXCLUDE = {'pulsemun'}

MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
          'August', 'September', 'October', 'November', 'December']
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP',
                'OCT', 'NOV', 'DEC']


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


def card_label(a, b):
    """The short form the card uses: 8–10 JAN 2027."""
    x, y = parse(a), parse(b)
    if (x.month, x.year) == (y.month, y.year):
        day = str(x.day) if x.day == y.day else '%d–%d' % (x.day, y.day)
        return '%s %s %d' % (day, SHORT_MONTHS[x.month - 1], x.year)
    return '%d %s – %d %s %d' % (x.day, SHORT_MONTHS[x.month - 1],
                                 y.day, SHORT_MONTHS[y.month - 1], y.year)


def month_label(a, b):
    """The prose form the hero board uses: 8\u201310 January 2027."""
    x, y = parse(a), parse(b)
    if (x.month, x.year) == (y.month, y.year):
        day = str(x.day) if x.day == y.day else '%d\u2013%d' % (x.day, y.day)
        return '%s %s %d' % (day, MONTHS[x.month - 1], x.year)
    return '%d %s \u2013 %d %s %d' % (x.day, MONTHS[x.month - 1], y.day,
                                      MONTHS[y.month - 1], y.year)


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
        return 'from a listing, not the organiser'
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


def reg_short(row, today=None):
    r = row.get('registration') or {}
    state = r.get('state')
    today = today or datetime.date.today()
    # Same rule the pages apply: a closing date that has passed closes the
    # window, even if the row still says it is open or restricted.
    if r.get('closes') and parse(r['closes']) < today and state in ('open', 'opens', 'restricted'):
        return 'Closed'
    if state == 'open':
        return 'Open'
    if state == 'closed':
        return 'Closed'
    if state == 'restricted':
        return r.get('who') or 'By invitation'
    if state == 'not-open':
        return 'Not open yet'
    if state == 'over':
        return 'Over'
    return 'Registration not listed'


def card_tag(row, today):
    """Only a real time signal earns a label on the card.

    The registration state is already the status line at the bottom, so a
    second label repeating it, or saying SAVE THE DATE on every card, is
    decoration that reads as generated."""
    start, end = parse(row['start']), parse(row['end'])
    if start <= today <= end:
        return 'HAPPENING NOW'
    if 0 <= (start - today).days <= 7:
        return 'THIS WEEK'
    return ''


def dates_state_label(row):
    return {
        'confirmed': 'Confirmed by the organiser',
        'listing': 'From a listing, not the organiser',
        'held': 'Held',
        'unverified': 'Unconfirmed',
    }.get(row.get('dates_state'), 'Not checked')


def ahead(rows, today):
    """Every conference still to come, whatever its registration state.

    "Ahead this season" is a statement about the calendar, not about who can
    still apply, so a conference whose applications have closed stays in the
    count. A row whose dates nobody has confirmed stays in it too, counted
    apart, because it is still on the calendar below."""
    out = [r for r in rows
           if r.get('start') and r.get('end')
           and parse(r['end']) >= today]
    out.sort(key=lambda r: r['start'])
    return out


def checked_label_en(checked):
    if not checked:
        return None
    d = parse(checked)
    return '%d %s %d' % (d.day, MONTHS[d.month - 1], d.year)


def checked_label_fr(checked):
    if not checked:
        return None
    d = parse(checked)
    return '%d %s %d' % (d.day, FR_MONTHS[d.month - 1], d.year)


def replace_desc(page, text):
    """The share card says what the page says, counted from the same data."""
    text = text.replace('"', '&quot;')
    page = re.sub(r'(<meta name="description" content=")[^"]*(")',
                  lambda m: m.group(1) + text + m.group(2), page, count=1)
    page = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                  lambda m: m.group(1) + text + m.group(2), page, count=1)
    return page


def stats(coming):
    """What the hero and the share card are allowed to claim, counted from the data."""
    dates = [r.get('dates_state') for r in coming]
    fees = [(r.get('fee') or {}).get('state') for r in coming]
    return {
        'n': len(coming),
        'confirmed': dates.count('confirmed'),
        'listing': dates.count('listing'),
        'unverified': dates.count('unverified'),
        'fee': fees.count('published'),
    }


def open_to_individual(row):
    """Can a delegate apply today, without going through a school or a faculty?"""
    r = row.get('registration') or {}
    if r.get('state') != 'open':
        return False
    if r.get('closes') and parse(r['closes']) < datetime.date.today():
        return False
    who = (r.get('who') or '').lower()
    return not ('institution' in who or 'school' in who or 'universit' in who)


def pick(rows, today):
    """The next conference a delegate can act on, and how many are still ahead.

    A row on HOME_EXCLUDE is never picked: it is on the calendar, not on the
    home page. A conference open only to institutions is not something a
    visitor reading the home page can act on either."""
    coming = ahead(rows, today)
    for r in coming:
        if r.get('id') in HOME_EXCLUDE:
            continue
        if open_to_individual(r):
            return r, len(coming)
    return None, len(coming)


def esc(s):
    return (str(s if s is not None else '')
            .replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            .replace('"', '&quot;').replace("'", '&#39;'))


ARROW = ('<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">'
         '<path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" '
         'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def foot_en(st, checked_label):
    n = st['n']
    dates = ('%d date%s confirmed by the organiser, %d from a listing'
             % (st['confirmed'], '' if st['confirmed'] == 1 else 's', st['listing']))
    if st['confirmed'] == 0:
        dates = 'no date confirmed by an organiser yet, %d from a listing' % st['listing']
    fees = ('%d with a published fee' % st['fee']) if st['fee'] else 'no fee published yet'
    if st.get('unverified'):
        u = st['unverified']
        dates += (' and %d announced by the organiser but not yet listed' % u if u > 1
                  else ' and 1 announced by the organiser but not yet listed')
        out = '%d conference%s ahead this season. %s. %s.' % (
            n, '' if n == 1 else 's', dates, fees)
    else:
        out = '%d conference%s ahead this season. %s, %s.' % (
            n, '' if n == 1 else 's', dates, fees)
    if checked_label:
        out += ' Checked %s.' % checked_label
    return out


def desc_en(st, checked_label):
    n = st['n']
    split = '%d from a listing' % st['listing']
    if st.get('unverified'):
        split += ', %d announced but not listed' % st['unverified']
    out = ('Morocco’s MUN season: %d conference%s ahead, %d dates organiser-confirmed, '
           '%s, %s.' % (n, '' if n == 1 else 's', st['confirmed'], split,
                                       ('%d with a published fee' % st['fee'])
                                       if st['fee'] else 'no fee published yet'))
    if checked_label:
        out += ' Checked %s.' % checked_label
    return out


def season_board_en(st, next_row, checked_label):
    """The hero when no conference on the home page is open to a delegate.

    It carries the idea instead of a conference: what the season looks like,
    counted from the same data every other page reads, with the gaps named.
    Nothing here is a claim about who can apply today, so it stays true
    whichever way the registration states move."""
    n = st['n']
    sub = []
    if st['listing']:
        sub.append('%d from a listing' % st['listing'])
    if st.get('unverified'):
        sub.append('%d announced but not listed' % st['unverified'])
    dates_sub = ', '.join(sub)
    unpublished = n - st['fee']
    facts = [('Dates', '%d confirmed by the organiser' % st['confirmed'], dates_sub),
             ('Fees', '%d published' % st['fee'],
              ('%d the organiser has not published' % unpublished) if unpublished else '')]
    if next_row:
        facts.append(('Next', '%s \u00b7 %s' % (next_row.get('name') or '',
                                                 month_label(next_row['start'], next_row['end'])),
                      '%s \u00b7 registration %s' % (next_row.get('city') or '',
                                                      reg_short(next_row).lower())))
    out = [START,
           '      <aside class="hero-board" aria-label="The season, counted from the data">',
           '        <p class="hb-label">The season, counted from the data</p>',
           '        <a class="hb-name" href="conference.html?view=calendar">%d conference%s ahead</a>' % (
               n, '' if n == 1 else 's'),
           '        <dl class="hb-facts">']
    for key, value, note in facts:
        out.append('          <div><dt>%s</dt><dd>%s%s</dd></div>' % (
            key, esc(value), (' <span>%s</span>' % esc(note)) if note else ''))
    out.append('        </dl>')
    out.append('        <p class="hb-foot">Every row on the calendar says who confirmed its dates and its fee, '
               'and every fee the organiser has not published is marked as missing rather than left blank. '
               'Checked %s.</p>' % checked_label)
    out.append('      </aside>')
    out.append('      ' + END)
    return '\n'.join(out)


def build(row, ahead_count, checked, st, next_row=None):
    checked_label = None
    if checked:
        d = parse(checked)
        checked_label = '%d %s %d' % (d.day, MONTHS[d.month - 1], d.year)
    if not row:
        return season_board_en(st, next_row, checked_label)
    name = row.get('name') or ''
    city = row.get('city') or ''
    venue = row.get('venue') or ''
    where = city + (' \u00b7\u00a0' + venue if venue else '')
    facts = [('When', when_label(row['start'], row['end']), dates_note(row)),
             ('Fee', fee_text(row), fee_note(row)),
             ('Where', where, 'venue not stated' if not venue else '')]
    lines = []
    for key, value, note in facts:
        lines.append('          <div><dt>%s</dt><dd>%s%s</dd></div>' % (
            key, value, (' <span>%s</span>' % note) if note else ''))
    reg = reg_note(row)
    listing_reg = ((row.get('registration') or {}).get('source') == 'listing')
    label = ('Taking registrations, per a listing' if listing_reg
             else 'Open for registration')
    aria = ('The next conference taking registrations' if listing_reg
            else 'The next conference you can register for')
    out = [START,
           '      <aside class="hero-board" aria-label="%s">' % aria,
           '        <p class="hb-label">%s</p>' % label,
           '        <a class="hb-name" href="conference.html?name=%s">%s</a>' % (
               name.replace(' ', '%%20'), name),
           '        <dl class="hb-facts">']
    out.extend(lines)
    out.append('        </dl>')
    if reg:
        out.append('        <p class="hb-note">%s</p>' % reg)
    out.append('        <p class="hb-foot">%s</p>' % foot_en(st, checked_label))
    out.append('      </aside>')
    out.append('      ' + END)
    return '\n'.join(out)


def cards(rows, today):
    # Same three cards home-events.js draws once the page has loaded: a row
    # nobody has dated is not one anyone can plan around, so it stays out of
    # this grid and the hero sentence accounts for it instead.
    coming = [r for r in ahead(rows, today)
              if r.get('dates_state') != 'unverified' and r.get('id') not in HOME_EXCLUDE][:3]
    out = [CARDS_START]
    if not coming:
        out.append('        <p class="demo-note">No upcoming conference is listed yet. '
                   '<a class="text-link" href="submit-conference.html">Submit one</a>.</p>')
    for r in coming:
        name = r.get('name') or ''
        city = r.get('city') or ''
        venue = r.get('venue') or 'venue not stated'
        url = ('conference.html?id=' + esc(r['dbId'])) if r.get('dbId') else (
            'conference.html?name=' + esc(name.replace(' ', '%20')))
        tag = card_tag(r, today)
        top = ('<div class="card-top"><span class="card-tag">%s</span></div>' % tag) if tag else ''
        out.append('        <article class="conference-card" data-search="%s">'
                   '%s'
                   '<h3><a href="%s">%s</a></h3>'
                   '<p class="card-when">%s</p>'
                   '<p class="card-location">%s \u00b7\u00a0%s</p>'
                   '<p class="card-desc">%s \u00b7\u00a0%s</p>'
                   '<div class="card-bottom"><span class="status %s">%s</span>'
                   '<a class="card-arrow" href="%s" aria-label="Open the conference profile">%s</a></div>'
                   '</article>' % (
                       esc((name + ' ' + city + ' ' + (r.get('venue') or '')).lower()), top,
                       url, esc(name),
                       card_label(r['start'], r['end']),
                       esc(city), esc(venue),
                       esc(fee_text(r)) if (r.get('fee') or {}).get('state') != 'not-published' else 'Fee not published',
                       esc(reg_short(r)),
                       esc('status-open' if r.get('dates_state') == 'confirmed' else 'status-soon'),
                       esc(dates_state_label(r)), url, ARROW))
    out.append('        ' + CARDS_END)
    return '\n'.join(out)



# ---------------------------------------------------------------- français
FR_MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
             'août', 'septembre', 'octobre', 'novembre', 'décembre']
FR_DAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']


def fr_day_label(d):
    return '%s %d %s %d' % (FR_DAYS[d.weekday()], d.day, FR_MONTHS[d.month - 1], d.year)


def fr_when_label(a, b):
    x, y = parse(a), parse(b)
    if x == y:
        return fr_day_label(x)
    if (x.month, x.year) == (y.month, y.year):
        return '%s %d – %s %d %s %d' % (FR_DAYS[x.weekday()], x.day, FR_DAYS[y.weekday()],
                                        y.day, FR_MONTHS[y.month - 1], y.year)
    return '%s – %s' % (fr_day_label(x), fr_day_label(y))


def fr_reg_short(row, today=None):
    """L'état des inscriptions, en français, pour la phrase du bandeau."""
    r = row.get('registration') or {}
    state = r.get('state')
    today = today or datetime.date.today()
    if r.get('closes') and parse(r['closes']) < today and state in ('open', 'opens', 'restricted'):
        return 'fermée'
    return {
        'open': 'ouverte',
        'closed': 'fermée',
        'restricted': 'sur invitation',
        'not-open': 'pas encore ouverte',
        'over': 'terminée',
    }.get(state, 'non indiquée')


def fr_month_label(a, b):
    x, y = parse(a), parse(b)
    if (x.month, x.year) == (y.month, y.year):
        day = str(x.day) if x.day == y.day else '%d\u2013%d' % (x.day, y.day)
        return '%s %s %d' % (day, FR_MONTHS[x.month - 1], x.year)
    return '%d %s \u2013 %d %s %d' % (x.day, FR_MONTHS[x.month - 1], y.day,
                                      FR_MONTHS[y.month - 1], y.year)


def fr_card_label(a, b):
    """La forme courte de la carte : 8\u201310 janv. 2027."""
    x, y = parse(a), parse(b)
    if (x.month, x.year) == (y.month, y.year):
        day = str(x.day) if x.day == y.day else '%d\u2013%d' % (x.day, y.day)
        return '%s %s %d' % (day, FR_MONTHS[x.month - 1][:4] + '.', x.year)
    return '%d %s \u2013 %d %s %d' % (x.day, FR_MONTHS[x.month - 1][:4] + '.',
                                      y.day, FR_MONTHS[y.month - 1][:4] + '.', y.year)


def fr_fee_note(row):
    state = (row.get('fee') or {}).get('state')
    if state == 'third-party':
        return "d’après une annonce, pas l’organisateur"
    if state == 'not-published':
        return "l’organisateur n’en a pas publié"
    return ''


def fr_dates_note(row):
    return {
        'confirmed': 'confirmées par l’organisateur',
        'listing': 'd’après une annonce, pas l’organisateur',
        'held': 'rapportées après coup',
    }.get(row.get('dates_state'), 'non vérifiées')


def foot_fr(st, checked_label):
    n = st['n']
    dates = ('%d date%s confirmée%s par l\u2019organisateur, %d d\u2019après une annonce'
             % (st['confirmed'], '' if st['confirmed'] == 1 else 's',
                '' if st['confirmed'] == 1 else 's', st['listing']))
    if st['confirmed'] == 0:
        dates = 'aucune date confirmée par un organisateur, %d d\u2019après une annonce' % st['listing']
    fees = ('%d avec des frais publiés' % st['fee']) if st['fee'] else 'aucun frais publié'
    if st.get('unverified'):
        u = st['unverified']
        dates += (' et %d annoncées par l\u2019organisateur mais pas encore listées' % u if u > 1
                  else ' et 1 annoncée par l\u2019organisateur mais pas encore listée')
        out = '%d conférence%s à venir cette saison. %s. %s.' % (
            n, '' if n == 1 else 's', dates, fees)
    else:
        out = '%d conférence%s à venir cette saison. %s, %s.' % (
            n, '' if n == 1 else 's', dates, fees)
    if checked_label:
        out += ' Vérifié le %s.' % checked_label
    return out


def desc_fr(st, checked_label):
    n = st['n']
    split = '%d d\u2019après une annonce' % st['listing']
    if st.get('unverified'):
        split += ', %d annoncée%s mais pas encore listée' % (
            st['unverified'], '' if st['unverified'] == 1 else 's')
    out = ('La saison MUN marocaine : %d conférence%s à venir, %d dates confirmées par '
           'l\u2019organisateur, %s, %s.'
           % (n, '' if n == 1 else 's', st['confirmed'], split,
              ('%d avec des frais publiés' % st['fee']) if st['fee'] else 'aucun frais publié'))
    if checked_label:
        out += ' Vérifié le %s.' % checked_label
    return out


def season_board_fr(st, next_row, checked_label):
    n = st['n']
    sub = []
    if st['listing']:
        sub.append('%d d\u2019apr\u00e8s une annonce' % st['listing'])
    if st.get('unverified'):
        sub.append(('1 annonc\u00e9e mais pas encore list\u00e9e' if st['unverified'] == 1
                    else '%d annonc\u00e9es mais pas encore list\u00e9es' % st['unverified']))
    dates_sub = ', '.join(sub)
    unpublished = n - st['fee']
    facts = [('Dates', '%d confirm\u00e9es par l\u2019organisateur' % st['confirmed'], dates_sub),
             ('Frais', '%d publi\u00e9s' % st['fee'],
              ('%d que l\u2019organisateur n\u2019a pas publi\u00e9s' % unpublished) if unpublished else '')]
    if next_row:
        facts.append(('Prochaine', '%s \u00b7 %s' % (next_row.get('name') or '',
                                                     fr_month_label(next_row['start'], next_row['end'])),
                      '%s \u00b7 inscriptions : %s' % (next_row.get('city') or '',
                                                       fr_reg_short(next_row))))
    out = [START,
           '      <aside class="hero-board" aria-label="La saison, compt\u00e9e depuis les donn\u00e9es">',
           '        <p class="hb-label">La saison, compt\u00e9e depuis les donn\u00e9es</p>',
           '        <a class="hb-name" href="calendrier.html">%d conf\u00e9rence%s \u00e0 venir</a>' % (
               n, '' if n == 1 else 's'),
           '        <dl class="hb-facts">']
    for key, value, note in facts:
        out.append('          <div><dt>%s</dt><dd>%s%s</dd></div>' % (
            key, esc(value), (' <span>%s</span>' % esc(note)) if note else ''))
    out.append('        </dl>')
    out.append('        <p class="hb-foot">Chaque ligne du calendrier dit qui a confirm\u00e9 ses dates et ses frais, '
               'et des frais non publi\u00e9s sont signal\u00e9s comme manquants plut\u00f4t que laiss\u00e9s vides. '
               'V\u00e9rifi\u00e9 le %s.</p>' % checked_label)
    out.append('      </aside>')
    out.append('      ' + END)
    return '\n'.join(out)


def build_fr(row, ahead_count, checked, st, next_row=None):
    checked_label = None
    if checked:
        d = parse(checked)
        checked_label = '%d %s %d' % (d.day, FR_MONTHS[d.month - 1], d.year)
    if not row:
        return season_board_fr(st, next_row, checked_label)
    name = row.get('name') or ''
    city = row.get('city') or ''
    venue = row.get('venue') or ''
    where = city + (' \u00b7\u00a0' + venue if venue else '')
    facts = [('Quand', fr_when_label(row['start'], row['end']), fr_dates_note(row)),
             ('Frais', fee_text(row), fr_fee_note(row)),
             ('Lieu', where, 'lieu non pr\u00e9cis\u00e9' if not venue else '')]
    listing_reg = ((row.get('registration') or {}).get('source') == 'listing')
    label = ('Ouverte aux inscriptions, d\u2019apr\u00e8s une annonce' if listing_reg
             else 'Ouverte aux inscriptions')
    aria = ('La prochaine conf\u00e9rence qui prend les inscriptions' if listing_reg
            else 'La prochaine conf\u00e9rence o\u00f9 l\u2019on peut s\u2019inscrire')
    out = [START,
           '      <aside class="hero-board" aria-label="%s">' % aria,
           '        <p class="hb-label">%s</p>' % label,
           '        <a class="hb-name" href="../conference.html?name=%s" hreflang="en">%s</a>' % (
               name.replace(' ', '%%20'), name),
           '        <dl class="hb-facts">']
    for key, value, note in facts:
        out.append('          <div><dt>%s</dt><dd>%s%s</dd></div>' % (
            key, value, (' <span>%s</span>' % note) if note else ''))
    out.append('        </dl>')
    out.append('        <p class="hb-foot">%s</p>' % foot_fr(st, checked_label))
    out.append('      </aside>')
    out.append('      ' + END)
    return '\n'.join(out)


def replace_block(page, start, end, block):
    if start not in page or end not in page:
        raise SystemExit('markers not found: %s' % start)
    return re.sub(re.escape(start) + r'.*?' + re.escape(end), block, page, flags=re.S)


CALENDAR = os.path.join(ROOT, 'conference.html')

# The two prose lines that carry the "last checked" date on the home and
# calendar pages. They are written by hand, so keep them in step with the data
# file instead of letting the date drift.
CHECKED_NOTES = (
    (INDEX, 'most recently on '),
    (CALENDAR, 'most recently on '),
    (INDEX_FR, 'le plus récemment le '),
    (CALENDAR_FR, 'le plus récemment le '),
)


def sync_checked_notes(en_label, fr_label):
    """Rewrite the "last checked" date in the home and calendar prose."""
    for path, lead in CHECKED_NOTES:
        label = fr_label if path in (INDEX_FR, CALENDAR_FR) else en_label
        if not label:
            continue
        try:
            with open(path, encoding='utf-8') as fh:
                text = fh.read()
        except FileNotFoundError:
            continue
        patched = re.sub(re.escape(lead) + r'\d{1,2} [^\s.,;:]+ \d{4}', lead + label, text)
        if patched != text:
            with open(path, 'w', encoding='utf-8') as fh:
                fh.write(patched)


def main():
    with open(DATA, encoding='utf-8') as fh:
        data = json.load(fh)
    rows = data.get('conferences') or []
    today = datetime.date.today()
    row, count = pick(rows, today)
    coming = ahead(rows, today)
    st = stats(coming)
    next_row = coming[0] if coming else None
    checked = data.get('checked')
    with open(INDEX, encoding='utf-8') as fh:
        page = fh.read()
    page = replace_block(page, START, END, build(row, count, checked, st, next_row))
    page = replace_desc(page, desc_en(st, checked_label_en(checked)))
    page = replace_block(page, CARDS_START, CARDS_END, cards(rows, today))
    with open(INDEX, 'w', encoding='utf-8') as fh:
        fh.write(page)
    with open(INDEX_FR, encoding='utf-8') as fh:
        page_fr = fh.read()
    page_fr = replace_block(page_fr, START, END, build_fr(row, count, checked, st, next_row))
    page_fr = replace_desc(page_fr, desc_fr(st, checked_label_fr(checked)))
    with open(INDEX_FR, 'w', encoding='utf-8') as fh:
        fh.write(page_fr)
    sync_checked_notes(checked_label_en(checked), checked_label_fr(checked))
    print('hero board:', row.get('name') if row else 'none', '| ahead:', count)


if __name__ == '__main__':
    main()
