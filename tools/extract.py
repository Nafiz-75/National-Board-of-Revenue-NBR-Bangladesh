"""Extract main content of every captured nbr.gov.bd page.

Usage: python -I tools/extract.py
Reads research/live-capture/2026-12-08/{pages.json,html/}
Writes research/extracted/pages-summary.json and research/extracted/text/<file>.txt

Main content = the slice between <section class="page-title"> and the hidden
survey modal (<div class="modal fade">), which every page embeds.
"""
import html, json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(ROOT, 'research', 'live-capture', '2026-12-08')
OUT = os.path.join(ROOT, 'research', 'extracted')
os.makedirs(os.path.join(OUT, 'text'), exist_ok=True)

LEFT_MENU_END = {'Video Gallery', 'Old Webmail'}
FOOTER_START = 'Useful Links'


def slug(u):
    return re.sub(r'[^a-z0-9]+', '_', re.sub(r'^https?://', '', u), flags=re.I)[:120]


def main_text(raw):
    t = re.sub(r'(?s)<(script|style|noscript)[^>]*>.*?</\1>', '', raw)
    t = re.sub(r'(?s)<!--.*?-->', '', t)
    i = t.find('<section class="page-title"')
    j = t.find('<div class="modal fade"')
    if i < 0:
        i = 0
    if j < 0 or j < i:
        j = len(t)
    s = t[i:j]
    tables = []
    for tb in re.findall(r'(?s)<table.*?</table>', s):
        rows = []
        for tr in re.findall(r'(?s)<tr.*?</tr>', tb):
            cells = [html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', c))).strip()
                     for c in re.findall(r'(?s)<t[hd][^>]*>(.*?)</t[hd]>', tr)]
            links = re.findall(r'href="([^"]+)"', tr)
            rows.append({'cells': cells, 'links': links})
        tables.append(rows)
    s = re.sub(r'<br\s*/?>', '\n', s)
    s = re.sub(r'<[^>]+>', '\n', s)
    s = html.unescape(s)
    lines = [re.sub(r'\s+', ' ', l).strip() for l in s.split('\n')]
    lines = [l for l in lines if l and l != '-->']
    if FOOTER_START in lines:
        lines = lines[: len(lines) - lines[::-1].index(FOOTER_START) - 1]
    # drop "Related Items / Publications" sidebar
    if 'Related Items' in lines:
        lines = lines[: lines.index('Related Items')]
    return lines, tables


def main():
    pages = json.load(open(os.path.join(CAP, 'pages.json'), encoding='utf8'))
    files = sorted(os.listdir(os.path.join(CAP, 'html')))
    summary = []
    for idx, p in enumerate(pages):
        name = next((f for f in files if f.startswith(f'{idx:03d}_')), None)
        rec = {k: p.get(k) for k in ('url', 'status', 'finalUrl', 'title', 'lang', 'error')}
        rec['file'] = name
        if name and p.get('status') == 200 and 'nbr.gov.bd/' in p['url'] and '://nbr.gov.bd' in p['url']:
            raw = open(os.path.join(CAP, 'html', name), encoding='utf8', errors='replace').read()
            lines, tables = main_text(raw)
            # remove repeated section menu (lines before "Print" marker)
            if 'Print' in lines[:60]:
                k = lines.index('Print')
                heading = lines[0] if lines else ''
                lines = [heading] + [l for l in lines[k + 1:] if l not in ('PDF', 'Email')]
            rec['heading'] = lines[0] if lines else ''
            rec['textChars'] = sum(len(l) for l in lines[1:])
            rec['tableRows'] = sum(len(t) for t in tables)
            rec['docLinks'] = len(set(re.findall(r'href="([^"]+\.(?:pdf|docx?|xlsx?|jpe?g|png))"', raw, re.I)))
            rec['hiddenSpamLink'] = 'panel.conecta.gov.mz' in raw
            rec['htmlLang'] = re.search(r'<html([^>]*)>', raw).group(1).strip() if re.search(r'<html([^>]*)>', raw) else None
            open(os.path.join(OUT, 'text', name.replace('.html', '.txt')), 'w', encoding='utf8').write(
                '\n'.join(lines) + '\n\n' + '\n'.join(' | '.join(r['cells']) + '  ' + ' '.join(r['links']) for t in tables for r in t))
        summary.append(rec)
    json.dump(summary, open(os.path.join(OUT, 'pages-summary.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(summary), 'pages summarised')


if __name__ == '__main__':
    main()
