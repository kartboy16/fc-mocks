# #1124 Auto-capture emailed compliance approvals into the Compliance Log (Part 2 of 2)

**Status:** Published at https://kartboy16.github.io/fc-mocks/1124/. Not agent-ready. Soft Dev hold until Alex picks a direction.
**Track:** staging (PR target `staging` only). **Expected risk:** `risk:high`.
**Depends on:** Part 1, #1125 Central Compliance Log. #1125 has no mock or code yet (no `fc-mocks/1125`, no log collection in the repo). This mock uses a white collapsible sidebar with blue accents, as the issue describes the three approved Part 1 mockups, but the Part 1 Drive files were not viewable here, so the shell is a stand-in. Re-check the look against them before building. 1124 should build on top of 1125, or the two should share one PR series.
**Overlaps:** #873 (Gmail-reply matching for email campaigns). Recommended direction A here is the same design as #873 A, so both write to one inbox and one log. Build the capture pipeline once.

## Sources (read-only clone of the repo at 9efd373, Dec 3)

**What exists today**
- Website post compliance email: `server/website-compliance-pdf.js`. Subject is built at line 445 as `Compliance: <post name> [ADV<advisorId>-HTML-<queueId or postId>]`. Sent through `notificationService.sendEmailViaElasticEmail` (`imports/api/notificationService.js`, line 118, supports attachments). Sender and Reply-To come from `resolveWebsiteComplianceSender` in `imports/utils/resolveComplianceFrom.js` (`DEFAULT_COMPLIANCE_FROM_EMAIL`, the shared compliance mailbox). Send state is stamped on `WebsitePostQueue` (`compliancePdf*` fields, `imports/collections/website_post_queue.js`). This is the only send that carries a tracking ID.
- Email campaign compliance emails, Mailchimp path: `server/mailchimp/campaigns-methods.js` (line ~486) and `server/mailchimp/pipeline-runners.js` (line ~161). Subject is `[Compliance Review] <campaign subject>` (`COMPLIANCE_EMAIL_SUBJECT_PREFIX`, `server/mailchimp/html-messages.js` line 11). **No tracking ID.** History is stamped by `server/mailchimp/compliance-email-stamp.js` (`complianceEmailSendHistory`).
- Email campaign compliance copy, SES path: `server/ses-methods.js` (~lines 540–610). Sent from the ops sender with `campaign.subject`, **no tracking ID**. Stamps `complianceCopySentAt` and `complianceCopyMessageId`. `complianceStatus` is `pending` or `approved` with `complianceConfirmedAt` (lines ~954–961, ~2008–2011); the Mailchimp equivalent is at `server/mailchimp/campaigns-methods.js` ~279–293.
- Review links and the scanner-safe rule: `server/approval-link.js`, `server/api/ses-campaign-approval.js` (GET opens the page, Approve and Decline are POSTs), `server/ses-email-link-approval.js`, `imports/collections/approval_link_tokens.js`. These are advisor approvals, not compliance replies. #1125 adds compliance review links.
- External compliance (Red Oak) attestation, a separate path (#127): `server/external-compliance-methods.js`, `imports/utils/externalComplianceAttestation.js`, `server/compliance-gate.js`, `imports/utils/complianceMode.js`. Out of scope here.
- Inbound-like and storage building blocks: webhook route pattern in `server/api/ses-sns-webhook.js` (outbound events only); `WebApp.connectHandlers` in `server/main.js`; shared GridFS in `server/shared-mongo.js` (`getSharedGridFsBucket`) and `server/content-gridfs.js`; audit pattern in `imports/features/private-media/server/collection.js`.

**What does not exist yet (flagged)**
1. **Any inbound email handling.** The old Mailgun inbound and webhook imports are commented out as ARCHIVED (`server/main.js` lines 57–60). Nothing reads replies to the compliance mailbox. #873 assumes this is an ops bot reading Gmail; that is undecided (question 1).
2. **A Compliance Log collection** (Part 1). Nothing named like it in the repo.
3. **A stored-email record** (headers, body, attachments) and attachment storage for inbound mail.
4. **A tracking ID on campaign compliance emails** (Mailchimp and SES) and on advisor-uploaded content. I did not find a compliance send path for advisor-uploaded content in the code, so the `UPL` tag in the mock is a stand-in. Confirm where that send lives before building.
5. **A dedicated compliance-log forwarding address.** The issue mentions one; no config or address exists.
6. **A decision reader** (Approved / Changes Requested / Declined), an **unmatched queue**, and an **audit trail for corrections**.
7. **An inbound attachment size limit.** The only size constant found is `EMAIL_IMAGE_MAX_BYTES` (5 MB, images, unrelated).

## Recommendation
**A. Auto-match with an unmatched admin inbox.** Matches on the tracking ID in the subject or the reply thread headers (`In-Reply-To` / `References` against the Message-ID of the sent compliance email) and only when the sender is a listed compliance contact for that submission and the reading is high confidence. Anything else goes to the inbox. This is the issue’s acceptance wording (“ambiguous replies go to the unmatched queue rather than guessing”) and it is #873 A.

**B** is the safer fork: every capture waits for a staff confirm before anything is written. Best if compliance is nervous about misfiles; costs staff time on every reply.
**C** gives each submission its own reply-to address and each advisor a forwarding address, so fewer emails are left unmatched, but it needs wildcard inbound routing and changes Reply-To on three send paths. Biggest build and the most new setup.

## Screens (all three directions)
| Screen | Notes |
| --- | --- |
| Compliance Log list (admin and advisor) | Part 1 list. Adds paperclip count of saved emails. Admin sees all advisors; advisor sees only their own (server-side scoped). Paged and capped, 25 per page, field projection. |
| Record drawer, Recipients tab | Per recipient: decision chip, timestamp, source (saved email, review page, email linked by staff). Admin: **Change decision**. Advisor: “Ask staff to review” (placeholder). Submission status rollup. |
| Record drawer, Saved emails tab | From, to, received time, decision and how it was read, admin-only “Matched by” and headers, full body (reply text highlighted), attachments, **Export** (PDF, .eml, all as .zip). Picker when a record has more than one email. |
| Record drawer, Audit trail tab | Sent, captured, matched, read, linked, corrected, with reason. Corrections add lines; the original reading and the email are never overwritten. |
| Unmatched emails (A, C) / Capture review (B) | Admin only. List (tabs, search, paging) plus detail: email preview, why it is here, how it was read, decision picker, suggested advisor-and-submission matches with percent and reason, search, **Link and record** (one click, with Undo), **Not a compliance reply**. After linking: confirmation with “View in Compliance Log” and “See what the advisor sees”. |
| Approval addresses (C only) | Admin list of each submission’s reply address and each advisor’s forwarding address. |
| Advisor forwarding note | A: shared forwarding address. C: the advisor’s own address. |

## States
- **Decision:** Approved, Changes Requested, Declined, Awaiting. B adds “Reply received, to confirm”. Queue-only: Decision unclear (never guessed).
- **List and queue:** normal, loading (skeleton), empty (“all caught up” and “no submissions yet”), error (retry).
- **Email:** attachment stored; attachment too large (body saved, attachment not, flagged); mentions an attachment but none arrived; duplicate (same Message-ID, first copy kept, shown under Duplicates); reply from an unknown sender (tracking ID or token matches, sender is not a listed contact: goes to the queue, linking adds an “Unlisted sender” row that does **not** change the submission status); forwarded by the advisor; automatic reply (dismissed).
- **Roles:** admin sees match method, headers, Change decision, queue. Advisor sees their own records, the email, attachments, Export. Advisor never sees other advisors’ emails or the queue.
- **After linking:** the record shows the email and the decision right away; the advisor sees it on their Compliance page. Undo restores the record and puts the email back in the queue. The advisor is not emailed (question 8).

## How an emailed reply becomes a decision (all directions)
1. Capture the full message: headers, text and HTML body, attachments (up to the limit), Message-ID, received time.
2. Dedupe on Message-ID. Keep the first copy.
3. Match (differs by direction, see below). Must also pass: sender is a listed compliance contact for that submission, otherwise → queue as “Unknown sender”.
4. Read the decision from the **new** reply text only (strip quoted history and signatures). The mock shows a wrong read (a quoted “Approved”) and the staff fix.
5. Auto-record only when match and reading are both at or above the threshold (placeholder 90%). Else → queue.
6. Never act from an email link: nothing in the capture path follows a link or clicks anything (scanner-safe rule).
7. Alert (admin Slack or email, per issue): advisor name and email, submission id and name, status. Wording is a placeholder.

| | A (recommended) | B | C |
| --- | --- | --- | --- |
| Match on | Tracking ID in subject, reply thread | Same as A, but staff confirm every match | Reply-to address token per submission; advisor forwarding address |
| Written to the log | Automatically if matched and high confidence | Only after staff confirm | Automatically if the address token matches |
| Queue holds | No ID, unclear reading, unknown sender, forwards | Everything captured | Mail to the shared inbox, forwards without a token, unknown sender |
| Needs on the send side | Add a tracking ID to campaign and uploaded-content compliance emails | Same as A | Per-submission Reply-To on all three send paths, wildcard inbound routing |

## Data model (proposed)
- `ComplianceEmails` (one per captured email): `_id`, `messageId` (unique index), `receivedAt`, `fromName`, `fromEmail`, `to`, `subject`, `headersRaw`, `bodyText`, `bodyHtml`, `attachments[]` (`name`, `size`, `contentType`, `storageId` or null, `status`: stored / too_large / missing), `mentionsAttachment`, `status` (matched / unmatched / pending_confirm / duplicate / dismissed / linked), `matchedLogId`, `matchedRecipientEmail`, `matchMethod` (tracking_id / thread / reply_address / forward_address / staff), `matchScore`, `reading` (`decision`, `confidence`, `evidence`), `dismissedBy`, `dismissedAt`.
- Compliance Log record (Part 1): per recipient add `decision`, `decidedAt`, `source` (email / review_link / upload / staff_link), `emailId`, and an append-only `audit[]` (`at`, `actor`, `action`, `from`, `to`, `reason`).
- Direction C only: `ApprovalAddresses` (`logId`, `token`, unique) and per-advisor forwarding token.
- Indexes: `messageId` unique; `status + receivedAt` for the queue; `advisorId` on the log for scoping. Admin lists use `limit`, `skip`, and field projection. Never publish the whole queue.
- Retention: no TTL on emails, attachments or audit lines (7-year dealer audit records, per the issue).

## In scope
Capturing and storing replies and attachments; matching; decision reading; unmatched admin queue and one-click linking; saved-email view and export for admin and owning advisor; correction with audit trail; the states above; 1280 and 390 layouts; tests on test accounts only; staging first.

## Out of scope
Mailbox provisioning, DNS/MX and the inbound provider account (ops); the Part 1 log itself (#1125); #873’s Slack line unless Alex wants it merged in; Red Oak / external attestation (#127); sending any email to compliance contacts during tests; changing who receives compliance emails or when they are sent; writing compliance or legal wording.

## Copy placeholders (all marked with a dashed amber underline in the mock)
Nothing below is approved wording. Compliance or Alex must approve it.
- Empty states (log, queue, saved emails) and error text.
- Advisor-facing: “Reply received · being checked” (B), “Ask staff to review”, forwarding-address note and address, “Resend a smaller file”, missing-attachment text, whether the advisor is emailed on capture.
- Rollup rule text under the status chip.
- The “6 emails were recorded automatically today” summary line.
- Unlisted-sender rule text.
- The word lists or rules the decision reader uses (“approved”, “please change”, “cannot approve”). Compliance should approve these, not an agent.
- Auto-record threshold (90%) and attachment size limit (25 MB).
- Admin alert wording.

## Retention and privacy questions
- Emails can hold client names, account numbers or personal data in the body or attachments. Do we redact, or restrict to admin and owning advisor only (the issue says the latter)?
- Do dismissed and unmatched emails count as compliance records (kept 7 years) or can they be purged after a shorter time?
- Can an advisor delete or hide a saved email? Proposed: no.
- Are raw headers shown to advisors? Proposed: admin sees them in the UI; the advisor’s .eml export includes them.
- Where do stored attachments live and are they encrypted at rest? (Shared GridFS is the candidate.)
- Is the dealer’s email thread forwarded by an advisor their own record, or do we need the dealer’s consent to store it?

## Risk
Expected **`risk:high`** (the issue label guess): inbound email processing, compliance records, attachments, a new public-facing inbound route. Likely path floors (not checked against the live policy): `server/website-compliance-pdf.js`, `server/mailchimp/*`, `server/ses-methods.js`, a new `server/api/*` inbound route, new collections under `imports/collections`. Treat any of those as high. Alex merges to main after the staging FC Tester gate. No live compliance emails to real dealer addresses in tests.

## Agent-time estimate (real agent hours, cloud build + FC Tester + fix loop)
Assumes #1125 (log collection and drawer) is already built. If not, add that work. The inbound provider account, MX and mailbox are an ops task and are not in these numbers.

| | A (recommended) | B | C |
| --- | --- | --- | --- |
| Cloud build (inbound endpoint, parser and matcher, decision reader, storage, queue UI, saved-email tab, export, audit, tracking ID on all send paths, tests) | 14–22 h | 13–20 h | 19–29 h |
| FC Tester (every state above, role scoping, scanner-safe check, 1280 and 390, test accounts) | 5–8 h | 5–8 h | 6–9 h |
| Fix loop | 3–5 h | 3–5 h | 4–6 h |
| **Total** | **22–35 h** | **21–33 h** | **29–44 h** |

Suggested slicing for A: slice 1 (inbound endpoint, matching, storage, saved-email tab, export) about 12–18 h; slice 2 (unmatched queue, linking, corrections, audit) about 10–17 h.

## Questions for Alex (proposed defaults)
1. Where does the mailbox reading live: an inbound webhook in this app, or the ops bot from #873? Default: an inbound webhook endpoint in the app (storage and audit stay in one place); ops picks the provider that posts raw mail to it.
2. Direction? Default: A.
3. Auto-record threshold and rule? Default: 90% or more, sender must be a listed compliance contact, reading from the new reply text only.
4. Ambiguous or mixed replies? Default: queue, never guess (matches the issue).
5. Attachment limit? Default: 25 MB per email; over that, save the body and flag the attachment.
6. Reply from a sender who is not a listed contact? Default: queue; linking adds an “Unlisted sender” row that does not change the status.
7. Two sources disagree (review-link click and an email)? Default: the latest decision per recipient wins; both stay in the audit trail.
8. Email the advisor when a reply is captured? Default: no.
9. Submission status rollup? Default: any Declined → Declined; else any Changes → Changes Requested; else all Approved → Approved; else Awaiting.
10. Can advisors see the matched-by method and headers? Default: no in the screen; yes inside their .eml export.
11. Who approves the decision-reader word list? Default: compliance, before build.
12. Merge the capture pipeline with #873 (one inbox, one log)? Default: yes.
13. Which compliance send for advisor-uploaded content gets the tracking ID? Default: confirm the code path first.
14. Forwarding address name and domain? Default: placeholder `compliance-log@example.com` until chosen.
15. Timezone on timestamps? Default: Pacific, as in Part 1.
