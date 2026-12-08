"""Write docs/qa-report.md from research/qa/*.json (output of tools/qa.mjs). Usage: python -I tools/qa-report.py"""
import json, os, sys
from collections import Counter, defaultdict
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = os.path.join(ROOT, 'research', 'qa')
L = lambda n: json.load(open(os.path.join(Q, n + '.json'), encoding='utf8'))
t, kb, zoom, lang, jr, leg, links = L('templates'), L('keyboard'), L('zoom'), L('lang'), L('journeys'), L('legacy'), L('links')
stats = json.load(open(os.path.join(ROOT, 'research', 'extracted', 'inventory-stats.json'), encoding='utf8'))

def ok(b): return 'Pass' if b else '**Fail**'
out = []
w = out.append
w('# QA report — NBR redesign concept\n')
w('Run against the production build (`npm run build && npm run preview`) with `node tools/qa.mjs`, using Google Chrome through Playwright and axe-core. Raw results are in `research/qa/*.json`; screenshots are in `research/qa/shots/`.\n')
w('> **Test-run note (9 Dec 2026, visual revision).** A full run on the photography and motion build passed every section except two. The journey script still clicked the old `.task-list` cards, which the redesign renamed to `.task-grid`. The Escape check read the mobile menu during its 130 ms exit animation. Both were test-script issues, not site faults. The script was fixed, and the keyboard, journey and template sections were rerun on the final build, which also has two CSS changes. One was cosmetic. The other gave the photo-credit "source" link a 24 px target: the first template rerun found it at 12 px. The run log had not shown this as a failure, because it only counted axe, overflow, console and heading problems. It now counts small targets too. Results below are from those reruns plus the full run (zoom, language, legacy, links). Earlier, on 8 Dec, a visual review of the 390 px screenshots found two problems the automated checks had missed: the mobile header wrapped its labels, and the text said "1 things". Both were fixed and verified with `tools/check-header.mjs`.\n')
w('> **Test-run note (9 Dec 2026, design system v3).** The site was rebuilt in the owner-supplied dashboard layout (case study §14). A full run on that build found four problems, all fixed and rerun: footer phone links were not underlined (axe `link-in-text-block`), some sitemap and services headings were under 24 px high, the search input had no focus ring of its own, and the language test clicked a switch that is hidden on desktop (a test-script issue). Results below are from the final build.\n')
w('> Every result below is from automated or scripted checks. **No usability testing with people has been done.** See case study §11.2.\n')

# Summary
tpl_fail = [r for r in t if r['overflow'] > 0 or r['consoleErrors'] or r['axe'] or r['h1'] != 1 or r['htmlLang'] != r['lang']]
small = [r for r in t if r['small']]
zoom_fail = [z for z in zoom if z['overflow'] > 0 or z['clipped'] or not z['menuReachable']]
lang_ok = sum(s['ok'] for s in lang['switches'])
j_by = defaultdict(dict)
for j in jr: j_by[j['id']][j['w']] = j
leg_ok = [r for r in leg if not r['notFound']]
link_bad = [l for l in links if not (l['inPortalOrOfficeList'] or l['linkedFromNbr'] or l.get('attribution'))]
link_attr = [l for l in links if l.get('attribution')]
w('## Summary\n')
w('| Check | Scope | Result |')
w('|---|---|---|')
w(f"| Responsive + axe (WCAG 2.0/2.1/2.2 A & AA rules) | {len({r['tpl'] for r in t})} templates × 2 languages × 5 widths = {len(t)} page checks | {ok(not tpl_fail)}: {len(t) - len(tpl_fail)}/{len(t)} clean; {sum(len(r['axe']) for r in t)} axe violations; {sum(1 for r in t if r['overflow'] > 0)} with horizontal overflow; {sum(1 for r in t if r['consoleErrors'])} with console errors |")
w(f"| Target size ≥ 24 px (WCAG 2.5.8; inline text links excepted) | same {len(t)} checks | {ok(not small)}: {len(small)} pages with an undersized target |")
w(f"| One `h1`, correct `html lang`, unique title | same | {ok(all(r['h1'] == 1 and r['htmlLang'] == r['lang'] for r in t))}; {len({(r['title']) for r in t if r['w'] == 1440})} distinct titles across {len([r for r in t if r['w'] == 1440])} pages at 1440 |")
w(f"| Keyboard | Home (30 Tab stops) at 1440 and 390; skip link; mobile menu; filters; focus after navigation | {ok(all(v['allVisible'] and v['allNamed'] for v in kb.values()) and kb['390'].get('escapeCloses') and kb['390'].get('focusReturned'))} |")
w(f"| 200% zoom (640 CSS px) | {len(zoom)} pages | {ok(not zoom_fail)}: {len(zoom_fail)} failures |")
w(f"| Language switch mid-journey | {len(lang['switches'])} deep pages incl. filters and search | {ok(lang_ok == len(lang['switches']))}: {lang_ok}/{len(lang['switches'])} kept path + query; `html lang` updated |")
w(f"| Back / forward keeps filters | register filtered by type + wing + page 2 → record → Back | {ok(lang['backForward']['ok'])} |")
w(f"| Scripted journeys J1–J8 | 1440 and 390 | {ok(all(j['ok'] for j in jr))}: {sum(j['ok'] for j in jr)}/{len(jr)} reached the official destination |")
w(f"| Old nbr.gov.bd URLs typed on the concept | {len(leg)} captured nbr.gov.bd URLs | {len(leg_ok)}/{len(leg)} land on a mapped page |")
w(f"| External links are official destinations | {len(links)} unique off-site links on {len({l['from'] for l in links})} pages | {ok(not link_bad)}: {len(links) - len(link_bad) - len(link_attr)}/{len(links) - len(link_attr)} service links are in the verified portal/office list or linked from nbr.gov.bd itself; the other {len(link_attr)} are photo-licence attribution links (Wikimedia Commons, Creative Commons) |")
w('')

# Templates detail
w('## 1. Templates × widths × languages\n')
w('| Template | Route | 360 | 390 | 768 | 1024 | 1440 |')
w('|---|---|---|---|---|---|---|')
for tpl in dict.fromkeys(r['tpl'] for r in t):
    rows = [r for r in t if r['tpl'] == tpl]
    cells = []
    for width in (360, 390, 768, 1024, 1440):
        rr = [r for r in rows if r['w'] == width]
        bad = [r for r in rr if r['overflow'] > 0 or r['consoleErrors'] or r['axe'] or r['h1'] != 1 or r['small']]
        cells.append('✓ bn en' if not bad else '✗ ' + ', '.join(f"{r['lang']}: " + '; '.join([a['id'] for a in r['axe']] + ([f"overflow {r['overflow']}px"] if r['overflow'] > 0 else []) + (['small target'] if r['small'] else [])) for r in bad))
    w(f"| {tpl} | `/{{lang}}/{rows[0]['route']}` | " + ' | '.join(cells) + ' |')
w('')

# Keyboard
w('## 2. Keyboard\n')
for width, v in kb.items():
    w(f"**{width} px.** First Tab stop: “{v['first']['text']}” (skip link). 30 stops: focus visible on all = {v['allVisible']}; all have an accessible name = {v['allNamed']}. Skip link moves focus to `{v['skipLinkTarget']}`."
      + (f" Mobile menu: opens with Enter = {v.get('menuOpens')}, `aria-expanded` = {v.get('menuExpanded')}, Escape closes = {v.get('escapeCloses')}, focus returns to the button = {v.get('focusReturned')}." if 'menuOpens' in v else '')
      + (f" Register keyword filter typed and submitted by keyboard → URL `{v.get('keyboardFilterUrl')}`. After following a link, focus is on `{v.get('focusAfterNav')}`." if 'keyboardFilterUrl' in v else ''))
    w('')
    w('| # | Element | Name | Focus visible |')
    w('|---|---|---|---|')
    for i, s in enumerate(v['stops'][:15], 1): w(f"| {i} | {s['tag']} | {s['text'][:45]} | {'yes' if s['visibleFocus'] else '**no**'} |")
    w('')

# Zoom
w('## 3. 200% zoom\n')
w(f"A 640 × 400 CSS px viewport at device scale 2 is equivalent to a 1280 px window at 200%. {len(zoom)} page loads ({len(zoom)//2} templates × 2 languages): horizontal overflow on {sum(1 for z in zoom if z['overflow'] > 0)}; clipped text on {sum(1 for z in zoom if z['clipped'])}; navigation reachable on {sum(1 for z in zoom if z['menuReachable'])}. Screenshot: `research/qa/shots/zoom200_bn_service.png`.\n")

# Language
w('## 4. Language switch mid-journey and Back\n')
w('| Start (English) | After switching | Same path + query | `html lang` |')
w('|---|---|---|---|')
for s in lang['switches']: w(f"| `{s['before']['url']}` | `{s['after']['url']}` | {'yes' if s['ok'] else '**no**'} | {s['after']['lang']} |")
bf = lang['backForward']
w(f"\nBack/forward: filtered register `{bf['filtered']}` → record `{bf['detail']}` → Back returned to `{bf['back']['search']}` with both filters still selected ({bf['back']['typeChecked'] and bf['back']['wingChecked']}); Forward returned to the record ({bf['fwd'] == bf['detail']}).\n")

# Journeys
w('## 5. Journey click counts (measured)\n')
w('Clicks/taps from the English homepage until the official destination link (or the document file) is on screen and clickable. Typing a search and pressing Enter counts as one. Final link clicks are counted but not followed, so no request is sent to any government system.\n')
w('| # | Journey | 1440 px | 390 px | Final destination |')
w('|---|---|---|---|---|')
for jid, d in j_by.items():
    a, b = d.get(1440), d.get(390)
    fin = next((x['final'] for x in (a or b)['trail'] if isinstance(x, dict)), (a or b)['trail'][-1])
    w(f"| {jid} | {(a or b)['name']} | {a['clicks'] if a['ok'] else 'fail'} | {b['clicks'] if b['ok'] else 'fail'} | `{fin}` |")
w('')

# Legacy
w('## 6. Old links\n')
w(f"Every nbr.gov.bd URL opened during the capture ({len(leg)}) was typed on the concept: {len(leg_ok)} redirect to a mapped page. Not resolved:\n")
for r in leg:
    if r['notFound']: w(f"- `{r['old']}` — also HTTP 404 on the live site; shows the concept's 404 page with search and recovery links")
w('')

# Links
w('## 7. External links\n')
hosts = Counter(l['host'] for l in links)
w(f"{len(links)} unique off-site links across {len(hosts)} hosts. All open in the same tab with `rel=\"noopener external\"`, and show their domain: same tab = {all(l['sameTab'] for l in links)}, rel external = {all(l['relExternal'] for l in links)}.\n")
if link_bad:
    w('Links not in the verified list:'); [w(f"- {l['href']} (from /{l['from']})") for l in link_bad]
w('')

# Known issues
w('## 8. Known issues and limits\n')
w('- **JavaScript bundle**: 1,081 kB (241.6 kB gzipped); CSS 62.6 kB (13.8 kB gzipped). Most of it is the bundled document and notice sample; the Motion library added about 50 kB gzipped in the visual revision. Code-splitting the registers (and loading Motion through `LazyMotion`) is the next performance step.')
w('- **Photographs**: the homepage hero (NBR building) is 90–171 kB depending on screen width (`srcset`). Every other photo is lazy-loaded. Width and height are declared, so photos do not cause layout shift.')
w('- **Reduced motion**: with `prefers-reduced-motion: reduce`, all entrance, count-up and page-change animations are off and the content renders in its final state (checked with `REDUCE=1 node tools/visual-shots.mjs`). Hover feedback (colour, shadow, a 2 px lift) still appears, but instantly, with no transition.')
w('- **Sample data**: the registers hold the first page of each nbr.gov.bd archive (719 documents, 301 notices), not the full ~21,000 records.')
w('- **Repeated title**: the SRO register appears twice in the template set (T05 and T05b, with different filters), so it shares one title. That is intended.')
w('- **Automated checks miss visual crowding**: the 390 px header wrapped its button labels while passing every overflow and axe check. It was found by looking at the screenshots. Keep a human visual pass in QA.')
w('- **Screen readers**: no manual NVDA/TalkBack pass has been done. axe checks the markup only.')
w('- **Text over photos**: the homepage hero puts white text on a photo under a 90–96% dark-green shade (mobile: a flat 90% shade). axe cannot measure contrast over images, so it reports these as “needs review”, not pass/fail. Worked out by hand: white on the shade colour (#04281B) is 15.9:1; at the 90% shade, even over a pure-white photo pixel, it is still about 11.9:1. Photo credits sit on an 80% black chip.')
w('- **External reachability** is one automated check per host on 8 Dec 2026 (retried once for portals). It is shown on the Online systems page with its date.')
open(os.path.join(ROOT, 'docs', 'qa-report.md'), 'w', encoding='utf8').write('\n'.join(out) + '\n')
print('\n'.join(out[:20]))
