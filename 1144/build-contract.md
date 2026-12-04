# #1144 Email campaigns: Declined chip, Don't approve in approval/reminder emails, and what is already built

**Status:** Published at https://kartboy16.github.io/fc-mocks/1144/. Not agent-ready. Soft Dev hold until Alex or the reporter picks a direction.
**Track:** staging (PR target `staging` only, as the issue says). **Risk:** `risk:high` (Email Campaigns UI and email sending). PR opened by `ftt-dev-bot`; Alex merges to main. Do not add the agent-ready label until a direction is picked.
**Related:** #909 (staff decline in the Approval email dialog, already on staging), #389 (decline so reminders stop), #1107 (one-time approve link states), #873 / #1124 (logging emailed decisions), #416.

## Read this first: most of ask 1 and part of ask 2 already exist on staging

I read two read-only clones of `kartboy16/content-library`: `main` at 25956ea and `staging` at 9a87f55 (Dec 3). The issue text describes `main`. `staging` is ahead:

| Ask in the issue | On `main` (production) | On `staging` | Left to build |
|---|---|---|---|
| 1. Staff action in the Approval email dialog, optional note, stops reminders | Not there | **Built (#909).** "Decline request" button for admin or "Log in as" support, confirm step ("Decline this approval request?"), "Reason (optional)", red banner, "Declined by Jane Admin (admin) · date", "Undo decline", reminder switch locked off | Nothing required. Optional rename to "Mark declined" |
| 2. Declined chip in the approval column | Not there (list shows "Sent") | Chip label **Declined** exists, but it renders **amber** (same colour as "Not sent"), with no who/when | Red outlined chip, "by staff / by advisor · date" caption, richer tooltip |
| 3. Don't approve in approval and reminder emails | Not there | **Not there.** `buildApprovalEmailBannerHtml` already declares a `declineUrl` parameter but never uses it, and `sendCampaignApprovalEmailInternal` never passes one | **The real build** |
| 4. Undo, already-declined link | Landing page decline only, no undo | Staff undo any time (built); advisor in-app undo window 10 s (built); link pages have gaps listed below | Decide and fix the link-page states |

So the reported event (advisor replies "Decline please", staff can only switch reminders off) matches **production today**. Staging already fixes the staff side; shipping #909 to main is a separate release question (Question 1 below).

## Sources (verified by reading; nothing was run)

**Staging 9a87f55**
- `imports/ui/EmailCampaigns/ApprovalEmailDialog.jsx`: `handleDeclineRequest` and `handleUndoDecline` call `emailCampaigns.decideAdvisorApproval` with `viaApprovalModal: true`; banner `data-testid="declined-banner"`; footer "Undo decline"; `isAdminActor` comes from `userRoles.isAdmin` or an impersonation session.
- `imports/utils/approvalDeclineRequest.js`: `DECLINE_COPY`, `canShowDeclineRequest` (SES only, admin or support actor only, pending only), `canShowUndoDecline`, `formatDeclinedByLine`.
- `imports/utils/advisorThenCompliance.js`: `applyAdvisorDecline` sets `advisorApprovalStatus: 'declined'`, `declinedByAdvisorAt`, `declinedByAdvisorBy`, `declinedByAdvisorByName`, `declinedByAdvisorByRole`, `declinedByAdvisorReason`, `declinedNote`, `approvalAutoResendDisabled: true`, and `declinedUndoAnytime: true` when from the dialog; `applyUndoDecline` (admin undo any time, reminders stay off); `applyAdvisorApprove` refuses a declined campaign unless inside `advisorDeclineUndoUntil`; `ADVISOR_DECLINE_UNDO_MS` is 10 s.
- `server/advisor-then-compliance.js`: `emailCampaigns.decideAdvisorApproval`, `resolveDecisionActor`, `notifyFttAdvisorDecline` (Slack text includes advisor name, subject, who, via, IP/UA, note, deep link).
- `imports/ui/EmailCampaigns/SESCampaignsList.jsx`: `getApprovalLabel` (about line 1761) returns `{ label: 'Declined', tooltip: reason or 'Reminders stopped' }` with no `color`; the chip colour ternary (about line 2035) only maps the label `'Declined by advisor'` to error, so plain `Declined` falls through to `warning` (amber).
- `imports/utils/sesFromEmail.js` `buildApprovalEmailBannerHtml`: one green "Review & approve" button, the line "Opens a page where you click Approve to finish. Nothing is approved until then.", and the expiry line. `declineUrl` is in the signature (line ~112) and unused. `server/ses-methods.js` (`sendCampaignApprovalEmailInternal`, `isReminder` branch) builds `approveUrl` with `buildActionUrl(...)` and passes no decline URL. Reminders use the same builder, so one change covers both emails.
- `server/api/ses-campaign-approval.js` + `imports/utils/emailActionConfirmPages.js`: the landing page already has Approve campaign and **Don't approve** buttons and an optional note; GET/HEAD never write; decisions are POSTs with CSRF and a single-use hashed token. `actionForms` has a `declineOpen` flag, but `renderEmailActionConfirmPage` always passes `declineOpen: false`.
- `server/ses-email-link-approval.js` `decideSesCampaignFromEmailLink` is the landing-page write (unchanged between main and staging). It is a **separate code path** from `decideEmailAdvisorApproval`.
- Schedulers: `server/ses-campaign-scheduler.js` skips `advisorApprovalStatus: 'declined'` and `declinedByAdvisorAt` rows; `server/ses-approval-email-reminder-scheduler.js` excludes declined rows and calls `remindersShouldStop`.
- `ses.duplicateCampaign` (read on main) copies none of the decline fields, so "duplicate to start over" is safe.

**Main 25956ea:** has the landing-page decline and the scheduler guards, but none of `approvalDeclineRequest.js`, the dialog decline UI, or a Declined chip.

**Mailchimp:** its approval email already has a "Decline" link to its landing page (`server/mailchimp/html-messages.js`, `declineUrl` built with `APPROVAL_SEND_INTENT_DONT_SEND`), so this proposal gives SES the same idea. Mailchimp is out of scope.

## Gaps found in the existing code (these shape the directions)

1. **Send now is not guarded.** The decline check lives only in the scheduler (`checkScheduledCampaignGate`). `ses.sendCampaign` with no cool-down goes straight to `doSendSESCampaign`, which only checks compliance. The client approval gate (type APPROVED, stored as `approvalOverrideAt`) is built for unapproved campaigns, and a declined campaign is also unapproved, so it very likely offers the same override. So a declined campaign can probably still be sent by hand. (Read only; not run, so confirm in staging before building.)
2. **Approve overrides a decline on the link path.** `sesApproveSelector` in `ses-email-link-approval.js` matches declined campaigns, so a stale open tab can approve after a decline. The in-app path (`applyAdvisorApprove`) refuses. The two paths disagree.
3. **Decline overrides an approval on the link path.** `sesDeclineSelector` does not exclude approved campaigns, so a stale tab can flip an approved, unsent campaign to declined and set `approved: false`.
4. **A used link shows "Already approved".** `pageStateForCampaign` maps `tokenStatus === 'used'` to the "Already approved" page even when nothing was approved (for example after a staff undo of a link-made decline).
5. **Landing decline does not set `approvalAutoResendDisabled` or the name/role fields.** Reminders still stop because the scheduler checks decline, but the audit fields differ from a dialog decline.
6. **The Declined chip is amber** (above).
7. **Staging reuses the landing "Not approved" copy for staff declines**: "We've let our team know" is odd when our team did it.

## Recommendation

**A. Quiet link next to Approve, staff-only undo.** Add a plain "Don't approve" text link beside the "Review & approve" button in the approval email and every reminder. It opens the same landing page with the note box already open; the decline needs a click on that page's Don't approve button (POST). Chip goes red with who and when. After a decline the link page is final for the advisor; staff can undo from the dialog (built). It is the smallest build, matches how Alex framed the scanner rule, and keeps the existing, tested #909 flow as the only undo.

**B. Two equal buttons, advisor can change their mind.** Same email, but "Don't approve" is a button the same size as Approve. After declining, the landing page offers "Approve campaign" until the campaign sends. More forgiving for a mis-click; weaker audit story and one more state to test.

**C. Own decline page, staff-only undo.** The link opens a decline-only page (reason box, one big Don't approve button, a small "review and approve instead" link) so there is no Approve button next to it. Safest against mis-clicks, one more page to build and keep in sync.

## What the mock shows

All three directions share the dialog (shown exactly as built on staging) and the chip proposal. They differ in the emails and link pages.

| Screen | Where | A | B | C |
|---|---|---|---|---|
| Campaigns list | `SESCampaignsList.jsx` | Red outlined **Declined** chip, caption "by staff · Dec 4" or "by advisor · Dec 4", tooltip with who, when, reason, "Reminders stopped"; Send arrow disabled on declined rows | same | same |
| Approval email dialog | `ApprovalEmailDialog.jsx` | As built (#909) | same | same |
| Approval email and reminder email | `sesFromEmail.js` | Green button + text link "Don't approve" | Green button + outlined button | Same as A |
| Landing page (link) | `emailActionConfirmPages.js` | Existing page; "Don't approve" link opens it with the note box open | same as A | Don't approve link opens a decline-only page |
| After a decline | same page | "Not approved", no buttons | "Not approved" + "Changed your mind? Approve campaign" | "Not approved", no buttons |
| Link opened after a decline | same page | "Not approved" with who/when, no buttons | Same + Approve button until sent | Same as A |
| Decline link after approval | same page | "Already approved, too late to decline here" | same | same |
| Link already used (not approved) | same page | "This link was already used" (fixes gap 4) | same | same |

## States

- **Campaigns list:** normal, loading (skeleton rows), empty, error (alert). Chip toggle shows today's amber chip next to the proposal.
- **Dialog:** pending, confirm decline, saving, decline error ("Could not decline this request. Nothing was changed."), declined (banner, who/when, reminders locked off), undone (reminders stay off hint), approved (no decline controls), viewing as advisor (no Decline request or Undo decline).
- **Link page:** confirm, just declined, just approved, link after decline, decline link after approve, link already used, expired, error, already sent.
- **Phone (390):** list scrolls sideways, dialog goes full screen with stacked buttons (as built), link page keeps the sticky Approve / Don't approve bar.

## Answers to the open questions (proposed defaults)

1. **Can a decline be undone?** Staff: yes, any time before the campaign is sent, from the dialog ("Undo decline", already built). Reminders stay off after an undo; staff turn them on and press Resend now to issue a fresh link. Advisor: no in A and C (they reply to the email and staff undo it); in B yes, from the link page until the campaign sends. The 10-second in-app advisor undo that exists today is unchanged.
2. **What does an already-declined link show?** "Not approved", the date, and who declined (you / our team on your behalf), plus "reply to the approval email if that's not right" (A, C). No buttons. B adds an Approve button.
3. **What does the Approve link show after a decline?** The same page (opening a link never changes anything). A and C also change the server so a stale tab cannot approve over a decline (gap 2). B keeps today's rule on purpose.
4. **What does the Don't approve link show after an approval?** "Already approved, too late to decline here, reply to the approval email." The server also refuses the decline (gap 3).
5. **What does a used link show?** "This link was already used. Nothing changed." (replaces the wrong "Already approved").
6. **Who can decline from the dialog?** Admin or "Log in as" support only (as built). A plain advisor sees the banner but no buttons.
7. **Does an advisor get an email when staff decline for them?** No (default).
8. **Slack:** keep `#email_campaign_declined`. Add advisor email, campaign id and status to the line so it meets the acceptance criterion (name, email, campaign id and name, status).
9. **Button name:** keep the built **Decline request** label. Renaming to "Mark declined" is a one-line change if Alex or the reporter prefers.

## Data model

No new collections. Existing fields are reused: `advisorApprovalStatus`, `declinedByAdvisorAt`, `declinedByAdvisorBy`, `declinedByAdvisorByName`, `declinedByAdvisorByRole`, `declinedByAdvisorReason`, `declinedNote`, `declinedVia`, `declinedUndoAnytime`, `approvalAutoResendDisabled`, `advisorApprovalEvents`.
- **A, C:** none new. The link-page decline should also write `declinedByAdvisorByName` (recipient email) and `approvalAutoResendDisabled: true` for audit parity (gap 5).
- **B:** one new field on the link-page decline, `declinedUndoUntilSent: true`, so the Approve button on the declined page can be gated without a time window. The landing approve path clears the decline fields as `applyAdvisorApprove` does today.
- **Chip caption:** derived, no field. "staff" when `declinedByAdvisorByRole` is admin or support, else "advisor".

## Copy

Existing strings are reused unchanged. New or changed strings are marked with a dashed amber underline in the mock. None of them is compliance or legal text; they are plain UI wording that Alex or the reporter should still confirm.
- Email: "Don't approve" (button text already exists on the landing page); note line "Both links open a page where you click a button to finish. Nothing is approved or declined until then."
- Link page, link after decline: "This campaign was marked not approved on {date} by {you | our team on your behalf}. It won't send." and "If that's not right, reply to the approval email."
- Link page, decline after approve: "Approved by {email} on {date}. It's too late to decline from this link. Reply to the approval email and our team will help."
- Link page, used link: "This link was already used. Nothing changed on this campaign. Check the latest approval email for a current link, or reply to it."
- B only: "Changed your mind? You can still approve until the campaign has been sent. Nothing happens until you click."
- C only: "Don't approve {campaign}?", "This campaign won't send. We'll let our team know. Nothing happens until you click the button.", "Not what you meant? Review and approve instead".
- Chip tooltip: "Declined by {name (role) | the advisor} · {date} · Reason: {note} · Reminders stopped".

## Desktop vs mobile

The dialog and chip need no new layout. The email buttons wrap on narrow screens; in B the two buttons stack. The link page already has a sticky Approve / Don't approve bar on phones; in C the decline-only page has one full-width red button.

## In scope

- `sesFromEmail.js` + `ses-methods.js`: Don't approve link (A, C) or button (B) in the approval email and every reminder, built from the same per-recipient token URL with an `intent=decline` query. GET still writes nothing.
- `ses-campaign-approval.js` + `emailActionConfirmPages.js`: open the note box on `intent=decline` (use the existing `declineOpen`), the new link-page states and copy, the used-link fix, and (C) the decline-only page.
- `ses-email-link-approval.js`: guards for gaps 2 and 3 (A, C), audit parity (gap 5), Slack line with advisor email, campaign id, status.
- `SESCampaignsList.jsx`: red outlined chip, caption, tooltip, disabled Send arrow on declined rows.
- Send path guard: refuse a declined campaign in `ses.sendCampaign` / `doSendSESCampaign` (gap 1).
- Mocha tests with generic fixtures (Jane Advisor, example.com, Your Firm Name): each state above, the scanner rule (GET/HEAD/prefetch of both links changes nothing), reminders stop after a decline, send-now refused.

## Out of scope

- The staff dialog flow (built in #909); a rename is optional.
- Mailchimp approval emails and dialog.
- Unifying the two decline write paths into one function (recommended follow-up).
- Replying-by-email capture of decisions (#873, #1124).
- Emailing the advisor after a staff decline.
- Merging #909 to main (release question).

## Risk

`risk:high`: email content and links, approval gating, send path. The scanner rule is the main hazard: both links must stay GET-safe, and tests must cover prefetch of the new link. Use no live approval emails to real advisors during FC Tester runs.

## Agent-time estimate (real agent time: cloud build + FC Tester on staging + fix loop)

| Part | A | B | C |
|---|---|---|---|
| Email link / button, both emails, tests | 15-25 min | 15-25 min | 15-25 min |
| Link page states, copy, used-link fix, note pre-open | 25-40 min | 25-40 min | 25-40 min |
| Decline-only page (C) | - | - | 25-40 min |
| Advisor undo from the link (B) | - | 30-45 min | - |
| Server guards (gaps 2, 3, 5) and Slack line | 20-30 min | 15-25 min | 20-30 min |
| Chip, caption, tooltip, disabled Send, send-path guard | 25-45 min | 25-45 min | 25-45 min |
| Mocha tests across the above | 20-30 min | 25-40 min | 25-35 min |
| FC Tester staging pass + fix loop | 50-80 min | 60-95 min | 60-95 min |
| **Total** | **about 2.5 to 4 h** | **about 3.5 to 5 h** | **about 3.5 to 5 h** |

Estimates assume one cloud agent session and two FC Tester rounds. Not human development days.

## Questions for Alex or the reporter (proposed defaults)

1. Ship #909 to main now? The reported problem still happens on production until it does. Default: yes, as its own risk:high port, independent of this issue.
2. Pick A, B or C. Default: A.
3. Keep "Decline request" or rename to "Mark declined"? Default: keep.
4. Should the Send arrow and send-now refuse declined campaigns? Default: yes.
5. Should staff decline email the advisor? Default: no.
6. Should an advisor be able to undo from the link (B)? Default: no.
7. Slack channel and fields. Default: keep `#email_campaign_declined`, add advisor email, campaign id, status.
