# #1250 Build contract: "Sent" in the Email Campaigns Compliance column + compliance send details

Issue: https://github.com/kartboy16/content-library/issues/1250
Mocks: https://kartboy16.github.io/fc-mocks/1250/
**✓ Chosen: B — Send details dialog** (Alex, Dec 11, 2026). B is the spec. A and C were not chosen (see the appendix). The direction and all open questions are confirmed by Alex (9:52 PM PT Dec 11), with a go past the build freeze, built on the box. Risk: **risk:high** (compliance / email). Not agent-ready; that label is Alex's call.

## Problem (one sentence)
When a post goes out through "Send to multiple advisors" to an advisor with the Email-content category, the compliance email (website-post PDF + campaign PDF) goes out and the card says "Compliance · sent", but the Email Campaigns Compliance column shows "—" or "Pending confirmation", and nowhere can Alex see who got it or what the email said.

## Root cause (read-only, staging)
1. **Column logic.** `imports/ui/EmailCampaigns/sesComplianceHelpers.js` → `getSesComplianceLabel` / `emailComplianceLabel`, used by `SESCampaignsList.jsx`. It reads campaign fields only: `sendToCompliance` false → "—"; `complianceStatus === 'approved'` → Confirmed; `complianceCopyError` → Copy failed; future `complianceCopyScheduledAt` → Scheduled; **everything else, even after the copy went out, → "Pending confirmation"**. There is no "Sent" state.
2. **The website-post send never stamps SES campaigns.** `server/website-compliance-pdf.js` stamps only the `WebsitePostQueue` row (`compliancePdfSentAt`, `compliancePdfToEmail`, `complianceEmail`, `complianceOfficerName`, `compliancePdfCopyToEmails`, `compliancePdfMessageIds`, `compliancePdfBytes`, errors). Only a linked **Mailchimp** campaign is stamped (#1241, `stampComplianceSentWithWebsitePost` in `server/mailchimp/compliance-email-stamp.js`, staging only). A linked **SES** campaign (`complianceCampaignRef.provider === 'ses'`) is not, so it stays "—". (Software developer's server fix covers this; this contract builds on it.)
3. **Card chip.** `imports/ui/components/CompliancePdfStatus.jsx` (`getCompliancePdfChipProps`, label "Compliance · sent"), shown by `PostEmailStatusStrip.jsx`. It already opens `CompliancePdfStatusDialog` (recipients box, Sent / Delivered / Opens / Clicks, event history, Resend) via `website.getCompliancePdfStatus`. It has no "View email", no attachments, no advisor copy, and no link to the campaign.
4. **Is the sent email stored? No.** The subject is built at send time (`Compliance: {post} [ADV…-HTML-…]`), the body comes from `buildComplianceBodyHtml`, the advisor copy prepends `buildComplianceCopyNoteHtml`, and both PDFs are rendered in memory and attached. Only message IDs, recipients, times, PDF byte size and engagement are saved. SES review copies (`server/ses-methods.js`) save only `complianceCopySentAt` / `complianceCopyMessageId`. So **"View email" must rebuild older sends**, and we should store a saved email + PDF from now on (7 years).

## Screens
- **Email Campaigns list (SES; Mailchimp list same rule)**: Compliance column gets a new state **"✓ Sent"** (outlined green, caption "Dec 11, 9:12 AM", tooltip "Sent {date} · click for details"), clickable. Other states unchanged: Pending confirmation, Scheduled, Copy failed, Confirmed, "—" (not required).
- **Content library card**: chip unchanged ("Compliance · sent"); click opens the new view instead of today's status dialog.
- **Send details (shared component, both entry points open the same view)**: title "Compliance email sent" + post name + advisor. Rows: Sent, To (+ officer name), Copy to, Advisor, Sent with. "What went out": Website post PDF ✓/–, Email campaign compliance copy ✓ (attached / own review email) or – (no linked campaign). "Emails sent": one row per email (compliance email, advisor copy, campaign review copy) with delivery status and **View email**. Footer: Resend (existing confirm, unchanged), Open campaign / Open post (cross-link), Close.
- **View email**: tag "Copy of the sent email" (saved for 7 years); Subject, From, To, Date; body; attachment chips (PDF name + size, click downloads).
  - **B (chosen, the spec)**: centred dialog (sm); View email widens it to a two-pane (details left, email right) on desktop; on phone it's full-screen and the email replaces the details with "← Send details".

## States
Both emails (post PDF + campaign PDF + advisor copy) · Website post only · Campaign only (SES review copy, list entry) · Advisor copy failed (warning + Resend copy; chip stays Sent) · Older send (details only: "Email not saved" instead of View email) · Loading (spinner + skeleton) · Error ("Couldn't load the send details…" + Try again). Not-sent campaigns keep their existing chips and are not clickable.

## Copy
Use "news page", never "Insights"/"blog". The email body shown is the app's existing template. Older-send note: "Email not saved. This was sent before FC started saving compliance emails, so only the send details are available." No compliance or legal copy was written; any new compliance wording is a PLACEHOLDER for Alex.

## Server needs
1. (Software developer's fix, separate PR) stamp linked SES campaigns as compliance-sent from `website-compliance-pdf.js`, plus #1241/#1242 to main.
2. `emailComplianceLabel` (and the Mailchimp helper): new `state: 'sent'`, label "Sent", when `complianceSentWithWebsitePost` / `complianceEmailSentAt` is set and no confirmation step applies.
3. Read-only method `compliance.getSendDetails({ queueId } | { campaignId })` (owner or admin): resolves the link both ways (queue → `complianceCampaignRef`, campaign → `complianceWebsiteQueueId`), returns sent time, recipients, officer, copy recipients, per-email status (reuse `website.getCompliancePdfStatus` events), and what went out.
4. Save at send time, from now on: the exact email (subject, from, to, body HTML) and its PDF attachments for the compliance email and advisor copy, kept **7 years** (PDFs in file storage, referenced from the queue row or a small log collection). `compliance.getSentEmail({ id })` returns the saved email; for older sends it returns `notSaved: true` and the UI shows details only.
5. PDF download serves the saved file. No rebuild path.
6. Same fix on the one-post-suggestion approve path (confirmed). Approval status is left alone.
7. Order (confirmed): three staging PRs, all risk:high: (1) mark SES campaigns as compliance-sent (column fix first), (2) save each email and its PDF plus read methods, (3) UI B. Main ports later through the 5 PM list.

## In scope / out of scope
In: the Sent chip, the shared details view at both entry points, View email, saved email + PDF from now on (7 years), read methods, tests, FC Tester pass. Out: changing who gets compliance emails, the confirmation flow, Distribute linking (Software developer's question d), other post types unless they share the fix, storing old emails retroactively.

## Desktop vs mobile
Desktop: list chip in the table; B dialog 620 px, 1040 px two-pane with the email. Phone (390): table scrolls sideways as today; B goes full-screen and View email swaps in place.

## Estimate (real agent time: cloud build + FC Tester + fix loop; excludes Software developer's SES stamp PR)
| Option | UI | Server (read methods + saved email/PDF + label) | Total |
|---|---|---|---|
| **B (chosen)** | 1.75–2.5 h | 2.25–3 h | **4–5.5 h** |

Was 3.5–5 h. +0.5 h because Alex confirmed saving the PDFs for 7 years; dropping the rebuilt preview offsets part of it.

## Open questions: all confirmed by Alex (9:52 PM PT Dec 11)
1. Direction: **B, Send details dialog.** *Confirmed by Alex 9:52 PM PT Dec 11.*
2. "Sent" when it went with the website post: **Yes.** Show "Sent" when the compliance email actually went out, website-post sends included; campaigns with their own review keep Pending confirmation / Confirmed. Approval status is left alone. *Confirmed by Alex 9:52 PM PT Dec 11.*
3. Store the email and PDFs: **Yes, the exact email and its PDFs from now on, kept 7 years.** Older sends show details only (no rebuilt preview). *Confirmed by Alex 9:52 PM PT Dec 11* (changed from my default of rebuilding PDFs).
4. Who can open it: **the advisor who owns it and admins.** *Confirmed by Alex 9:52 PM PT Dec 11.*
5. Recipients box: **no always-on box; recipients are editable only inside Resend** (existing confirm kept). *Confirmed by Alex 9:52 PM PT Dec 11.*
6. Advisor's own copy as a row: **Yes** (rest of the defaults as proposed). *Confirmed by Alex 9:52 PM PT Dec 11.*

"Box OK" in Alex's go means **built on the box** (past the build freeze, since cloud usage is out), not the recipients box.

## Appendix: directions not chosen
- **A. Popover on the chip (not chosen):** popover under the chip (bottom sheet on phone); View email opens a second dialog. Estimate 3–4.5 h.
- **C. Side drawer with timeline (not chosen):** right drawer with a timeline (sent to advisors → compliance email → advisor copy → campaign marked Sent → delivered/opened) and each email as an expandable inline preview. Estimate 4.5–6.5 h.
