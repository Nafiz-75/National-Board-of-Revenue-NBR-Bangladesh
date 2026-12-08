"""Archive depth per register, read from each captured list page's pager.

Usage: python -I tools/archive-stats.py  -> research/extracted/archives.json
For a register whose pager links go /<path>/<offset>/<lang>, the archive holds
between last_offset+1 and last_offset+page_size records. We report that range;
we did not open every archive page (see case study, Stage 02).
"""
import json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(ROOT, 'research', 'live-capture', '2026-12-08')
pages = json.load(open(os.path.join(CAP, 'pages.json'), encoding='utf8'))
files = sorted(os.listdir(os.path.join(CAP, 'html')))
out = []
for i, p in enumerate(pages):
    u = p['url']
    if p.get('status') != 200 or not u.startswith('https://nbr.gov.bd/') or not u.endswith('/eng'): continue
    if re.search(r'/\d+/eng$', u): continue
    f = next((x for x in files if x.startswith(f'{i:03d}_')), None)
    if not f: continue
    raw = open(os.path.join(CAP, 'html', f), encoding='utf8', errors='replace').read()
    base = u[:-4]
    offs = sorted({int(m) for m in re.findall(re.escape(base) + r'/(\d+)/eng', raw)})
    if not offs: continue
    step = offs[0]
    rows_first = len(re.findall(r'<tr data-index=|<tr role="row"|<tr>\s*<td', raw))
    out.append({'register': base.replace('https://nbr.gov.bd/', ''), 'pageSize': step, 'pages': len(offs) + 1,
                'lastOffset': offs[-1], 'recordsMin': offs[-1] + 1, 'recordsMax': offs[-1] + step, 'firstPageRows': rows_first})
out.sort(key=lambda r: -r['recordsMax'])
json.dump(out, open(os.path.join(ROOT, 'research', 'extracted', 'archives.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for r in out: print(f"{r['register']:<55} pages {r['pages']:>4}  records {r['recordsMin']}-{r['recordsMax']}")
print('TOTAL records (min-max):', sum(r['recordsMin'] for r in out), '-', sum(r['recordsMax'] for r in out))
