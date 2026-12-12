# #1250 follow-up build contract: approve from the "✓ Sent" chip

Issue: https://github.com/kartboy16/content-library/issues/1250 · Mocks: https://kartboy16.github.io/fc-mocks/1250-approve/ · Parent mock: https://kartboy16.github.io/fc-mocks/1250/ (B, chosen)
Recommended: **A**. Not yet picked by Alex. Risk: **risk:high** (compliance / email). Not agent-ready; that label is Alex's call.

## Problem (one sentence)
Alex (Dec 12, 7:52 AM PT): "I still need the ability to approve just like the regular chip." A campaign whose compliance copy went out with a website post shows "✓ Sent", but there's no way to record the compliance officer's answer, so it never becomes "Confirmed".

## What the regular chip really does (staging, read-only)
- Files: `imports/ui/EmailCampaigns/sesComplianceHelpers.js` (`emailComplianceLabel`), `SESCampaignsList.jsx`, `ComplianceReviewDialog.jsx`, `imports/utils/complianceSentLabel.js`, `server/ses-methods.js` (`ses.confirmCampaignCompliance`), `server/mailchimp/campaigns-methods.js`.
- **No Approve or Decline on the chip.** States: "—", Pending confirmation (orange, filled), Scheduled (blue, caption), Copy failed (red), Confirmed (green, filled), Stopped (grey, advisor declined), plus #1250's "✓ Sent" (green, outlined, caption) and "Declined by compliance" (red).
- **Approve** happens on Send or Schedule: the "Confirm compliance approval" dialog (xs): "This campaign must be approved by your compliance officer before sending. Confirm that you have received approval, then type APPROVED below to continue." Field "Type APPROVED to confirm"; Confirm is disabled until it matches (case-insensitive); error shows under the field. It calls `ses.confirmCampaignCompliance(advisorId, campaignId)`: owner or admin; throws unless `sendToCompliance` and `complianceStatus === 'pending'`; sets `complianceStatus: 'approved'`, `complianceConfirmedAt`, `complianceConfirmedBy`, `complianceApprovedAt`; the chip becomes Confirmed. Mailchimp has an equivalent (idempotent if already approved).
- Clicking "Pending confirmation" after the copy went out only opens the read-only "Compliance review email" dialog (Close only).
- **Decline for compliance does not exist.** "Declined by compliance" is a label for `complianceStatus === 'rejected'` or `declinedByComplianceAt`, and nothing in the app sets either. (The advisor's own Approve/Decline on the approval email is a different feature.)
- **Why the existing method can't be reused as is for ✓ Sent:** a campaign that got its copy with a website post keeps `sendToCompliance` false and `complianceStatus` not pending (#1250 rule), so the method throws. And once `complianceStatus` is `'approved'`, `complianceSentWithPostApplies` is false and the label falls through to "—".

## Options
- **A (recommended): Approve in the Sent details dialog.** Footer button "Approve" (owner or admin, only while the chip is ✓ Sent). Opens the existing "Confirm compliance approval" dialog, wording unchanged. On Confirm: chip ✓ Sent → Confirmed (tooltip "Confirmed {date}"); the dialog's new "Compliance decision" block shows who recorded it and when. Both entry points (card chip, list chip) open the same dialog.
- **B: A + Decline.** A second footer button. New short dialog "Decline compliance" with an optional reason (PLACEHOLDER wording). Chip → "Declined by compliance"; the decision block shows who, when, and the reason.
- **C: email links.** The compliance email to the officer gets one-time Approve and Decline links (PLACEHOLDER wording). The link opens a white-label page ("Compliance review", post name, Jane Advisor, Your Firm Name) with Approve / Decline; a second click confirms (POST); Decline has an optional reason. The chip updates by itself. The advisor's own copy (to the advisor) has **no links**. The details dialog shows "Waiting for a compliance decision", the link expiry, and Resend the links / See the email.

## Screens and states (each option)
Before (✓ Sent, with caption) · After approve (Confirmed) · After decline (B, C: Declined by compliance) · Confirm dialog (A, B) · saving · error ("Failed to confirm" under the field) · already handled by someone else (shows the saved decision) · other user (no buttons, hint "Only the advisor who owns this, and admins, can record a decision.") · phone 390 (dialogs go full-width). C adds: email, landing page (open / used / expired / confirm step), "Awaiting compliance reply" caption on the chip.

## Copy
Existing wording reused for A and the Approve step in B. Everything new is a **PLACEHOLDER** for Alex: the Decline dialog, the email block ("Once you have reviewed the attachment, please let us know your decision", "This link works once and expires {date}. Please don't forward this email."), and the landing page. No compliance or legal copy was invented.

## Server needs
1. **Approve (A, B):** new method `compliance.confirmSentWithPost({ campaignId, provider })` (or extend `ses.confirmCampaignCompliance`): owner or admin; allowed when the campaign is ✓ Sent (`complianceSentWithWebsitePost` with a copy sent and not pending/approved/rejected); idempotent; sets the same approved fields plus `complianceConfirmedVia: 'sent-details'`. SES and Mailchimp.
2. **Labels:** `emailComplianceLabel` (and the Mailchimp helper): add an approved-with-post branch before the "—" fallback so it reads Confirmed.
3. **Read:** the details method returns the decision (status, when, who, reason, via).
4. **Decline (B, C):** method that sets `complianceStatus: 'rejected'`, `declinedByComplianceAt`, `complianceDeclineReason`, actor; the label already exists. Check that nothing else treats 'rejected' as a send gate.
5. **C only:** token collection (hashed, `expiresAt`, `usedAt`, `revokedAt`, campaignId, recipient; follow the existing one-time-link token pattern), public GET page and POST decision routes, an email variant with links for compliance only and a links-free variant for the advisor copy (`server/website-compliance-pdf.js`), resend that revokes older links, expiry handling.

## In scope / out of scope
In: the chosen option, both entry points, SES and Mailchimp, tests, FC Tester pass on staging. Out: changing the existing send/schedule gate, the advisor's approval-email Approve/Decline, Red Oak (external mode), campaigns that have their own review flow (they keep Pending/Confirmed), website posts with no linked campaign (no Approve, default), notifications to the advisor.

## Desktop vs mobile
Desktop: dialog 620 px, confirm dialog xs. Phone (390): dialogs full-width, buttons stack; the email and page in C are single-column.

## C risks
Forwarded email: anyone with the link can decide (single use, expiry default 7 days, "don't forward" line, decision records the address the link was sent to, resend revokes old links). Mail scanners: GET only shows the page, the decision is a POST on a second click. Token handling: random, hashed at rest, never logged. Race with the advisor: first decision wins, the other sees "already recorded". White-label: sender, link host and page carry no FC name or domain; the link host is an open question.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Build (UI + server) | FC Tester + fix loop | Total |
|---|---|---|---|
| **A** | 1.75–2.5 h | 0.75–1 h | **2.5–3.5 h** |
| B | 2.25–3.25 h | 1–1.5 h | 3.25–4.75 h |
| C | 3.5–4.5 h | 1.5–2 h | 5–6.5 h |

Excludes the three #1250 PRs already planned.

## Email option check
An email option makes sense **alongside** A, not instead of it: officers already answer by email, so C fits as a follow-on, but it adds tokens and public pages, so ship A first.

## Open questions (defaults in brackets, not yet confirmed by Alex)
1. Pick A, B or C. [A]
2. Is Decline wanted? The regular chip has none. [No; add as B later if asked.]
3. Reuse the existing dialog wording even though "before sending" no longer fits? [Yes; new wording is a PLACEHOLDER until Alex supplies it.]
4. For C: which host serves the links, and how long do they last? [The advisor's own domain; 7 days.]
5. Website post with no linked campaign: show Approve? [No.]
6. Notify the advisor by email when the officer answers (C)? [No.]
