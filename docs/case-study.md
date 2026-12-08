# National Board of Revenue website — an independent UX redesign concept

> **Status: independent concept.** This is not commissioned, endorsed or approved by the National Board of Revenue (NBR) or the Government of Bangladesh. The prototype collects no credentials, payments, tax IDs or taxpayer records. Every transactional task hands off to the official system it names.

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
10. [Design system](#10-design-system)
11. [Testing plan and presentation narrative](#11-testing-plan-and-presentation-narrative)
12. [Verified results](#12-verified-results)
13. [Visual revision: photography and motion (Dec 2026)](#13-visual-revision-photography-and-motion-dec-2026)
14. [Design system v3: the dashboard layout and the Figma importer (Dec 2026)](#14-design-system-v3-the-dashboard-layout-and-the-figma-importer-dec-2026)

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

## 10. Design system [PROPOSAL]
Tokens: `src/styles/tokens.css`. Components: `src/components/`.

- **Character:** civic and documentary, like a well-set government gazette. No gradients, hero photographs, stock imagery or tile grids. *(Revised at the owner's request: §13 adds real, credited photographs, card depth and restrained motion. The IA, copy, handoff pattern and the rules above stay the same.)* *(Revised again on 9 Dec 2026: §14 replaces the colour and type tokens below with design system v3, which follows the owner's dashboard mockup. The tokens in this table are kept as a record of the first build.)*
- **Colour** (from the national flag, used sparingly):

  | Token | Value | Use |
  |---|---|---|
  | Green 700 | `#006A4E` | Action and identity |
  | Red 700 | `#A4161A` | Urgent states only |
  | Blue 700 | `#1D4E89` | Reserved for external handoffs, so "leaving this site" always looks the same |
  | Ink | `#16201B` on paper `#FBFAF5` | Text and background |
  | Focus ring | `#0B57D0` | 3 px |

- **Type:**
  - Noto Serif Bengali for headings; Noto Sans Bengali and Noto Sans for text; IBM Plex Mono for domains, reference numbers and hotlines. All self-hosted.
  - 17 px base and 1.7 line height, because Bangla conjuncts need vertical room.
- **Components:**
  - Navigation: concept bar, header with language switch, primary nav, mobile disclosure menu, breadcrumbs, pager.
  - Content: register row (date · title · meta · file button), document "memo" header, service checklist, numbered steps (Bangla numerals in Bangla), callouts (caution, urgent, external).
  - Search and filters: search form, filter panel with chips.
  - External links: handoff box and external link with domain.
- **Interaction rules:**
  - 44 px minimum targets; visible focus everywhere.
  - Focus moves to the h1 on navigation; filters live in the URL.
  - `prefers-reduced-motion` respected; prints cleanly.

---

## 11. Testing plan and presentation narrative

### 11.1 Automated and expert tests (run on the prototype — see §12)
| Test | Method | Pass criterion |
|---|---|---|
| Responsive | Playwright at 360/390/768/1024/1440 across all templates | No horizontal overflow; no console errors |
| Accessibility | axe-core (WCAG 2.0/2.1/2.2 A+AA rules) on every template, both languages | 0 violations |
| Keyboard | Tab through header, menu, filters, handoff; Escape closes menu | Every control reachable, focus visible, logical order |
| 200% zoom | 1280 px viewport at 200% (≈640 CSS px) | No loss of content or function; no horizontal scroll |
| Language switch mid-journey | Switch on a filtered register, a service guide, a document and a search page | Same path, query and filters kept; `html lang` updated |
| Back/forward | Apply filters, open a record, press Back | Filters and page restored |
| Click counts | Scripted journeys J1–J8 from §7 | Match the planned counts |
| Legacy redirects | Every captured nbr.gov.bd path typed on the prototype | Lands on its mapped route, not 404 |
| Links | Every handoff URL is in the verified portal list | 100% |

### 11.2 Usability testing with people [PENDING]
Use `docs/research/usability-test-script.md`: 6–8 participants across segments A, B, D and E, half in Bangla, at least two on mobile and one screen-reader user. Measures: first-click correctness, task success (reaching the right handoff), time, and confidence about the destination domain. Compare against the live site using the same tasks.

### 11.3 Presentation narrative (for stakeholders)
1. **Problem:** a nationally important site that cannot be searched, hides its main tasks in menus, and carries a hidden spam link on every page.
2. **Evidence:** 328 pages captured on one day, with files, screenshots and an inventory row for each.
3. **Insight:** people come to *do* things that happen elsewhere. The site's job is to route them correctly and safely.
4. **Concept:** task-first home; one register per content type; named-domain handoffs; Bangla-first.
5. **Proof so far:** automated accessibility and responsive results (§12), with planned and measured click counts side by side.
6. **What we don't know yet:** whether people choose the right path, which needs the pending research.
7. **Ask:** run the 8–10 interviews and 6–8 usability sessions before any build decision.

---

## 12. Verified results

All results are **[TESTED]** with automated or scripted checks on the production build, run 8 Dec 2026. Full detail: `docs/qa-report.md`; raw data: `research/qa/`. **No usability testing with people has been done.**

> **Test-run note.** The complete result set comes from the build made just before one last data fix. That fix stopped 5 field offices showing "N/A" as a website link and marked office names (all published in English on nbr.gov.bd) with `lang="en"`. A full rerun on the final build passed its first 58 checks with no failures, then was stopped by the system for low memory. Rerun `node tools/qa.mjs` to confirm the final build end to end. After that, a visual review of the 390 px screenshots found two problems the automated checks had missed: the mobile header squeezed "Menu" and "বাংলা" until they wrapped, and the handoff text said "1 things". Both were fixed. `tools/check-header.mjs` verified the fix on the final build: 8 checks, at 320/360/390/768 px in both languages, with no wrapped header controls and no overflow.

### 12.1 Accessibility and responsiveness
| Check | Result | Live site, same check |
|---|---|---|
| axe-core WCAG 2.0/2.1/2.2 A+AA rules, 21 templates × 2 languages × 5 widths (210 page checks) | **0 violations** | Not run under axe on the live site. Manual findings F20–F23 apply |
| Horizontal overflow at 360/390/768/1024/1440 | **0 of 210** | Overflow at 360, 390, 768 and 1024 (F24) |
| `html lang` matches language | **210 of 210** | Missing on every page (F20) |
| Page titles | Distinct per page (the only repeats are one register with two filters) | Identical on every page (F21) |
| Focus visible, first 30 Tab stops, 1440 and 390 | **30/30 visible, 30/30 named** at both widths | `outline: none`; 5 of 15 unnamed (F22) |
| Mobile menu by keyboard | Opens with Enter, `aria-expanded` true, Escape closes, focus returns | Hover-only third level on desktop (F25) |
| 200% zoom (42 pages) | **0** overflow, **0** clipped, navigation reachable | — |
| Targets ≥ 24 px (WCAG 2.5.8) | **0** undersized | — |

### 12.2 Journeys: planned vs measured clicks
| # | Journey | Live site: desktop / mobile | Redesign planned | **Measured** 1440 / 390 |
|---|---|---|---|---|
| J1 | File income-tax return | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J2 | Get e-TIN | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J3 | Register for VAT (BIN) | 1 + 2 hovers / 4 (lands on vat.gov.bd root) | 2 / 2 | **2 / 2** |
| J4 | Find customs SRO 253 | 2 + 2 hovers + paging / 5 + paging | 2 / 2 | **2 / 2** (search → file) |
| J5 | Baggage rules | 2 / 2 | 2 / 2 | **2 / 2** |
| J6 | Pay tax with A-Chalan | 1 + 2 hovers / 4 | 2 / 2 | **2 / 2** |
| J7 | Find a field office | 1 + 1 hover / 3 | 1 / 2 | **1 / 2** |
| J8 | File a GRS complaint | 1 / 1 | 3 / 3 | **3 / 3** (worse; see §7) |

All 16 scripted runs reached the expected official destination link without following it.

### 12.3 Other verified behaviour
- **Language switch mid-journey:** 6/6 deep pages (a filtered register on page 2, a service guide, a document, a Bangla search, a filtered notice list and an office filter) kept the same path and query and updated `html lang`.
- **Back/forward:** a register filtered by type and wing on page 2 → record → Back returned the same URL with both filters still selected.
- **Old links:** 319 of the 320 nbr.gov.bd URLs opened during the capture resolve when typed on the prototype, including the live site's malformed links. The remaining one was also a 404 on the live site.
- **External links:** 237 unique off-site links; all go to a portal or office address that nbr.gov.bd itself links to. They open in the same tab with their domain shown.
- **Portal reachability (8 Dec 2026, one automated check per host):**
  - 19 of 29 portals loaded.
  - 2 sent an incomplete certificate chain but loaded once that was relaxed (ticket.etaxnbr.gov.bd, etds.gov.bd).
  - 2 returned HTTP 522 (tcc.nbr.gov.bd, vc.nbr.gov.bd).
  - 2 had no DNS record from the test location (nbrelearning.gov.bd, forms.mygov.bd; both linked from the NBR homepage).
  - 4 portals on 3 hosts did not respond (bangladeshcustoms.gov.bd, which hosts both the customs site and the tariff page; ibas.finance.gov.bd; nsd.finance.gov.bd), possibly because they limit access from outside Bangladesh **[INFERENCE]**.
  - The prototype shows each status on the Online systems page and warns on the affected service guides.

### 12.4 Screen inventory, by the numbers
`docs/screen-inventory.csv` has 796 rows:
- 328 captured URLs: 320 on nbr.gov.bd (303 HTTP 200, 17 soft-duplicate trap URLs) and 8 captured external pages.
- 259 external hosts linked from nbr.gov.bd: 157 loaded on the automated check.
- 41 document-register summaries.
- 13 interaction states.
- 155 discovered links that were not opened.

Every row has a redesign route or an explicit disposition (merged, handoff, retired, dropped as a duplicate, or not carried over), so none is left unmapped.

### 12.5 What these results do not show
They do not show that people find the right path, understand the handoff, or trust the domain names. That needs the research in §5.2 and §11.2, which is **[PENDING]**.

---

## 13. Visual revision: photography and motion (Dec 2026)

**Why.** The project owner reviewed the first build and found that it "looks AI-generated": flat, text-only and generic. The goal stayed the same: a task-first, bilingual, accessible concept that hands people over to the right official system. This revision changes only the look and feel. The IA (§6), journeys (§7), copy (§8), handoff pattern and the "not official" labelling are unchanged. §10's original "no hero photographs" rule has been replaced by the rules below. **[PROPOSAL]**

### 13.1 Method
- **Direction:** from the UI/UX Pro Max design-system search for "government public service tax authority civic trust". It recommended:
  - high contrast and accessible type;
  - clear focus rings and skip links;
  - a staggered list entrance (300–450 ms);
  - avoiding "ornate design, low contrast, motion effects, AI purple/pink gradients".

  The project's flag-green palette and Noto type were kept, not replaced by the generic navy/Atkinson suggestion.
- **References (21st.dev):**
  - [Facts Hero](https://21st.dev/@sajad/components/facts-hero): a hero photo with an "at a glance" card and rolling numbers.
  - [Alternating Rows With Stats](https://21st.dev/@olewandowski1/components/features-2): a photo-plus-text band.

  Their structure and behaviour were adapted to the project's own tokens; no Tailwind or shadcn styling was copied.
- **Motion:** uses the `motion` library (the current name of Framer Motion), with one shared vocabulary in `src/components/Motion.tsx`:
  - deceleration easing `[0.22, 1, 0.36, 1]`, 180 / 450 / 700 ms;
  - movements of 8–28 px;
  - opacity and transform only, no layout animation.

### 13.2 What changed
| Area | Before | After |
|---|---|---|
| Homepage start | White band: heading and search | Full-width photo of Motijheel, Dhaka under a 90–96% dark-green shade. Headline, lede and search rise in (load-in, once). Gold search button. "Try" examples as chips. An "at a glance" card with **real counts from the site's own data**: 24 service guides, 29 official systems, 719 documents (sample), 124 field offices, plus the 333 helpline. Each count rolls up once when it scrolls into view. |
| Most needed | Ruled numbered list | Six cards with a task icon, a 50 ms staggered entrance and a hover lift |
| By subject | Text list with a left rule | Photo cards: income tax (Dhaka offices), VAT (New Market), customs (Chittagong port), travel (Shahjalal airport). Payments and help use an icon panel, because no real, relevant photo was found. |
| Official systems note | Blue bordered box | Navy band with a port photograph |
| Category pages, About NBR | Text heading | Heading with a credited photo (About: the NBR building's gate, Segunbagicha) |
| Header, footer | 3 px green rule | Green rule with a short flag-red segment. The nav underline grows on hover and marks the current section. |
| Page change | Instant | 280 ms fade-up of the new page. Filter and paging changes do not replay it. |
| Mobile menu | Instant | 180 ms fade/slide; it closes faster than it opens |

### 13.3 Photographs: sources and rules
All are real photographs from Wikimedia Commons, cropped and resized to WebP by `tools/photos.py`. The cropped versions keep the original licence.

| Photo | Author | Licence | Used on |
|---|---|---|---|
| [Motijheel Commercial Area](https://commons.wikimedia.org/wiki/File:Motijheel_Commercial_Area_1.png) (2024) | Bikrampur | CC0 | Homepage hero |
| [Dhaka](https://commons.wikimedia.org/wiki/File:Dhaka_(31939069165).jpg) (2016) | ASaber91 | CC BY 2.0 | Income tax |
| [Dhaka New Market](https://commons.wikimedia.org/wiki/File:DHAKA_NEW_MARKET.jpg) (2019) | Fxxabir | CC BY-SA 4.0 | VAT |
| [Containers, Port of Chittagong](https://commons.wikimedia.org/wiki/File:Stacking_Intermodal_container_in_Port_of_Chittagong_(13).jpg) (2015) | Moheen Reeyad | CC BY-SA 4.0 | Customs |
| [Straddle carrier, Port of Chittagong](https://commons.wikimedia.org/wiki/File:Straddle_carrier_from_Port_of_Chittagong_(05).JPG) (2015) | Moheen Reeyad | CC BY-SA 4.0 | Official-systems band |
| [Shahjalal Airport Terminal 2](https://commons.wikimedia.org/wiki/File:Hazrat_Shahjalal_International_Airport,_Dhaka_02.jpg) (2024) | Tarunsamanta | CC BY-SA 4.0 | Travel and baggage |
| [National Board of Revenue Bhaban](https://commons.wikimedia.org/wiki/File:National_Board_of_Revenue_Bhaban.jpg) (2021) | Dead.rabbit | CC BY-SA 4.0 | About NBR |

**Rules applied:**
- **Credits:** every photo carries a visible credit (place, author, licence). The full list, with licence and source links, is at `/about-this-concept#photo-credits`.
- **Alt text:** written in both languages and describes what is shown. The subject-card images are decorative (`alt=""`), because the card title says the same thing.
- **Excluded content:**
  - No AI-generated images and no NBR logo.
  - No photos of ministers or officials. Commons has many Income Tax Fair and VAT Day photos, but they show identifiable politicians, so they were left out.
  - The NBR building photo is cropped to the building and gate sign, leaving out the street-level campaign posters.
  - The Motijheel crop removes a video-channel watermark.
- **Weight:**
  - The hero image is 49 / 119 / 193 kB at 720 / 1280 / 1920 px wide, picked with `srcset` and loaded eagerly with high priority. Every other photo is lazy-loaded and 18–170 kB.
  - Width and height are declared, so photos do not shift the layout.

### 13.4 Accessibility and motion rules
- **Contrast over photos:** text over a photo sits under a dark-green shade of 90–96% (a flat 90% on mobile). White on the shade colour `#04281B` is 15.9:1, and about 11.9:1 even if the pixel behind is pure white. Photo credits sit on an 80% black chip. axe cannot measure contrast over images, so this was worked out by hand.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, every entrance, count-up, page-change and menu animation is turned off, and the content renders in its final state (`REDUCE=1 node tools/visual-shots.mjs`). Motion's own setting would still fade opacity, so `Reveal` renders a plain element instead.
- **Counters:** each count-up keeps its final value in a visually hidden span for screen readers; the moving digits are `aria-hidden`.
- **No dependence on animation:**
  - Nothing waits for an animation before it works.
  - Reveals run once and use transform and opacity only.
  - The page fade does not replay when filters or the page number change.
  - Focus still moves to the new page's `h1`.
- **Focus on dark surfaces:** the focus ring switches to gold (`#FFD27A`) in the hero and the navy band, where the standard blue ring would have too little contrast.

### 13.5 Verified results after the revision [TESTED]
Production build, 9 Dec 2026, `node tools/qa.mjs`. Full detail: `docs/qa-report.md`.

| Check | Result |
|---|---|
| axe-core WCAG 2.0/2.1/2.2 A+AA, 210 page checks (21 templates × 2 languages × 5 widths) | **0 violations**, 0 horizontal overflow, 0 console errors |
| Targets ≥ 24 px | **0 undersized**, after one fix: the first rerun found the photo-credit "source" link was 12 px high |
| Keyboard, 30 Tab stops at 1440 and 390 | 30/30 visible focus and named; mobile menu opens with Enter and closes with Escape, and focus returns to the button |
| 200% zoom, 42 pages | 0 overflow, 0 clipped |
| Language switch / Back-forward | 6/6 / pass |
| Journeys J1–J8 | **16/16, same click counts as §12.2**. The new visuals added no steps. |
| Old nbr.gov.bd links | 319/320 |
| External links | 247 unique: 237 service links (all verified official destinations) and 10 photo-licence attribution links |

**Cost:**
- The JavaScript bundle grew from 939 kB (190 kB gzipped) to 1,073 kB (240 kB gzipped). Loading Motion through `LazyMotion`, and code-splitting the registers, would win this back.
- The homepage now downloads one hero photo of 49–193 kB, depending on screen width.

**Before/after screens:** `docs/screens/after-*.png`, regenerated for this revision. The new ones are `after-category-vat-1440.png` and `after-about-1440.png`.

**Still not shown:** whether people find the photos helpful or distracting, or trust the site more because of them. That needs the usability research in §11.2, which is still **[PENDING]**.

---

## 14. Design system v3: the dashboard layout and the Figma importer (Dec 2026)

**Why.** The project owner supplied a designed screen, "National Revenue Service Dashboard". It shows a dark-green and gold government layout: a utility bar, a header with a seal, a horizontal nav with dropdowns, a photo hero with a large search, task cards, subject cards with photos, tabbed notices beside a statistics sidebar, a call-to-action band and a four-column footer. The brief was to rebuild the site in that style as real, coded components rather than pasted images, to apply the same system to every screen, and to make a Figma plugin that imports the whole site with proper type, auto layout and components. The goal is the same as before: a task-first, bilingual, accessible concept that hands people over to the right official system. The IA (§6), journeys (§7), copy rules (§8) and handoff pattern are unchanged. **[PROPOSAL]**

### 14.1 What was taken from the mockup, and what was not
Every element of the mockup was rebuilt in React and CSS. No part of the image is used on the site. Some things in the mockup could not be reproduced honestly, so they were replaced:

| In the mockup | On the site | Reason |
|---|---|---|
| Government seal / NBR logo | The concept mark (a round flag-coloured mark) | The site must not pass itself off as NBR |
| Utility bar with official contact details | "Concept" notice, plus About this concept, Help & Support and the language switch | The concept status must stay visible on every page |
| Revenue figures and growth percentages in the sidebar | Real counts from the site's own data (24 guides, 29 systems, 719 documents (sample), 124 offices) and the real hotlines (333, 16555, 09643 717171, 16139) | No invented analytics |
| Generic stock photos | Real, credited Wikimedia Commons photos (§14.4) | Real-data rule |
| Social links | NBR's own Facebook and YouTube pages, as linked from nbr.gov.bd | Real destinations only |
| User / login icon | Left out | The concept collects no credentials |
| "© NBR. All rights reserved." | Concept disclaimer and legal links | Not an official site |

### 14.2 Tokens and type
`src/styles/visual.css` (design system v3) defines:

| Token | Value | Use |
|---|---|---|
| green-990 / 950 / 900 | `#023124` / `#043E2D` / `#05553C` | Footer, hero, dark surfaces |
| green-800 / 700 / 500 | `#065D43` / `#076B47` / `#099963` | Actions, icon squares, links |
| green-100 / 050 | `#D6ECDF` / `#E9F5EB` | Tinted panels, stats card |
| gold-500 / 400 / 300 | `#EDBF3C` / `#F4CB57` / `#FFD87A` | Primary buttons, heading bars, focus on dark |
| paper / line | `#FAF8F4` / `#E3E8E4` | Page background, rules |
| radius-card | 14 px | Cards, search, CTA band |

- **Type:** Plus Jakarta Sans for English display and headings, falling back to Noto Sans Bengali for Bangla; Noto Sans and Noto Sans Bengali for text; IBM Plex Mono for numbers, domains and references. All self-hosted.
- **Components** (all in `src/components/` and `src/pages/`):
  - Utility bar, header, primary nav with three disclosure dropdowns (About NBR, Services, Laws & Policies), mobile menu.
  - Hero with photo, shade, gold bar and the large search; "Popular" chips.
  - Task card, subject card, section head with a gold bar under the heading.
  - Notice tabs (ARIA tabs: arrow keys, Home and End), notice row with a "View" file button.
  - Help-by-phone card, statistics card with count-up, "Know the number or document?" card.
  - CTA band, four-column footer, legal list.
  - Inner pages share a page-head band, breadcrumbs, card registers and filter panels in the same tokens.

### 14.3 Data fix found during the rebuild
92 notices on nbr.gov.bd have an English title that is only a number (for example "2026/115"). The notices list showed these numbers as titles. `src/data/index.ts` now drops a number-only English title, so the Bangla title is shown with a "Bangla only" tag. **[TESTED]**

### 14.4 New photographs
| Photo | Author | Licence | Used on |
|---|---|---|---|
| [National Board of Revenue Bhaban](https://commons.wikimedia.org/wiki/File:National_Board_of_Revenue_Bhaban.jpg) (2021), a second crop | Dead.rabbit | CC BY-SA 4.0 | Homepage hero (the existing crop also now illustrates the "Help, complaints" subject card) |
| [Typing on a laptop](https://commons.wikimedia.org/wiki/File:Typing_on_a_laptop_(Unsplash).jpg) (2015) | Simon Hattinga Verschure | CC0 | e-Return CTA band |
| [Hands typing on a laptop during work hours in a modern office setting](https://commons.wikimedia.org/wiki/File:Hands_typing_on_a_laptop_during_work_hours_in_a_modern_office_setting.jpg) (2026) | Shixart1985 | CC BY 2.0 | "Paying tax and duty" subject card |

The two laptop photos are generic stock-style images and are credited as such. They show no people's faces and no screens with real data. All credits are listed on `/about-this-concept#photo-credits`.

### 14.5 Verified results after v3 [TESTED]
Production build, 9 Dec 2026, `node tools/qa.mjs`. Full detail: `docs/qa-report.md`.

| Check | Result |
|---|---|
| axe-core WCAG 2.0/2.1/2.2 A+AA, 210 page checks (21 templates × 2 languages × 5 widths) | **0 violations**, 0 undersized targets, 0 horizontal overflow |
| Keyboard, 1440 and 390 | Every stop has visible focus. Dropdowns and the mobile menu close with Escape, and focus returns to the trigger. |
| 200% zoom, 42 pages | 0 failures |
| Language switch | 7/7 |
| Journeys J1–J8 | **16/16, same click counts as §12.2.** The new nav and dropdowns added no steps. |
| Old nbr.gov.bd links | 319/320 |
| External links | 249 unique, 237 verified official service destinations |

Three problems were found and fixed during this QA:
- Footer phone links were not underlined (axe `link-in-text-block`).
- Some sitemap and services headings were under 24 px high.
- The search input had no visible focus ring of its own.

**Cost:** the JavaScript bundle is 1,081 kB (241.6 kB gzipped) and the CSS is 62.6 kB (13.8 kB gzipped). Plus Jakarta Sans adds one variable font file.

**Screens:** `docs/screens/after-*.png` have been regenerated in v3. `after-service-guide-e-return-1440.png` is new.

### 14.6 Figma importer
`figma-plugin/` holds a development plugin ("NBR Redesign Concept — Design Importer"). It imports the built site into Figma as editable layers, not screenshots. It is a local tool: it is kept on the project owner's machine and is not in this repository or on the deployed site.

**Method:**
1. `figma-plugin/tools/capture.mjs` opens the built site in Playwright. It captures 21 templates × 2 widths (1440, 390) × 2 languages, so 84 screens.
2. For each element, an in-page extractor reads the computed layout and styles. It infers auto layout from them:
   - direction, gap, padding and alignment;
   - wrap for grids;
   - FILL, HUG or FIXED sizing;
   - absolute positioning for overlays.
3. It turns text into styled ranges, with Bangla runs set in Noto Sans Bengali, and pseudo-elements into real layers.
4. `build.py` packs the data and images into `ui.html`.
5. In Figma, `code.js` creates:
   - one page per width and language;
   - a "Components" page;
   - an "NBR tokens" colour-variable collection bound to fills;
   - named text styles.
6. Repeated parts become components: the first use is the main component, and later uses are instances with text and image overrides. Examples are the task card, subject card, notice row, stat, nav, footer and search form.

**Checks run** (Figma itself was not available here):

| Check | Result |
|---|---|
| Strict mock of the Figma Plugin API (`tools/dryrun.mjs`): fonts loaded before use, FILL/HUG/absolute rules, paints, ranges, image bytes | 84 screens, **no errors**. 17,276 auto-layout frames, 148 wrap layouts, 9,049 text layers (190 mixed-font), 69 components, 364 instances, 95 text styles, 30 variables |
| Auto-layout preview (`tools/preview.mjs`): the captured layout re-rendered with the same flex rules Figma uses, then compared with the real page height | 13 screens checked: 9 within 1%, all within 4% |

**Limits:**
- About 1,100 frames stay without auto layout. They are paragraphs that mix text with boxed inline links, plus the hero photo layer, which is absolute on purpose.
- Radial gradients are approximated, and CSS masks are not reproduced.
- The plugin has **not yet been run inside Figma** for this project. The checks above are a mock and a re-render, not Figma itself.

**To use it:**
1. In Figma desktop, go to Plugins → Development → Import plugin from manifest, and choose `figma-plugin/manifest.json`.
2. Run the plugin, tick the screens you want and press Import.

To rebuild after a site change, run `npm run build && node figma-plugin/tools/capture.mjs && python -I figma-plugin/tools/build.py`.

**Still not shown:** whether people find the dashboard layout easier or harder than the earlier versions. That needs the research in §11.2, which is still **[PENDING]**.
