# Comparable public-service research — raw notes

Fetched 8 Dec 2026 via an automated page reader (text + markup, no screenshots). Labels quoted verbatim. Bangla glosses marked (gloss).

| Source | Status | Notes |
|---|---|---|
| https://www.gov.uk/self-assessment-tax-returns | 200 | Guide pattern |
| https://www.gov.uk/log-in-file-self-assessment-tax-return | 200 | Service-entry pattern |
| https://www.ird.govt.nz/ | 200 | Audience + situation entry |
| https://bangladesh.gov.bd/ | 200 | National portal, service catalogue |
| https://www.ato.gov.au/individuals-and-families | **403** | Not readable by automated fetch on 8 Dec 2026; excluded |

## 1. GOV.UK — "File a Self Assessment tax return"

**Guide page** (`/self-assessment-tax-returns`, title "Self Assessment tax returns: Overview - GOV.UK")
- Numbered contents list (1. Overview, 2. Who must send a tax return, 3. Registering for Self Assessment, 4. Sending a return … 11. Returns for someone who has died), "Next:" link, "View a printable version of the whole guide".
- Prerequisites and deadlines appear as prose *before* any action.
- The handoff to the service is a plain related link: "File your Self Assessment tax return online".
- Eligibility checker offered: "Check if you need to send a Self Assessment tax return".

**Service-entry page** (`/log-in-file-self-assessment-tax-return`, title "File your Self Assessment tax return online - GOV.UK")
- Heading order: "You can file your Self Assessment tax return online if you:" → "If you did not file a tax return last year" → "When you cannot use this service" → "Sign in to file your tax return" → "Prove your identity to use this service".
- Names the one identifier needed: "You'll also need your Unique Taxpayer Reference (UTR) number" with a recovery link (`/find-lost-utr-number`).
- Single call to action "Sign in" → `https://www.tax.service.gov.uk/gg/sign-in?...` (different host). No explicit "leaving GOV.UK" text; identity step is pre-announced.

**Why it helps NBR:** it separates *understanding* (guide) from *doing* (service entry), and lists eligibility, exclusions and the one identifier (UTR ≈ Bangladesh e-TIN) before the handoff.
**Adapt for Bangladesh:** NBR's transactional systems sit on many separate domains (etaxnbr.gov.bd, secure.incometax.gov.bd, vat.gov.bd, bswnbr.gov.bd …), so the handoff must *name the domain explicitly*. GOV.UK can rely on one trusted brand; NBR cannot. Bangla-first copy is needed.

## 2. Inland Revenue NZ — homepage entry

- Title "Inland Revenue - Te Tari Taake"; bilingual greeting ("Nau mai, haere mai").
- Audience-first entry: "Individuals and families", "Business and organisations", "Intermediaries and others".
- Situation-based entries under "What if…": "I received an income tax assessment", "I am coming to New Zealand", "My income changes a lot", "Find your situation".
- Tool row: "Calculators & tools", "Forms & guides", "Key dates".
- Transactional portal named as a product: header button "myIR login" → `myir.ird.govt.nz`, plus "Register".

**Why it helps NBR:** NBR's audiences match closely (individual taxpayer, business, intermediary = tax/VAT practitioner, plus traveller/importer). "Intermediaries" is a direct analogue for income-tax practitioners and VAT agents. Plain-language situation entries answer the central question (people who don't know which wing handles their task).
**Adapt:** NBR has three revenue wings (Income Tax, VAT, Customs) with separate portals, not one myIR, so a single "log in" button is impossible. Use a "where do I go" table per task instead.

## 3. Bangladesh National Information Portal (bangladesh.gov.bd)

- Title "হোম | বাংলাদেশ জাতীয় তথ্য বাতায়ন"; Bangla default; language dropdown "বাংলা (BN)" / "English (EN)".
- Service catalogue tabs: "জনপ্রিয় সেবা" (popular), "নতুন সেবা" (new), "মোবাইল সেবা" (mobile), "দপ্তর সেবা" (office), "সকল ই-সেবা" (all e-services). Tiles include "আয়কর" (income tax), "ট্রেজারি চালান" (treasury challan), "ফরমস" (forms). Filter URLs are shareable query strings (`/pages/np-services?page=1&filters=...`).
- Accessibility menu (font size, monochrome, invert, link/heading highlight, reading guide).
- Prominent short codes: "৩৩৩" (gov information), "৯৯৯" (emergency).
- External handoffs unmarked.

**Why it helps NBR:** it sets the Bangladeshi convention for Bangla-first labelling of tax services (e.g. "আয়কর", "ট্রেজারি চালান") and for short hotline numbers (NBR already shows 16555 and 333). Filter state in the URL supports back-button and sharing, which NBR's archives lack.
**Adapt:** avoid the tile-grid density. Mark external handoffs, which the national portal does not do.

## Not reviewed
- ATO (403). Sub-pages of the above (myIR, bangladesh.gov.bd search results) not read.
