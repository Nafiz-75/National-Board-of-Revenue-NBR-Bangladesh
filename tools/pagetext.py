"""Print readable text from captured HTML files. Usage: python -I tools/pagetext.py file... [--min N] [--max N]"""
import re, sys, html
sys.stdout.reconfigure(encoding='utf-8')
args = sys.argv[1:]
mn = int(args[args.index('--min') + 1]) if '--min' in args else 25
mx = int(args[args.index('--max') + 1]) if '--max' in args else 60
files = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in ('--min', '--max'))]
NAV_END = 'Airport Customs'  # last item of the left "Information Library" column
for f in files:
    t = open(f, encoding='utf8', errors='replace').read()
    t = re.sub(r'(?s)<(script|style|noscript)[^>]*>.*?</\1>', '', t)
    t = re.sub(r'<[^>]+>', '\n', t)
    t = html.unescape(t)
    lines = [re.sub(r'\s+', ' ', l).strip() for l in t.split('\n')]
    lines = [l for l in lines if len(l) >= mn]
    print('=====', f)
    print('\n'.join(lines[:mx]))
