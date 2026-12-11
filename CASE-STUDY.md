# Redesigning the National Board of Revenue website

*An independent UX audit and redesign concept. Not an official website, and not endorsed by NBR or the Government of Bangladesh. It collects no logins, payments or tax IDs; every transaction hands off to the official system it names.*

**Live concept:** https://nafiz-75.github.io/National-Board-of-Revenue-NBR-Bangladesh/
**Full audit, evidence and test results:** [`docs/case-study.md`](docs/case-study.md)

![Redesigned home page](docs/screens/v5-home-1920.jpg)

## The problem

nbr.gov.bd is where people go to file income tax, register for VAT, pay duty and find the rules. I audited it on 8 December 2026 in English and Bangla, at desktop and phone widths: 328 pages, 27 findings, each with a file and screenshot behind it. The main ones:

- **No site search.** The only search box is a VAT BIN lookup.
- **Tasks are buried.** Filing a return means three levels of hover menus; on a phone it takes four taps.
- **Menus follow NBR's org chart, not people's tasks.** Staff transfer orders sit beside public guidance.
- **Links leave the site without saying where they go.** Services live on about 30 different domains.
- **Dead ends.** “Coming Soon” pages, empty pages, malformed links, and a hidden off-site link on every page.
- **Accessibility gaps.** No `lang` attribute, the same title on every page, no visible focus, horizontal scrolling at every width.

| Live site | Live site (mobile) | Menu: 4 taps to e-Return |
|---|---|---|
| ![](docs/screens/before-home-1440.png) | ![](docs/screens/before-home-390.png) | ![](docs/screens/before-mobile-menu-eReturn-390.png) |

## The approach

1. **Audit first.** Capture, classify, then design. Findings are labelled by evidence: observed, official, inference, proposal, tested or pending.
2. **Organise by task, not department.** A new information architecture: Services by what people do, one register per content type, staff orders in their own section, and every old URL mapped to a new one (182 explicit mappings, 319 of 320 captured URLs resolve).
3. **Explain, then hand off.** Each service page says who it is for, what to have ready and the steps, then names the official domain in monospace before the user leaves.
4. **Bangla first.** Every page exists in both languages; the switch keeps your place and filters.
5. **One visual idea.** The flag: a green field and a red disc, placed where the flag puts them, on every screen. No warm whites, no gold.

## What I built

| Area | Decision |
|---|---|
| **Home** | One question, “What do you need to do?”, with search, popular tasks, the 333 helpline and a “Latest notices” band of the three newest public notices. |
| **Illustrated hero** | A full-width green field with an engraved illustration of a trader at her ledger in front of the port, the red disc rising behind the cranes. The headline, search box, popular searches and the income-tax helpline sit on solid green, so the text never competes with the picture. On phones the picture sits below the search. |
| **Search everywhere** | A command palette (Ctrl/⌘ K or “/”) shows top tasks when empty and results as you type. |
| **Task finder** | Audience tabs (individual, business, importer, traveller, documents) swap in the tasks that matter to that person. |
| **Registers** | Notices and documents filter by type, wing, year and keyword, with counts and shareable URLs. |
| **Online systems** | Every official portal, its domain and its last reachability check. |
| **Motion** | GSAP for the entrance and scroll rules; Motion for tabs, nav highlight and the page transition. Every effect has a reduced-motion twin. |
| **Photography** | Real, credited photographs only; no NBR logo; no photos of officials. |

| Command palette | Mobile home | Bangla, mobile |
|---|---|---|
| ![](docs/screens/v5-palette-1920.jpg) | ![](docs/screens/v5-home-390.jpg) | ![](docs/screens/v5-home-bn-390.jpg) |

| Service guide, desktop | Service guide, mobile | Register, mobile |
|---|---|---|
| ![](docs/screens/v5-guide-e-return-1920.jpg) | ![](docs/screens/v5-guide-e-return-390.jpg) | ![](docs/screens/v5-documents-390.jpg) |

## Design system

- **Colour:** flag green `#006A4E`, flag red `#E0243B` (white text on it passes at 4.6:1), on cool neutrals (page `#F4F8F6`, ink `#16201B`).
- **Type:** Bricolage Grotesque for headings; Noto Sans and Noto Sans Bengali for reading; IBM Plex Mono for domains, numbers and hotlines.
- **Layout:** designed at 1920 px with a 1680 px column; 4 px spacing base; stacked layouts below 1100 px.
- **Rules:** visible focus everywhere, targets of at least 24 px, every animation with a reduced-motion equivalent.

## Results

Checked on the production build with scripted tests; no usability testing with people has been done.

| | Live site | Redesign |
|---|---|---|
| Site search | None | Hero search and palette on every page |
| Taps to start e-Return on a phone | 4 | **2** (measured) |
| Finding a customs SRO | Page through up to 19 lists | **2 clicks** (search to file) |
| axe accessibility violations | Not run; 5 manual WCAG failures found | **0** across 252 page checks, six widths from 360 to 1920 px, both languages |
| Horizontal overflow | At every width tested | **None** |
| Keyboard | Focus invisible; icon links unnamed | 30 of 30 stops visible and named |
| Journeys J1–J8 (click counts) | — | **16/16** match the plan |
| Hidden off-site link on every page | Yes | No |

One journey is worse: filing a GRS complaint goes from 1 click to 3, because the redesign explains before it hands off. That trade needs testing with users.

## What is not proven

Whether people find the right path faster, understand the hand-offs or trust the domain names needs interviews and usability sessions. Both are written (`docs/research/`) and not yet run. I also tested phone layouts at phone widths in a desktop browser, not on physical devices or with a screen reader.

## Credits

Photographs are from Wikimedia Commons under open licences, with the author and licence shown beside each. Interaction patterns were studied from 21st.dev (Command Palette, Animated Tabs) and Watermelon animate-ui (MIT), then rewritten in this site's own code. Built with React, Vite, GSAP and Motion. The full credit list is on the site's “About this concept” page.
