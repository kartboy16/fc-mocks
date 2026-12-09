# #1172 Admin "Needs attention" list: build contract

**Status:** mock published at https://kartboy16.github.io/fc-mocks/1172/. Not agent-ready. Waiting for Alex or marketing to pick a direction (A, B or C). FC Designer recommends **A**.

**Issue:** [#1172](https://github.com/kartboy16/content-library/issues/1172) (queue hardening umbrella). Related: [#1170](https://github.com/kartboy16/content-library/issues/1170) and staging PR [#1171](https://github.com/kartboy16/content-library/pull/1171) (Mailchimp backoff), #1126 (SES force-resend block), #1104 (once-per-campaign error log).

**Track:** staging first, then the FC Tester gate, then a main PR opened by ftt-dev-bot. The Retry action touches sending flows, so treat the PR as **risk:high** (Alex merges). Backend sub-issues ship before this UI, as #1172 says.

## 1. Problem in one line
When a queue item fails or gets stuck, admins can't see it or retry it without a prod database check. This page lists every failed or stuck item across four queues, oldest and most urgent first, with a safe Retry button and a link to the item.

## 2. Who and where
- **Who:** FC admins only (server-side admin check on the publication and the method). Not advisors, not "Log in as" support sessions.
- **Where:** a new admin nav item **Needs attention** with a red count badge (hidden at 0). Desktop first. Phone works (see section 9).

## 3. Directions
| | Direction | Good at | Weak at |
|---|---|---|---|
| **A (recommended)** | One table, filter chips by source and status, search, bulk retry, row expands to details and retry history | One place to look, sorts across queues, cheapest, new queues slot in as one more chip | Columns are generic, so source-specific fields live in a "Last error · next step" column and the expand row |
| B | Grouped by source, collapsible sections with counts and the queue-health state from the stuck-queue checker (sub-issue 2) | Columns fit each source (stage, progress, tries); health per queue at a glance | Longer page, no cross-queue sort, depends on the checker for the health pill |
| C | Triage inbox: list left, detail right with the last error log and full retry history | Best for digging into one item | Most build, one item at a time, phone needs a list/detail switch |

## 4. Screens and states (all options)
| State | What shows |
|---|---|
| List | Items sorted by status (Needs manual action, Stuck, Retrying automatically), then oldest first. Live (reactive), "Live · checked 10:40 PM PT". |
| Loading | Skeleton rows (B also skeleton counts). |
| Error loading | Red banner "Couldn't load the list. The server didn't answer in time. Nothing was retried or changed." + **Try again**. |
| All clear (empty) | "All clear. Nothing has failed or is stuck in Mailchimp campaigns, scheduled emails, social posts or website publishes." + checked time. Nav badge hidden. |
| No filter match (A, C) | "No items match these filters. Show all". |
| Retry in progress | Button "Retrying…" with spinner, disabled. Status chip "Retrying…". Note "Sent the retry. Waiting for the queue to pick it up…". |
| Retry succeeded | Green "Done. Mailchimp draft created at 10:41 PM PT. This row leaves the list." The row drops out on the next live update. History gets "Pat Admin · Retry: done". |
| Retry failed again | Red "Failed again at 10:41 PM PT: <error>" + the next automatic step (for example "Next automatic retry in 2 min (10:43 PM PT)"). Button becomes "Retry again". |
| No retry left / needs manual action | Red "Needs manual action" chip, "No retries left" or "Not retrying", a **What to do** line, and a "Retry after fix" button. |
| Not safe to retry | Retry disabled with the reason, for example an SES send with no per-recipient record: "Retry is off: FC can't tell who already got this email." |
| Bulk confirm (A only) | Dialog "Retry 3 items?" listing each item, "Items that are already running are skipped, and nothing is sent twice." Cancel / Retry 3 items. Max 25 per bulk. Items that can't be retried can't be ticked. Desktop only. |

## 5. Which items appear (inclusion rules)
Thresholds follow the stuck-queue checker in #1172 sub-issue 2 (warn level), so the page and the Slack alert agree.
| Source | Shows when |
|---|---|
| Mailchimp campaign | Pipeline fail count ≥ 1 and the campaign isn't finished, or marked permanently failed (the permanent path is the #1170 follow-up). Open question: start at 1 fail or 2. |
| Scheduled email (SES) | Status failed; or sending with the heartbeat/lease older than the lease (sub-issue 6); or scheduled time passed by 10+ min and not started. |
| Social post | Terminal failed (reclaim cap hit, sub-issue 7); or processing for 10+ min; or pending and overdue by 15+ min. |
| Website publish | Failed or blocked-waiting (sub-issue 3); or processing for 10+ min; or pending and overdue by 15+ min. |

Queries stay capped: one capped query per source (limit 200 total, projection of the fields below only, maxTimeMS), never a full scan.

## 6. Columns and data fields per source
Common to every row: source, item title, advisor name (no email on this page), status, last error (raw text, truncated at 300 chars, full in details), age (since first failure or since it became stuck), Retry, link to the item.

| Source | Extra fields | Where from |
|---|---|---|
| Mailchimp | Stage (shortcodes, post-links, template-upload, draft-create, approval-email, compliance-email), fails in a row, current backoff, next retry time, post URL set or missing, template uploaded time | `pipelineFailCount`, `pipelineRetryAt`, `pipelineLastErrorAt` and the last error from #1171; stage from the existing pipeline stage field |
| Scheduled email | Scheduled time, recipients sent of total, last heartbeat, whether resume is safe | Sub-issue 6 heartbeat and per-recipient record |
| Social | Network, scheduled time, tries or reclaims "1 of 3", processing since, media type | Sub-issue 7 `reclaimCount` and lease |
| Website | Site domain, tries "1 of 3", processing since, published URL, how many campaigns or emails wait on it | Sub-issue 3 lease, attempts and dependents |

**Backoff values used in the mock:** Mailchimp 2 · 4 · 8 · 16 min, then a 30 min cap, from staging PR #1171. Website reclaim after 15 min and max 3 tries, and social reclaim cap of 3, are from the #1172 sub-issue text (proposed, not built). The SES lease length isn't in the issues, so the mock shows "lease expired" with no number. The mock doesn't invent any other values.

## 7. Retry behaviour (the POST)
- A button, never a GET link. It calls one admin-only Meteor method (or POST endpoint), for example `queue.retryItem({ source, itemId })`.
- **Idempotent.** The server does one atomic `findOneAndUpdate` guarded on: the item still exists, is still in a retryable state, and isn't claimed or running. A second click, a second admin or a bulk overlap gets `already-running` back and nothing is queued twice.
- **Disabled while running.** The button shows "Retrying…" from click until the method returns, and stays disabled while the item is claimed.
- **Shows the result.** Method returns `{ state: 'queued' | 'already-running' | 'not-retryable' | 'not-found', message }`. Then the live row updates to Done (row leaves the list) or Failed again (new error + next automatic step).
- **Per source:**
  - Mailchimp: reuse `mailchimp.retryCampaignUpload` (it clears the backoff in #1171). Confirm it covers every stage, not just template-upload.
  - Scheduled email: **resume only**, skipping recipients already sent (sub-issue 6). If there's no per-recipient record, return `not-retryable` and keep the #1126 force-resend block. Never re-mail anyone.
  - Social: back to pending with the reclaim counter reset, keep the lease (sub-issue 7).
  - Website: back to pending with attempts reset. Skip if a published URL is already recorded (sub-issue 3).
- Every retry writes a history line (admin id, time, result) on the item. No advisor email or Slack message from the button itself.
- Bulk (A): same method per item, sequentially on the server, max 25.

## 8. Copy
- Page title: **Needs attention**. Subtitle: "Queue items that failed or are stuck, across Mailchimp campaigns, scheduled emails, social posts and website publishes. Most urgent first."
- Status chips: **Needs manual action** (red), **Stuck** (orange), **Retrying automatically** (amber), **Retrying…** (blue), **Done** (green).
- Buttons: **Retry**, **Retry after fix** (manual items), **Resume send** (SES), **Retry again** (after a fail), **Open campaign / Open scheduled email / Open post ↗**.
- What-to-do lines are per error type, for example "Ask the advisor to reconnect LinkedIn, then retry." No compliance or legal copy is involved.

## 9. Desktop vs phone
- **Desktop (1280):** full table or panes as mocked.
- **Phone (390):** rows become cards (title, advisor · age, status, error, next step, Retry, link). No bulk on phone. B sections stack. C shows the list, tapping an item opens the detail full screen with "‹ All items". Filter chips scroll sideways.

## 10. In scope / out of scope
**In scope:** admin nav item and badge, the list for the four sources, filters/search (A), sections (B) or panes (C), the Retry method with the per-source paths above, history lines, all states in section 4.
**Out of scope:** the backend sub-issues themselves (backoff, leases, caps, checker), Slack alerts, advisor-facing messages, dismiss or mark-handled, editing items from this page, deferred approval/compliance emails, Send to multiple advisors and import jobs (could be added later as more chips or sections), CSV export.

## 11. Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| **A (recommended)** | 2.5–3.5 h | 1–1.5 h | 1–2 h | **4.5–7 h** |
| B | 3–4 h | 1–1.5 h | 1–2 h | 5–7.5 h |
| C | 4–5.5 h | 1.5–2 h | 1.5–2.5 h | 7–10 h |

This covers the publication, the retry method, the admin page and the tests (one always-failing item plus healthy items, double-click idempotency, SES not-safe case). It doesn't include the backend sub-issues. If the UI ships before sub-issues 3, 6 and 7, those sources show their rows with Retry disabled ("Retry arrives with the queue fix") and Mailchimp retry works first.

## 12. Open questions
1. Which direction: A, B or C?
2. Mailchimp rows: show from the first failure, or from the second?
3. After an admin retry fails, does the Mailchimp backoff restart at 2 min (mock assumes yes, as #1171 clears it)?
4. Until the #1170 non-retryable follow-up lands, a "403 API access disabled" campaign shows as "Retrying automatically" every 30 min, not "Needs manual action". OK?
5. Keep bulk retry (A), or leave it out because sending flows are risk:high?
6. Is a later "Mark handled" action wanted for manual items?
