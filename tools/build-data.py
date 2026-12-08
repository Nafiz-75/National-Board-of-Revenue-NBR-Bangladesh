"""Build the concept's content data from the 8 Dec 2026 live capture of nbr.gov.bd.

Usage: python -I tools/build-data.py
Reads  research/live-capture/2026-12-08/{pages.json, html/}
Writes src/data/documents.json, src/data/notices.json, src/data/offices.json,
       research/extracted/collections.json (counts per source register)

Every record keeps its official file URL and the nbr.gov.bd page it was listed on.
English and Bangla listings of the same register are merged by file URL.
Nothing is invented: when a field is missing on the live site it stays empty.
"""
import hashlib, html, json, os, re, sys
from collections import Counter, OrderedDict
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(ROOT, 'research', 'live-capture', '2026-12-08')
pages = json.load(open(os.path.join(CAP, 'pages.json'), encoding='utf8'))
files = sorted(os.listdir(os.path.join(CAP, 'html')))
by_url = {}
for i, p in enumerate(pages):
    f = next((x for x in files if x.startswith(f'{i:03d}_')), None)
    if f and p.get('status') == 200:
        by_url.setdefault(p['url'].replace('http://', 'https://'), f)

BN = '০১২৩৪৫৬৭৮৯'
def de_bn(s): return ''.join(str(BN.index(c)) if c in BN else c for c in s)
def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def is_bn(s): return len(re.findall(r'[ঀ-৿]', s)) >= max(1, len(re.findall(r'[A-Za-z]', s)) * 0.5)

def iso(s):
    s = de_bn(clean(s))
    m = re.search(r'(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})', s)
    if m:
        d, mo, y = map(int, m.groups())
        if 1 <= mo <= 12 and 1 <= d <= 31: return f'{y:04d}-{mo:02d}-{d:02d}'
    m = re.search(r'(\d{4})-(\d{2})-(\d{2})', s)
    return m.group(0) if m else ''

def read(url):
    f = by_url.get(url)
    if not f: return None
    return open(os.path.join(CAP, 'html', f), encoding='utf8', errors='replace').read()

def main_slice(raw):
    i = raw.find('<section class="page-title"'); j = raw.find('<div class="modal fade"')
    return raw[max(i, 0): j if j > i else len(raw)]

DOC_RE = re.compile(r'href="([^"]+?\.(?:pdf|docx?|xlsx?|jpe?g|png|zip))"', re.I)

def table_rows(raw, only_first=True):
    s = main_slice(raw)
    out = []
    tbls = [tb for tb in re.findall(r'(?s)<table.*?</table>', s) if '<td' in tb]  # live pages open with an empty <table></table>
    for tb in (tbls[:1] if only_first else tbls):
        head = [clean(h) for h in re.findall(r'(?s)<th[^>]*>(.*?)</th>', tb)]
        for tr in re.findall(r'(?s)<tr[^>]*>.*?</tr>', re.sub(r'(?s)<thead.*?</thead>', '', tb)):
            cells = re.findall(r'(?s)<td[^>]*>(.*?)</td>', tr)
            if not cells: continue
            docs = [html.unescape(d) for d in DOC_RE.findall(tr)]
            out.append({'head': head, 'cells': [clean(c) for c in cells], 'raw': cells, 'docs': docs})
    return out

def col(head, *names):
    for n in names:
        for i, h in enumerate(head):
            if h.lower().startswith(n.lower()): return i
    return None

def rid(*parts):
    return hashlib.sha1('|'.join(parts).encode()).hexdigest()[:10]

# ------------------------------------------------------------------ registers
# (path without /eng|/ban, type, wing, title column names, ref column names)
REGISTERS = [
    ('regulations/acts/finance-acts', 'act', 'general'), ('regulations/acts/vat-acts', 'act', 'vat'),
    ('regulations/acts/customs-acts', 'act', 'customs'), ('regulations/acts/income-tax-acts', 'act', 'income-tax'),
    ('regulations/acts/excise-acts', 'act', 'excise'), ('regulations/acts/administrative-acts', 'act', 'general'),
    ('regulations/acts/other-relevant-acts', 'act', 'general'),
    ('regulations/rules/vat-rules', 'rule', 'vat'), ('regulations/rules/income-tax-rules', 'rule', 'income-tax'),
    ('regulations/rules/customs-rules', 'rule', 'customs'), ('regulations/rules/excise-rules', 'rule', 'excise'),
    ('regulations/rules/other-relevant-rules', 'rule', 'general'),
    ('information-library/baggage-rules', 'baggage', 'customs'),
    ('regulations/sros/vat-sros', 'sro', 'vat'), ('regulations/sros/income-tax-sros', 'sro', 'income-tax'),
    ('regulations/sros/customs-sros', 'sro', 'customs'), ('regulations/sros/excise-sros', 'sro', 'excise'),
    ('regulations/sros/other-relevant-sros', 'sro', 'general'),
    ('regulations/gos/vat-gos', 'go', 'vat'), ('regulations/gos/income-tax-gos', 'go', 'income-tax'),
    ('regulations/gos/customs-gos', 'go', 'customs'), ('regulations/gos/excise-gos', 'go', 'excise'),
    ('information-library/ARBD', 'ruling', 'customs'), ('information-library/BEBD', 'bond', 'customs'),
    ('form/vat/vat-1991', 'form', 'vat'), ('form/vat/vat-2012', 'form', 'vat'),
    ('form/income-tax', 'form', 'income-tax'), ('form/other-relevant-forms', 'form', 'general'),
    ('publications/all-publication', 'publication', 'general'),
    ('publications/vat', 'publication', 'vat'), ('publications/income-tax', 'publication', 'income-tax'),
    ('publications/customs', 'publication', 'customs'), ('publications/general', 'publication', 'general'),
    ('publications/research-statistics', 'statistics', 'general'),
    ('information-library/double-taxation-avoidance-agreement', 'treaty', 'income-tax'),
    ('information-library/survey-reports', 'publication', 'general'),
    ('information-library/airport-customs', 'publication', 'customs'),
    ('information-library/adr-content', 'publication', 'general'),
    ('information-library/cconbr', 'charter', 'general'),
    ('information-library/citizen-charters/1', 'charter', 'general'),
]

def parse_publication_cards(raw):
    """publications/<wing> pages use an image + <h4><a>title</a></h4><h5>Publish Date : dd/mm/yyyy</h5> layout."""
    out = []
    for m in re.finditer(r'(?s)<h4>\s*<a href="([^"]+)"[^>]*>(.*?)</a>\s*</h4>\s*<h5[^>]*>(.*?)</h5>', main_slice(raw)):
        out.append({'file': html.unescape(m.group(1)), 'title': clean(m.group(2)), 'date': iso(m.group(3))})
    return out

docs = OrderedDict()
collections = []
for path, typ, wing in REGISTERS:
    found = {}
    for lang in ('eng', 'ban'):
        url = f'https://nbr.gov.bd/{path}/{lang}'
        raw = read(url)
        if raw is None: continue
        found[lang] = url
        recs = []
        if path.startswith('publications/') and path != 'publications/all-publication':
            recs = [dict(r, ref='', desc='') for r in parse_publication_cards(raw)]
        else:
            for r in table_rows(raw):
                h, c = r['head'], r['cells']
                if not r['docs']: continue
                ti = col(h, 'Description', 'বিবরণ') if typ in ('sro', 'go', 'baggage') else None
                if ti is None: ti = col(h, 'Act Title', 'আইনের', 'Title', 'শির', 'Subject', 'বিষয়', 'Publication Title', 'প্রকাশনার')
                ri = col(h, 'SRO No', 'এসআরও', 'Order No', 'আদেশ নং') if typ in ('sro', 'go') else (col(h, 'Title', 'শির') if typ == 'baggage' else None)
                di = col(h, 'Date', 'তারিখ', 'Published', 'প্রকাশের', 'Issue', 'ইস্যু')
                title = c[ti] if ti is not None and ti < len(c) else ''
                date = iso(c[di]) if di is not None and di < len(c) else ''
                if typ == 'publication' and not date:
                    date = iso(title); title = re.sub(r'^\d{1,2}/\d{1,2}/\d{4}\s*', '', title).strip()
                amended = ''
                ai = col(h, 'Amended', 'সংশোধিত')
                if ai is not None and ai < len(c): amended = c[ai]
                recs.append({'file': r['docs'][0], 'title': title, 'date': date, 'ref': c[ri] if ri is not None and ri < len(c) else '', 'amendedBy': amended, 'extraFiles': r['docs'][1:]})
        for r in recs:
            key = r['file']
            d = docs.get(key)
            if not d:
                d = docs[key] = {'id': rid(key), 'type': typ, 'wing': wing, 'title': {}, 'ref': r.get('ref', ''), 'date': r['date'],
                                 'file': key, 'sources': [], 'amendedBy': r.get('amendedBy', '')}
            t = r['title'] or ''
            if t:
                slot = 'bn' if is_bn(t) else 'en'
                d['title'].setdefault(slot, t)
            if not d['date'] and r['date']: d['date'] = r['date']
            if not d['ref'] and r.get('ref'): d['ref'] = r['ref']
            if url not in d['sources']: d['sources'].append(url)
    if found:
        collections.append({'register': path, 'type': typ, 'wing': wing, 'pages': list(found.values()),
                            'records': sum(1 for d in docs.values() if any(path + '/' in s for s in d['sources']))})

# Income Tax Paripatra page is a plain link list
for lang in ('eng', 'ban'):
    url = f'https://nbr.gov.bd/taxtypes/income-tax/income-tax-paripatra/{lang}'
    raw = read(url)
    if not raw: continue
    s = main_slice(raw)
    s = s[s.find('Tariff Schedule'):] if 'Tariff Schedule' in s else s
    for m in re.finditer(r'(?s)<a href="([^"]+\.(?:pdf|docx?))"[^>]*>(.*?)</a>', s):
        f, t = html.unescape(m.group(1)), clean(m.group(2))
        if not t: continue
        d = docs.setdefault(f, {'id': rid(f), 'type': 'paripatra', 'wing': 'income-tax', 'title': {}, 'ref': '', 'date': '', 'file': f, 'sources': [], 'amendedBy': ''})
        d['title'].setdefault('bn' if is_bn(t) else 'en', t)
        if url not in d['sources']: d['sources'].append(url)
collections.append({'register': 'taxtypes/income-tax/income-tax-paripatra', 'type': 'paripatra', 'wing': 'income-tax',
                    'records': sum(1 for d in docs.values() if d['type'] == 'paripatra')})

# ------------------------------------------------------------------ notices
NOTICE_SOURCES = [
    ('information-library/latest_updates', 'update'), ('information-library/press-notes', 'press'),
    ('information-library/news-media', 'news'), ('information-library/publicnotice', 'public-notice'),
    ('information-library/tendernotice', 'tender'),
]
notices = OrderedDict()
def add_notice(f, title, date, kind, src, serial=''):
    if not f: return
    n = notices.get(f)
    if not n:
        n = notices[f] = {'id': rid('n', f), 'kind': kind, 'title': {}, 'date': date, 'serial': serial, 'file': f, 'sources': []}
    if title: n['title'].setdefault('bn' if is_bn(title) else 'en', title)
    if not n['date'] and date: n['date'] = date
    if serial and not n['serial']: n['serial'] = serial
    if src not in n['sources']: n['sources'].append(src)

# Homepage tabs: Latest Updates / Press Notes / News & Media (first three tables with Subject/Issue Date)
for lang in ('eng', 'ban'):
    url = 'https://nbr.gov.bd/' if lang == 'eng' else 'https://nbr.gov.bd/ban'
    raw = read(url)
    if not raw: continue
    tbls = [t for t in re.findall(r'(?s)<table.*?</table>', raw) if re.search(r'Issue Date|ইস্যু তারিখ', t)]
    for kind, tb in zip(('update', 'press', 'news'), tbls):
        for tr in re.findall(r'(?s)<tr.*?</tr>', tb):
            cells = [clean(c) for c in re.findall(r'(?s)<td[^>]*>(.*?)</td>', tr)]
            ds = [html.unescape(d) for d in DOC_RE.findall(tr)]
            if len(cells) >= 3 and ds:
                add_notice(ds[0], cells[1], iso(cells[2]), kind, url, de_bn(cells[0]))
for path, kind in NOTICE_SOURCES:
    for lang in ('eng', 'ban'):
        url = f'https://nbr.gov.bd/{path}/{lang}'
        raw = read(url)
        if not raw: continue
        for r in table_rows(raw, only_first=False):
            h, c = r['head'], r['cells']
            if not r['docs']: continue
            ti = col(h, 'Subject', 'বিষয়', 'Title', 'শির', 'Description', 'বিবরণ')
            di = col(h, 'Issue', 'ইস্যু', 'Date', 'তারিখ', 'Published', 'প্রকাশের')
            title = c[ti] if ti is not None and ti < len(c) else (c[1] if len(c) > 1 else '')
            add_notice(r['docs'][0], title, iso(c[di]) if di is not None and di < len(c) else '', kind, url, de_bn(c[0]) if c and c[0].isdigit() else '')

# ------------------------------------------------------------------ field offices
offices = OrderedDict()
for lang in ('eng', 'ban'):
    url = f'https://nbr.gov.bd/useful-link/{lang}'
    raw = read(url)
    if not raw: continue
    s = main_slice(raw)
    # group headings precede each table
    parts = re.split(r'(?s)(<table.*?</table>)', s)
    group = ''
    gi = 0
    for part in parts:
        if part.startswith('<table'):
            for tr in re.findall(r'(?s)<tr[^>]*>.*?</tr>', re.sub(r'(?s)<thead.*?</thead>', '', part)):
                cells = re.findall(r'(?s)<td[^>]*>(.*?)</td>', tr)
                if len(cells) < 5: continue
                name = clean(cells[1]); site = re.findall(r'href="([^"]+)"', cells[2]); fb = re.findall(r'href="([^"]+)"', cells[3])
                key = f'{gi}-{de_bn(clean(cells[0]))}'
                o = offices.setdefault(key, {'id': rid('o', key), 'group': {}, 'name': {}, 'website': site[0] if site else '', 'facebook': fb[0].replace('? ', '?') if fb else '', 'phone': de_bn(clean(cells[4]))})
                o['name']['bn' if lang == 'ban' else 'en'] = name
                if group: o['group']['bn' if lang == 'ban' else 'en'] = group
            gi += 1
        else:
            heads = [clean(h) for h in re.findall(r'(?s)<(?:h[1-6]|strong|b)[^>]*>(.*?)</(?:h[1-6]|strong|b)>', part)]
            heads = [h for h in heads if h and len(h) < 80]
            if heads: group = heads[-1]
    if lang == 'eng': gi_eng = gi
    gi = 0

out = os.path.join(ROOT, 'src', 'data')
os.makedirs(out, exist_ok=True)
docs_list = [d for d in docs.values() if d['title']]
for d in docs_list:
    d['bilingual'] = 'bn' in d['title'] and 'en' in d['title']
json.dump(docs_list, open(os.path.join(out, 'documents.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(list(notices.values()), open(os.path.join(out, 'notices.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
# Clean-up: 'N/A' websites are not links; a 'bn' name with no Bangla letters is really English.
for o in offices.values():
    if not re.match(r'https?://', o['website'] or ''): o['website'] = ''
    for k in ('name', 'group'):
        b = o[k].get('bn')
        if b and not re.search(r'[ঀ-৿]', b):
            o[k].pop('bn')
            o[k].setdefault('en', b)
json.dump(list(offices.values()), open(os.path.join(out, 'offices.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
os.makedirs(os.path.join(ROOT, 'research', 'extracted'), exist_ok=True)
json.dump(collections, open(os.path.join(ROOT, 'research', 'extracted', 'collections.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('documents', len(docs_list), Counter(d['type'] for d in docs_list))
print('  bilingual titles', sum(d['bilingual'] for d in docs_list), '| no date', sum(not d['date'] for d in docs_list))
print('notices', len(notices), Counter(n['kind'] for n in notices.values()))
print('offices', len(offices))
