# NBR website — independent UX redesign concept

> **Not an official website.** This is an independent concept for the National Board of Revenue (Bangladesh) website, built from a live-site audit on 8 Dec 2026. It is not approved by NBR. It collects no logins, payments, tax IDs or taxpayer records; every transaction links to the official system it names.

- **Live concept:** https://nafiz-75.github.io/National-Board-of-Revenue-NBR-Bangladesh/
- **Case study:** [`docs/case-study.md`](docs/case-study.md) (audit, findings, IA, journeys, wireframes, design system, testing, verified results)
- **Screen inventory:** [`docs/screen-inventory.csv`](docs/screen-inventory.csv)
- **QA report:** [`docs/qa-report.md`](docs/qa-report.md)
- **Wireframes:** [`docs/wireframes/`](docs/wireframes) · **Before/after screens:** [`docs/screens/`](docs/screens)
- **Research instruments (not yet run):** [`docs/research/`](docs/research)
- **Design system v3 (9 Dec 2026):** dark-green and gold dashboard layout built from the owner's mockup. Tokens and components are in `src/styles/visual.css`; see case study §14.

## Run it

Requires Node.js 20+ (tested on Node 26) and npm.

```bash
npm install
npm run dev          # http://localhost:5180  (opens /bn — Bangla first; /en for English)
```

## Build and preview the production version

```bash
npm run build        # type-check (tsc --noEmit), Vite build to dist/, then copy dist/index.html → dist/404.html
npm run preview      # http://localhost:5181
```

`dist/` is a static site. Deep links such as `/bn/services/vat/registration` work on any host that serves `404.html` for unknown paths (GitHub Pages, Netlify, most static hosts). To serve from a sub-path, set `BASE`: `BASE=/nbr-concept/ npm run build`.

## Deploy to GitHub Pages

The live site is the `gh-pages` branch: the contents of `dist/`, built for the repo's sub-path. Source stays on `main`.

```bash
# PowerShell
$env:BASE="/National-Board-of-Revenue-NBR-Bangladesh/"; npm run build; Remove-Item Env:BASE
# Git Bash: turn off path conversion, or BASE becomes "/Program Files/Git/…"
MSYS_NO_PATHCONV=1 MSYS2_ENV_CONV_EXCL='*' BASE=/National-Board-of-Revenue-NBR-Bangladesh/ npm run build

cd dist && touch .nojekyll && git init -b gh-pages && git add -A && git commit -m "Deploy"   && git push -f https://github.com/Nafiz-75/National-Board-of-Revenue-NBR-Bangladesh.git gh-pages && rm -rf .git
```

`dist/404.html` (a copy of `index.html`) makes deep links and old nbr.gov.bd paths work on Pages.

## Test it

The QA suite drives the installed Google Chrome through Playwright, so no browser download is needed. Run it against the preview server:

```bash
npm run build && npm run preview     # terminal 1
node tools/qa.mjs                    # terminal 2: all sections (~10 min)
node tools/qa.mjs journeys           # or one section: templates | keyboard | zoom | lang | journeys | legacy | links | summary
node tools/check-header.mjs          # narrow-width header check; serves dist/ itself, no preview server needed
node tools/visual-shots.mjs          # full-page screenshots after scrolling (so reveal animations have run); REDUCE=1 for reduced motion
python -I tools/qa-report.py         # regenerate docs/qa-report.md from research/qa/*.json
```

Results are written to `research/qa/*.json`, with screenshots in `research/qa/shots/`.

## Rebuild the research data (optional)

The capture already exists in `research/live-capture/2026-12-08/`. To regenerate the app data and inventory from it:

```bash
python -I tools/extract.py           # page text summaries
python -I tools/build-data.py        # src/data/{documents,notices,offices}.json
python -I tools/archive-stats.py     # archive depth per register
node tools/export-app-data.mjs       # route map + services → research/extracted/app-data.json
python -I tools/inventory.py         # docs/screen-inventory.csv
node tools/wireframes.mjs            # docs/wireframes/*.png
```

`tools/capture-*.mjs` re-crawl nbr.gov.bd in a visible Chrome window, politely (1–1.5 s between requests). They need Playwright from a sibling project; see the comments at the top of each file. Re-crawling is not needed to run the site.

## Project layout

```
src/
  components/   Layout (header, nav, footer), Ext/HandoffButton, Rows, Pager, Crumbs, SearchForm, HostStatus, Icons,
                Photo (credited photographs), Motion (Reveal, CountUp; reduced-motion aware)
  pages/        Home, Services (index/category/guide), Documents, Notices, Info (portals, contact, help, about, search, sitemap, route map, concept), NotFound
  data/         documents/notices/offices JSON (captured), services.ts (verified service facts), institution.ts, routeMap.ts, portal-checks.json,
                photos.ts (photo sources, authors, licences, alt text)
  assets/photos/ responsive WebP crops of Wikimedia Commons photographs (made by tools/photos.py)
  lib/          i18n (bn/en, digits, dates, language switch), page titles
  styles/       tokens.css, base.css, pages.css, visual.css (design system v4 "Flag": flag green and red, hero with notices card and 333 disc, subject mosaic, cards, tabs, CTA band, footer)
research/       live capture, extracted data, comparables, verified service facts, QA output
docs/           case study, screen inventory, QA report, wireframes, screens, research instruments
tools/          capture, extraction, inventory, wireframe and QA scripts
```

## What is not in this repository

**Figma importer.** `figma-plugin/` (case study §14.6) is kept locally and is not in this repository: its `ui.html` is about 3.5 MB of generated data. To use it, go to Figma desktop → Plugins → Development → Import plugin from manifest, and choose `figma-plugin/manifest.json`.

The raw live-site capture (`research/live-capture/2026-12-08/html/`, `shots/`, `pages.json`, link dumps and crawl logs; about 267 MB) is kept locally and not published. It includes officials' personal contact details from nbr.gov.bd pages, which this project links to rather than republishes. The derived, non-personal results are included: `documents.json`, `queue-remaining.json`, `portal-recheck.json`, `states/`, `research/extracted/*.json`, the screen inventory and the before/after screenshots. The rebuild steps above need the raw capture.

## Content sources

- **Photographs** are real photos from Wikimedia Commons (CC0, CC BY 2.0 and CC BY-SA 4.0). Each one is credited on the page where it appears, and sources and licences are listed on /about-this-concept#photo-credits and in `src/data/photos.ts`. The cropped versions keep their original licence. There are no AI-generated images and no NBR logo.

- Documents, notices and offices were captured from nbr.gov.bd on 8 Dec 2026. Each document links to NBR's original file. The registers hold a **sample**: the first page of each archive.
- Service guidance uses only the facts in `research/verified-service-facts.md`, and each service page cites its sources.
- Portal addresses are exactly those NBR links to. `portal-checks.json` records one automated reachability check per host on 8 Dec 2026.
