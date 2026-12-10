# #1208 Build contract (spec: option A): Publishing, Stuck and Failed news page posts in Scheduled / Published, with owner-only Retry

**Status:** **Option A chosen** by Alex (relayed by Chief of Staff, Dec 9, 5:57 PM PT). Mock A plus this contract is the spec for Software developer. Mock: https://kartboy16.github.io/fc-mocks/1208/a-inline-status.html. **Not agent-ready**; the agent-ready label stays Alex's call.
**Issue:** https://github.com/kartboy16/content-library/issues/1208. Related: #1172 (queue hardening umbrella), #1176 / #1190 (reclaim and backoff, already on main).
**Track:** staging first, then FC Tester, then a main PR from ftt-dev-bot. Risk **high** (scheduler, publish path and publications). Alex merges.

> **Server PR waits for Alex.** The risk:high server PR (section 2) does not start until Alex writes **"go on #1208 server"** on #1208. The UI can't ship before it, because the Publishing and Stuck states need `processing` rows on the client.

## 1. Problem in one line
A news page post stuck in "processing" is invisible in Scheduled and Published, and a failed one shows as "Website · scheduled" with no retry. The advisor needs to see what is wrong and fix it themselves.

## 2. Decisions (Dec 9 defaults; Alex can still change any of them)
1. **Stuck** = in `processing` for **15 minutes or more** (matches the #1176 lease). Computed in the browser from `processingStartedAt`.
2. **Labels:** only the **new** states get "News page · …" (publishing, stuck, failed, retrying, retry queued). Existing website chips **keep their wording**: "Website · scheduled", "Website · published", "Website · draft".
3. **Non-owners** see Retry **greyed out** with a hint: "Only the account owner can retry. Ask {owner name}."
4. **Details** shows **friendly text** to advisors. The **raw technical reason** is shown to **admins only** (FC admins, including "Log in as"). The server must not send the raw reason to non-admin clients.
5. **Confirm** dialog only when a post has been stuck **over 24 hours** (past the automatic recovery cutoff). Failed posts and stuck posts under 24 h retry on one click.
6. **"Retry all"** comes later and is **out of scope**.

## 3. Two pieces of work
| Piece | What | Where |
|---|---|---|
| **UI** (mock A) | Chip labels for the new states, status strip on the card, Details (friendly / admin raw), owner-only Retry, confirm over 24 h, results, Scheduled badge | `ContentLibrary.jsx`, `PostDistributionStatusStrip.jsx`, `postDistributionHelpers.js` (`summarizeWebsiteQueueItem`, `DISTRIBUTION_CHIP_COLORS`) |
| **Server** (separate PR; waits for "go on #1208 server") | Publish `processing` rows (`publications.js:185-189, 313-314, 510-513` and the matching client filters), include `postContent`; owner-only, idempotent `website.retryQueueItem`; stamp `scheduledAt` on publish-now; a friendly reason code on every row plus a raw reason field published to admins only | `publications.js`, `website-scheduler.js`, `server/api/wordpress-rest-api.js` |

## 4. States and where each one lives
| # | State | Queue row | Chip | Tab | Retry |
|---|---|---|---|---|---|
| 1 | Scheduled | `pending` | `Website · scheduled` (unchanged, orange) | Scheduled | no |
| 2 | Publishing | `processing` under 15 min | `News page · publishing…` (blue, spinner) + blue strip "Publishing to your news page · started 2 min ago…" | Scheduled | no |
| 3 | Stuck | `processing` 15 min+ | `News page · stuck` (deep orange #bf360c on #fbe9e7, warning icon) + strip | Scheduled | **owner** |
| 4 | Failed | `failed` | `News page · failed` (red, as the existing failed colours) + strip | Scheduled | **owner** |
| 5 | Retrying | client, while the call runs | `News page · retrying…`; button "Retrying…" disabled | Scheduled | disabled |
| 6 | Retry queued | `pending` with `scheduledAt = now`, then `processing` | `News page · retry queued` then `publishing…` | Scheduled | disabled |
| 7 | Retry succeeded | `published` | `Website · published` (unchanged, green); green note for about 3.5 s, then the card is in Published | Published | no |
| 8 | Already live (adopted) | `published` via the double-post guard | same as 7, "already live" note | Published | no |
| 9 | Retry failed again | `failed` | `News page · failed`, strip starts "Retry did not work." with the new reason; Retry available again | Scheduled | **owner** |
| 10 | Empty | none | existing "Nothing scheduled" / "Nothing published yet" | both | n/a |
| 11 | Loading / error | n/a | spinner / red banner with "Try again" (PLACEHOLDER copy) | both | n/a |

Stuck and failed posts never appear in Published (they never went live). Social "after publish" chips for the same post show `Social · … waiting` (grey) until the news page post is live. Email is unaffected.
**Scheduled badge:** keep the count; add a small red "⚠ n" pill when n stuck or failed posts exist (hidden at 0).
**Card accent:** failed cards get a 3 px red left edge, stuck cards a deep-orange one.

## 5. Who sees what
| Viewer | Strip and reason | Details | Retry |
|---|---|---|---|
| Owner (the advisor who owns the row) | yes | friendly text | enabled |
| Admin ("Log in as" that advisor) | yes | **raw technical reason**, tagged "Admins only" | enabled (acting as owner) |
| Non-owner (anyone else who can see the library) | yes | friendly text | greyed out, tooltip + hint line |
The server enforces the owner/admin rule in `website.retryQueueItem` even if the UI is bypassed.

## 6. Retry behaviour
1. Click Retry. If the post has been stuck over 24 h, show the confirm dialog first.
2. UI calls `website.retryQueueItem(queueItemId)`.
3. Server (owner or admin only) moves `failed`, or `processing` past 15 min, to `pending` with `scheduledAt = now`. Before posting, the existing guard (`wordpressRetryGuard`, `publishWordpressRowGuarded`) checks whether the post is already live on the news page; if so, the row is adopted as `published` and **nothing is posted twice**.
4. **Idempotent:** a double click or a second call while a retry is in flight returns the same result and does not create a second post. The button is disabled while retrying; the server ignores a retry for a row that is already `pending` or fresh `processing`.
5. Result: state 7, 8 or 9. One post at a time; no bulk retry.

## 7. Copy (PLACEHOLDER until marketing or Alex reviews; no compliance wording involved)
| Where | Text |
|---|---|
| New chips | News page · publishing… / stuck / failed / retrying… / retry queued |
| Publishing strip | **Publishing to your news page** · started {n} min ago. This usually takes under a minute. |
| Stuck strip | **Stuck · publishing for {age}.** Publishing has been running for {age}. It may be stuck. |
| Failed strip | **Failed.** We could not reach your news page after {n} tries. |
| Details, advisor (friendly) | e.g. "We tried 3 times on Dec 8 between 8:00 and 8:20 AM and your news page did not answer. If your news page is online now, Retry should work. If it keeps failing, contact support." Built from the reason code, times and attempt count. |
| Details, admin | "Admins only" tag + the raw last error text from the queue row |
| Confirm (stuck over 24 h) | Retry "{title}"? This post has been stuck for {n} days. We check your news page first. If the post is already live there, we mark it published and do not post it again. · Cancel / Retry |
| Retry succeeded | Published to your news page. |
| Already live | This post was already live on your news page, so we marked it published. Nothing was posted twice. |
| Retry failed again | **Retry did not work.** Your news page still did not respond. |
| Non-owner hint | Only the account owner can retry. Ask {owner name}. |
| Toasts | Published. Moved to Published. / Marked published. It was already live. / Retry did not work for "{title}". |

## 8. Desktop vs mobile
- **Desktop (1280):** current list cards. The strip sits under the chips across the card body, with Retry on the right.
- **Phone (390):** 72 px thumbnail; chips wrap and never truncate; strip text wraps and Retry sits under the text (30 px high or more); the "⚠ n" pill stays visible next to the Scheduled count. The confirm dialog is full width with 16 px margins.
- Grid view uses the same chip and strip under the card text.

## 9. In scope / out of scope
**In scope:** states 1–11; new-state chips and colours; status strip; Details (friendly, admin raw); owner/admin Retry with greyed-out non-owner state; confirm over 24 h; success, adopted and failed-again results; Scheduled badge pill; mobile layout. Tests: the helper that maps a queue row (status plus `processingStartedAt`) to a label at 14 and 15 min; Retry enabled/disabled by role; raw reason absent for non-admin clients; a retry against a post already live adopts it and creates nothing new; a double retry is a no-op.
**Out of scope:** "Retry all"; renaming existing "Website · …" chips; clearing or resetting the 3 stuck prod rows (needs Alex's own-words OK and a live-site check); changing the 24 h auto-reclaim cutoff; social or email retry (#1172); the admin Needs attention page (#1172); failure emails; Calendar label changes.

## 10. Estimate for A (real agent time: cloud build + FC Tester + fix loop)
| Part | Hours |
|---|---|
| UI (A as mocked) | 2–3.5 h |
| Server PR (risk:high; waits for "go on #1208 server") | 2.25–4 h |
| **Total** | **4.25–7.5 h** |
Changed from 4–7 h: **+0.25–0.5 h** on the server PR because the raw technical reason must reach admins only (role-filtered field in the publication, plus a test). The other defaults don't change the estimate.

## Appendix: not chosen
B ("Needs attention" panel pinned on Scheduled) and C (chips plus a details drawer) are kept on the hub for reference only.
