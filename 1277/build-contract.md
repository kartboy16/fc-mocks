# #1277 build contract: review Bank of Canada rate changes instead of replacing them silently

Issue: https://github.com/kartboy16/content-library/issues/1277 · Mocks: https://kartboy16.github.io/fc-mocks/1277/ · Related: #1193, #1212 (main port of #1212 waits on this)
Recommended: **A (rate-check card in the draft)**. Not yet picked by Alex. Risk: **risk:high** (shared AI writer, compliance-adjacent audit trail; Alex merges to main). Not agent-ready; that label is Alex's call.

## Problem (one sentence)
When an AI-written social post cites a Bank of Canada overnight or prime rate that differs from the Valet feed, the server quietly re-asks the model and returns a different post; the advisor should instead see the difference, choose Accept or Reject, and have that choice recorded.

## What staging does today (read-only)
- `server/ai-service.js` `retrySocialPostIfBocRatesWrong(generateOnce, { sourceTexts })` (about line 283): generate, `assertSocialPostOutputAllowed`, `loadBocRates()` (cached 1 h), `extractStatedRatePercents(sourceTexts)`, `checkForIncorrectBocRates(out, rates, year, { allowedPercents })`. If blocked, it builds `buildBocRateCorrectionInstruction` and calls the model again, and **returns the second draft with no notice**. It returns only a string (chat, rewrite, adapt, share copy) or `{ message, hashtags }` (calendar writer).
- `server/boc-rates.js`: overnight is Valet **V39079** (`overnight.value`, `.date`, `.effectiveSince`); prime is a different weekly series **V80691311** (`prime.value`, `.date`). `checkForIncorrectBocRates` returns `{ blocked, found }` where `found` is **strings** like "overnight rate 2.75% (correct current figure is 2.50%)". Only plain `N.NN%` text is ever flagged, so the flagged figure is always a literal substring of the draft.
- 7 call sites use it: `ai.generateSocialPost`, `ai.generateSocialPostWithHashtags`, `ai.generateSocialPostChat`, `ai.generateSocialPostChatWithImage`, `ai.rewriteSocialPost`, `ai.adaptPostForSocial`, `ai.generateWebsiteShareCopy`. (Email body writers do not use it.)
- UI callers: `HelpWriteSocialPostDrawer.jsx` (right drawer, 480 px, "Use this"), `CreatePostFlow.jsx` (same chat, plus infographic variant), `SocialPostLibrary.jsx` (generate and adapt), `social-schedule/useSocialScheduleGenerator.js` (the browser loops `ai.generateSocialPostWithHashtags` once per post, then shows `ScheduleReviewTable` / `ScheduleReviewCards`; its edit dialog calls `ai.rewriteSocialPost`), `hooks/useWebsiteShareDraft.js` (`ai.generateWebsiteShareCopy`).
- Generation always happens **live, with the advisor waiting**. No unattended server-side generation uses this path.

## Options (all three cover single post, calendar, recorded state)
- **A (recommended): rate-check card in the draft.** Under the draft: a card with "In your draft" vs "Bank of Canada feed" and its effective date, plus **Accept Bank of Canada figure(s)** and **Keep my figure(s)**. Use this / Schedule this post stay disabled until decided. Calendar: one banner ("3 of 8 posts have 4 rate figures that differ") with Review one by one, Accept all (confirm dialog), Keep all; the same card under each flagged post.
- **B: figures flagged inside the text.** Each flagged figure becomes a chip in the text; a popover decides that one figure. Per-figure control; needs figure offsets from the server and is the fiddliest on mobile.
- **C: one check before the draft is used.** The draft shows as written; one dialog opens at "Use this" (single) or at the end of generation (calendar) listing every figure with two radios. Least clutter, latest interruption.

## Screens and states (the chosen option)
Before (card shown, Use this disabled) · saving (buttons disabled, "Saving…") · recorded Accepted (text updated in place, green recorded line with time and **Change**) · recorded Rejected (text unchanged, grey recorded line with **Change**) · error saving ("Couldn't record your choice, so nothing was changed. Please try again."; the text is **not** changed until the save succeeds) · already decided on reopen (shows the saved decision, not the card) · no mismatch (nothing new appears) · calendar: 1 flagged post, several flagged posts, bulk Accept confirm dialog, all recorded banner · mobile: card stacks the two figures, buttons wrap, calendar cards instead of the table. "Show today" in the mock shows what staging does now.

## Copy
All new wording is **proposed copy for Alex**. Reused as is: "AI-generated content is in Beta…", Use this, Schedule this post, Edit, Add to ready-made posts. Nothing here is compliance or legal wording; no PLACEHOLDER legal text was invented. Generic names only (Jane Advisor, Your Firm Name).

## Server needs
1. **Structured detection.** Change `checkForIncorrectBocRates` to also return `figures: [{ rate: 'overnight'|'prime', citedText, citedValue, bocValue, series, effectiveSince | asOfDate, start, end }]` (keep `found` strings for the existing prompt and tests).
2. **Review mode, not silent mode.** Add an options flag, e.g. `{ reviewBoc: true }`, passed by the UI callers. In review mode `retrySocialPostIfBocRatesWrong` returns the **first draft unchanged** plus `boc: { reviewId, figures, suggestedText }`. Chat, rewrite, adapt and share copy return `{ text, boc }`; the calendar writer returns `{ message, hashtags, boc }`. Without the flag, behaviour stays as today so server-only callers and old tabs keep working.
3. **Suggested text.** Default: deterministic swap of just the flagged figures in the draft (no second AI call, exact, nothing else reworded). The model re-ask is not used in review mode.
4. **Persist.** New collection (e.g. `social_boc_rate_decisions`; precedent: `imports/features/mailchimp-subscribers/server/audit.js`). The server writes one document per flagged figure **when it detects**, with `decision: 'pending'`, so a closed drawer shows as "shown, not decided". New method `social.recordBocRateDecision({ reviewId, figureIds, decision })`: logged-in user only, must own the review, `decision` is `accepted` or `rejected`, idempotent. A change appends a new decision (latest wins); history is kept.
5. **Fields recorded per figure:** `reviewId`, `userId`, `actingAsAdvisorId` (set when in a support impersonation session; see `server/support-impersonation.js` / `actingAsContext.js`), `advisorId`, `surface` (social-ai-chat, infographic-chat, calendar-generator, rewrite, adapt, website-share-copy), `relatedId` (post, chat or schedule row id when it exists), `rate` (overnight|prime), `series`, `draftText` (the cited figure as written), `draftValue`, `bocValue`, `bocEffectiveSince` or `bocAsOfDate`, `detectedAt`, `decision`, `decidedAt`. The client sends only ids and the decision; the figures come from the stored review, so the client cannot forge them.
6. **Tests.** Detection returns structured figures; review mode returns the first draft untouched; legacy mode unchanged; record method auth, idempotence, forged id rejected, acting-as captured; calendar writer shape.

## UI needs
One shared **RateCheckCard** (+ recorded line) used in: `HelpWriteSocialPostDrawer`, `CreatePostFlow` (chat and infographic), `SocialPostLibrary` (adapt), the schedule edit dialog (rewrite), website share copy. Calendar: banner + per-row card in `ScheduleReviewTable` and `ScheduleReviewCards`; Schedule this post disabled for a row with an undecided review. Accept applies `suggestedText` only after `recordBocRateDecision` succeeds.

## In scope / out of scope
In: the three writer groups in #1277, review mode, the decision record, the card, calendar banner and bulk actions, tests, FC Tester pass on staging. Out: changing which rates are checked, fixing the stale-Valet lag itself (#1212 main port stays on hold), an admin report of decisions (record only), email or push notifications, analytics, the email body writers.

## Desktop vs mobile
Desktop: card inside the 480 px chat bubble; calendar table with the card under the message. Phone (390): drawer is full width, figures stack two-up, buttons wrap; calendar uses the card layout.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Server | UI | FC Tester + fix loop | Total |
|---|---|---|---|---|
| **A** | 1.25–1.75 h | 1.5–2.25 h | 1–1.5 h | **3.75–5.5 h** |
| B | 1.5–2 h | 2.5–3.5 h | 1.25–1.75 h | 5.25–7.25 h |
| C | 1.25–1.75 h | 1–1.5 h | 0.75–1.25 h | 3–4.5 h |

Suggested split: PR 1 server (detection, review mode, collection, method, tests), PR 2 UI. Staging first; Alex merges to main.

## Open questions (defaults proposed)
1. Block Use this / Schedule until decided? **Default: yes** (one click either way).
2. Suggested text: deterministic figure swap or model re-ask? **Default: deterministic swap.**
3. Leave undecided and close? **Default: stays `pending` in the record; the draft keeps the original figures.**
4. Prime has no "effective since": **Default: show "weekly figure, as of {date}".**
5. Change after deciding? **Default: allowed until Use this / Schedule; appends a new record.**
6. Bulk Accept all? **Default: allowed with a confirm dialog listing each change; Keep all needs none.**

## Email option (standing rule)
Instead of the in-app card: no. The check happens while the advisor is writing, so an email would slow the live flow. Alongside: not recommended. No unattended generation uses this path today. If a server-side auto-poster is ever added, a digest of mismatches would make sense then.
