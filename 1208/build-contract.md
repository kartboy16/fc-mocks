# #1208 Build contract: show Publishing, Stuck and Failed news page posts in Scheduled / Published, with owner-only Retry

**Status:** mocks published at https://kartboy16.github.io/fc-mocks/1208/. **Not agent-ready.** Waiting for Alex or marketing to pick A, B or C. FC Designer recommends **A**.
**Issue:** https://github.com/kartboy16/content-library/issues/1208. Related: #1172 (queue hardening umbrella), #1176 / #1190 (reclaim and backoff, already on main).
**Track:** staging first, then FC Tester, then a main PR from ftt-dev-bot. Risk **high** (scheduler, publish path and publications). Alex merges.

## 1. Problem in one line
A news page post that is stuck in "processing" is invisible in Scheduled and Published, and a failed one shows as "Website · scheduled" with no way to retry. The advisor needs to see what is wrong and fix it themselves.

## 2. Two pieces of work (this contract covers the UI; the server piece is listed so nothing is missed)
| Piece | What | Where |
|---|---|---|
| **UI** (this mock) | Status labels, plain-language reason, owner-only Retry, states below | `ContentLibrary.jsx`, `PostDistributionStatusStrip.jsx`, `postDistributionHelpers.js` (+ the direction-specific bits) |
| **Server** (issue "Proposed scope (b)", separate PR) | Publish `processing` rows to the client, publish the reason and times, `website.retryQueueItem`, stamp `scheduledAt` on publish-now | `publications.js`, `website-scheduler.js`, `wordpress-rest-api.js` |

The UI cannot ship before the server piece: until `processing` rows are published, the Publishing and Stuck states cannot appear. Failed rows already reach the client today.

## 3. Wording
Say **news page** everywhere advisors read it. Keep the three channel chips (News page, Social, Email). Changing the existing "Website · …" chip text to "News page · …" for every state (scheduled, published, draft too) keeps the chip family consistent; that is one open question below.

## 4. States and where each one lives
Stuck threshold proposed: **15 minutes** in `processing` (matches the #1176 lease). Computed in the browser from `processingStartedAt`.

| # | State | Queue row | Chip | Tab | Retry? |
|---|---|---|---|---|---|
| 1 | Scheduled (normal) | `pending` | `News page · scheduled` (orange, as today) | Scheduled | No |
| 2 | Publishing | `processing`, under 15 min | `News page · publishing…` (blue, spinner) | Scheduled | No (it is working) |
| 3 | Stuck | `processing`, 15 min or more | `News page · stuck` (deep orange, warning icon) | Scheduled | **Yes** |
| 4 | Failed | `failed` | `News page · failed` (red, error icon) | Scheduled | **Yes** |
| 5 | Retrying | client-side, while the call runs | `News page · retrying…` (blue, spinner); button shows "Retrying…" and is disabled | Scheduled | Disabled |
| 6 | Retry queued | row is `pending` with `scheduledAt = now`, or `processing` again | `News page · retry queued` then `publishing…` | Scheduled | Disabled |
| 7 | Retry succeeded | `published` | `News page · published` (green). Success note shows for about 3.5 s, then the post sits in Published | Published | No |
| 8 | Already live (adopted) | `published` via the double-post guard | same as 7, with the "already live" note | Published | No |
| 9 | Retry failed again | `failed` | `News page · failed`, new reason, "Retry did not work." | Scheduled | **Yes** |
| 10 | Empty | none | "Nothing scheduled" / "Nothing published yet" (existing copy) | both | n/a |
| 11 | Loading / error loading | n/a | spinner / banner with "Try again" | both | n/a |

A post that is `failed` or `stuck` never appears in Published (it never went live). Published only shows `published` rows. Failed rows stay in Scheduled, as today.

Social "after publish" chips for the same post show `Social · … waiting` (grey) while the news page post is not live, because they send after it publishes. Email is independent.

## 5. Owner-only rule
- **Owner** = the advisor account that owns the post and queue row (`advisorId` of the row; "Log in as" / acting-as for that advisor counts as the owner for support). Server enforces it in `website.retryQueueItem`; the UI mirrors it.
- **Non-owner** (anyone else who can see the library, for example a team member): chips and reasons are visible. Retry is **shown disabled** with a tooltip and one line of text: "Only the account owner can retry. Ask Jane Advisor." Showing it disabled (not hidden) explains why nothing can be done. If the product has no non-owner viewers on this screen today, the disabled state is simply never reached.
- Server must reject a non-owner call even if the UI is bypassed.

## 6. Retry behaviour (what the button does)
1. Click Retry. Stuck posts older than 24 h first show a confirm dialog (they are past the automatic recovery cutoff, so a human is making the call). Failed posts and stuck posts under 24 h retry straight away.
2. UI calls `website.retryQueueItem(queueItemId)`.
3. Server (owner only): moves `failed` or stale `processing` to `pending` with `scheduledAt = now`. Before publishing, the existing guard (`wordpressRetryGuard`, `publishWordpressRowGuarded`) checks whether the post is already live on the advisor's news page. If it is, the row is adopted as `published` and **nothing is posted twice**.
4. **Idempotent:** a second click or a double-tap while a retry is in flight returns the same result and does not create a second post. The button is disabled while retrying; the server also ignores a retry on a row that is already `pending` or `processing` and fresh.
5. UI result: success (state 7), already live (state 8) or failure (state 9). A failed retry keeps the row in Scheduled with the new reason and Retry available again.
6. Retry is manual and one post at a time. **No bulk "Retry all"** in v1 (publishing is externally visible; see open questions).

## 7. Copy (all PLACEHOLDER until marketing or Alex reviews; no compliance wording involved)
| Where | Text |
|---|---|
| Chips | News page · scheduled / publishing… / stuck / failed / retrying… / retry queued / published |
| Publishing line (A) | **Publishing to your news page** · started 2 min ago. This usually takes under a minute. |
| Stuck line | **Stuck · publishing for 38 min.** Publishing has been running for 38 minutes. It may be stuck. |
| Failed line | **Failed.** We could not reach your news page after 3 tries. |
| Retry help | We check your news page first. If the post is already live there, we mark it published and do not post it again. |
| Confirm (stuck over 24 h) | Retry "{title}"? This post has been stuck for {n} days. {Retry help} · Cancel / Retry |
| Retry succeeded | Published to your news page. |
| Already live | This post was already live on your news page, so we marked it published. Nothing was posted twice. |
| Retry failed again | **Retry did not work.** Your news page still did not respond. You can try again, or contact support if it keeps failing. |
| Non-owner hint | Only the account owner can retry. Ask {owner name}. |
| Details (expand / drawer) | Technical reason text, **PLACEHOLDER**: the real strings come from the queue row's last error. Map to friendly text for the main line; show the raw reason only under Details. |
| Toasts | Published. Moved to Published. / Marked published. It was already live. / Retry did not work for "{title}". |
| Error loading | Could not load your {scheduled/published} posts. Try again. (PLACEHOLDER) |

## 8. Per-direction specifics
**A (recommended): status strip on the row.** Chip plus a one-line strip under the card with reason, Details link and Retry. Strip colours: red (failed), deep orange (stuck), blue (publishing/retrying), green (success), grey (non-owner note). Scheduled count badge gets a small red "⚠ n" pill when anything needs attention. No new screens.
**B: "Needs attention" panel.** Failed and stuck rows are pulled into a red panel pinned above the Scheduled list (title with count, one row each with reason, chip, Retry). They are not repeated below. Publishing and normal rows stay in the list. Published tab gets a slim notice "n news page posts need attention · View in Scheduled" only when n > 0. Panel is not shown at 0.
**C: chips + details drawer.** Cards show chips only; failed/stuck/publishing chips are clickable and open a right-hand drawer with status by channel, what went wrong, history timeline, details and Retry in the footer. Needs a new drawer component and an event history (see out of scope).

## 9. Data the UI needs from the server piece
`status`, `processingStartedAt`, `scheduledAt`, `attempts`, `maxAttempts`, a short `failureReason` (code plus message) and `postContent` (so the card renders), for `pending`, `processing`, `failed`, `published` rows. C also needs per-attempt history (timestamps and reasons); the others do not.

## 10. Desktop vs mobile
- **Desktop (1280):** cards as in the current list view. A: strip sits under the chips with Retry on the right. B: panel rows are one line plus reason. C: 440 px drawer on the right with a dimmed list behind it.
- **Phone (390):** cards keep the 72 px thumbnail; strip text wraps and Retry sits under the text (full tap target, 30 px high or more); B panel rows stack (title, reason, chip, Retry); C drawer becomes a bottom sheet about 88% high. Chips wrap, never truncate. The Scheduled badge pill stays visible.

## 11. In scope / out of scope
**In scope:** chips and labels for states 1–9, status strip / panel / drawer for the chosen direction, owner-only Retry with disabled non-owner state, confirm for stuck over 24 h, success / adopted / failed-again results, empty/loading/error, counts badge, mobile layout, tests for the helper that maps a queue row to a label and for the Retry button visibility by role.
**Out of scope:** clearing or resetting the three stuck production rows (needs Alex's own-words OK and a live-site check first); changing the 24 h auto-reclaim cutoff; bulk retry; social or email retry (separate queues, #1172); admin "Needs attention" page (#1172); notifications or email alerts for failures; the Calendar view (it already shows Failed; align its label text later); rewording "Website" elsewhere in the app.

## 12. Estimate (real agent time: cloud build + FC Tester + fix loop)
| Part | A (recommended) | B | C |
|---|---|---|---|
| UI | 1.5–2.5 h build, 0.5–1 h FC Tester = **2–3.5 h** | **3–4.5 h** | **4–6 h** (drawer, history, more states) |
| Server piece (separate PR, risk:high, same for all three) | **2–3.5 h** (publication filter, `retryQueueItem`, scheduledAt stamp, tests, longer FC Tester) | same | same + 0.5 h for attempt history |
| **Total** | **4–7 h** | **5–8 h** | **6.5–10 h** |
Rough numbers from similar #1172 / #1187 work; Software developer should sanity-check once a direction is picked.

## 13. Open questions
1. Which direction: A, B or C?
2. Stuck threshold: 15 minutes OK, or longer (30)?
3. Rename the whole website chip family to "News page · …" (scheduled, published, draft too), or only the new states?
4. Who is a non-owner on this screen today (team members, staff "Log in as")? Is disabled-with-hint right, or should Retry be hidden?
5. Show raw technical error text to advisors under Details, or only friendly text (raw only for staff)?
6. Confirm only for stuck-over-24 h (as mocked), for every retry, or never?
7. Add a bulk "Retry all" later, or keep one at a time?
8. Should a failed post also email the advisor? (Out of scope here; for #1172.)
