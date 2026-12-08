"""Build docs/screen-inventory.csv from the live capture + the app's own route map.

Usage: python -I tools/inventory.py
Inputs : research/live-capture/2026-12-08/{pages.json, html/, shots/, states/, external-check.json, queue-remaining.json}
         research/extracted/{app-data.json, archives.json, collections.json}
         research/qa/route-check.json (optional; written by tools/qa.mjs) -> test status column
Output : docs/screen-inventory.csv  and research/extracted/inventory-stats.json
"""
import csv, json, os, re, sys
from collections import Counter
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(ROOT, 'research', 'live-capture', '2026-12-08')
EXT = os.path.join(ROOT, 'research', 'extracted')
J = lambda p, d=None: json.load(open(p, encoding='utf8')) if os.path.exists(p) else d

pages = J(os.path.join(CAP, 'pages.json'), [])
app = J(os.path.join(EXT, 'app-data.json'))
ext_check = J(os.path.join(CAP, 'external-check.json'), [])
queue = J(os.path.join(CAP, 'queue-remaining.json'), [])
archives = J(os.path.join(EXT, 'archives.json'), [])
collections = J(os.path.join(EXT, 'collections.json'), [])
qa = J(os.path.join(ROOT, 'research', 'qa', 'route-check.json'), {})
qa_tpl = {v['template'].split(' ')[0]: v['result'] for v in qa.values()}
linked_hosts = {l['host'] for l in J(os.path.join(ROOT, 'research', 'qa', 'links.json'), [])}
legacy = {r['old']: r for r in J(os.path.join(ROOT, 'research', 'qa', 'legacy.json'), [])}
def test_status(template, old_url=None):
    parts = []
    if template and template.split(' ')[0] in qa_tpl: parts.append('template ' + qa_tpl[template.split(' ')[0]])
    if old_url in legacy: parts.append('old URL → ' + ('redirect verified: ' + legacy[old_url]['at'] if not legacy[old_url]['notFound'] else 'concept 404 page (verified)'))
    return '; '.join(parts) or 'not tested'
files = sorted(os.listdir(os.path.join(CAP, 'html')))
shots = set(os.listdir(os.path.join(CAP, 'shots')))
route_map = {r['old']: r for r in app['routeMap']}

TEMPLATES = {
    '': 'T01 Home', 'services': 'T02 Services index', 'services/:cat': 'T03 Category', 'services/:cat/:slug': 'T04 Service guide',
    'documents': 'T05 Document register', 'documents/:id': 'T06 Document detail', 'notices': 'T07 Notice register', 'notices/:id': 'T08 Notice detail',
    'portals': 'T09 Online systems', 'contact': 'T10 Contact & offices', 'help': 'T11 Help', 'about': 'T12 About index', 'about/:slug': 'T13 Info page',
    'search': 'T14 Search', 'sitemap': 'T15 Site map', 'route-map': 'T16 Route map', '404': 'T17 Not found', 'about-this-concept': 'T18 About concept', 'about/policies': 'T19 Policies',
}
def template_of(to):
    if to is None: return ''
    p = to.split('?')[0].split('#')[0]
    if p == '': return TEMPLATES['']
    if p in TEMPLATES: return TEMPLATES[p]
    parts = p.split('/')
    if parts[0] == 'services': return TEMPLATES['services/:cat' if len(parts) == 2 else 'services/:cat/:slug']
    if parts[0] == 'documents': return TEMPLATES['documents/:id' if len(parts) == 2 else 'documents']
    if parts[0] == 'notices': return TEMPLATES['notices/:id' if len(parts) == 2 else 'notices']
    if parts[0] == 'about': return TEMPLATES['about/policies'] if p == 'about/policies' else TEMPLATES['about/:slug']
    return TEMPLATES.get(parts[0], '')

def norm_url(u):
    u = u.replace('http://', 'https://').split('#')[0]
    u = re.sub(r'(?<!:)//+', '/', u)
    return re.sub(r'/ban$', '/eng', u)

def is_trap(u):
    path = urlparse(u).path
    segs = [s for s in path.split('/') if s]
    return (sum(s in ('eng', 'ban') for s in segs) > 1 or re.search(r'/(eng|ban)/.', path) is not None
            or 'e-services/vatcalculator/' in path and not path.startswith('/e-services') or re.search(r'/N(/|$)', path) is not None or path.startswith('/http'))

def page_type(u):
    p = urlparse(u).path
    host = urlparse(u).hostname or ''
    if host != 'nbr.gov.bd': return 'External system (captured)'
    if p in ('/', '/ban', '/eng'): return 'Homepage'
    rules = [(r'/regulations/(acts|rules|sros|gos)/', 'Document register'), (r'/form/', 'Document register (forms)'), (r'/publications/', 'Document register (publications)'),
             (r'/information-library/(latest_updates|press-notes|news-media|publicnotice|tendernotice)', 'Notice register'), (r'/information-library/publicnotice-details', 'Notice register'),
             (r'/information-library/(prlbd|passport|exbangladeshleave|rrlbd|JLBD|DOO|TransferPosting)', 'Staff order register'), (r'/nbr_transferposting', 'Staff order register'),
             (r'/information-library/(ARBD|BEBD|baggage-rules|double-taxation|survey-reports|airport-customs|adr-content)', 'Document register'),
             (r'/information-library/', 'Institutional page'), (r'/faq/|/all-faq', 'FAQ page'), (r'/about-us/(nbr-officers-list)', 'Directory'), (r'/useful-link', 'Directory'),
             (r'/about-us/', 'Institutional page'), (r'/taxtypes?/', 'Tax-type page'), (r'/project/', 'Project page'), (r'/budget/', 'Document register'), (r'/e-?services/', 'e-Service page'),
             (r'/grs1_details|/see-more-grs1', 'Institutional page'), (r'/events', 'Event page'), (r'/business-org', 'Directory'), (r'/efd_controller', 'Directory (EFD list)'),
             (r'/(site-map|az-index|privacy-policy|terms-of-use|old-webmail)', 'Utility page')]
    for rx, t in rules:
        if re.search(rx, p): return t
    return 'Other page'

PURPOSE = {
    'Homepage': 'Start; find a service, notice or document', 'Document register': 'Find and download a law, rule, SRO or order', 'Document register (forms)': 'Find and download a form',
    'Document register (publications)': 'Find a publication or statistics', 'Notice register': 'Find a recent or specific notice', 'Staff order register': 'NBR staff: find a personal order',
    'Institutional page': 'Learn about NBR governance or programme', 'FAQ page': 'Get an answer to a tax question', 'Directory': 'Find an office or officer', 'Tax-type page': 'Understand a tax type and its services',
    'Project page': 'Learn about an NBR project', 'e-Service page': 'Use or find an e-service', 'Event page': 'See NBR events', 'Utility page': 'Site navigation or policy',
    'Directory (EFD list)': 'Check if a business uses EFD/SDC', 'External system (captured)': 'Do the transaction (file, register, pay, apply)', 'Other page': 'Varies',
}

def reached(u, lang):
    path = urlparse(u).path
    for p in pages[:1]:
        for l in p.get('links', []):
            if norm_url(l['href']) == norm_url(u): return {'nav': 'Homepage header menu', 'main': 'Homepage body link', 'footer': 'Homepage footer'}[l['region']]
    if lang == 'bn': return 'Language switch (বাংলা) from English twin'
    if re.search(r'/\d+/(eng|ban)$', path): return 'Archive pagination'
    if is_trap(u): return 'Malformed relative link (crawler)'
    return 'Link from another NBR page'

def issues_for(i, p):
    u = p['url']; out = []; ev = []
    f = next((x for x in files if x.startswith(f'{i:03d}_')), None)
    raw = open(os.path.join(CAP, 'html', f), encoding='utf8', errors='replace').read() if f else ''
    if p.get('status') and p['status'] >= 400: out.append(f"HTTP {p['status']}")
    if p.get('error'): out.append('Did not load: ' + p['error'][:80])
    host = urlparse(u).hostname or ''
    if host == 'nbr.gov.bd' and raw:
        if is_trap(u): out.append('Duplicate URL: malformed relative link resolves and returns 200 (soft duplicate)')
        if 'Coming Soon' in raw: out.append('Placeholder: page body says “Coming Soon”')
        if 'A PHP Error was encountered' in raw: out.append('Server error text exposed (PHP notice) on page')
        if 'panel.conecta.gov.mz' in raw: out.append('Hidden off-site link (display:none, text “sl88”) in body')
        if re.search(r'<html(\s[^>]*)?>', raw) and not re.search(r'<html[^>]*\blang=', raw): out.append('No lang attribute on <html>')
        if p.get('title') == 'National Board of Revenue (NBR), Bangladesh' and urlparse(u).path not in ('/', '/eng', '/ban'): out.append('Generic <title> identical on every page')
        if u.endswith('/eng'):
            txt = re.sub(r'<[^>]+>', ' ', raw[raw.find('<section class="page-title"'):raw.find('<div class="modal fade"')] if '<section class="page-title"' in raw else '')
            bn, en = len(re.findall(r'[ঀ-৿]', txt)), len(re.findall(r'[A-Za-z]', txt))
            if bn > en * 1.5 and bn > 2000: out.append('English URL serves mostly Bangla content')
        if '%3Cdiv' in raw or 'href="https://nbr.gov.bd/https://' in raw.replace('http://nbr.gov.bd/https', 'https://nbr.gov.bd/https'): out.append('Contains malformed links (raw HTML or doubled domain in href)')
        if len(raw) > 1_000_000: out.append(f'Very heavy page ({len(raw)/1e6:.1f} MB HTML)')
        if 'Click Here.gif' in raw: out.append('Download control is an animated “Click Here” image with no text alternative')
    if f: ev.append(f'html/{f}')
    s = next((x for x in shots if x.startswith(f'{i:03d}_')), None)
    if s: ev.append(f'shots/{s}')
    return out, ev

def target_for(u):
    nu = norm_url(u)
    r = route_map.get(nu) or route_map.get(nu.replace('https://', 'http://'))
    if r: return r['to'], r['how']
    base = re.sub(r'/\d+/eng$', '/eng', nu)
    r = route_map.get(base)
    if r: return r['to'], 'merged (archive page)'
    path = re.sub(r'^https://nbr\.gov\.bd/+', '', nu)
    path = re.sub(r'/(eng|ban)$', '', path)
    for pat in app.get('patterns', []):
        if re.search(pat['re'], path): return pat['to'], pat['how'] + ' (pattern)'
    return None, None

rows = []
def add(**k): rows.append(k)

# 1. Captured pages
for i, p in enumerate(pages):
    u = p['url']; host = urlparse(u).hostname or ''
    lang = 'bn' if u.rstrip('/').endswith('/ban') else 'en' if u.endswith('/eng') else ('bn+en' if host == 'nbr.gov.bd' else '')
    iss, ev = issues_for(i, p)
    to, how = target_for(u)
    pt = page_type(u)
    trap = host == 'nbr.gov.bd' and is_trap(u)
    if trap: to, how = None, 'dropped (duplicate URL)'
    elif to is None and host == 'nbr.gov.bd':
        if pt == 'Staff order register': to, how = 'about/staff-orders', 'merged (staff section)'
        elif '/information-library/publicnotice-details/' in u: to, how = 'notices?kind=public-notice', 'merged'
        elif re.search(r'/(events-details|project/project-overview|grs1_details)/', u): to, how = {'events': 'about/media', 'project': 'about/projects', 'grs1': 'about/right-to-information'}[re.search(r'/(events|project|grs1)', u).group(1)], 'merged'
        elif '/eservices/' in u: to, how = 'about/grievance', 'merged'
        elif 'Citizen%20Charter' in u: to, how = 'about/citizen-charter', 'merged (old link was broken: HTTP 400)'
        elif '/all-faq/' in u: to, how = 'help#faq', 'merged'
        elif p.get('status') == 404: to, how = '404', 'not-found state'
    elif host != 'nbr.gov.bd':
        to, how = 'portals', 'handoff (external system)'
    status = p.get('status')
    impl = 'n/a (duplicate)' if trap else ('implemented' if to else 'not mapped')
    test = test_status(template_of(to) if to else '', u)
    add(ID='', url=u, language=lang, title=(p.get('h1') or [p.get('title') or ''])[0][:120] if p.get('h1') else (p.get('title') or ''), purpose=PURPOSE.get(pt, ''),
        reached=reached(u, 'bn' if lang == 'bn' else 'en'), type=pt, scope='internal' if host == 'nbr.gov.bd' else 'external (NBR subdomain)' if host.endswith('nbr.gov.bd') else 'external',
        issue='; '.join(iss) or ('No issue recorded' if status == 200 else ''), evidence='; '.join(ev), route=('/{lang}/' + to) if to else '', template=template_of(to) if to else '',
        disposition=how or 'not mapped', impl=impl, test=test, http=status if status is not None else 'ERR')

# 2. External destinations (one row per host, all linked URLs counted)
ext_urls = J(os.path.join(CAP, 'external.json'), [])
by_host = Counter(urlparse(e['href']).hostname for e in ext_urls)
portal_hosts = {urlparse(p['url']).hostname: p for p in app['portals']}
for e in ext_check:
    h = e['host'].split(':')[0]
    p = portal_hosts.get(h)
    st = e.get('status')
    note = []
    if st is None: note.append('Did not respond to automated check: ' + (e.get('error') or '')[:90])
    elif st >= 400: note.append(f'HTTP {st}')
    if e['sample'].startswith('http://'): note.append('Linked over http (not https)')
    if re.match(r'https?://\d+\.\d+\.\d+\.\d+', e['sample']): note.append('Linked by raw IP address')
    add(ID='', url=e['sample'], language='', title=e.get('label') or h, purpose='Destination linked from nbr.gov.bd', reached=f"Link on {urlparse(e.get('from','')).path or '/'}",
        type='External destination', scope='external', issue='; '.join(note) or 'Loaded', evidence='external-check.json', route=f"/{{lang}}/portals#{p['id']}" if p else '/{lang}/contact' if 'gov.bd' in h else '',
        template='T09 Online systems' if p else ('T10 Contact & offices' if 'gov.bd' in h else ''), disposition='handoff (named domain)' if p else 'linked from directory' if 'gov.bd' in h else 'not carried over',
        impl='implemented' if p or 'gov.bd' in h else 'not carried over', test=('linked from concept; destination in verified list' if h in linked_hosts else 'not linked from concept'), http=st if st is not None else 'ERR', links=by_host.get(h, 0))

# 3. Register summaries (repeated records -> template)
arch = {a['register']: a for a in archives}
for c in collections:
    a = arch.get(c['register'])
    add(ID='', url=f"https://nbr.gov.bd/{c['register']}/eng", language='bn+en', title=f"Register: {c['register']}", purpose='Repeated records', reached='Menu / register page',
        type='Document collection', scope='internal', issue=(f"Archive spans {a['pages']} pages (~{a['recordsMin']}–{a['recordsMax']} records); only first page captured" if a else 'Single page'),
        evidence='src/data/documents.json', route='/{lang}/documents/:id', template='T06 Document detail', disposition=f"{c.get('records', 0)} records mapped", impl='implemented (sample)', test=test_status('T06 Document detail'), http=200)

# 4. Interaction states (observed with browser automation, states/)
STATES = [
    ('Mobile menu open (390px)', 'states/mobile_menu_open_390.png', 'Menu opens as long accordion; 10 top items', '/{lang} header menu', 'T01 Home (Layout)'),
    ('Mobile menu: eServices > Income Tax expanded', 'states/mobile_menu_incometax_390.png', 'Sub-items rendered twice; 4 taps to reach e-Return', '/{lang} header menu', 'T01 Home (Layout)'),
    ('Desktop hover dropdown eServices > Income Tax', 'states/desktop_eservices_hover_1440.png', 'Third-level menu opens on hover only', '/{lang} primary nav (no dropdowns)', 'Layout'),
    ('Language switch from deep page', 'states/states.json#langSwitch', 'Works: /eng ↔ /ban twin preserved for 3/3 tested pages', 'Language switch keeps route + query', 'Layout'),
    ('Homepage language switch link', 'html/000_nbr_gov_bd_.html', 'href="https:/ban" (malformed, browser repairs it)', 'Language switch', 'Layout'),
    ('Keyboard focus, first 15 Tab stops', 'states/keyboard_tab15_1440.png', 'outline-style none: focus not visible; 5 icon links without names', 'Global :focus-visible ring', 'All'),
    ('404 page', 'states/not_found_1440.png', 'Generic 404 without search or recovery links', '/{lang}/<unknown>', 'T17 Not found'),
    ('Horizontal overflow 360/390/768/1024', 'states/states.json#widths', 'scrollWidth exceeds viewport by 10/10/10/101 px', 'No overflow (tested)', 'All'),
    ('Homepage tabs: Latest Updates / Press Notes / News & Media', 'shots/000_nbr_gov_bd__1440.png', 'Tabs mix staff orders with public notices; News & Media newest item 2025', '/{lang}/notices', 'T07 Notice register'),
    ('BIN search widget', 'shots/000_nbr_gov_bd__1440.png', 'Transaction widget on homepage; not reproduced', '/{lang}/services/vat/bin-search (handoff)', 'T04 Service guide'),
    ('Taxpayer survey modal (hidden in every page)', 'html/000_nbr_gov_bd_.html', '29-question survey markup loaded on every page', 'Not carried over', ''),
    ('Visitor counter widget', 'shots/000_nbr_gov_bd__1440.png', 'Third-party counter (freevisitorcounters.com)', 'Not carried over', ''),
    ('Archive pagination (offset URLs /40/eng)', 'html/040_nbr_gov_bd_regulations_sros_vat_sros_eng.html', 'Up to 47 pages; page numbers only, no total or date range', '/{lang}/documents?page=n (keeps filters)', 'T05 Document register'),
]
for name, ev, issue, route, tpl in STATES:
    add(ID='', url='(interaction state)', language='', title=name, purpose='Interaction', reached='Browser automation', type='Interaction state', scope='internal',
        issue=issue, evidence=ev, route=route, template=tpl, disposition='redesigned' if 'Not carried' not in route else 'dropped', impl='implemented' if 'Not carried' not in route else 'n/a', test=(test_status(tpl) if tpl.startswith('T') else ('see qa-report §2 keyboard / §1 widths / §4 language' if tpl else 'n/a')), http='')

# 5. Discovered but not opened
for u in queue:
    if not u.startswith('https://nbr.gov.bd') and not u.startswith('http://nbr.gov.bd'): continue
    to, how = target_for(u)
    if is_trap(u) or '%20' in u or u.endswith('.pptx'): to, how = None, 'dropped (malformed link)' if not u.endswith('.pptx') else 'document file (not a page)'
    add(ID='', url=u, language='bn' if u.endswith('/ban') else 'en', title='(not opened)', purpose='', reached='Discovered link, crawl budget ended', type=page_type(u), scope='internal',
        issue='Not inspected' + ('; malformed/duplicate URL' if is_trap(u) else ''), evidence='queue-remaining.json', route=('/{lang}/' + to) if to else '', template=template_of(to) if to else '',
        disposition=how or 'unresolved', impl='mapped by pattern' if to else 'unresolved', test=test_status(template_of(to) if to else ''), http='')

# Privacy: personal contacts linked from NBR pages (e.g. a named officer's WhatsApp) are not republished.
for r in rows:
    if 'wa.me/' in r['url'] or 'api.whatsapp.com' in r['url']:
        r['url'] = 'https://wa.me/[personal number removed]'
        r['title'] = '[personal WhatsApp contact; name removed]'
for n, r in enumerate(rows, 1): r['ID'] = f'INV-{n:03d}'
cols = ['ID', 'url', 'language', 'title', 'purpose', 'reached', 'type', 'scope', 'issue', 'evidence', 'route', 'template', 'disposition', 'impl', 'test', 'http']
heads = ['ID', 'current URL', 'language', 'page title', 'user purpose', 'how reached', 'page type', 'internal/external', 'observed issue', 'evidence', 'redesign route', 'redesign template', 'disposition', 'implementation status', 'test status', 'HTTP (8 Dec 2026)']
os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
with open(os.path.join(ROOT, 'docs', 'screen-inventory.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
    w = csv.writer(fh); w.writerow(heads)
    for r in rows: w.writerow([r.get(c, '') for c in cols])

typ = Counter(r['type'] for r in rows)
internal_pages = [r for r in rows if r['scope'] == 'internal' and r['type'] not in ('Interaction state', 'Document collection') and r['title'] != '(not opened)']
stats = {
    'rows': len(rows), 'byType': typ,
    'capturedPages': len(pages), 'capturedInternal': len(internal_pages),
    'internalHttp200': sum(1 for r in internal_pages if r['http'] == 200),
    'duplicateTrapUrls': sum(1 for r in rows if r['disposition'] == 'dropped (duplicate URL)'),
    'notOpened': sum(1 for r in rows if r['title'] == '(not opened)'),
    'externalHosts': sum(1 for r in rows if r['type'] == 'External destination'),
    'externalLoaded': sum(1 for r in rows if r['type'] == 'External destination' and isinstance(r['http'], int) and r['http'] < 400),
    'externalFailed': sum(1 for r in rows if r['type'] == 'External destination' and not (isinstance(r['http'], int) and r['http'] < 400)),
    'templatesUsed': sorted({r['template'] for r in rows if r['template'].startswith('T')}),
    'unmapped': [r['url'] for r in rows if r['disposition'] in ('not mapped', 'unresolved')],
    'issueCounts': Counter(i.split(':')[0].split('(')[0].strip() for r in rows for i in r['issue'].split('; ') if r['issue'] and r['issue'] not in ('No issue recorded', 'Loaded')),
}
json.dump(stats, open(os.path.join(EXT, 'inventory-stats.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=dict)
print(json.dumps({k: v for k, v in stats.items() if k != 'unmapped'}, ensure_ascii=False, indent=1, default=dict))
print('unmapped:', len(stats['unmapped']))
for u in stats['unmapped'][:40]: print('  ', u)
