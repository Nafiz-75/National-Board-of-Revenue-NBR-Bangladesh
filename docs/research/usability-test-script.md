# Usability-test script — current site vs. redesign concept

**Status: not yet run with participants.** The task timings and click counts reported in the case study come from the researcher's own measured walkthroughs (expert walkthrough + browser automation), not from participants.

## Design
- Moderated, think-aloud, 50 minutes, remote or in person.
- Within-subjects: each participant attempts the same 6 tasks on the current site (nbr.gov.bd) and on the concept, with order counterbalanced (A→B for odd IDs, B→A for even IDs) to limit learning effects.
- Half the sessions on a phone (360–412 px), half on a laptop (≥1280 px). Participants choose the language they prefer and may switch.
- **Stop at the handoff.** Success means reaching the correct official portal page or document. Participants never sign in, submit or pay anything during the test.

## Before the session
- Clear browser history/cookies on the test device. Start each task on the homepage unless the task says otherwise.
- Prepare the concept on a local URL (`npm run preview`).
- Have the observation sheet ready (below).

## Introduction (read aloud)
> আমরা ওয়েবসাইট পরীক্ষা করছি, আপনাকে নয়। ভুল উত্তর বলে কিছু নেই। কাজ করার সময় মনে যা আসে তা বলে বলে করুন। কোনো লগইন, পাসওয়ার্ড বা ব্যক্তিগত নম্বর দেবেন না।
> We are testing the website, not you. There are no wrong answers. Please think aloud. Do not enter any login, password or personal number.

## Tasks (read the scenario, not the menu labels)
| # | Scenario (Bangla) | Scenario (English) | Success endpoint |
|---|---|---|---|
| T1 | আপনি এ বছর প্রথমবার আয়কর রিটার্ন দিতে চান। অনলাইনে কোথা থেকে শুরু করবেন তা খুঁজে বের করুন। | You want to file an income-tax return online for the first time this year. Find where to start. | etaxnbr.gov.bd sign-in / registration page reached, knowing that an e-TIN is needed |
| T2 | আপনার এখনো ই-টিআইএন নেই। কোথায় নিবন্ধন করবেন? | You do not have an e-TIN yet. Where do you register? | secure.incometax.gov.bd TIN home reached |
| T3 | আপনি একটি ছোট দোকান খুলছেন এবং ভ্যাট নিবন্ধন (বিআইএন) সম্পর্কে জানতে চান। | You are opening a small shop and want to find out about VAT registration (BIN). | vat.gov.bd reached via a page that explains what it is for |
| T4 | বিদেশ থেকে ফেরার সময় কী কী জিনিস শুল্কমুক্ত আনা যায়, সেই নিয়মটি খুঁজুন। | Find the rules on what you can bring duty-free when returning from abroad. | Baggage Rules document opened |
| T5 | আয়কর পরিপত্র ২০২৬-২০২৭ খুঁজে বের করে খুলুন। | Find and open the Income Tax Paripatra 2026–2027. | The official PDF opened |
| T6 | ঢাকার একটি কর অঞ্চলের যোগাযোগের তথ্য বা এনবিআর হেল্পলাইন খুঁজুন। | Find how to contact NBR for income-tax help. | A verified hotline/contact route shown |

## Measures per task
- Success (yes / with help / no), time on task, number of clicks/taps (from recording), wrong turns (pages visited off the success path), use of search, language switches.
- Single Ease Question after each task (1–7).
- Confidence at the endpoint: "এটা কি সঠিক সরকারি ওয়েবসাইট?" / "Is this the right official site?" (yes/unsure/no, and why).

## Debrief
1. Which version made it easier to know where you were going? Why?
2. Was there a moment you were worried about leaving the NBR site?
3. Anything confusing in the words used?

## Observation sheet
| P | Version | Device | Lang | Task | Success | Time | Clicks | Wrong turns | Search used | SEQ | Confidence | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
