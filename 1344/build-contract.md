# Build contract: #1344 Experimental Ads tab v1 (Google Search), refreshed from #161 Direction B

Issue: https://github.com/kartboy16/content-library/issues/1344
Parent plan: https://github.com/kartboy16/content-library/issues/161 (Direction B, Guided Wizard-First, chosen by Alex)
Depends on: https://github.com/kartboy16/content-library/issues/1337 (Experimental features flag, design A chosen)
Mock hub: https://kartboy16.github.io/fc-mocks/1344/
Interactive mock: https://kartboy16.github.io/fc-mocks/1344/wizard.html
Client-facing landing preview (white-label): https://kartboy16.github.io/fc-mocks/1344/landing.html

Status: mocks ready for Alex's review. Nothing here is decided until Alex picks. Not agent-ready (Alex adds that label). Build starts only after #1337 is built and on staging.

## Problem in one sentence
Give admins (and admins during Log in as) an experimental Ads tab where a Canadian advisor's Google Search campaign can be built from a template, checked, approved by compliance, and handed to FTT or exported for Google Ads Editor, without waiting for the Google Ads API.

## Locked decisions this builds on
From #161 (Alex, Sep 17, 2026): hybrid managed model; advisor self-serve and admin "Acting for"; FC-hosted landing page / form only in v1 (the advisor's white-label Website page); Canada only; Leads goal; approve-before-spend required; leads to Contacts; CASL consent on forms; media spend shown separately from any fee.
From #1337 (Alex, Dec 28, 2026): design A toggle; experimental features show during Log in as when the real admin's own toggle is on; advisors never see experimental features.

## Scope (experimental v1)
1. **Ads tab behind the #1337 flag.** New left-rail item **Ads** with an amber dot and the amber **Experimental** badge (same badge component as #1337). Shown only when the experimental-visibility helper from #1337 returns true: an admin whose own "Show experimental features" toggle is on, or a valid Log in as session whose real admin (`supportUserId`) has the toggle on. Advisors signed in normally never see it. Server methods for Ads check the same rule.
2. **Ready for Google pre-flight checklist.** Three checks, each Ready / Action needed / Blocked:
   - Canadian Google Financial Services verification (G2), status recorded by an admin in v1.
   - Landing page + CASL: advisor's white-label Website landing page published and FTT Mail form live with the CASL consent checkbox on.
   - Mandatory compliance approval, derived from the campaign's approval status.
3. **Guided wizard (Direction B, refined for Google Search), 6 steps.**
   1. Template & goal: Retirement Planning, RRSP / TFSA, Estate & Tax, Fee-Only Planner. A template pre-fills keywords, negative keywords, headlines, descriptions, display path and landing page. Goal fixed to Leads; channel fixed to Google Search.
   2. Canada geo: address + radius (km), city / metro, or postal FSA (chips, add/remove, validated as letter-digit-letter).
   3. Keywords & negative keywords: Phrase and Exact bundles per template with on/off checkboxes and custom additions; pre-loaded negative list with add/remove and restore defaults.
   4. Responsive search ad builder: 3–15 headlines (max 30 characters), 2–4 descriptions (max 90), 2 display paths (max 15), live counters that turn red over the limit, add/remove rows, duplicate-headline check; **AI write assist**; live **Mobile / Desktop** Google Search preview; **[COMPLIANCE PLACEHOLDER]** rail.
   5. Budget & landing: preset CAD tiers Starter / Growth / Aggressive with media spend, FTT fee, estimated clicks, leads and CPL (illustrative); daily cap, lifetime cap, start and end dates; landing page picker, FTT Mail form picker, automatic UTM tags, Contacts lead routing for real CPL.
   6. Review, compliance approval and launch: summary, Approve / Reject (reason required), audit trail, and the v1 launch actions.
4. **Experimental v1 launch path (no Google Ads API).** **Send to FTT to launch** creates a handoff record for FTT with the full campaign package. **Export Google Ads Editor CSV** downloads a CSV built from the campaign. Both stay disabled until the checklist is Ready and the campaign is Approved.
5. **Live search terms & exclusions.** Table of search terms for a live campaign; Exclude adds the term as an exact negative and queues it for FTT.
6. **Email options alongside the tab:** compliance approval email, instant new-lead alert, weekly performance digest.

## Out of scope (slice 2 or later)
Live Google Ads API (launch, status, performance or search-term sync); Google Ads API MCC access; automated wallet or card billing and Stripe; Meta / Facebook and LinkedIn ads; automated G2 submission or status lookup; sending traffic to an advisor's external website; BYOA; US targeting; advisor-facing rollout of the Ads tab to all advisors (the flag stays admin-only until Alex decides otherwise); firm rollups.

## Screens and states
| Screen | States |
|---|---|
| Left rail | Ads with amber dot + Experimental badge when visible; no Ads item when hidden. Direct URL to Ads when hidden redirects to Content (proposed). |
| Campaigns (Ads home) | Empty ("No campaigns yet." + Create campaign), loading skeleton, load error with Try again, list with status pills Draft / Pending compliance / Approved / Rejected / Live and launch state (Sent to FTT / CSV exported). |
| Ready for Google | Each check Ready / Action needed / Blocked with guidance; overall "Not ready to launch" / "Almost ready" / "Ready for Google". |
| Wizard steps 1–5 | Validation errors inline: missing address, no city, invalid or missing FSA, no keyword on, headline/description/path over limit, fewer than 3 headlines or 2 descriptions, duplicate headlines, bad dates or caps. Next is blocked until fixed. |
| Step 4 preview | Mobile and Desktop; updates as you type. |
| Step 6 | Draft (Submit for compliance approval), Pending compliance (reviewer Approve / Reject), Rejected (reason shown, Edit & resubmit), Approved. Launch blocked lists every unmet item. |
| Launch & export | Blocked, Ready to launch, Sent to FTT (confirmation with handoff id), CSV exported (download + preview). |
| Live search terms | No exclusions yet, exclusions queued, sent to FTT. |
| Approval review page (from email) | Pending (Approve / Reject with reason), already decided, not pending. Opening the page never approves. |

## Copy
- Rail item: **Ads**, badge **Experimental**.
- Page titles: **Ads**, **Ready for Google**, **Create campaign**, **Launch & export**, **Live · search terms**, **Email options alongside the tab**.
- Experimental note: "Experimental v1: visible only to admins with “Show experimental features” on, including during Log in as. Campaigns are launched by FTT from a handoff or a Google Ads Editor CSV. Live Google Ads API and wallet billing come in slice 2."
- Checklist labels: **Canadian Google Financial Services Verification (G2)**, **Landing page + CASL ready**, **Mandatory compliance approval**. Status pills: **Ready**, **Action needed**, **Blocked**.
- Launch buttons: **Send to FTT to launch**, **Export Google Ads Editor CSV**. Blocked message starts "Launch blocked:" and lists unmet items.
- Reject dialog: **Reject campaign**, "A reason is required to reject."
- Budget labels: **Media spend (paid to Google)**, **FTT fee**, **Est. clicks / month**, **Est. leads / month**, **Est. CPL**, with "Estimates are illustrative examples, not forecasts or guarantees."
- Compliance copy is never drafted here. Every compliance block reads **[COMPLIANCE PLACEHOLDER]**: the step 4 guidance rail, the approval statement on step 6, the approval email footer, the review-page checklist, and the landing page CASL checkbox and footer.
- Wording: "Website" and "news page" throughout. Currency is CAD.

## Data and behaviour notes
- Campaign draft stores template, goal, geo, keywords with match type, negatives, RSA assets, paths, tier, caps, dates, landing page, form, status, rejection reason and audit entries.
- Editing an Approved or Pending campaign returns it to Draft and clears any launch state; it needs a new approval.
- UTMs: `utm_source=google&utm_medium=cpc&utm_campaign=<template-slug>&utm_term={keyword}` appended to the advisor's landing page URL.
- Leads from the form go to Contacts with source `google_ads`, campaign tag and CASL consent timestamp. Real CPL = media spend ÷ tagged leads.
- CSV columns (Google Ads Editor style): Campaign, Campaign Type, Budget (daily), Campaign Status, Ad Group, Keyword, Criterion Type, Ad type, Headline 1–15, Description 1–4, Path 1, Path 2, Final URL, Location, Status. Campaigns export as Paused.
- AI write assist runs server-side only; suggestions must respect the 30/90 limits and never skip compliance approval.
- Lists are capped, paged and projected (standing rule).

## Dependency on #1337
Uses the #1337 flag registry entry for the Ads tab, the per-admin toggle, the Experimental badge and the visibility helper including the Log in as rule (flag follows the real admin through `supportUserId`). If #1337 is not on staging, this build waits.

## Email options alongside the tab (standing rule, Dec 12)
Yes, alongside, not instead. Advisors work by email, so three emails support the tab:
1. **Compliance approval email** to the reviewer when a campaign is submitted. The link opens a review page where the reviewer confirms Approve or Reject with a reason (existing scanner-safe approval pattern).
2. **Instant new-lead alert** to the advisor when a Google Ads form lead arrives, with campaign and keyword UTM attribution and a link to Contacts.
3. **Weekly performance digest** to the advisor: CAD media spend, clicks, leads, real CPL, top search terms, and a link to exclude irrelevant terms.

All three are FC system emails to advisors, reviewers or FTT, so normal FC email branding applies. The client-facing landing page and its form confirmation are white-label: only the advisor's firm branding, no FC branding or links.

## Desktop vs mobile
- Desktop: left rail, wizard step rail on the left, ad editor and live preview side by side.
- Phone (390 px checked in the mock): rail becomes the top bar with an Ads shortcut; wizard steps become a horizontal scrolling strip; editor, preview, template cards and tiers stack; tables become stacked rows; buttons at least 44 px tall. Advisors mostly review on phones, so approval and launch states must read clearly there.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Component | Agent time |
|---|---|
| Ads tab, route and server guards behind the #1337 flag (incl. Log in as) | 0.5–0.75 h |
| Ready for Google checklist | 0.75–1 h |
| Wizard shell, templates, campaign drafts, autosave | 1.25–1.75 h |
| Canada geo (radius, city, FSA) | 0.75–1 h |
| Keywords, negative keywords, live search terms & exclusions | 1.25–1.75 h |
| RSA builder, limits, AI write assist, live mobile/desktop preview | 2–2.75 h |
| Budget tiers, caps, dates, landing/form pickers, UTMs, Contacts routing | 1.25–1.75 h |
| Compliance approval, reject reason, audit trail, edit clears approval | 1–1.5 h |
| Send to FTT handoff + Google Ads Editor CSV export | 1–1.5 h |
| Three emails (approval, lead alert, weekly digest) | 1.5–2 h |
| FC Tester + fix loop | 2.5–3.5 h |
| **Total** | **13.75–19.25 h** |

Assumes #1337 is already built. Staging first; Alex merges to main.

## Proposed defaults for Alex to OK
All items below are proposals, not decisions.
1. **Launch path:** offer both **Send to FTT to launch** and **Export Google Ads Editor CSV** in v1.
2. **Budget tiers:** Starter $500 CAD, Growth $1,200 CAD, Aggressive $2,500 CAD per month media spend; FTT fee $0 CAD during experimental v1, shown as its own line. Daily cap defaults to monthly ÷ 30.4.
3. **Default negative keywords:** free, jobs, salary, course, DIY, reddit, login, plus template extras (for example calculator, wikipedia; cra, contribution limit; will template; commission).
4. **AI write assist:** reuse the server-side xAI configuration proposed for #1338 (model from server settings, key only in private server settings), with suggestions kept within Google's limits and always subject to compliance approval.
5. **Handoff recipient:** "Send to FTT to launch" creates a handoff record in an admin list and emails the FTT team inbox.
6. **Email defaults:** approval email always sent to the reviewer; new-lead alerts on by default; weekly digest on by default, Monday morning. Each can be turned off in notification settings.
7. **Search terms in v1:** FTT enters or uploads search terms and applies queued exclusions in Google Ads by hand; automatic sync is slice 2.
8. **Who approves:** an admin or compliance reviewer approves, in the app or from the approval email. An advisor cannot approve their own campaign.
9. **G2 status:** an admin records the G2 status by hand in v1.
10. **Hidden direct link:** opening the Ads URL when the flag is hidden redirects to Content.
