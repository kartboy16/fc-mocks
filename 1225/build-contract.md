# #1225 build contract: compliance copy address picker (CreateCampaign + Mailchimp compliance email dialog)

**Status:** waiting on Alex's or marketing's pick. The recommendation is **A**. Not agent-ready; that label is Alex's call.
**Mocks:** https://kartboy16.github.io/fc-mocks/1225/
**Issue:** https://github.com/kartboy16/content-library/issues/1225 · server fix PR #1227 (to staging).
**Risk:** **risk:high**. This is Email Campaigns UI. It ships as a PR to `staging`, FC Tester runs the full Email Campaigns compliance pass, and it reaches `main` only with the next release.

## Problem
Since PR #1227 the server only sends the compliance copy to the advisor's own addresses (`advisorPreferences.complianceEmail`, `advisorPreferences.sendToEmails`, the account emails). Anything else is quietly dropped and replaced with the Compliance Email setting (SES), or the existing system default (Mailchimp). The free-text "Compliance Email" box in `CreateCampaign.jsx` and the "Compliance email" box in `MailchimpComplianceEmailDialog.jsx` still accept any address, so the advisor can type one that will never get the copy, and the Mailchimp resend confirm even names the typed address.

## Who and where
- **Who:** the advisor (owner), or an admin acting as that advisor. Addresses always come from the campaign's advisor, never the signed-in admin. Advisor-facing, so no FC branding or product name in the new copy.
- **Screens:**
  1. `imports/ui/EmailCampaigns/CreateCampaign.jsx`: the "Send copy to compliance?" block (email compliance mode only), the dialog footer, and the existing "Confirm compliance approval" dialog.
  2. `imports/ui/EmailCampaigns/mailchimp/MailchimpComplianceEmailDialog.jsx`: "Next send to" and the "Resend compliance email?" confirm.
- **"Change in Settings" goes to:** Email Campaigns › **Settings** tab › **Compliance Settings** accordion › **Compliance Email** (`SESSettings.jsx` for SES, `MailchimpSettings.jsx` for Mailchimp). Default: open it in a new tab (`/content-library/email-campaigns` with the Settings tab requested; add a `?tab=settings&section=compliance` deep link or reuse `requestEmailCampaignsSettings()` + expand the Compliance accordion), and refetch the address list on window focus so a newly saved address appears without losing the campaign being edited. See open question 3.
- **Not touched:** external (Red Oak) mode, the approval email recipients (#1222/#1224), From address rules (#899), the Compliance Officer Name field, server send logic from #1227.

## Data: one small read-only method (both options)
`campaigns.complianceRecipientOptions(advisorId)` → `{ complianceEmail: string[], sendToEmails: string[], accountEmails: string[] }`, lower-cased and split with the same helpers as `resolveComplianceTo` (`imports/utils/complianceRecipient.js`). Same access as the SES/Mailchimp methods (owner, or admin acting for that advisor via `assertAdvisorOrAdmin`). No writes. It's needed because `sendToEmails` and another user's account emails aren't on the client for an admin acting as the advisor. The UI de-duplicates in group order Compliance Email → Send-to → Account.

## States (both surfaces)
| State | Fixture | A (picker) | B (text box) |
|---|---|---|---|
| Default | Compliance Email compliance@example.com; send-to jane@example.com, office@example.com; account jane.advisor@example.com | Compliance Email pre-selected (as today) | Box pre-filled with the Compliance Email, green "✓ Saved address (Compliance Email)" |
| Several addresses | Compliance Email has 2 addresses | Grouped multi-select menu (Compliance Email / Send-to addresses / Account email), "also Send-to" tag for a duplicate, footer "＋ Add or change an address in Settings ↗" | Info note lists the saved addresses as chips; clicking one fills the box |
| Only one | every source is jane@example.com | Read-only field with a lock: "This is your only saved address. Change in Settings" | Note + box, checked against the one address |
| None saved | no Compliance Email; send-to office@example.com; account jane@example.com | Info alert "No Compliance Email saved yet… Add one in Settings"; picker shows the send-to and account emails, nothing selected | Note + empty box; helper "Type one of your saved addresses, or add a Compliance Email in Settings" |
| Typed outside address | campaign stored with officer@example.net before #1227 | Selection switches to the Compliance Email; amber alert says why once, with Change in Settings | Box keeps officer@example.net with amber border; helper "isn't one of your saved addresses. The copy will go to compliance@example.com instead. [Use compliance@example.com] · Change in Settings" |
| Confirm / summary | default | "Compliance copy goes to …" line under the field, in the CreateCampaign footer, in the Confirm compliance approval dialog, and in the Mailchimp resend confirm (which now names the resolved address) | Same lines, showing the resolved address; the resend confirm adds "You typed …, which isn't one of your saved addresses, so it won't get this copy." |

Blocking rules: with nothing chosen (A) or nothing valid that resolves (B), **Send Now / Save Draft** keep the existing "required" check, with new text "Choose a compliance address, or add a Compliance Email in Settings." Mailchimp **Resend now** is disabled. A typed outside address is never an error in B (the server replaces it); only a non-email entry is red.

## Option A (recommended): picker of the advisor's saved addresses
- Replace the `TextField` with an MUI `Select multiple` + `ListSubheader` groups + `Checkbox` items; `renderValue` shows chips. Value is joined as `"a, b"` into the existing `complianceEmail` state, so the payloads (`ses.createCampaign`, `ses.updateCampaign`, `mailchimp.sendEmailCampaignToCompliance` `complianceEmail`) don't change shape.
- Initial value: stored `campaign.complianceEmail` filtered to allowed addresses; if nothing is left, the Compliance Email setting. If the stored value had an outside address, show the one-time amber alert (state "Typed outside address").
- Exactly one allowed address: read-only field, no menu.
- Helper under the field: "Only your saved addresses can get the compliance copy. Change in Settings".
- Phone: the menu is full width under the field; touch rows ≥ 40 px; chips wrap.

## Option B: keep the text box, add a note and inline check
- Keep the `TextField`. Above it an info `Alert`: "Compliance copies only go to your saved addresses: your Compliance Email, your send-to addresses and your account email. Anything else is replaced. Change in Settings".
- On change, run `resolveComplianceTo` client-side against the method's lists and show: ✓ saved (green helper); ⚠ outside (amber border + helper with the resolved address and "Use {Compliance Email}"); red only for a non-email entry.
- Cheaper, but advisors can still type an address that won't be used; the UI just tells them.

## Copy (new strings; no compliance or legal copy was written)
- "Only your saved addresses can get the compliance copy." · "Change in Settings" · "＋ Add or change an address in Settings"
- Group labels: "Compliance Email" (from Settings, the default) · "Send-to addresses" (set on your account) · "Account email" (the address you sign in with)
- "Compliance copy goes to {addresses}" · "No compliance copy will be sent until you choose an address or save a Compliance Email in Settings."
- Outside address (A): "This campaign was saved with {addr}, which isn't one of your saved addresses, so it can't get the compliance copy. We've switched it to {Compliance Email}. To use {addr}, save it as your Compliance Email first."
- Outside address (B): "{addr} isn't one of your saved addresses. The copy will go to {Compliance Email} instead."
- Existing strings kept verbatim: "Send copy to compliance?", "Confirm compliance approval" body, "Recipient for the next compliance review email", "Compliance copy sent to {to}".
- **PLACEHOLDER (needs Alex):** whether and how to describe the Mailchimp system-default fallback to advisors. The mocks don't mention it and block Send instead (open question 2).

## In scope
- `CreateCampaign.jsx` and `MailchimpComplianceEmailDialog.jsx` UI as above; one shared component (e.g. `ComplianceRecipientField.jsx`) used by both.
- The read-only `campaigns.complianceRecipientOptions` method + tests (owner, admin acting-as, other advisor refused, signed-out refused, de-dup, case-insensitive).
- Client tests for the initial-value rule and the "goes to" resolution (generic fixtures only: compliance@example.com, jane@example.com, officer@example.net).

## Out of scope
- Any change to #1227's server resolution or fallbacks.
- Editing send-to addresses from the advisor UI (today they're set in admin user edit).
- Bulk "Send to multiple advisors", weekly picks and `postSuggestions.createCampaignForUser` (admin flows with no compliance box).
- External (Red Oak) mode.

## Desktop vs mobile
- Desktop: field sits next to Compliance Officer Name (widen from max 280 px to about 420 px for chips); footer summary sits left of the action buttons.
- Phone (390): officer name and address stack full width; footer summary goes above the buttons, which stretch; Mailchimp dialog is near full width (12 px margins), confirm is xs.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Staging PR (incl. read-only method + risk:high FC Tester pass) | Main (next release) | Total |
|---|---|---|---|
| **A** | 2.25–3.5 h | 0.25–0.5 h | **2.5–4 h** |
| B | 1.5–2.25 h | 0.25–0.5 h | 1.75–2.75 h |

## Open questions
1. Pick A or B. I recommend A.
2. With no Compliance Email saved, should the UI block the Mailchimp send (as mocked), or allow it and say it goes to the system default (copy is a PLACEHOLDER)? SES already skips.
3. "Change in Settings": new tab + refetch on focus (as mocked), or close the dialog and jump to Settings (risks losing unsaved edits)?
4. Allow several addresses (multi-select, matches the server's comma list), or one address only?
5. Should send-to and account emails be offered at all, or only the Compliance Email setting (simpler; advisors then fix Settings to change it)?
