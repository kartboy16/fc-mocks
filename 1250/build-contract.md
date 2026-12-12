# #1250 Build contract: "Sent" in the Email Campaigns Compliance column + compliance send details

Issue: https://github.com/kartboy16/content-library/issues/1250
Mocks: https://kartboy16.github.io/fc-mocks/1250/
**✓ Chosen: B — Send details dialog** (Alex, Dec 11, 2026). B is the spec. A and C were not chosen (see the appendix). Only the direction is confirmed; the open-question defaults are not yet confirmed by Alex. Risk: **risk:high** (compliance / email). Not agent-ready; that label is Alex's call.

## Problem (one sentence)
When a post goes out through "Send to multiple advisors" to an advisor with the Email-content category, the compliance email (website-post PDF + campaign PDF) goes out and the card says "Compliance · sent", but the Email Campaigns Compliance column shows "—" or "Pending confirmation", and nowhere can Alex see who got it or what the email said.

## Root cause (read-only, staging)
1. **Column logic.** `imports/ui/EmailCampaigns/sesComplianceHelpers.js` → `getSesComplianceLabel` / `emailComplianceLabel`, used by `SESCampaignsList.jsx`. It reads campaign fields only: `sendToCompliance` false → "—"; `complianceStatus === 'approved'` → Confirmed; `complianceCopyError` → Copy failed; future `complianceCopyScheduledAt` → Scheduled; **everything else, even after the copy went out, → "Pending confirmation"**. There is no "Sent" state.
2. **The website-post send never stamps SES campaigns.** `server/website-compliance-pdf.js` stamps only the `WebsitePostQueue` row (`compliancePdfSentAt`, `compliancePdfToEmail`, `complianceEmail`, `complianceOfficerName`, `compliancePdfCopyToEmails`, `compliancePdfMessageIds`, `compliancePdfBytes`, errors). Only a linked **Mailchimp** campaign is stamped (#1241, `stampComplianceSentWithWebsitePost` in `server/mailchimp/compliance-email-stamp.js`, staging only). A linked **SES** campaign (`complianceCampaignRef.provider === 'ses'`) is not, so it stays "—". (Software developer's server fix covers this; this contract builds on it.)
3. **Card chip.** `imports/ui/components/CompliancePdfStatus.jsx` (`getCompliancePdfChipProps`, label "Compliance · sent"), shown by `PostEmailStatusStrip.jsx`. It already opens `CompliancePdfStatusDialog` (recipients box, Sent / Delivered / Opens / Clicks, event history, Resend) via `website.getCompliancePdfStatus`. It has no "View email", no attachments, no advisor copy, and no link to the campaign.
4. **Is the sent email stored? No.** The subject is built at send time (`Compliance: {post} [ADV…-HTML-…]`), the body comes from `buildComplianceBodyHtml`, the advisor copy prepends `buildComplianceCopyNoteHtml`, and both PDFs are rendered in memory and attached. Only message IDs, recipients, times, PDF byte size and engagement are saved. SES review copies (`server/ses-methods.js`) save only `complianceCopySentAt` / `complianceCopyMessageId`. So **"View email" must rebuild older sends**, and we should store a snapshot from now on.

## Screens
- **Email Campaigns list (SES; Mailchimp list same rule)**: Compliance column gets a new state **"✓ Sent"** (outlined green, caption "Dec 11, 9:12 AM", tooltip "Sent {date} · click for details"), clickable. Other states unchanged: Pending confirmation, Scheduled, Copy failed, Confirmed, "—" (not required).
- **Content library card**: chip unchanged ("Compliance · sent"); click opens the new view instead of today's status dialog.
- **Send details (shared component, both entry points open the same view)**: title "Compliance email sent" + post name + advisor. Rows: Sent, To (+ officer name), Copy to, Advisor, Sent with. "What went out": Website post PDF ✓/–, Email campaign compliance copy ✓ (attached / own review email) or – (no linked campaign). "Emails sent": one row per email (compliance email, advisor copy, campaign review copy) with delivery status and **View email**. Footer: Resend (existing confirm, unchanged), Open campaign / Open post (cross-link), Close.
- **View email**: tag "Copy of the sent email" or "Rebuilt preview"; Subject, From, To, Date; body; attachment chips (PDF name + size, click downloads).
  - **B (chosen, the spec)**: centred dialog (sm); View email widens it to a two-pane (details left, email right) on desktop; on phone it's full-screen and the email replaces the details with "← Send details".

## States
Both emails (post PDF + campaign PDF + advisor copy) · Website post only · Campaign only (SES review copy, list entry) · Advisor copy failed (warning + Resend copy; chip stays Sent) · Older send (rebuilt preview banner, PDFs regenerated on download) · Loading (spinner + skeleton) · Error ("Couldn't load the send details…" + Try again). Not-sent campaigns keep their existing chips and are not clickable.

## Copy
Use "news page", never "Insights"/"blog". The email body shown is the app's existing template. Rebuilt banner: "This was sent before FC kept a copy of compliance emails, so this preview is rebuilt from the post as it is now. If the post was edited after {date}, it may not match what was sent." No compliance or legal copy was written; any new compliance wording is a PLACEHOLDER for Alex.

## Server needs
1. (Software developer's fix, separate PR) stamp linked SES campaigns as compliance-sent from `website-compliance-pdf.js`, plus #1241/#1242 to main.
2. `emailComplianceLabel` (and the Mailchimp helper): new `state: 'sent'`, label "Sent", when `complianceSentWithWebsitePost` / `complianceEmailSentAt` is set and no confirmation step applies.
3. Read-only method `compliance.getSendDetails({ queueId } | { campaignId })` (owner or admin): resolves the link both ways (queue → `complianceCampaignRef`, campaign → `complianceWebsiteQueueId`), returns sent time, recipients, officer, copy recipients, per-email status (reuse `website.getCompliancePdfStatus` events), and what went out.
4. Snapshot at send time, from now on: subject, from, to, body HTML (size-capped) and attachment names/sizes for the compliance email and advisor copy, on the queue row (or a small log collection). `compliance.getSentEmail({ id })` returns the snapshot, or a rebuilt preview with `rebuilt: true` for older sends.
5. PDF download: regenerate on demand (labelled rebuilt for older sends) unless Alex wants the PDFs stored (open question 3).

## In scope / out of scope
In: the Sent chip, the shared details view at both entry points, View email, snapshot from now on, read methods, tests, FC Tester pass. Out: changing who gets compliance emails, the confirmation flow, Distribute linking (Software developer's question d), other post types unless they share the fix, storing old emails retroactively.

## Desktop vs mobile
Desktop: list chip in the table; B dialog 620 px, 1040 px two-pane with the email. Phone (390): table scrolls sideways as today; B goes full-screen and View email swaps in place.

## Estimate (real agent time: cloud build + FC Tester + fix loop; excludes Software developer's SES stamp PR)
| Option | UI | Server (read methods + snapshot + label) | Total |
|---|---|---|---|
| **B (chosen)** | 1.75–2.5 h | 1.75–2.5 h | **3.5–5 h** |

## Open questions (defaults in brackets: default, not yet confirmed by Alex)
1. Direction: **B, confirmed by Alex** (Dec 11, 2026).
2. When the compliance email went with the website post, show "Sent" even if the advisor's compliance mode normally waits for confirmation? [Yes for website-post sends; campaigns with their own review flow keep Pending confirmation / Confirmed.]
3. Store the PDFs themselves for an exact record, or regenerate on download? [Store subject/body/attachment names now; regenerate PDFs on download; storing PDFs adds about 0.5–1 h plus storage.]
4. Who can open the details and View email? [Owner advisor and admins, same as today's status dialog.]
5. Keep Resend and the editable recipients box from today's dialog? [Keep Resend with its existing confirm; drop the always-on recipients box from the view, edit only inside Resend.]
6. Show the advisor's own copy as a row? [Yes.]

## Appendix: directions not chosen
- **A. Popover on the chip (not chosen):** popover under the chip (bottom sheet on phone); View email opens a second dialog. Estimate 3–4.5 h.
- **C. Side drawer with timeline (not chosen):** right drawer with a timeline (sent to advisors → compliance email → advisor copy → campaign marked Sent → delivered/opened) and each email as an expandable inline preview. Estimate 4.5–6.5 h.
