# NBR redesign: coverage of the 172-screen audit

Checked 14 Dec 2026 against `NBR-Website-UX-Audit.md`. Source at commit b6d913a, built locally and driven in Chrome.

## Update, 14 Dec 2026: screens built

The gaps below were addressed after this check. All 172 old addresses now open a specific page on the concept (checked in Chrome: no 404, console error or sideways scroll). The tables that follow describe the site **before** that work and are kept as the record of what was missing.

What is still limited:

- Long registers hold only what was captured (for example 40 of about 700 SROs); each says where the full official list is.
- Gallery photos are linked, not embedded, because they may show officials.
- Officers' personal mobile numbers, personal email addresses and photographs are left out.
- Pages that are empty or "Coming Soon" on nbr.gov.bd show that plainly.
- BIN check, training form and survey send and store nothing; they hand off to the official system.

## Verdict (before the work)

**Not complete.** All 172 old addresses resolve without a 404, but resolving is not the same as having the screen.

| Status | Screens | Meaning |
|---|---:|---|
| Built | 27 | The content or task is in the concept |
| Partial | 26 | Built, but records or features are missing |
| Link only | 60 | Only a link to the official page |
| Missing | 50 | No content and no direct link |
| Broken | 9 | The old address lands on empty or wrong results |
| **Total** | **172** | |

The status is a judgment per screen. The redirect target and record counts behind it were measured.

The concept is a consolidated design, not a page-for-page rebuild: many link-only screens are a deliberate choice. Missing and Broken are the real gaps.

The existing `legacy` test in `tools/qa.mjs` only checks that an old address does not show Not Found, so it passes all the Broken rows.

## 1. Bugs (fix first)

1. **Service tiles 167–170** (NBR, VAT, Customs, Income tax) redirect to the Grievance page. Cause: the `^eservices/\d+` pattern in `src/data/routeMap.ts`, and the same four URLs in the grievance entry of `src/data/institution.ts`.
2. **081 Double taxation agreements** shows 0 results. The route uses `q=double taxation`; it should use `type=treaty` (43 records).
3. **080 Policy** and **092 Survey reports** show 0 results. The documents were never captured into the register.
4. **020 Airport customs** shows 3 unrelated publications.
5. **061 Administrative Acts** shows 24 other general Acts.
6. **A-Chalan guide**: the e-Payment troubleshooting link (`notices?q=e-Payment`) returns 0 results.
7. **Help page**: the "Fraud alert notices" link (`notices?q=Fraud`) returns 0 results. Two fraud releases exist, titled in Bangla only.
8. **Contact page ignores URL filters.** `?group=customs` (from the ASYCUDA guide) and `?q=` (from search results) show the unfiltered list.
9. **A-Chalan guide** says to see the help desk office order, but gives no link to it.

## 2. Missing screens

- **Projects, 14:** CMID team, grievance, proposal, procurement, documents, news (158–163); VAT Online procurement, documents, news (164–166); five overviews (153–157).
- **VAT guidance, 7:** strategy (038), compliance guide index (039) and five articles (040–044).
- **Transfers, 7:** Customs/VAT, Income tax, Board, ICT, CIC, Statistics, Other (109–115).
- **Media detail, 6:** three albums (022–024), three events (027–029).
- **Secondary RTI, 5:** 144–148.
- **Appeals and surcharge, 4:** 045–048.
- **Others:** A–Z index (003), old webmail (006), budget at a glance (083), grievance focal points (123), ICT rules (136), VAT public notices (171), VAT field office APA (172).

## 3. Missing features and interactive states

| Item in the audit | State in the concept |
|---|---|
| BIN lookup, 13-digit mode | Link to nbr.gov.bd only; no search box |
| eBIN 9-digit mode and data dates | Absent |
| Taxpayer survey, 10 steps | Absent |
| BIN no-match, validation and result views | Absent |
| VAT calculator (inclusive, exclusive, 1991 and 2012 modes) | Absent; linked |
| e-Return training form, CAPTCHA, error and confirmation states | Absent; linked |
| FAQ search and no-match state | Absent |
| Budget by year, tariff by chapter | Absent; linked |
| EFDMS directory with search and filters (audit P2, screen 099) | Absent; linked with a size warning |
| Organogram hierarchy, officer directory, honour board | Absent; linked |
| Photo and video galleries | Absent; linked |

## 4. Missing information from the original site

**Systems not listed anywhere:** PMIS, Database of Digital Services, Leave Management, eRequisition, User Management, Higher Court Case Management, TCC certificate and official-use pages, NBR web portal.

**Homepage files not in the concept:** Customs instruction report, source-tax call centre image, officer list update form, Audit Guideline 2025, Audit List 2023–2024, zero tax return press release, e-Return FAQ 2025, A-Chalan help desk order, e-Payment instructions. The audit selection XLSX and e-VAT audit list should be checked by hand.

**Register depth.** The registers hold only the first page of each archive. The largest gaps: Customs SROs (40 of about 740), VAT SROs (40 of about 660), tenders and news (20 each of about 930). Public notices run to about 1,000 or more each for the Customs and Others lists, and about 410 for Income tax and 250 for VAT.

**Business organisations:** 3 listed of about 30.

**Bangla and English:** 315 of 719 documents have no English title and 211 have no Bangla title. 172 of 301 notices have no Bangla title and 111 no English title. This comes from the source.

## 5. The audit's findings

| Finding | Handled? |
|---|---|
| Spam link in FAQ | Not copied. The concept still links to the official FAQ pages, so NBR must remove it |
| Calculator entry points | Yes, all go to the official calculator |
| Empty leadership profiles | No availability message; links to the empty pages |
| Appeals "Coming soon" | No explanation or contact route on the landing page |
| Competing RTI sections | Merged into one page |
| 404 gallery and privacy links | Redirected |
| "test" download record | Not found in the concept's records |
| Label mismatches (129, 136, 172) | Not resolved; official pages linked as they are |
| Image-only links without names | The concept's own links are a new build; accessibility QA was not re-run for this report |

## Not checked

- Mobile and tablet layout, keyboard and screen reader tests were not re-run.
- nbr.gov.bd was not re-visited. Original content comes from the audit and the 8 Dec capture.
- Record totals are estimates from the pager offsets in `research/extracted/archives.json`.
- The deployed site was not tested; the local build of the current source was.

## 6. All 172 screens


### 1. Home and navigation

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 001 | [NBR home](https://nbr.gov.bd/) | Partial | `/` | Redesigned home. No BIN/eBIN lookup, survey, leadership block or events |
| 002 | [Site map](https://nbr.gov.bd/site-map/eng) | Built | `/sitemap` | New site map |
| 003 | [A–Z index](https://nbr.gov.bd/az-index/eng) | Missing | `/sitemap` | Lands on the site map; no A–Z list |
| 004 | [All eServices](https://nbr.gov.bd/all-eservices/eng) | Partial | `/portals` | Online systems page; several staff and court systems absent (section 4) |
| 005 | [Business organizations](https://nbr.gov.bd/business-org/eng) | Partial | `/contact#business` | 3 organisations of about 30, plus link to full list |
| 006 | [Old webmail](https://nbr.gov.bd/old-webmail/eng) | Missing | `/about/staff-orders` | Recovery instructions and document absent; only the webmail link |
| 007 | [Privacy policy](https://nbr.gov.bd/privacy-policy/eng) | Link only | `/about/policies` | Policy text not reproduced |
| 008 | [Terms of use](https://nbr.gov.bd/terms-of-use/eng) | Link only | `/about/policies` | Policy text not reproduced |

### 2. Organization and contacts

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 009 | [About NBR](https://nbr.gov.bd/about-us/about-us/eng) | Built | `/about/mandate` | Mandate page (vision and mission; original About page was empty) |
| 010 | [Vision and mission](https://nbr.gov.bd/about-us/vision-mission/eng) | Built | `/about/mandate` | Mandate page (vision and mission; original About page was empty) |
| 011 | [Work distribution](https://nbr.gov.bd/about-us/work-distribution/eng) | Link only | `/about/structure` | Official page linked; its content is not in the concept |
| 012 | [Organogram](https://nbr.gov.bd/about-us/organogram/eng) | Link only | `/about/structure` | Official page linked; its content is not in the concept |
| 013 | [Minister’s profile](https://nbr.gov.bd/about-us/finance-minister-profile/eng) | Link only | `/about/leadership` | Official page linked; its content is not in the concept |
| 014 | [Chairman’s profile](https://nbr.gov.bd/about-us/chairman-profile/eng) | Link only | `/about/leadership` | Official page linked; its content is not in the concept |
| 015 | [Minister’s message](https://nbr.gov.bd/about-us/finance-minister-message/eng) | Link only | `/about/leadership` | Official page linked; its content is not in the concept |
| 016 | [Chairman’s message](https://nbr.gov.bd/about-us/chairman-message/eng) | Link only | `/about/mandate` | Official page linked; its content is not in the concept |
| 017 | [NBR officers and contact](https://nbr.gov.bd/about-us/nbr-officers-list/eng) | Link only | `/about/structure` | Official page linked; its content is not in the concept |
| 018 | [Honor board](https://nbr.gov.bd/about-us/honor-board/eng) | Link only | `/about/leadership` | Official page linked; its content is not in the concept |
| 019 | [Field offices and useful links](https://nbr.gov.bd/useful-link/eng) | Partial | `/contact` | 124 offices with phone and website; Facebook links not shown |
| 020 | [Airport customs](https://nbr.gov.bd/information-library/airport-customs/eng) | Broken | `/documents?wing=customs&type=publication` | Lands on 3 unrelated customs publications; no airport contacts, no link |

### 3. Media and events

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 021 | [Photo albums](https://nbr.gov.bd/about-us/photo-album/eng) | Link only | `/about/media` | Official gallery or events page linked |
| 022 | [Agargaon Revenue Building](https://nbr.gov.bd/about-us/photo-album-details/34/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |
| 023 | [eReturn images](https://nbr.gov.bd/about-us/photo-album-details/36/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |
| 024 | [Revenue Museum](https://nbr.gov.bd/about-us/photo-album-details/33/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |
| 025 | [Video gallery](https://nbr.gov.bd/about-us/video-gallery/eng) | Link only | `/about/media` | Official gallery or events page linked |
| 026 | [Events](https://nbr.gov.bd/events/eng) | Link only | `/about/media` | Official gallery or events page linked |
| 027 | [VAT training, final batch](https://nbr.gov.bd/events-details/8/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |
| 028 | [VAT training](https://nbr.gov.bd/events-details/7/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |
| 029 | [VAT course, batch 11](https://nbr.gov.bd/events-details/6/eng) | Missing | `/about/media` | No direct link; reachable only through the official index |

### 4. Help, calculators and tax guidance

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 030 | [All FAQs](https://nbr.gov.bd/all-faq/eng) | Partial | `/help` | Help page links the topic FAQs; no question search |
| 031 | [VAT questions](https://nbr.gov.bd/faq/vat-faq/eng) | Link only | `/help#faq` | Official FAQ linked |
| 032 | [Customs questions](https://nbr.gov.bd/faq/customs-faq/eng) | Link only | `/help#faq` | Official FAQ linked |
| 033 | [Income tax questions](https://nbr.gov.bd/faq/income-tax-faq/eng) | Link only | `/help#faq` | Official FAQ linked |
| 034 | [VAT calculator](https://nbr.gov.bd/e-services/vatcalculator/eng) | Link only | `/portals#vat-calculator` | Calculator not built; official one linked |
| 035 | [VAT eServices](https://nbr.gov.bd/taxtypes/vat-eservices/eng) | Built | `/services/vat` | VAT services category |
| 036 | [VAT call center link](https://nbr.gov.bd/eservices/callcenter/eng) | Built | `/help` | Dead placeholder redirected to Help or the calculator |
| 037 | [VAT calculator link from VAT eServices](https://nbr.gov.bd/eservices/vatcalculator/eng) | Built | `/portals#vat-calculator` | Dead placeholder redirected to Help or the calculator |
| 038 | [VAT strategy](https://nbr.gov.bd/taxtypes/vat-stratigic-statment/eng) | Missing | `/documents?wing=vat` | Lands on all VAT documents; no strategy statement or link |
| 039 | [VAT compliance guides](https://nbr.gov.bd/taxtypes/vat-compliance-guides/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 040 | [Registration and enlistment procedures](https://nbr.gov.bd/taxtypes/vat-compliance-guides/details/1/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 041 | [Online VAT features](https://nbr.gov.bd/taxtypes/vat-compliance-guides/details/4/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 042 | [Online VAT benefits](https://nbr.gov.bd/taxtypes/vat-compliance-guides/details/5/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 043 | [VAT registration and enlistment](https://nbr.gov.bd/taxtypes/vat-compliance-guides/details/6/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 044 | [Ten taxpayer responsibilities](https://nbr.gov.bd/taxtypes/vat-compliance-guides/details/8/eng) | Missing | `/documents?wing=vat&type=publication` | Guide index and 5 articles absent; lands on a publications list |
| 045 | [VAT appeal](https://nbr.gov.bd/taxtypes/vat-appeal/eng) | Missing | `/services/help/complaints` | Lands on the complaints guide; no appeal guidance (original said Coming Soon) |
| 046 | [Customs appeal](https://nbr.gov.bd/taxtypes/customs-appeal/eng) | Missing | `/services/help/complaints` | Lands on the complaints guide; no appeal guidance (original said Coming Soon) |
| 047 | [Income tax appeal](https://nbr.gov.bd/taxtypes/income-tax-appeal/eng) | Missing | `/services/help/complaints` | Lands on the complaints guide; no appeal guidance (original said Coming Soon) |
| 048 | [Surcharge](https://nbr.gov.bd/taxtypes/surcharge/eng) | Missing | `/documents?q=surcharge` | Lands on a 2-result search (original had no body text) |
| 049 | [Income tax circulars](https://nbr.gov.bd/taxtypes/income-tax/income-tax-paripatra/eng) | Partial | `/documents?type=paripatra` | First page of circulars (20) |
| 050 | [Alternative dispute resolution](https://nbr.gov.bd/information-library/adr-content/eng) | Partial | `/documents?q=ADR` | 5 of 9 captured files shown; process text absent |

### 5. Forms and registration

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 051 | [e-Return training registration](https://nbr.gov.bd/form/e-return-training/eng) | Link only | `/about/careers` | Application form not built; official form linked |
| 052 | [VAT forms under the 1991 Act](https://nbr.gov.bd/form/vat/vat-1991/eng) | Partial | `/documents?type=form&wing=vat` | 20 forms; original has a second page |
| 053 | [VAT forms under the 2012 Act](https://nbr.gov.bd/form/vat/vat-2012/eng) | Built | `/documents?type=form&wing=vat` | Forms listed in the register |
| 054 | [Income tax forms](https://nbr.gov.bd/form/income-tax/eng) | Built | `/documents?type=form&wing=income-tax` | Forms listed in the register |
| 055 | [Other forms](https://nbr.gov.bd/form/other-relevant-forms/eng) | Built | `/documents?type=form&wing=general` | Forms listed in the register |

### 6. Regulations and rulings

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 056 | [Finance Acts](https://nbr.gov.bd/regulations/acts/finance-acts/eng) | Built | `/documents?type=act&wing=general&q=finance` | Records listed in the register |
| 057 | [VAT Act](https://nbr.gov.bd/regulations/acts/vat-acts/eng) | Built | `/documents?type=act&wing=vat` | Records listed in the register |
| 058 | [Customs Acts](https://nbr.gov.bd/regulations/acts/customs-acts/eng) | Built | `/documents?type=act&wing=customs` | Records listed in the register |
| 059 | [Income Tax Act](https://nbr.gov.bd/regulations/acts/income-tax-acts/eng) | Built | `/documents?type=act&wing=income-tax` | Records listed in the register |
| 060 | [Excise Act](https://nbr.gov.bd/regulations/acts/excise-acts/eng) | Built | `/documents?type=act&wing=excise` | Records listed in the register |
| 061 | [Administrative Acts](https://nbr.gov.bd/regulations/acts/administrative-acts/eng) | Broken | `/documents?type=act&wing=general` | Original is empty; concept shows 24 unrelated general Acts |
| 062 | [Other Relevant Acts](https://nbr.gov.bd/regulations/acts/other-relevant-acts/eng) | Built | `/documents?type=act&wing=general` | Records listed in the register |
| 063 | [Baggage Rules](https://nbr.gov.bd/information-library/baggage-rules/eng) | Built | `/services/travel/baggage-rules` | Records listed in the register |
| 064 | [VAT Rules](https://nbr.gov.bd/regulations/rules/vat-rules/eng) | Built | `/documents?type=rule&wing=vat` | Records listed in the register |
| 065 | [Income Tax Rules](https://nbr.gov.bd/regulations/rules/income-tax-rules/eng) | Built | `/documents?type=rule&wing=income-tax` | Records listed in the register |
| 066 | [Customs Rules](https://nbr.gov.bd/regulations/rules/customs-rules/eng) | Built | `/documents?type=rule&wing=customs` | Records listed in the register |
| 067 | [Excise Rules](https://nbr.gov.bd/regulations/rules/excise-rules/eng) | Built | `/documents?type=rule&wing=excise` | Empty on the original; concept shows an empty state |
| 068 | [Other Relevant Rules](https://nbr.gov.bd/regulations/rules/other-relevant-rules/eng) | Built | `/documents?type=rule&wing=general` | Empty on the original; concept shows an empty state |
| 069 | [VAT SROs](https://nbr.gov.bd/regulations/sros/vat-sros/eng) | Partial | `/documents?type=sro&wing=vat` | 40 of about 641–680 |
| 070 | [Income Tax SROs](https://nbr.gov.bd/regulations/sros/income-tax-sros/eng) | Partial | `/documents?type=sro&wing=income-tax` | 40 of about 161–200 |
| 071 | [Customs SROs](https://nbr.gov.bd/regulations/sros/customs-sros/eng) | Partial | `/documents?type=sro&wing=customs` | 40 of about 721–760 |
| 072 | [Excise SROs](https://nbr.gov.bd/regulations/sros/excise-sros/eng) | Built | `/documents?type=sro&wing=excise` | Records listed |
| 073 | [Other Relevant SROs](https://nbr.gov.bd/regulations/sros/other-relevant-sros/eng) | Built | `/documents?type=sro&wing=general` | Empty on the original; concept shows an empty state |
| 074 | [VAT GOs](https://nbr.gov.bd/regulations/gos/vat-gos/eng) | Partial | `/documents?type=go&wing=vat` | 40 of about 241–280 |
| 075 | [Income Tax GOs](https://nbr.gov.bd/regulations/gos/income-tax-gos/eng) | Built | `/documents?type=go&wing=income-tax` | Records listed |
| 076 | [Customs GOs](https://nbr.gov.bd/regulations/gos/customs-gos/eng) | Built | `/documents?type=go&wing=customs` | Records listed |
| 077 | [Excise GOs](https://nbr.gov.bd/regulations/gos/excise-gos/eng) | Built | `/documents?type=go&wing=excise` | Records listed |
| 078 | [Advance rulings](https://nbr.gov.bd/information-library/ARBD/eng) | Partial | `/documents?type=ruling` | 22 records; original first table has 25 rows |
| 079 | [Bond entitlement](https://nbr.gov.bd/information-library/BEBD/eng) | Built | `/documents?type=bond` | 102 records |
| 080 | [Policy](https://nbr.gov.bd/regulations/policy/eng) | Broken | `/documents?q=policy` | Old link shows 0 results; 4 policy documents absent |
| 081 | [Double taxation agreements](https://nbr.gov.bd/information-library/double-taxation-avoidance-agreement/eng) | Broken | `/documents?q=double%20taxation` | Old link shows 0 results although 43 agreements are in the register |

### 7. Budget and tariff

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 082 | [Budget by financial year](https://nbr.gov.bd/budget/budget/eng) | Link only | `/about/budget` | Official page linked; no year or chapter explorer |
| 083 | [Budget at a glance](https://nbr.gov.bd/budget/budget-at-a-glance/eng) | Missing | `/about/budget` | Not linked; lands on the Budget page |
| 084 | [Tariff schedule under Tax Types](https://nbr.gov.bd/taxtype/tariff-schedule/eng) | Link only | `/about/budget` | Official page linked; no year or chapter explorer |
| 085 | [Tariff schedule under Budget](https://nbr.gov.bd/budget/tariff-schedule/eng) | Link only | `/about/budget` | Merged with 084 |

### 8. Publications, announcements and procurement

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 086 | [VAT publications](https://nbr.gov.bd/publications/vat/eng) | Partial | `/documents?type=publication&wing=vat` | First page only; some records filed under another wing |
| 087 | [Income tax publications](https://nbr.gov.bd/publications/income-tax/eng) | Partial | `/documents?type=publication&wing=income-tax` | First page only; some records filed under another wing |
| 088 | [Customs publications](https://nbr.gov.bd/publications/customs/eng) | Partial | `/documents?type=publication&wing=customs` | First page only; some records filed under another wing |
| 089 | [General publications](https://nbr.gov.bd/publications/general/eng) | Partial | `/documents?type=publication&wing=general` | First page only; some records filed under another wing |
| 090 | [Research and statistics](https://nbr.gov.bd/publications/research-statistics/eng) | Partial | `/documents?type=statistics` | 10 of about 150 |
| 091 | [All publications](https://nbr.gov.bd/publications/all-publication/eng) | Partial | `/documents?type=publication` | First page only; some records filed under another wing |
| 092 | [Survey reports](https://nbr.gov.bd/information-library/survey-reports/eng) | Broken | `/documents?q=survey` | Old link shows 0 results; 3 survey reports absent |
| 093 | [Latest updates](https://nbr.gov.bd/information-library/latest_updates/eng) | Partial | `/notices?kind=update` | First page captured |
| 094 | [Press notes](https://nbr.gov.bd/information-library/press-notes/eng) | Partial | `/notices?kind=press` | First page captured |
| 095 | [News and media](https://nbr.gov.bd/information-library/news-media/eng) | Partial | `/notices?kind=news` | 20 of about 921–940 |
| 096 | [Public notices](https://nbr.gov.bd/information-library/publicnotice/eng) | Partial | `/notices?kind=public-notice` | First pages only |
| 097 | [Tender notices](https://nbr.gov.bd/information-library/tendernotice/eng) | Partial | `/notices?kind=tender` | 20 captured of about 921–940; 13 shown under Tender |
| 098 | [Annual procurement plans](https://nbr.gov.bd/information-library/appbd/eng) | Link only | `/about/performance` | Official page linked; list not in the concept |

### 9. Business and software directories

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 099 | [EFDMS organizations](https://nbr.gov.bd//frontend_controllers/efd_controller/index/eng) | Link only | `/about/efdms` | Official page linked; list not in the concept |
| 100 | [Enlisted software firms](https://nbr.gov.bd/nbr-enlisted/eng) | Link only | `/about/efdms` | Official page linked; list not in the concept |
| 101 | [Approved software users](https://nbr.gov.bd/nasu-link/eng) | Link only | `/about/innovation-ict` | Official page linked; list not in the concept |

### 10. Personnel and transfers

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 102 | [Post-retirement leave](https://nbr.gov.bd/information-library/prlbd/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 103 | [Passport](https://nbr.gov.bd/information-library/passport/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 104 | [Ex-Bangladesh leave](https://nbr.gov.bd/information-library/exbangladeshleave/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 105 | [Rest and recreation leave](https://nbr.gov.bd/information-library/rrlbd/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 106 | [Joining letters](https://nbr.gov.bd/information-library/JLBD/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 107 | [Discharge orders](https://nbr.gov.bd/information-library/DOO/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 108 | [Transfer and posting](https://nbr.gov.bd/nbr_transferposting/eng) | Link only | `/about/staff-orders` | Official page linked; no records |
| 109 | [Transfers · Customs and VAT](https://nbr.gov.bd/information-library/TransferPostingVat/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 110 | [Transfers · Income tax](https://nbr.gov.bd/information-library/TransferPostingTax/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 111 | [Transfers · Board](https://nbr.gov.bd/information-library/TransferPostingBoard/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 112 | [Transfers · ICT](https://nbr.gov.bd/information-library/TransferPostingIct/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 113 | [Transfers · CIC](https://nbr.gov.bd/information-library/TransferPostingCic/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 114 | [Transfers · Statistics](https://nbr.gov.bd/information-library/TransferPostingStatistics/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |
| 115 | [Transfers · Other offices](https://nbr.gov.bd/information-library/TransferPostingOther/eng) | Missing | `/about/staff-orders` | No direct link; only the transfer index is linked |

### 11. Citizen charter and grievances

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 116 | [NBR citizen charter](https://nbr.gov.bd/information-library/cconbr/eng) | Partial | `/about/citizen-charter` | Files are in the document register; the charter page only links out |
| 117 | [Departmental charters](https://nbr.gov.bd/information-library/citizen-charters/1/eng) | Partial | `/about/citizen-charter` | Files are in the document register; the charter page only links out |
| 118 | [Charter evaluation](https://nbr.gov.bd/information-library/qame/eng) | Link only | `/about/citizen-charter` | Official page linked |
| 119 | [Charter monitoring committee](https://nbr.gov.bd/information-library/fpomc/eng) | Link only | `/about/citizen-charter` | Official page linked |
| 120 | [Grievance and appeals officers](https://nbr.gov.bd/information-library/gaobd/eng) | Link only | `/services/help/complaints` | Official page linked |
| 121 | [Grievance monitoring](https://nbr.gov.bd/information-library/mqamebd/eng) | Link only | `/about/grievance` | Official page linked |
| 122 | [Grievance rules](https://nbr.gov.bd/information-library/lrpcgbd/eng) | Link only | `/about/grievance` | Official page linked |
| 123 | [Focal points](https://nbr.gov.bd/information-library/fpbd/eng) | Missing | `/about/citizen-charter` | Not linked; redirects to the citizen charter |

### 12. Innovation, integrity, performance and ICT

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 124 | [Innovation plans and progress](https://nbr.gov.bd/information-library/iwpr/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 125 | [Innovation team](https://nbr.gov.bd/information-library/itbd/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 126 | [Innovation activities](https://nbr.gov.bd/information-library/iabd/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 127 | [Service simplification](https://nbr.gov.bd/information-library/spsbd/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 128 | [National integrity strategy](https://nbr.gov.bd/information-library/nisbd/eng) | Link only | `/about/integrity` | Official page linked |
| 129 | [Integrity focal points](https://nbr.gov.bd/information-library/nisfpoao/eng) | Link only | `/about/integrity` | Official page linked |
| 130 | [Integrity monitoring](https://nbr.gov.bd/information-library/nisqsamer/eng) | Link only | `/about/integrity` | Official page linked |
| 131 | [Integrity guidelines](https://nbr.gov.bd/information-library/nislrpcdn/eng) | Link only | `/about/integrity` | Official page linked |
| 132 | [Field office performance agreements](https://nbr.gov.bd/information-library/apafieldoffice/eng) | Link only | `/about/performance` | Official page linked |
| 133 | [Annual performance agreements](https://nbr.gov.bd/information-library/apa/eng) | Link only | `/about/performance` | Official page linked |
| 134 | [Performance team and guidance](https://nbr.gov.bd/information-library/apagcat/eng) | Link only | `/about/performance` | Official page linked |
| 135 | [Performance evaluation](https://nbr.gov.bd/information-library/apaoer/eng) | Link only | `/about/performance` | Official page linked |
| 136 | [ICT rules and policy](https://nbr.gov.bd/information-library/ictlrpg/eng) | Missing | `/about/innovation-ict` | Not linked |
| 137 | [ICT planning and committee](https://nbr.gov.bd/information-library/ictpwc/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 138 | [ICT reports and minutes](https://nbr.gov.bd/information-library/ictrm/eng) | Link only | `/about/innovation-ict` | Official page linked |
| 139 | [ICT links](https://nbr.gov.bd/information-library/ictiwl/eng) | Link only | `/about/innovation-ict` | Official page linked |

### 13. Right to information

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 140 | [Responsible and appellate officers](https://nbr.gov.bd/information-library/oicaa/eng) | Link only | `/about/right-to-information` | Official page linked |
| 141 | [Requests, appeals and complaints](https://nbr.gov.bd/information-library/aaabd/eng) | Link only | `/about/right-to-information` | Official page linked |
| 142 | [Proactive disclosure](https://nbr.gov.bd/information-library/smibd/eng) | Link only | `/about/right-to-information` | Official page linked |
| 143 | [Disclosure rules](https://nbr.gov.bd/information-library/lrpcgn/eng) | Link only | `/about/right-to-information` | Official page linked |
| 144 | [Secondary RTI index](https://nbr.gov.bd/see-more-grs1/eng) | Missing | `/about/right-to-information` | Merged into the RTI page (original held a test entry or nothing) |
| 145 | [Secondary RTI · officers](https://nbr.gov.bd/grs1_details/1/eng) | Missing | `/about/right-to-information` | Merged into the RTI page (original held a test entry or nothing) |
| 146 | [Secondary RTI · forms](https://nbr.gov.bd/grs1_details/2/eng) | Missing | `/about/right-to-information` | Merged into the RTI page (original held a test entry or nothing) |
| 147 | [Secondary RTI · disclosure](https://nbr.gov.bd/grs1_details/3/eng) | Missing | `/about/right-to-information` | Merged into the RTI page (original held a test entry or nothing) |
| 148 | [Secondary RTI · rules](https://nbr.gov.bd/grs1_details/4/eng) | Missing | `/about/right-to-information` | Merged into the RTI page (original held a test entry or nothing) |

### 14. Projects and project records

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 149 | [CMID / ACCESS](https://nbr.gov.bd/project/cmid/eng) | Link only | `/about/projects` | Official project list linked |
| 150 | [BMAP](https://nbr.gov.bd/project/bmap/eng) | Link only | `/about/projects` | Official project list linked |
| 151 | [National Single Window](https://nbr.gov.bd/project/new-nsw/eng) | Link only | `/about/projects` | Official project list linked |
| 152 | [VAT Online Project](https://nbr.gov.bd/project/vat/eng) | Link only | `/about/projects` | Official project list linked |
| 153 | [CMID overview](https://nbr.gov.bd/project/cmid/project-overview/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 154 | [BMAP overview](https://nbr.gov.bd/project/bmap/project-overview/3/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 155 | [BRCP-1 baseline report](https://nbr.gov.bd/project/project-overview/2/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 156 | [NSW overview](https://nbr.gov.bd/project/project-overview/1/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 157 | [VAT Online overview](https://nbr.gov.bd/project/vat/project-overview/1/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 158 | [CMID team](https://nbr.gov.bd/project/cmid/project-piu/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 159 | [CMID grievance management](https://nbr.gov.bd/project/cmid/project-grm/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 160 | [CMID development proposal](https://nbr.gov.bd/project/cmid/project-dpp/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 161 | [CMID procurement](https://nbr.gov.bd/project/cmid/project-procurement/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 162 | [CMID documents](https://nbr.gov.bd/project/cmid/project-documents/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 163 | [CMID news and media](https://nbr.gov.bd/project/cmid/project-newsmedia/14/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 164 | [VAT Online procurement](https://nbr.gov.bd/project/vat/project-procurement/1/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 165 | [VAT Online documents](https://nbr.gov.bd/project/vat/project-documents/1/eng) | Missing | `/about/projects` | Project detail page: no content and no link |
| 166 | [VAT Online news and media](https://nbr.gov.bd/project/vat/project-newsmedia/1/eng) | Missing | `/about/projects` | Project detail page: no content and no link |

### Additional destinations found in the desktop review

| ID | Screen | Status | Where it lands (/en) | Note |
|---|---|---|---|---|
| 167 | [NBR service tile](https://nbr.gov.bd/eservices/1/eng) | Broken | `/about/grievance` | Service tile redirects to the Grievance page |
| 168 | [VAT service tile](https://nbr.gov.bd/eservices/2/eng) | Broken | `/about/grievance` | Service tile redirects to the Grievance page |
| 169 | [Customs service tile](https://nbr.gov.bd/eservices/3/eng) | Broken | `/about/grievance` | Service tile redirects to the Grievance page |
| 170 | [Income tax service tile](https://nbr.gov.bd/eservices/4/eng) | Broken | `/about/grievance` | Service tile redirects to the Grievance page |
| 171 | [VAT public notices](https://nbr.gov.bd/information-library/publicnotice-details/vat/eng) | Missing | `/notices?kind=public-notice` | Lands on all public notices; no VAT filter or link |
| 172 | [Field office APA · VAT](https://nbr.gov.bd/information-library/apafieldoffice-details/vat/eng) | Missing | `/about/performance` | Lands on the APA page; no direct link |
