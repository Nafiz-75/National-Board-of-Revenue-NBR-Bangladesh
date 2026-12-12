# National Board of Revenue website: UX audit and redesign case study

> **Status: independent concept.** This is not commissioned, endorsed or approved by the National Board of Revenue (NBR) or the Government of Bangladesh. The prototype collects no credentials, payments, tax IDs or taxpayer records. Every transactional task hands off to the official system it names.

**Role:** UX audit, information architecture, interaction design, visual design and front-end prototype.
**Scope:** the public website nbr.gov.bd, English and Bangla, at 1920 px desktop and 390 px mobile (checked from 360 px to 1920 px).
**Audit date:** 8 December 2026. **Prototype:** [live concept](https://nafiz-75.github.io/National-Board-of-Revenue-NBR-Bangladesh/) · source in this repository.

## Summary

nbr.gov.bd is the front door for income tax, VAT and customs, yet people cannot search it, most tasks sit two menu levels down, links to other government systems do not say where they lead, and every page carries a hidden off-site link. The audit logged 27 findings from 328 captured pages. The redesign answers each with a task-first, Bangla-first site built on one visual idea: the national flag, a green field and a red disc, applied to every screen.

| | Live site (8 Dec 2026) | Redesign (final build) |
|---|---|---|
| Site search | None; the only box is a VAT BIN lookup (F5) | One search on every page: hero field and a command palette on Ctrl/⌘ K or “/” |
| Clicks to start e-Return, mobile | 4 taps through nested menus (F6) | 2 taps, measured |
| Finding a customs SRO | Page through up to 19 lists (F9) | Search or filter by type, wing and year; 2 clicks to the file |
| Where does this link go? | Unlabelled, many domains (F2) | Every hand-off names its domain; every official system is listed with its check date |
| Accessibility | No `lang`, identical titles, no focus ring, overflow at every width (F20–F24) | 0 axe violations, 0 overflow, visible focus, 24 px targets across 252 page checks |
| Hidden off-site link on every page | Present (F1) | None |
| Mobile | Horizontal scroll, ~8,000 px home | No overflow at 360–1920 px; menu, palette and task finder built for touch |

![Redesigned home page, desktop 1920 px](screens/v5-home-1920.jpg)

**Author's evidence labels.** Each claim is tagged with where it comes from:

| Label | Meaning |
|---|---|
| **[LIVE]** | Observed on the live site on 8 Dec 2026, with a file under `research/live-capture/2026-12-08/` |
| **[OFFICIAL]** | Stated by NBR or another government source (page cited) |
| **[INFERENCE]** | Expert judgement from the evidence; not yet validated with users |
| **[PROPOSAL]** | A design decision in this concept |
| **[TESTED]** | Verified on the built prototype (stage 12) |
| **[PENDING]** | Needs participant research that has **not** been conducted |

No interviews, usability sessions, surveys or analytics were available. Nothing in this document reports user behaviour, satisfaction or completion rates. Click counts are counted from the site's own menus and links, not from observed users.

---

## Contents
1. [Audit scope and method](#1-audit-scope-and-method)
2. [Audiences and their tasks](#2-audiences-and-their-tasks)
3. [Live-site findings](#3-live-site-findings)
4. [Comparable services](#4-comparable-services)
5. [Provisional user needs and research plan](#5-provisional-user-needs-and-research-plan)
6. [Information architecture](#6-information-architecture)
7. [Key journeys and click counts](#7-key-journeys-and-click-counts)
8. [Content and language strategy](#8-content-and-language-strategy)
9. [Wireframes and layout options](#9-wireframes-and-layout-options)
10. [Design direction and system](#10-design-direction-and-system)
11. [Interaction and motion](#11-interaction-and-motion)
12. [Before and after](#12-before-and-after)
13. [Why the redesign is better](#13-why-the-redesign-is-better)
14. [Testing plan](#14-testing-plan)
15. [Verified results](#15-verified-results)
16. [Photography and credits](#16-photography-and-credits)
17. [Limits and next steps](#17-limits-and-next-steps)

---

## 1. Audit scope and method

| Item | Value |
|---|---|
| Audit date | 8 December 2026 |
| Starting URL | https://nbr.gov.bd/ (redirects to the English homepage; Bangla at `/ban`) |
| Languages inspected | English (`/eng`) and Bangla (`/ban`) twins of every navigation page |
| Device widths | 360, 390, 768, 1024, 1440 px (Chrome, Playwright-driven, visible window) |
| Pages captured | 328 URLs opened (320 on nbr.gov.bd, 303 returned HTTP 200); 155 further discovered links not opened when the crawl budget ended |
| Interaction states | Mobile menu, desktop hover menu, language switch from deep pages, keyboard Tab order, 404 page, horizontal overflow at each width (`states/states.json`) |
| External destinations | Every host linked from captured pages checked once with a single GET (`external-check.json`) |
| Inventory | `docs/screen-inventory.csv` — one row per captured page, external host, document register, interaction state and unopened link |

**Access limitations.**
- Plain HTTP clients receive **HTTP 403** from the site's bot protection. Capture used a real Chrome window at 1–1.5 s per request. No protection was bypassed by disguise.
- Logged-in areas of the portals (etaxnbr.gov.bd, vat.gov.bd, ASYCUDA, BSW) were **not** entered. The redesign stops at the handoff.
- Archive registers were sampled: the first page of each was captured and the page count recorded (e.g. VAT SROs: 17 pages, ~641–680 records; staff PRL orders: 47 pages). The prototype therefore holds a **sample**, labelled as such.
- One page, the EFD/SDC list (4.3 MB, 7,502 table rows), crashed the capture browser and was skipped after the first attempt.
- External-host checks are one automated request per host. A failure means "did not respond at that moment", not "service closed".

---

## 2. Audiences and their tasks

Built from the site's own menus, homepage priorities and FAQ topics **[LIVE]**, and from NBR's mandate as the apex body for income tax, VAT and customs **[OFFICIAL]**. Relative size and priority are **[INFERENCE]** until research is done.

| Segment | Typical tasks | Evidence the task exists |
|---|---|---|
| **A. Individual taxpayer** (salaried, professional, small landlord) | Get e-TIN; file return; pay tax; get the acknowledgement/certificate; find a circle | eServices › Income Tax menu; income-tax FAQ; e-Return hotline in header |
| **B. Small business / shop owner** | Register for VAT (BIN); file monthly VAT return; find a VAT agent | eServices › VAT menu (8 items, all to vat.gov.bd); BIN search widget on homepage; 16555 hotline |
| **C. Importer, exporter, C&F agent** | Clearance on ASYCUDA/BSW; tariff; bond; auctions; advance ruling | eServices › Customs; Tax Types › Customs Duty; ARBD and BEBD registers |
| **D. Tax professional / lawyer / journalist** | Find a specific SRO, GO, rule, act or paripatra by number or date | Regulations menu; 17-page VAT SRO and 19-page Customs SRO archives |
| **E. Traveller / returning migrant worker** | What can I bring? Baggage allowance | Baggage Rules link in the homepage body |
| **F. NBR staff** | Personal orders: transfer, PRL, passport NOC, leave | 23-item Information Library mixing staff orders with public content; homepage "Latest Updates" dominated by staff orders |
| **G. Citizen with a complaint or RTI request** | GRS complaint; right to information | Homepage GRS block linking grs.gov.bd |

**Key tension [INFERENCE]:** segment F's content is published through the same channels as A–E's. On 8 Dec 2026 most of the homepage "Latest Updates" items were staff orders.

---

## 3. Live-site findings

Severity: **Critical** = blocks a task or creates a security/trust risk · **High** = a task likely fails or needs outside help · **Medium** = slower or more confusing · **Low** = polish.

### 3.1 Trust and security
| # | Finding | Sev. | Evidence |
|---|---|---|---|
| F1 | A hidden off-site link is injected at the top of `<body>` on every page: `<a href="https://panel.conecta.gov.mz/" style="display:none;">sl88</a>`. This is a typical sign of SEO-spam injection. | Critical | Every file in `html/`; inventory "Hidden off-site link" |
| F2 | Transactional systems sit on **many separate domains** (etaxnbr.gov.bd, secure.incometax.gov.bd, vat.gov.bd, bswnbr.gov.bd, customs.gov.bd, ibas.finance.gov.bd, nbr.sblesheba.com, nbrepayment.gov.bd …). Links do not tell users which domain they are going to. | High | `homepage-links.txt`; `external.json` |
| F3 | Two different "ePayment" destinations are linked (nbr.sblesheba.com and nbrepayment.gov.bd), with no explanation. | High | Menu vs. other pages |
| F4 | Several linked systems did not respond on 8 Dec (career.nbr.gov.bd and PMIS HTTP 522, an eRequisition raw-IP link HTTP 504, bcom.gov.bd 404), and one hotline-support host failed TLS verification for the automated client. | Medium | `external-check.json` |

### 3.2 Findability and navigation
| # | Finding | Sev. | Evidence |
|---|---|---|---|
| F5 | **No site search.** The only search box on any width is "BIN Search", which is a VAT-registration lookup. | Critical | `states.json › widths.*.visibleSearchInputs` |
| F6 | Main tasks are 2 levels deep in hover menus (eServices › Income Tax › e-Return). On mobile this takes **4 taps**: MENU, eServices +, Income Tax +, e-Return. The Income Tax submenu is rendered **twice**. | High | `states/mobile_menu_incometax_390.png`; `mobileMenuSteps` |
| F7 | The menu is organised by **NBR's internal structure** (Regulations, Information Library, Tax Types, eServices, Form, Publications) rather than tasks. The same item appears under several parents (VAT SROs under Regulations › SROs **and** Tax Types › VAT). | High | `menupath` analysis of homepage `<nav>` |
| F8 | All 8 VAT eServices items (eBIN, eVAT, VAT Advisor, VAT Agent …) point to the **vat.gov.bd root**. The labels promise destinations that do not exist. | High | Menu links |
| F9 | Archives have only numbered pagination: no filter, sort, date range or total count. VAT SROs span 17 pages, Customs SROs 19. Finding one SRO by number means paging. | High | `archives.json`; inventory |
| F10 | "Information Library" (23 links) mixes staff orders (PRL, passport NOC, ex-Bangladesh leave, transfer/posting) with public content (baggage rules, advance rulings, tenders). | Medium | Menu; inventory "Staff order register" rows |
| F11 | Relative links stack into duplicate URLs (`…/eng/…/eng`, `useful-link/N/N/ban`) that still return HTTP 200. 17 such duplicates were opened; more were discovered. | Medium | Inventory "Duplicate URL" |

### 3.3 Content quality
| # | Finding | Sev. | Evidence |
|---|---|---|---|
| F12 | "About NBR" has no description (body shows only an ID string). | High | `about-us/about-us/eng` |
| F13 | VAT, Customs and Income Tax **Appeal** and **Surcharge** pages say "Coming Soon". The VAT strategic statement and compliance-guide pages are empty. | High | Inventory "Placeholder" |
| F14 | The English income-tax FAQ is written in Bangla; 3 `/eng` pages serve mostly Bangla. Bangla Acts pages have an English "Date" header. | Medium | Inventory "English URL serves mostly Bangla" |
| F15 | The Baggage Rules register mixes passenger baggage rules with shipping-agent and C&F licensing rules. | Medium | Captured register |
| F16 | Dates appear as both dd-mm-yyyy and dd/mm/yyyy; many records have no reference number column. | Low | Registers |
| F17 | The homepage "Events" section's latest item is from 2015. | Low | Homepage capture |
| F18 | The Work Distribution page exposes a PHP error (`Undefined variable: all_efdmsbd`, file path and line number). | Medium | Inventory "Server error text exposed" |
| F19 | Broken or malformed links: doubled domains (`nbr.gov.bd/https://cevta.gov.bd/…` → 404), raw HTML in hrefs (`/eservices/N/<div style=…`), an `ERROR:The filetype…` URL on the homepage, a legacy `Publications_page.php` link → 404, and 5 "Citizen Charter" links with spaces in the path → HTTP 400. | Medium | Inventory |

### 3.4 Accessibility and responsiveness (target WCAG 2.2 AA)
| # | Finding | WCAG | Sev. | Evidence |
|---|---|---|---|---|
| F20 | `<html>` has no `lang` attribute on either language version. | 3.1.1 | High | Every captured page |
| F21 | Every page has the same `<title>` ("National Board of Revenue (NBR), Bangladesh"). | 2.4.2 | High | Inventory "Generic <title>" |
| F22 | Focus is not visible (`outline-style: none` on links). 5 of the first 15 Tab stops are icon links with no accessible name. | 2.4.7, 4.1.2 | High | `states/keyboard_tab15_1440.png` |
| F23 | 89 homepage images have no meaningful alt text, including the banner links to secure.incometax.gov.bd and vat.gov.bd, whose only content is an image. Form downloads use an animated "Click Here" GIF with no alt. | 1.1.1, 2.4.4 | High | Homepage HTML |
| F24 | Horizontal scrolling at every width: scrollWidth 370 @360, 400 @390, 778 @768, 1110 @1024 (1009 client). | 1.4.10 | Medium | `states.json › widths` |
| F25 | Third-level menus open only on hover on desktop. | 2.1.1, 1.4.13 | Medium | `desktop_eservices_hover_1440.png` |
| F26 | The mobile homepage is ~8,000 px tall (about 10 screens at 390 px). | — | Medium | `pageHeight` |
| F27 | A 29-question VAT survey modal is embedded in every page's HTML; the EFD list page is 4.3 MB. | — | Low | HTML |

### 3.5 Things that already work [LIVE]
- Switching language on a deep page keeps the user on the same page (3/3 tested). The concept keeps this behaviour.
- Hotlines (333, 16555, 16139, 09643 717171) are visible in the header graphic. The concept keeps them, as text.
- Registers link directly to the official PDF, so documents are authoritative.

---

## 4. Comparable services

Full notes: `research/comparables.md`. One Bangladeshi and two international services were reviewed on 8 Dec 2026. The ATO site returned 403 and was excluded.

| Service | Pattern | What NBR can use | What does **not** transfer |
|---|---|---|---|
| **bangladesh.gov.bd** (national portal) | Bangla-first; BN/EN switch; service-catalogue tabs; filter state in URL; short codes (৩৩৩) | Bangladeshi labelling conventions for tax services; shareable filtered URLs; prominent short codes | Tile-grid density; unmarked external handoffs |
| **GOV.UK** Self Assessment | Guide page (who, when, what you need) separate from service-entry page; one named identifier (UTR) before "Sign in" | Explain → check prerequisites → hand off; name the identifier (e-TIN) and its recovery path | One trusted domain. NBR has many, so the handoff must name the domain |
| **Inland Revenue NZ** | Audience entries (individuals, business, intermediaries); "What if…" situation entries; a named portal (myIR) | Task and situation entry points; an "intermediaries" analogue for VAT agents and tax practitioners | A single login. NBR needs a per-task "where you'll go" panel instead |

---

## 5. Provisional user needs and research plan

### 5.1 Provisional needs [INFERENCE — to validate]
| ID | Need | From findings |
|---|---|---|
| N1 | "Tell me where to go to do my task, in my language, without knowing which wing handles it." | F5–F8 |
| N2 | "Before I leave this site, tell me what I'll need and which website I'm going to." | F2, F8; GOV.UK pattern |
| N3 | "Let me find a specific SRO, order or form by number, year or topic." | F5, F9 |
| N4 | "Show me what's new for the public, without staff transfer orders." | F10, homepage capture |
| N5 | "Let me trust this site: no hidden links, no dead ends, no empty pages." | F1, F12, F13, F19 |
| N6 | "Let me use it on a phone, with a keyboard, or with a screen reader." | F20–F26 |
| N7 | "Let me switch between Bangla and English without losing my place." | 3.5 (keep) |
| N8 | "If I'm stuck, tell me who to call." | Hotlines (keep, make tappable) |

### 5.2 Research instruments (written, **not yet run**)
- `docs/research/interview-guide.md` covers 8–10 participants across segments A–G, with consent text that forbids collecting TIN, BIN, NID, OTPs or passwords. **[PENDING]**
- `docs/research/usability-test-script.md` has tasks T1–T6 in Bangla and English with success endpoints that stop at the handoff. **[PENDING]**

### 5.3 Scenarios used for design [INFERENCE]
1. **Rahima** (fictional), a salaried officer in Dhaka, must file her first return online. She has a TIN certificate but doesn't know where e-Return is or whether her phone works.
2. **Karim** (fictional) is opening a grocery shop in Khulna and has been told he needs "BIN". He searches in Bangla.
3. **A tax lawyer** needs the customs SRO that changed the duty on cotton yarn this month.
4. **A returning worker** wants to know what she can bring home duty-free.

---

## 6. Information architecture

### 6.1 As-is (top two levels, English homepage, 8 Dec 2026)
```
Home
├─ About Us ── About NBR (empty) · Chairman's/Minister's message & profile · Vision & Mission · Organogram · Work Distribution (PHP error) · Honor Board · Officers list · Field Office · Gallery ›
├─ Regulations ── Acts › (7 registers) · Rules › (6, incl. Baggage Rules) · SROs › (5) · GOs › (4) · Policy
├─ Information Library ── 23 links: Latest Updates · Press Notes · News & Media · Public/Tender notice · PRL · Passport NOC ·
│                         Ex-Bangladesh leave · Transfer/Posting · Advance Ruling · Bond Entitlement · Baggage Rules · …
├─ Tax Types ── Income Tax › (FAQ, Forms, Paripatra, Appeal "Coming Soon") · VAT › (…, empty pages) · Customs › · Excise ›
├─ eServices ── Income Tax › (e-Return, e-TIN, …) · VAT › (8 items → vat.gov.bd root) · Customs › (ASYCUDA, BSW, …) · Payment and Chalan ›
├─ Form ── Income Tax · VAT (1991, 2012) · Other · e-Return Training Registration
├─ Publications ── VAT · Income Tax · Customs · General · Research & Statistics
├─ FAQ · Contact (→ officers list) · Web Portal · Career · Survey form
└─ Homepage body: banners (image-only links), tabs (Latest/Press/News), GRS block, BIN search, events (2015), counters
```

### 6.2 Proposed [PROPOSAL]
```
/{bn|en}
├─ Home ── "What do you want to do?" search · 6 top tasks · latest public notices · document shortcuts · hotlines
├─ Services ── Income tax · VAT · Customs & trade · Travel & baggage · Payments · Help & complaints
│   └─ {category}/{service} ── service guide: before you start · steps · "Start on <domain>" handoff · help · sources
├─ Notices ── one register: kind · year · keyword (staff orders off by default, toggle to include)
│   └─ {id} ── notice detail
├─ Laws, rules & forms ── one register: type · wing · year · keyword
│   └─ {id} ── document detail: memo header (ref, date, wing) · open official file · related
├─ Online systems ── every official portal by wing, with domain and the 8 Dec check
├─ Offices & contact ── hotlines · field offices (filterable) · business organisations
├─ About NBR ── mandate · leadership · structure · governance · programmes · staff orders
├─ Help · Search · Site map · Old-link map · About this concept
└─ Any old nbr.gov.bd path (e.g. /regulations/sros/vat-sros/eng) → redirects to the matching new route
```

**Principles.**
1. Organise by what people do, not which wing publishes it.
2. One register per content type, with filters held in the URL (shareable; Back works).
3. External systems are presented as handoffs, never as menu items that look like on-site pages.
4. Staff-only content moves to its own section.

### 6.3 Old-to-new route map
The full map has 182 explicit rows, generated from `src/data/routeMap.ts` and shown in the prototype at `/{lang}/route-map`. Typing an old path on the prototype redirects; 16 URL patterns also repair the live site's malformed links (stacked relative paths, doubled domains, `/N/A` suffixes). Each captured URL's destination is in `docs/screen-inventory.csv` (columns "redesign route" and "disposition").

| Old (nbr.gov.bd) | New | How |
|---|---|---|
| `/regulations/sros/vat-sros/eng` (+ pages `/20/eng`…) | `/en/documents?type=sro&wing=vat` | merged into register |
| `/information-library/latest_updates/eng` | `/en/notices?kind=update` | merged |
| `/information-library/prlbd/eng`, `passport`, `TransferPosting`… | `/en/about/staff-orders` | moved to staff section |
| `/information-library/baggage-rules/eng` | `/en/services/travel/baggage-rules` | service guide + filtered list |
| `/taxtypes/vat-eservices/eng` (8 links to vat.gov.bd) | `/en/services/vat` | collapsed to tasks |
| `/taxtypes/vat-appeal/eng` ("Coming Soon") | `/en/services/help/complaints` | retired |
| `/about-us/about-us/eng` (empty) | `/en/about/mandate` | merged |
| `/useful-link/eng` | `/en/contact` | merged |
| `/all-faq/eng`, `/faq/*` | `/en/help#faq` (long FAQs linked on nbr.gov.bd) | merged |
| `/ban` | `/bn` | redirect |

---

## 7. Key journeys and click counts

**How clicks are counted.** Start on the homepage at the stated width. Count every click or tap until the user reaches the **official destination** (the handoff) or **opens the target document**. Menu-expanding taps count; desktop hovers are listed separately. Page-scrolling is not counted. Current counts are derived from the captured homepage `<nav>` and body links **[LIVE]**. Redesign counts are **planned [PROPOSAL]** here and verified by script in §12 **[TESTED]**.

| # | Journey (segment) | Current path (live) | Current: desktop / mobile | Redesign path | Redesign (planned) |
|---|---|---|---|---|---|
| J1 | File an income-tax return (A) | eServices › Income Tax › e-Return → etaxnbr.gov.bd sign-in | 1 click + 2 hovers / 4 taps | Home task "File an income-tax return" → guide → **Start on etaxnbr.gov.bd** | 2 / 2 |
| J2 | Get an e-TIN (A) | eServices › Income Tax › e-TIN, or an image-only banner with no accessible name | 1 + 2 hovers (or 1 via unlabelled banner) / 4 | Home task "Get a TIN" → guide → Start | 2 / 2 |
| J3 | Register for VAT / BIN (B) | eServices › VAT › eBIN → **vat.gov.bd root** (no registration guidance) | 1 + 2 hovers / 4 | Home task "Register for VAT (BIN)" → guide (VAT 2.1 → BIN in VAT 2.3, 3 working days) → Start | 2 / 2 |
| J4 | Find a specific customs SRO (D) | Regulations › SROs › Customs SROs → page through 19 pages (no search) | 2 + 2 hovers + up to 18 page clicks / 5 + up to 18 | Type number or topic in home search → result → document | 2 / 2 (plus typing) |
| J5 | Baggage allowance (E) | Homepage body link "Baggage Rules" → mixed register → find 2025 rule → PDF | 2 / 2 | Home task "Baggage rules" → guide with latest rule → open file | 2 / 2 |
| J6 | Pay tax with A-Chalan (A) | eServices › Payment and Chalan › a-Chalan → ibas.finance.gov.bd | 1 + 2 hovers / 4 | Home task "Pay tax" → guide → Start | 2 / 2 |
| J7 | Find a field office (A, B) | About Us › Field Office → long tables | 1 + 1 hover / 3 | Nav "Offices & contact" → filter | 1 / 2 (Menu + link) |
| J8 | File a GRS complaint (G) | Homepage GRS block → grs.gov.bd | 1 / 1 | Footer "All help and complaints" → Help → complaints guide → Start | 3 / 3 |

**Reading the table honestly [INFERENCE].**
- On desktop, the redesign adds one click for J1–J3 and J6. It does so on purpose: the guide page shows prerequisites and names the destination domain before the user leaves. On mobile it saves two taps and removes the hidden-submenu problem.
- J4 is the largest gain: from paging through up to 19 lists to one search.
- J8 is **worse** in clicks (1 → 3). The live homepage puts GRS one click away. The redesign trades that for explanation; the testing plan checks whether that trade is acceptable. Mitigation option: a direct "Make a complaint" link in the footer.
- Fewer clicks does not mean success. Success also depends on choosing the right path first time, which only user research can show **[PENDING]**.

---

## 8. Content and language strategy [PROPOSAL]
- **Bangla first.** `/` goes to `/bn` unless the browser prefers English. Every page has both languages. When a record exists in only one language, it shows in that language with a "Bangla only" or "English only" tag and the correct `lang` attribute, rather than a missing title.
- **The language switch keeps the path and query.** This retains the live site's strength (§3.5) and extends it to filters and search terms.
- **Dates** are shown as "৮ ডিসেম্বর ২০২৬" / "8 Dec 2026", from ISO values. Digits are Bangla in Bangla mode, and search accepts either digit set.
- **Search synonyms:** vat/ভ্যাট/মূসক, tin/টিআইএন, return/রিটার্ন, sro/এসআরও/প্রজ্ঞাপন, customs/শুল্ক, paripatra/circular, baggage/luggage, challan/চালান.
- **Service copy** uses only facts in `research/verified-service-facts.md`, each with its source on the page. Where nothing was verified (e.g. customs prerequisites), the page says so.
- **Every handoff** reads "Start on ‹domain›", shows the domain in monospace, and warns: enter passwords or OTPs there, never here.

---

## 9. Wireframes and layout options
Files: `docs/wireframes/` (low-fidelity and mid-fidelity, desktop 1440 and mobile 390).

| Screen | Option A | Option B | Chosen, and why |
|---|---|---|---|
| **Homepage** | **Task-first**: one question ("What do you want to do?"), search, 6 numbered top tasks, then notices with a professional sidebar | **Audience-first** (IRD-style): four doors (individual, business, trader, professional), each opening its own task list; notices below | **A.** Segment boundaries blur (a salaried person may also run a shop), and Option B adds a step before every task. Test with users **[PENDING]** |
| **Service journey (VAT registration)** | **Single guide page**: handoff box at top, checklist, steps, help sidebar | **Step-by-step wizard**: one question per screen ("Do you already have a User ID?" → …) ending in the handoff | **A.** It is printable, can be scanned in one view, and doesn't imply the concept is processing anything. Option B is kept as an idea for an eligibility checker |

---

## 10. Design direction and system [PROPOSAL]
Tokens: `src/styles/tokens.css`, `visual.css`, `system.css`. Components: `src/components/`.

### 10.1 The idea: flag as interface
The Bangladesh flag is a green field with a red disc. The redesign uses it as a layout rule on every screen, not as decoration:
- **Field:** flag green carries the hero, page heads and footer. Content sits on a cool neutral.
- **Disc:** one red circle per screen. On the home page it is the sun behind the port in the hero illustration, and the 333 income-tax helpline sits beside it; on inner pages it is a disc that drifts as you scroll, or a circular photo ringed in red.
- **No warm whites and no gold.** Every neutral is cool (a green-grey), and the earlier gold accent is gone. The old gold tokens now alias to flag red so nothing resolves to a warm colour.

This replaces the first build's “gazette” look, which was tidy but generic: text-only, little depth and no idea that carried across screens.

### 10.2 Colour
| Token | Value | Use |
|---|---|---|
| Green 700 | `#006A4E` | Field, actions, identity (the flag green) |
| Green 100 / 050 | `#D4EBE2` / `#EAF5F0` | Tints, selected states |
| Red 500 | `#E0243B` | The disc, primary buttons, rules (white on it is 4.6:1) |
| Paper | `#F4F8F6` | Page background (cool, not cream) |
| Ink 900 / 700 | `#16201B` / `#3B4741` | Text |
| Line | `#DAE4DF` | Rules and card edges |
| Focus ring | `#0B57D0` on light, white on green | 3 px, always visible |

All text pairs were checked at 4.5:1 or better by axe on every template; large display type is far above that.

### 10.3 Type
- **Bricolage Grotesque** for display and headings: a confident grotesque with real character at large sizes.
- **Noto Sans** and **Noto Sans Bengali** for reading text, so Bangla conjuncts keep their shape. 17 px base, 1.7 line height.
- **IBM Plex Mono** for domains, reference numbers and hotlines, so a domain always reads as a domain.
- All fonts are self-hosted.

### 10.3a Corners, depth and illustration
- **Three radii, used everywhere:** 8 px for inputs and buttons, 14 px for cards, 22 px for feature panels (the subject card, the e-Return banner, the notices panel).
- **One light source.** Cards lift with a fine 1 px border and a faint shadow that falls down and slightly out (`--sh-card`); feature panels and the selected subject use a deeper version (`--sh-lift`). Dense lists, registers and tables stay flat, with hairline dividers.
- **Illustration where it helps, one subject per place.** Each audience tab has its own set of task illustrations on mint tiles. A service guide with a “What you need before you start” checklist shows the illustration for that service beside the checklist (on a phone it follows the list, so the heading, the key facts and the action come first). The hero artwork is used once; the e-Return banner, the “Help by phone” card and the task tiles each have their own drawing.
- **The e-Return banner** places its artwork flush to the panel's right edge and fades it into the mint field over its left quarter, so it reads as one surface rather than a picture beside text.

### 10.4 Layout
1920 px is the design reference, with a 1680 px content column and gutters up to 56 px. Below 1100 px the hero stacks with the illustration below the search, and cards fall to one column. The scale is a 4 px base (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).

### 10.5 Components
- **Navigation:** sticky header with a Bangla/English toggle that condenses on scroll, nav with a gliding highlight, mobile menu, breadcrumbs, command palette.
- **Home:** illustrated hero with search, “Popular” chips and the 333 helpline; a “Latest notices” band (three newest public notices); the “Find your task” finder, with six audience tabs and an illustration on every task; a band of eight official portals with their domains; “Browse by subject”, a raised feature card that changes as a subject is chosen, beside a list of subject cards; a “Latest notices” panel with a dated timeline, a help-by-phone card and a site-at-a-glance strip; and an e-Return banner.
- **Content:** register row (date, title, meta, file button), document “memo” header, service checklist, numbered steps, callouts for caution, urgent and external.
- **Search and filters:** search form, filter panel whose state lives in the URL (shareable; Back works).
- **Hand-off:** a box that names the destination in monospace and warns users to enter passwords and OTPs there, never here.

### 10.6 Rules
- 44 px targets where there is room; never under 24 px.
- Visible focus everywhere; focus moves to the page `h1` on navigation.
- Every animation has a reduced-motion equivalent (§11).
- Prints cleanly.

---

## 11. Interaction and motion [PROPOSAL]

Motion is used to orient, confirm or show structure. Each effect has a defined fallback.

| Effect | Tool | Trigger | What it does | With reduced motion |
|---|---|---|---|---|
| Hero entrance | GSAP timeline | Page load | Headline words lift out of masks; search, chips and disc follow | Final state, no movement |
| Scroll rule and parallax | GSAP ScrollTrigger | Scroll | A red rule draws under each heading; photos drift within their frames; the page-head disc drifts | None |
| Subject browser | Motion | Click, tap or arrow keys | Choosing a subject swaps the feature card: photo cross-fades, title and link change. Only the feature card is a link | Instant swap |
| Audience tabs | Motion | Click, arrow keys | One pill slides between tabs; task cards cross-fade in a 50 ms stagger | Instant |
| Nav highlight | Motion spring | Hover, focus | A single highlight glides between menu items | Instant |
| Command palette | Motion | Ctrl/⌘ K, “/” | Opens with a spring; arrows move, Enter opens, Esc closes; shows top tasks when empty, results as you type | Instant |
| Route change | Motion clip-path | Navigation | A green disc closes and opens (750 ms) between pages | None |
| Header | CSS + spring | Scroll | Header condenses after 140 px; a red bar tracks reading position | Bar is static |

**Performance:** there is no 3D scene or WebGL. The main bundle is 287 kB gzipped and the stylesheet 16.7 kB; the hero illustration is a single 1962 px WebP. Entrance and scroll effects change only opacity and transform.

**Component references.** The patterns below were studied and rewritten in this site's own markup and CSS; no third-party visual style was copied.
- 21st.dev: [Command Palette](https://21st.dev/@rafa-porto/components/command-palette), [Animated Tabs](https://21st.dev/@educalvolpz/components/animated-tabs)
- Watermelon animate-ui (MIT): gliding highlight and spring scroll-progress patterns
- Libraries: GSAP with ScrollTrigger, Motion
- Uiverse.io returned HTTP 403 to automated requests, so its licence could not be read and nothing was taken from it.

![Command palette open on the desktop home page](screens/v5-palette-1920.jpg)

---

## 12. Before and after

All “before” images are the live site captured on 8 Dec 2026. All “after” images are the final build.

### 12.1 Home page, desktop
| Before: nbr.gov.bd | After |
|---|---|
| ![Live home page, 1440 px](screens/before-home-1440.png) | ![Redesigned home page, 1920 px](screens/v5-home-1920.jpg) |

The live page opens on a banner graphic and a BIN search; nothing says what the site is for. The redesign opens on one question, “What do you need to do?”, with search, popular tasks and the helpline in view.

Full redesigned page, 1920 px:

![Redesigned home page, full length](screens/v5-home-1920-full.jpg)

### 12.2 Home page, mobile
| Before: nbr.gov.bd (390 px) | After (390 px) | After, Bangla (390 px) |
|---|---|---|
| ![Live home page, mobile](screens/before-home-390.png) | ![Redesigned home page, mobile](screens/v5-home-390.jpg) | ![Redesigned Bangla home page, mobile](screens/v5-home-bn-390.jpg) |

### 12.3 Navigation on mobile
| Before: 4 taps to e-Return | After: menu | After: search palette |
|---|---|---|
| ![Live mobile menu](screens/before-mobile-menu-eReturn-390.png) | ![Redesigned mobile menu](screens/v5-menu-390.jpg) | ![Redesigned mobile search](screens/v5-palette-390.jpg) |

### 12.4 Finding a document
| Before: VAT SROs, paged only | After: one register with filters |
|---|---|
| ![Live SRO register](screens/before-vat-sros-register-1440.png) | ![Redesigned document register](screens/v5-documents-1920.jpg) |

On mobile the same register becomes a single column with a filter panel:

![Redesigned register, mobile](screens/v5-documents-390.jpg)

### 12.5 A service, start to finish
The live site sends “e-Return” to a sign-in page with no guidance. The redesign first explains who it is for, what you need and the steps, then hands off to the named official system.

| Desktop | Mobile |
|---|---|
| ![e-Return guide, desktop](screens/v5-guide-e-return-1920.jpg) | ![e-Return guide, mobile](screens/v5-guide-e-return-390.jpg) |

### 12.6 More screens
| Screen | Desktop | Mobile |
|---|---|---|
| Category (VAT) | ![](screens/v5-category-vat-1920.jpg) | |
| Notices | ![](screens/v5-notices-1920.jpg) | ![](screens/v5-notices-390.jpg) |
| Online systems | ![](screens/v5-systems-1920.jpg) | |
| Contact and offices | ![](screens/v5-contact-1920.jpg) | ![](screens/v5-contact-390.jpg) |
| About NBR | ![](screens/v5-about-1920.jpg) | |
| Home, Bangla | ![](screens/v5-home-bn-1920.jpg) | |

Other “before” evidence: [keyboard focus](screens/before-keyboard-focus-1440.png), [“Coming Soon” page](screens/before-vat-appeal-coming-soon-1440.png), [mixed baggage register](screens/before-baggage-rules-1440.png), [404](screens/before-404-1440.png).

---

## 13. Why the redesign is better

Each row ties a finding in §3 to a change that can be seen and tested.

| Problem on nbr.gov.bd | What was done | Why it helps |
|---|---|---|
| No search (F5) | Hero search, plus a palette on every page (Ctrl/⌘ K or “/”) that shows top tasks when empty and the best matches as you type | The most common way people look for things now works; keyboard users reach it in one key |
| Tasks buried in hover menus; 4 taps on mobile (F6, F25) | A “Find your task” section with audience tabs (individual, business, importer, traveller, documents) and six top tasks on the home page | The first click is a task, not a department. Measured: 2 clicks or taps for the main journeys |
| Menu mirrors NBR's org chart (F7, F10) | Services grouped by what people do; staff orders moved to their own section | People who do not know which wing handles a task can still find it |
| Links leave the site without saying where (F2, F3, F8) | Every hand-off names the domain in monospace; a home-page band and an Online systems page list each official system with its domain and check date | Users know where they are going before they leave, and are told never to type passwords here |
| Archives can only be paged (F9) | One register per content type, filterable by type, wing, year and keyword, with a result count; filters live in the URL | A customs SRO takes two clicks instead of paging through 19 lists |
| Empty, placeholder and broken pages (F12, F13, F19) | Every route has real content or says plainly that the source has none; 319 of 320 old URLs redirect to the matching page | No dead ends |
| Hidden off-site link on every page (F1) | Not present | Removes a trust and security risk |
| Accessibility gaps (F20–F24) | `lang` on every page, distinct titles, visible focus, labelled controls, targets of at least 24 px, no horizontal scroll | 0 axe violations on 252 page checks (§15) |
| Mobile page ~8,000 px tall (F26) | Compact stacked layout, a short stacked hero, one-column cards | Less scrolling, and the primary actions stay within reach |
| Nothing says what is new | A “Latest notices” band with the three newest public notices under the hero | Fresh information is visible without opening a menu |
| Bangla and English feel unequal | Bangla first; every page in both languages; the switch keeps path and filters | Same quality either way |
| A generic look that says nothing | One idea, the flag, on every screen; real, credited photographs; purposeful motion | The site looks like a national service and is memorable, without pretending to be NBR |

**What this does not prove.** Fewer clicks and a cleaner audit are not the same as people succeeding. §17 lists the research still needed.

---

## 14. Testing plan

### 14.1 Automated and expert tests (run on the prototype, §15)
| Test | Method | Pass criterion |
|---|---|---|
| Responsive and accessibility | Playwright and axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on every template, both languages, at 360, 390, 768, 1024, 1440 and 1920 px | 0 violations; no horizontal overflow; no console errors; one `h1`; correct `html lang` |
| Target size | Every link, button and input measured | At least 24 px (inline text links excepted) |
| Keyboard | Tab through header, menu, filters, hand-off; Escape closes menu | Every control reachable, focus visible and named |
| 200% zoom | 1280 px viewport at 200% | No loss of content or function |
| Language switch mid-journey | Filtered register, guide, document, search, notices, offices | Same path and query kept; `html lang` updated |
| Back/forward | Apply filters, open a record, go Back | Filters and page restored |
| Click counts | Scripted journeys J1–J8 (§7) at 1440 and 390 px | Match the planned counts |
| Legacy redirects | Every captured nbr.gov.bd path typed on the prototype | Lands on a mapped route, not 404 |
| Links | Every hand-off URL is in the verified portal list | 100% |
| Interaction | Palette open/close/keys, tabs and arrow keys, nav highlight, sticky header, progress bar | All pass |

### 14.2 Usability testing with people [PENDING]
Use `docs/research/usability-test-script.md`: 6–8 participants across segments A, B, D and E, half in Bangla, at least two on mobile and one screen-reader user. Measures: first-click correctness, task success (reaching the right hand-off), time, and confidence about the destination domain. Compare against the live site with the same tasks.

### 14.3 Presentation narrative (for stakeholders)
1. **Problem:** a nationally important site that cannot be searched, hides its main tasks in menus and carries a hidden spam link on every page.
2. **Evidence:** 328 pages captured on one day, each with a file, screenshot and inventory row.
3. **Insight:** people come to *do* things that happen elsewhere. The site's job is to route them correctly and safely.
4. **Concept:** task-first home; one register per content type; named-domain hand-offs; Bangla first; one visual idea.
5. **Proof so far:** automated accessibility, responsive and journey results (§15).
6. **What we do not know yet:** whether people choose the right path, which needs the pending research.
7. **Ask:** run 8–10 interviews and 6–8 usability sessions before any build decision.

---

## 15. Verified results [TESTED]

Production build, 12 Dec 2026, `node tools/qa.mjs`. Raw data in `research/qa/`. **No usability testing with people has been done.**

### 15.1 Accessibility and responsiveness
| Check | Result | Live site, same check |
|---|---|---|
| axe-core WCAG 2.0/2.1/2.2 A+AA, 252 page checks (21 templates plus variants × 2 languages × 6 widths) | **0 violations** | Not run under axe; manual findings F20–F23 apply |
| Horizontal overflow, 360 to 1920 px | **0 of 252** | Overflow at 360, 390, 768 and 1024 (F24) |
| `html lang` matches language; one `h1` per page | **252 of 252** | `lang` missing on every page (F20) |
| Page titles | Distinct per page | Identical on every page (F21) |
| Targets of at least 24 px | **0** undersized | — |
| Keyboard, first 30 Tab stops, 1440 and 390 | **30/30 visible, 30/30 named**; skip link works; mobile menu opens with Enter, Escape closes and focus returns | `outline: none`; 5 of 15 unnamed (F22) |
| 200% zoom, 42 pages | **0** failures | — |
| Console errors | **0** | — |

### 15.2 Journeys: planned vs measured clicks
| # | Journey | Live site: desktop / mobile | Redesign planned | **Measured** 1440 / 390 |
|---|---|---|---|---|
| J1 | File income-tax return | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J2 | Get e-TIN | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J3 | Register for VAT (BIN) | 1 + 2 hovers / 4 (lands on vat.gov.bd root) | 2 / 2 | **2 / 2** |
| J4 | Find customs SRO 253 | 2 + 2 hovers + paging / 5 + paging | 2 / 2 | **2 / 2** (search to file) |
| J5 | Baggage rules | 2 / 2 | 2 / 2 | **2 / 2** |
| J6 | Pay tax with A-Chalan | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J7 | Find a field office | 1 + 1 hover / 3 | 1 / 2 | **1 / 2** |
| J8 | File a GRS complaint | 1 / 1 | 3 / 3 | **3 / 3** (worse; see §7) |

All 16 scripted runs reached the expected official destination link without following it. The new motion and navigation added no steps.

### 15.3 Other verified behaviour
- **Language switch mid-journey:** 6/6 deep pages kept path and query and updated `html lang`.
- **Back/forward:** a register filtered by type and wing on page 2 → record → Back restored the same URL with both filters selected.
- **Old links:** 319 of 320 nbr.gov.bd URLs captured resolve when typed on the prototype. The remaining one was also a 404 on the live site.
- **External links:** 256 unique; 237 are official service destinations that nbr.gov.bd itself links to; the other 19 are photo-licence and component-credit links on the About-this-concept page.
- **Portal reachability (8 Dec 2026, one automated check per host):** 19 of 29 portals loaded; 2 had incomplete certificate chains; 2 returned HTTP 522; 2 had no DNS record from the test location; 4 portals on 3 hosts did not respond, possibly because they limit access from outside Bangladesh **[INFERENCE]**. The prototype shows each status on the Online systems page and warns on affected guides.
- **Defects found and fixed in the final pass:** an unnamed icon-only search button on mobile, a low-contrast keyboard hint, breadcrumb and notice links under 24 px, filter radios not pinned to 24 px. The test harness now waits for entrance animations to finish (axe reads mid-fade colours otherwise) and for layout to settle; three one-off “small input” flags on the register page could not be reproduced in 12 reloads.

### 15.4 Screen inventory
`docs/screen-inventory.csv` has 796 rows: 328 captured URLs, 259 external hosts, 41 document-register summaries, 13 interaction states and 155 discovered links that were not opened. Every row has a redesign route or an explicit disposition (merged, hand-off, retired, duplicate), so none is left unmapped.

### 15.5 Cost
- JavaScript: 287 kB gzipped main bundle, no separate 3D chunk. CSS: 16.7 kB gzipped.
- The home page downloads one hero photo of about 50–200 kB depending on screen width. Photos declare their size, so the layout does not shift.

---

## 16. Photography and credits

All photographs are real, from Wikimedia Commons, cropped and resized by `tools/photos.py`. Cropped versions keep the original licence. Every photo carries a visible credit, and the full list with licence and source links is at `/about-this-concept#photo-credits`.

| Photo | Author | Licence | Used on |
|---|---|---|---|
| [Motijheel Commercial Area](https://commons.wikimedia.org/wiki/File:Motijheel_Commercial_Area_1.png) (2024) | Bikrampur | CC0 | Home hero |
| [Dhaka](https://commons.wikimedia.org/wiki/File:Dhaka_(31939069165).jpg) (2016) | ASaber91 | CC BY 2.0 | Income tax |
| [Dhaka New Market](https://commons.wikimedia.org/wiki/File:DHAKA_NEW_MARKET.jpg) (2019) | Fxxabir | CC BY-SA 4.0 | VAT |
| [Containers, Port of Chittagong](https://commons.wikimedia.org/wiki/File:Stacking_Intermodal_container_in_Port_of_Chittagong_(13).jpg) (2015) | Moheen Reeyad | CC BY-SA 4.0 | Customs |
| [Straddle carrier, Port of Chittagong](https://commons.wikimedia.org/wiki/File:Straddle_carrier_from_Port_of_Chittagong_(05).JPG) (2015) | Moheen Reeyad | CC BY-SA 4.0 | Online systems |
| [Shahjalal Airport Terminal 2](https://commons.wikimedia.org/wiki/File:Hazrat_Shahjalal_International_Airport,_Dhaka_02.jpg) (2024) | Tarunsamanta | CC BY-SA 4.0 | Travel and baggage |
| [National Board of Revenue Bhaban](https://commons.wikimedia.org/wiki/File:National_Board_of_Revenue_Bhaban.jpg) (2021) | Dead.rabbit | CC BY-SA 4.0 | Home hero disc, About NBR, Help |
| [Typing on a laptop](https://commons.wikimedia.org/wiki/File:Typing_on_a_laptop_(Unsplash).jpg) (2015) | Simon Hattinga Verschure | CC0 | e-Return band |
| [Hands typing on a laptop](https://commons.wikimedia.org/wiki/File:Hands_typing_on_a_laptop_during_work_hours_in_a_modern_office_setting.jpg) (2026) | Shixart1985 | CC BY 2.0 | Paying tax and duty |

**Rules applied:**
- Alt text is written in both languages and describes what is shown; card images are decorative (`alt=""`) because the card title says the same thing.
- No NBR logo and no photos of ministers or officials. The building photo is cropped to the gate sign, leaving out street-level campaign posters. The Motijheel crop removes a video-channel watermark.
- Text over photos sits under a 90–96% dark-green shade (white on it is 15.9:1); credits sit on an 80% black chip.

### Data fix found during the build
92 notices on nbr.gov.bd have an English title that is only a number (for example “2026/115”). The redesign drops a number-only English title and shows the Bangla title with a “Bangla only” tag.

---

## 17. Limits and next steps

- **No user research yet.** Everything about behaviour, satisfaction or trust is **[PENDING]**. The instruments are written (`docs/research/`).
- **A sample of the archives.** Registers hold the first page of each live archive (e.g. VAT SROs: 17 pages). The prototype labels this.
- **Logged-in portals were not entered.** The redesign stops at the hand-off.
- **J8 is worse in clicks (1 → 3).** The trade for explanation should be tested; a direct “Make a complaint” link in the footer is a fallback.
- **Reachability checks are single automated requests.** A failure means “did not respond at that moment”.
- **Not tested on physical devices or with a screen reader.** Mobile results come from a browser at phone sizes.

**Recommended next steps:** run the 8–10 interviews and 6–8 usability sessions; test the J8 trade-off; confirm the Bangla copy with a native-speaking editor and NBR subject-matter staff; add analytics-based baselines before any build.
