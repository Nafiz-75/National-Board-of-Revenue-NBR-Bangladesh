"""Turn research/extracted/screens-raw.json into one small JSON file per screen.

Run:  python -I tools/build-screens.py

Left out on purpose: officials' personal mobile numbers, personal e-mail addresses and
photographs, phone numbers of the listed EFDMS shops, placeholder or test records and
injected spam links.
"""
import html
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = json.loads((ROOT / 'research/extracted/screens-raw.json').read_text(encoding='utf-8'))
OUT = ROOT / 'src/data/screens'

SPAM = re.compile(r'mpo88|sl88|rp55|conecta\.gov\.mz|freevisitorcounters', re.I)
JUNK_TITLE = re.compile(r'^(zz\d+\w*|test|n5\d{3}\w*)$', re.I)
NOISE = re.compile(r'^(loading, please wait\.*|go back|show\s*\d*\s*entries.*|showing \d+ to .*|previous\s*[\d…]*\s*next|search.*entries.*|t\d{6,}|more\.*|[:*]*)$', re.I | re.S)
EMAIL = re.compile(r'[\w.+-]+@[\w-]+(\.[\w-]+)+')
MOBILE = re.compile(r'(\+?88[\s-]?)?0?1[3-9]\d{2}[\s-]?\d{6}')


def clean(s):
    return re.sub(r'[ \t\xa0]+', ' ', (s or '').replace('‍', '‍')).strip()


def href(links):
    for a in links or []:
        h = a.get('h', '')
        if h.startswith(('http://', 'https://', 'mailto:', 'tel:')) and not SPAM.search(h):
            return h.replace(' ', '%20')
    return None


def iso(s):
    s = clean(s)
    m = re.match(r'^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$', s)
    if m:
        d, mo, y = m.groups()
        return f'{y}-{int(mo):02d}-{int(d):02d}'
    return s if re.match(r'^\d{4}-\d{2}-\d{2}$', s) else None


def row(title, url=None, date=None, extra=None):
    out = {'t': clean(title)}
    if url:
        out['h'] = url
    if date:
        out['d'] = date
    if extra:
        out['x'] = extra
    return out


def blocks_of(i):
    return RAW[i]['blocks']


def empty_row(cells):
    return len(cells) == 1 and re.search(r'no matching|no data', cells[0]['t'], re.I)


def doc_rows(table):
    """A table of published documents -> register rows, or None if it is another kind of table."""
    rows = table['rows']
    if not rows:
        return None
    head = [clean(c['t']).lower() for c in rows[0]]
    ti = next((n for n, h in enumerate(head) if h in ('subject', 'document title')), None)
    if ti is None:
        return None
    di = next((n for n, h in enumerate(head) if 'date' in h), None)
    # The project tables label both the title and the date column "Subject".
    if di is None and head.count('subject') == 2:
        di = ti + 1
    out = []
    for r in rows[1:]:
        if empty_row(r) or len(r) <= ti:
            continue
        title = clean(r[ti]['t'])
        if not title or JUNK_TITLE.match(title):
            continue
        url = href(r[ti].get('l')) or next((href(c.get('l')) for c in r if href(c.get('l'))), None)
        out.append(row(title, url, iso(r[di]['t']) if di is not None and len(r) > di else None))
    return out


def table_block(rows, heading=None):
    head = [clean(c['t']) for c in rows[0]]
    body = []
    for r in rows[1:]:
        if empty_row(r):
            continue
        cells = []
        for c in r:
            url = href(c.get('l'))
            t = clean(c['t']) or ('Open' if url else '')
            cells.append({'t': t, 'h': url} if url else {'t': t})
        body.append(cells)
    return {'type': 'table', 'heading': heading, 'head': head, 'rows': body}


def list_links(items):
    out = []
    for x in items:
        e = {'t': clean(x['t'])}
        h = href(x.get('l'))
        if h:
            e['h'] = h
        if x.get('sub'):
            e['sub'] = list_links(x['sub'])
        if e['t'] and not JUNK_TITLE.match(e['t']):
            out.append(e)
    return out


def generic(i, skip_heading=()):
    """Keep the page's own order: headings, paragraphs, lists, document tables and plain tables."""
    out = []
    title = clean(RAW[i].get('title', ''))
    seen = set()
    for b in blocks_of(i):
        k = b['k']
        if k in ('h', 'p'):
            t = clean(b.get('t', ''))
            if k == 'h':
                t = re.sub(r'\s*go back$', '', t, flags=re.I)
            if not t or NOISE.match(t) or t == title or t in skip_heading:
                continue
            url = href(b.get('l'))
            # The capture repeats a linked heading as a plain paragraph straight afterwards.
            if t in seen and len(t) > 30:
                continue
            seen.add(t)
            if url:
                if out and out[-1]['type'] == 'links':
                    out[-1]['items'].append({'t': t, 'h': url})
                else:
                    out.append({'type': 'links', 'items': [{'t': t, 'h': url}]})
            else:
                out.append({'type': 'h' if k == 'h' else 'p', 't': t})
        elif k == 'list':
            items = list_links(b['items'])
            if not items or all(re.match(r'^(\d+|previous|next|…|\.\.\.)$', x['t'], re.I) for x in items):
                continue
            if any(x.get('h') or x.get('sub') for x in items):
                out.append({'type': 'links', 'items': items})
            else:
                out.append({'type': 'ul', 'items': [x['t'] for x in items]})
        elif k == 'table' and b['rows']:
            d = doc_rows(b)
            if d is not None:
                out.append({'type': 'rows', 'rows': d})
            else:
                t = table_block(b['rows'])
                if t['rows'] or any(t['head']):
                    out.append(t)
    return attach_headings(out)


def attach_headings(blocks):
    """A heading just before a table belongs to it (it becomes the section tab)."""
    out = []
    for b in blocks:
        if b['type'] in ('rows', 'table') and out and out[-1]['type'] in ('h', 'p') and len(out[-1]['t']) <= 90:
            b['heading'] = out.pop()['t']
        out.append(b)
    return out


def dated_list(i):
    """Transfer and posting orders: a label, then a list of 'date\\nsubject' links."""
    sections, label = [], None
    for b in blocks_of(i):
        if b['k'] == 'p':
            t = clean(b.get('t', ''))
            if t and not NOISE.match(t) and len(t) < 60 and '\n' not in t:
                label = t
        elif b['k'] == 'list':
            rows = []
            for x in b['items']:
                m = re.match(r'^\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})\s+(.*)$', x['t'], re.S)
                if m:
                    rows.append(row(' '.join(m.group(2).split()), href(x.get('l')), iso(m.group(1))))
            if rows:
                sections.append({'type': 'rows', 'heading': label or 'All', 'rows': rows})
                label = None
    return sections


def faq(i, sections):
    """Questions end with '+' on the original. `sections` maps a top heading to its group name."""
    groups, group, qa = [], None, None
    chapter, waiting = None, False
    top = None
    for b in blocks_of(i):
        k, t = b['k'], clean(b.get('t', ''))
        if k == 'h':
            if t.endswith('+'):
                if group is None:
                    group = {'top': top, 'title': chapter or top or 'FAQ', 'qa': []}
                    groups.append(group)
                qa = {'q': t.rstrip('+ ').strip(), 'a': []}
                group['qa'].append(qa)
                continue
            if t in sections:
                top, chapter, group, qa = sections[t], None, None, None
            elif re.match(r'^Chapter \d+$', t):
                waiting, group, qa = True, None, None
            elif waiting:
                chapter, waiting, group, qa = t.rstrip(':'), False, None, None
            continue
        if qa is None:
            continue
        if k == 'p' and t and not NOISE.match(t):
            qa['a'].append({'type': 'p', 't': t})
        elif k == 'list':
            items = [clean(x['t']) for x in b['items'] if clean(x['t'])]
            if items:
                qa['a'].append({'type': 'ul', 'items': items})
        elif k == 'table' and len(b['rows']) > 1:
            qa['a'].append(table_block(b['rows']))
    return [g for g in groups if g['qa']]


def officers():
    keep = ['Name', 'Designation', 'Office phone', 'Email', 'Intercom', 'Room']
    out, label = [], None
    for b in blocks_of('017'):
        if b['k'] == 'p':
            t = clean(b.get('t', ''))
            if t and not NOISE.match(t) and len(t) < 60:
                label = t
        elif b['k'] == 'table' and len(b['rows']) > 1:
            head = [clean(c['t']).lower() for c in b['rows'][0]]
            if 'designation' not in head:
                continue
            col = lambda r, name: next((r[n]['t'] for n, h in enumerate(head) if h.startswith(name) and n < len(r)), '')
            body = []
            for r in b['rows'][1:]:
                name = re.sub(r'(?<=[A-Za-z.)])(?=[ঀ-৿])', ' · ', clean(col(r, 'name')))
                if not name or JUNK_TITLE.match(name):
                    continue
                phone = MOBILE.sub('', clean(col(r, 'telephone'))).strip(' ,;/\n')
                mails = [m.group(0) for m in EMAIL.finditer(col(r, 'email')) if m.group(0).lower().endswith('.gov.bd')]
                vals = [name, clean(col(r, 'designation')), phone, ', '.join(mails), clean(col(r, 'intercom')), clean(col(r, 'room'))]
                body.append([{'t': v} for v in vals])
            if body:
                out.append({'type': 'table', 'heading': label, 'head': keep, 'rows': body})
    return out


def honour():
    t = next(b for b in blocks_of('018') if b['k'] == 'table')
    body = []
    for r in t['rows'][1:]:
        name = clean(r[2]['t'])
        if not name or JUNK_TITLE.match(name):
            continue
        body.append({'name': name, 'from': iso(r[3]['t']), 'to': iso(r[4]['t'])})
    return [{'type': 'honour', 'rows': body}]


def airports():
    cards, card = [], None
    for b in blocks_of('020'):
        t = clean(b.get('t', ''))
        if b['k'] == 'h' and 'Airport' in t and t != 'Airport Customs':
            card = {'title': t, 'meta': [], 'links': []}
            cards.append(card)
        elif card and b['k'] == 'p' and t:
            urls = re.findall(r'https?://[^\s]+', t)
            if t.lower().startswith('website') and urls:
                card['links'].append({'t': 'Website', 'h': urls[0]})
            elif t.lower().startswith('facebook') and urls:
                card['links'].append({'t': 'Facebook', 'h': urls[0]})
            elif re.match(r'^(address|phone|telephone|fax|e-?mail)\s*:', t, re.I):
                label, value = t.split(':', 1)
                value = MOBILE.sub('', value).strip(' ,;')
                if value:
                    card['meta'].append([label.strip().title(), value])
    return [{'type': 'cards', 'items': cards}]


def albums():
    names = {'34': 'agargaon-revenue-building', '36': 'ereturn-images', '33': 'revenue-museum'}
    cards, cover = [], None
    for b in blocks_of('021'):
        if b['k'] == 'img':
            cover = b['src']
        elif b['k'] == 'p' and href(b.get('l')):
            m = re.search(r'photo-album-details/(\d+)', href(b['l']))
            t = clean(b.get('t', ''))
            if m and t and not any(c['id'] == m.group(1) for c in cards):
                cards.append({'id': m.group(1), 'title': t, 'cover': cover, 'slug': names.get(m.group(1), m.group(1))})
    return [{'type': 'albums', 'items': cards}]


def photos(i):
    out, thumb = [], None
    for b in blocks_of(i):
        if b['k'] == 'img' and '/uploads/gallery/' in b['src']:
            thumb = b['src']
        elif b['k'] == 'p' and thumb and href(b.get('l')):
            out.append({'thumb': thumb, 'full': href(b['l'])})
            thumb = None
    return [{'type': 'photos', 'items': out}]


def videos():
    out, vid = [], None
    for b in blocks_of('025'):
        if b['k'] == 'video':
            m = re.search(r'embed/([\w-]{11})', b['src'])
            vid = m.group(1) if m else None
        elif b['k'] == 'p' and vid:
            t = clean(b.get('t', ''))
            if t and not NOISE.match(t):
                out.append({'id': vid, 'title': t})
                vid = None
    return [{'type': 'videos', 'items': out}]


def events():
    items = []
    for b in blocks_of('026'):
        if b['k'] == 'list':
            for x in b['items']:
                m = re.match(r'^(\d{2}/\d{2}/\d{4})\s+(.*)$', clean(x['t']))
                if m:
                    items.append(row(m.group(2), href(x.get('l')), iso(m.group(1))))
    return [{'type': 'rows', 'rows': items}]


def table_publications(i):
    rows = []
    for b in blocks_of(i):
        if b['k'] == 'table' and b['rows'] and len(b['rows'][0]) == 2:
            for r in b['rows'][1:]:
                if len(r) == 2 and clean(r[1]['t']):
                    rows.append(row(r[1]['t'], href(r[1].get('l'))))
        elif b['k'] == 'table' and b['rows'] and len(b['rows'][0]) == 3:
            for r in b['rows'][1:]:
                m = re.match(r'^(\d{2}/\d{2}/\d{4})\s+(.*)$', clean(r[1]['t']), re.S) if len(r) == 3 else None
                if m:
                    url = next((href(c.get('l')) for c in r if href(c.get('l'))), None)
                    rows.append(row(' '.join(m.group(2).split()), url, iso(m.group(1))))
    total = None
    for b in blocks_of(i):
        m = re.search(r'Showing \d+ to \d+ of ([\d,]+) entries', b.get('t', ''))
        if m:
            total = int(m.group(1).replace(',', ''))
    return [{'type': 'rows', 'rows': rows, 'total': total}]


def publications(i):
    pages = ROOT / 'research/live-capture'
    saved = pages / f'2026-12-14/html/{i}.html'
    if not saved.exists():
        url = {'086': 'vat', '087': 'income_tax', '088': 'customs', '089': 'general', '090': 'research_statistics', '091': 'all_publication'}[i]
        saved = next((pages / '2026-12-08/html').glob(f'*_publications_{url}_eng.html'))
    page = saved.read_text(encoding='utf-8')
    rows, seen = [], set()
    for link, title in re.findall(r'<h4[^>]*>\s*<a\s+href="([^"]+)"[^>]*>(.*?)</a>', page, re.S):
        url = href([{'h': html.unescape(link)}])
        name = clean(' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', title)).split()))
        if url and name and (url, name) not in seen and not JUNK_TITLE.match(name):
            seen.add((url, name))
            rows.append(row(name, url))
    base = table_publications(i)[0]
    if len(rows) <= len(base['rows']):
        return [base]
    return [{'type': 'rows', 'rows': rows, 'total': base['total']}]


def all_publications():
    """The five category lists add up to the total on the official 'All publications' page."""
    names = (('086', 'VAT'), ('087', 'Income tax'), ('088', 'Customs'), ('089', 'General'), ('090', 'Research and statistics'))
    return [{'type': 'rows', 'heading': name, 'rows': publications(i)[0]['rows']} for i, name in names]


def survey_reports():
    items = []
    for b in blocks_of('092'):
        if b['k'] == 'h' and href(b.get('l')):
            items.append(row(b['t'], href(b['l'])))
    return [{'type': 'rows', 'rows': items}]


def efd():
    t = next(b for b in blocks_of('099') if b['k'] == 'table')
    # Some source cells hold a pasted device export (phone numbers, BINs): keep only the address before it.
    def cell(v):
        v = re.split(r'_x000D_|\+\s*880?1|(?<!\d)01[3-9]\d{8}', v)[0]
        v = EMAIL.sub('', v)
        return clean(v)[:160]

    body = [[{'t': cell(r[n]['t'])} for n in (1, 2, 4, 5)] for r in t['rows'][1:] if len(r) >= 6]
    body = [r for r in body if r[0]['t']]
    return [{'type': 'table', 'head': ['Name', 'Address', 'Business category', 'Area'], 'rows': body}]


def software_users():
    out, label = [], None
    for b in blocks_of('101'):
        if b['k'] == 'label' and 'Commissionerate' in b.get('t', ''):
            label = clean(b['t'])
        elif b['k'] == 'table' and label and len(b['rows']) > 1:
            body = [[{'t': clean(r[1]['t'])}] for r in b['rows'][1:] if len(r) > 1]
            out.append({'type': 'table', 'heading': label, 'head': ['Organisation'], 'rows': body})
            label = None
    return out


def team(i):
    """Project staff: name and role only. Their personal mobiles and e-mail addresses are not repeated."""
    for b in blocks_of(i):
        if b['k'] == 'table' and b['rows']:
            head = [clean(c['t']).lower() for c in b['rows'][0]]
            if 'designation' in head and 'name' in head:
                n, d = head.index('name'), head.index('designation')
                body = [[{'t': clean(r[n]['t'])}, {'t': clean(r[d]['t'])}] for r in b['rows'][1:] if len(r) > d]
                return [{'type': 'table', 'heading': 'Project implementation unit', 'head': ['Name', 'Designation'], 'rows': body}]
    return []


def project(i):
    blocks = [b for b in generic(i) if not (b['type'] == 'links' and any(x['t'] == 'OVERVIEW' for x in b['items']))]
    out = []
    for b in blocks:
        if b['type'] == 'table' and {'name', 'designation'} <= {h.lower() for h in b['head']}:
            continue
        if b['type'] == 'table' and b['head'] and b['head'][0].isdigit():
            continue
        if b['type'] == 'rows' and not b['rows']:
            continue
        if b['type'] == 'ul' and any('Download' in x for x in b['items']):
            continue
        if b['type'] == 'table' and b['head'][:1] == ['Project Name']:
            facts = [[b['head'][0], b['head'][1]]] + [[r[0]['t'], r[1]['t']] for r in b['rows'] if len(r) > 1]
            out.append({'type': 'facts', 'rows': facts})
            continue
        out.append(b)
    # A heading with nothing under it says nothing: drop it, except the last "No data found".
    heads = ('h', 'p')
    return [b for n, b in enumerate(out)
            if not (b['type'] == 'h' and (n + 1 == len(out) or out[n + 1]['type'] == 'h') and 'no data' not in b['t'].lower())]


def budget():
    sections, wing, sub = [], None, None
    year_docs = []
    for b in blocks_of('082'):
        k, t = b['k'], clean(b.get('t', ''))
        if k == 'p' and t in ('VAT', 'Customs', 'Income Tax', 'Excise'):
            wing = {'name': t, 'groups': []}
            sections.append(wing)
            sub = None
        elif k == 'h' and wing is not None:
            sub = {'name': t, 'items': []}
            wing['groups'].append(sub)
        elif k == 'p' and href(b.get('l')) and t:
            target = year_docs if wing is None else (sub['items'] if sub else None)
            if target is not None and not any(x['h'] == href(b['l']) for x in target):
                target.append({'t': t, 'h': href(b['l'])})
        elif k == 'list' and sub is not None:
            sub['items'] += [x for x in list_links(b['items']) if x.get('h')]
        elif k == 'table' and sub is not None:
            for r in b['rows']:
                for c in r:
                    u = href(c.get('l'))
                    name = clean(c['t']) or (clean(r[1]['t']) if len(r) > 2 else '')
                    if u and name and not any(x['h'] == u for x in sub['items']):
                        sub['items'].append({'t': name, 'h': u})
    return [{'type': 'budget', 'year': '2026-2027', 'docs': year_docs, 'wings': sections}]


def tariff():
    sections, cur = [], None
    for b in blocks_of('084'):
        if b['k'] != 'list':
            continue
        for x in b['items']:
            t = clean(x['t'])
            m = re.match(r'^Section\s*:?\s*(\d+)', t)
            if m:
                cur = {'no': int(m.group(1)), 'chapters': []}
                sections.append(cur)
            elif cur is not None and href(x.get('l')):
                cur['chapters'].append({'t': t, 'h': href(x['l'])})
    return [{'type': 'tariff', 'year': '2026-2027', 'sections': sections}]


def az():
    b = [x for x in blocks_of('003') if x['k'] == 'list']
    groups = []
    for x in b[-1]['items']:
        if x.get('sub'):
            letter = re.match(r'^\s*([A-Z])', x['t'])
            items = list_links(x['sub'])
            if letter and items:
                groups.append({'title': letter.group(1), 'items': items})
    return [{'type': 'groups', 'compact': True, 'groups': groups}]


def eservices():
    groups, name = [], None
    for b in blocks_of('004'):
        if b['k'] == 'h':
            name = clean(b['t'])
        elif b['k'] == 'list' and name:
            groups.append({'title': name, 'items': list_links(b['items'])})
            name = None
    return [{'type': 'groups', 'groups': groups}]


def paripatra():
    rows = []
    for b in blocks_of('049'):
        if b['k'] != 'list':
            continue
        for x in b['items']:
            h = href(x.get('l'))
            if h and not any(r.get('h') == h for r in rows):
                rows.append(row(x['t'], h))
    return [{'type': 'rows', 'rows': rows}]


def transfers_index():
    items = []
    for b in blocks_of('108'):
        if b['k'] == 'p' and href(b.get('l')):
            items.append({'t': clean(b['t']), 'h': href(b['l'])})
    return [{'type': 'links', 'tiles': True, 'items': items}]


def organogram():
    """Read the chart from the saved page: its list markup is unbalanced, and a browser parser drops all but one branch."""
    page = next((ROOT / 'research/live-capture/2026-12-08/html').glob('*about_us_organogram_eng.html')).read_text(encoding='utf-8')
    start = page.index('NBR Organogram</h4>')
    chunk = page[start:page.index('</article>', start) if '</article>' in page[start:] else len(page)]
    root, stack = [], []
    for tag, text in re.findall(r'<(/?li)\b[^>]*>|<span[^>]*>([^<]*)</span>', chunk):
        if tag == 'li':
            stack.append(None)
        elif tag == '/li':
            if stack:
                stack.pop()
        else:
            name = clean(html.unescape(text))
            if name and stack and stack[-1] is None:
                node = {'t': name}
                parent = next((n for n in reversed(stack[:-1]) if n), None)
                (parent.setdefault('sub', []) if parent else root).append(node)
                stack[-1] = node
    return [{'type': 'tree', 'items': root}]


def home_files():
    """Files announced in the home page's scrolling strip."""
    rows = []

    def walk(x):
        if isinstance(x, dict):
            h = x.get('h') or ''
            if '/uploads/news-scroller/' in h and clean(x.get('t', '')) and not any(r['h'] == h.replace(' ', '%20') for r in rows):
                rows.append(row(x['t'], h.replace(' ', '%20')))
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)

    walk(blocks_of('001'))
    return [{'type': 'rows', 'rows': rows}]


def useful_links():
    out = []
    for b in generic('019'):
        if b['type'] != 'table':
            continue
        body = []
        for r in b['rows']:
            if len(r) < 5 or not r[1]['t']:
                continue
            site = r[2].get('h') or (r[2]['t'] if r[2]['t'].startswith('http') else None)
            page = r[3].get('h') or (r[3]['t'] if r[3]['t'].startswith('http') else None)
            if page and re.match(r'^https?://(www\.)?facebook\.com/?$', page):
                page = None
            cells = [{'t': r[1]['t']}]
            cells.append({'t': re.sub(r'^https?://(www\.)?|/$', '', site), 'h': site} if site else {'t': ''})
            cells.append({'t': 'Facebook', 'h': page} if page else {'t': ''})
            cells.append({'t': MOBILE.sub('', r[4]['t']).strip(' ,;/')})
            body.append(cells)
        out.append({'type': 'table', 'heading': b['heading'], 'head': ['Office', 'Website', 'Facebook', 'Phone'], 'rows': body})
    return out


SPECIAL = {
    '001': home_files, '019': useful_links, '003': az, '004': eservices, '012': organogram, '017': officers, '018': honour, '020': airports,
    '021': albums, '022': lambda: photos('022'), '023': lambda: photos('023'), '024': lambda: photos('024'),
    '025': videos, '026': events,
    '030': lambda: [{'type': 'faq', 'groups': faq('030', {'আয়কর': 'Income tax', 'অনলাইন আয়কর রিটার্ন': 'Online income tax return'}
                                                   | {'Chapter 1': None})}],
    '049': paripatra, '082': budget, '084': tariff, '085': tariff, '092': survey_reports, '099': efd,
    '101': software_users, '108': transfers_index, '158': lambda: team('158'),
}
SPECIAL['091'] = all_publications
for n in ('086', '087', '088', '089', '090'):
    SPECIAL[n] = lambda n=n: publications(n)
for n in ('109', '110', '111', '112', '113', '114', '115'):
    SPECIAL[n] = lambda n=n: dated_list(n)
for n in ('153', '154', '155', '156', '157', '159', '160', '161', '162', '163', '164', '165', '166'):
    SPECIAL[n] = lambda n=n: project(n)

WANTED = [f'{n:03d}' for n in range(1, 173)]
# Built already (home, site map, mandate, the document register and notices) or a custom tool screen.
SKIP = {'002', '009', '034', '035', '036', '037', '051', '093', '094', '095', '096', '097'}
SKIP |= {f'{n:03d}' for n in range(52, 80) if n != 61}


def all_faq():
    """The combined FAQ page: income tax, online return, then customs and VAT in English."""
    blocks = blocks_of('030')
    cut_customs = next(n for n, b in enumerate(blocks) if b['k'] == 'h' and clean(b['t']) == 'Chapter 1')
    cut_vat = next(n for n, b in enumerate(blocks) if b['k'] == 'h' and clean(b['t']) == 'Basics of VAT') - 1
    out = []
    for name, part, sections in (
        ('Income tax', blocks[:cut_customs], {'আয়কর': 'Income tax', 'অনলাইন আয়কর রিটার্ন': 'Online income tax return'}),
        ('Customs', blocks[cut_customs:cut_vat], {}),
        ('VAT', blocks[cut_vat:], {}),
    ):
        RAW['_part'] = {'blocks': part}
        for g in faq('_part', sections):
            g['top'] = g['top'] or name
            if g['title'] == 'FAQ':
                g['title'] = g['top']
            out.append(g)
    del RAW['_part']
    return [{'type': 'faq', 'groups': out}]


def single_faq(i, name):
    RAW['_part'] = {'blocks': blocks_of(i)}
    groups = faq('_part', {'আয়কর': 'Income tax', 'অনলাইন আয়কর রিটার্ন': 'Online income tax return'})
    del RAW['_part']
    for g in groups:
        g['top'] = g['top'] or name
        if g['title'] == 'FAQ':
            g['title'] = g['top']
    return [{'type': 'faq', 'groups': groups}]


SPECIAL['030'] = all_faq
SPECIAL['031'] = lambda: single_faq('031', 'VAT')
SPECIAL['032'] = lambda: single_faq('032', 'Customs')
SPECIAL['033'] = lambda: single_faq('033', 'Income tax')


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    counts = {}
    for i in WANTED:
        if i in SKIP or i not in RAW:
            continue
        blocks = SPECIAL[i]() if i in SPECIAL else generic(i)
        said = ' '.join(b.get('t', '') for b in blocks)
        empty = None
        if all(b['type'] in ('h', 'p') for b in blocks) and (not any(b['type'] == 'p' for b in blocks) or re.search(r'coming soon|updating|no data', said, re.I)):
            empty = 'soon' if re.search(r'coming soon|updating', said, re.I) else 'none'
        if all(b['type'] == 'rows' and not b['rows'] for b in blocks):
            empty = 'none'
        if i == '061':
            empty, blocks = 'none', []
        (OUT / f's{i}.json').write_text(json.dumps({'id': i, 'empty': empty, 'blocks': blocks}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        size = 0
        for b in blocks:
            size += sum(len(b.get(k) or []) for k in ('rows', 'items', 'groups', 'wings', 'sections', 'docs'))
            size += 1 if b['type'] in ('p', 'h') else 0
        counts[i] = (len(blocks), size)

    # The ten survey steps, grouped into questions with their answer controls.
    steps = []
    for n, step in enumerate(RAW['survey']):
        fields, label = [], None
        for e in step:
            if e['k'] == 'text':
                if label and label['used'] is False:
                    fields.append({'kind': 'title', 'label': label['t']})
                label = {'t': e['t'], 'used': False}
                continue
            name = e.get('name', '')
            if e['k'] == 'select':
                opts = [o for o in e['options'] if o and not o.lower().startswith('please select')]
                f = {'kind': 'select', 'name': name, 'options': opts}
            elif e.get('type') in ('checkbox', 'radio'):
                prev = fields[-1] if fields else None
                opt = clean(e.get('label') or e.get('value') or '')
                if prev and prev.get('name') == name:
                    prev['options'].append(opt)
                    continue
                f = {'kind': e['type'], 'name': name, 'options': [opt]}
            else:
                f = {'kind': 'area' if e.get('type') == 'textarea' else 'text', 'name': name}
            f['label'] = label['t'] if label else ''
            if label:
                label['used'] = True
            fields.append(f)
        steps.append(fields)
    (OUT / 'survey.json').write_text(json.dumps({'steps': steps}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

    for i, c in counts.items():
        print(i, *c, end='; ')
    print('\nscreens', len(counts), 'survey steps', len(steps))


main()
