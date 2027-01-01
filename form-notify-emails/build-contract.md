# Build contract: #1379 subscription form notification emails (final, A only)

Issue: [#1379](https://github.com/kartboy16/content-library/issues/1379)

Mock hub: https://kartboy16.github.io/fc-mocks/form-notify-emails/

Chosen mock, A: https://kartboy16.github.io/fc-mocks/form-notify-emails/a-prefill-confirm.html

Status: **Chosen (Alex, Jan 1)**. Alex picked Direction A (prefill and confirm) on Jan 1, 2027. This is the final contract for A only. Not agent-ready (Alex adds that label).

## Decision
- **Direction A:** new forms start with the advisor's email, and saving an empty list asks for confirmation.
- B and C were not chosen. Their mocks remain for reference only.

## Problem in one sentence
Advisors easily forget to add notification addresses when creating a subscription form, and sometimes want to enter several addresses at once as a separated list.

## Current behaviour (content-library main, a680925)
- `imports/ui/EmailCampaigns/SESForms.jsx`: **Notify these addresses when someone subscribes**, under **Consent, interests and notifications** (currently around line 1092). One text field per address, with **Add another address**.
- The state starts as one empty field (`['']`). Helper text says: "Default is empty (no notification)." An empty list sends no notifications.
- `handleSaveForm` checks only for a form name and a target list. Saving with no notification addresses shows no warning.
- **Connect my own form** has the same entry pattern under **Notify me at**, marked Optional, in `SESFormApiSection.jsx`.
- The server's `sanitizeNotifyEmails` in `imports/api/helpers/ses_public_subscribe.js` already splits on commas, semicolons and whitespace, lowercases, removes duplicates and throws on invalid addresses when saving. It keeps at most 20 addresses (`MAX_NOTIFY_EMAILS`) and silently drops any beyond that. The editor doesn't show this splitting.

## Where the advisor's email comes from
- `SESForms.jsx` already subscribes to `advisorConfig` for the form's `advisorId`. That document has **`advisorConfig.emailAddress`**, the advisor profile's email.
- The `advisorConfig` publication (`imports/collections/advisor_configs.js`) returns the full config for the target advisor, including when an admin acts as that advisor. Use this field first.
- Fallback: the owner's login email, `user.emails[0].address`. Use `Meteor.user()` only when `Meteor.user()._id === advisorId`. If an admin is editing another advisor and the profile email is missing, resolve the owner's login email through a server lookup, or leave the list empty for the save confirmation. **Never prefill the admin's own email.**
- If neither source has a valid email, start empty and use the empty-list save behaviour.

## Chosen direction A
### New form
- Create Subscription Form opens with the advisor's email as a removable chip, with the note "Filled in with your email. Remove it or add others if someone else should hear about signups." This applies after the config has loaded; don't overwrite anything the advisor has already entered.

### Existing form with an empty list
- Don't change saved data or silently add an address. Show an amber inline warning: "This form doesn't notify anyone yet. Add an email address to hear about new subscribers." Offer **Add my email (jane@example.com)**.

### Saving with an empty list
- Open a confirmation: **Save without notification emails?** "No one will get an email when someone subscribes through [form name]. Subscribers will still be added to your list."
- Actions: **Notify [advisor email] and save**, **Go back and add addresses**, **Don't notify anyone and save**. If no advisor email exists, omit the first action.
- Show this for new forms and for existing forms that haven't explicitly opted out.

### Don't notify anyone
- Checkbox **Don't notify anyone**: "Signups still go to your list, but no notification email is sent."
- If addresses exist, confirm before turning notifications off. Unchecking restores them while the dialog is open.
- Save `settings.notifyOptOut = true` with `notifyEmails = []`. Reopening the form shows the opt-out, and saving again doesn't repeat the warning. Add the new key to `sesFormPayload.js` and `FORM_SETTINGS_KEYS()`.
- No migration: existing forms with an empty list and no flag are "empty, not yet decided".

## Address chips
- Replace the separate fields with one chip input, shared by embed, hosted sign-up page and **Connect my own form**.
- Split on commas, semicolons, spaces and newlines, matching the server regex `/[\s,;]+/`. Paste splits immediately. Typing a delimiter or pressing Enter turns the current text into a chip. Enter never saves the form.
- A pasted single address also becomes a chip.
- Validate each chip with the shared `isValidEmail`. Invalid chips are red and offer **Fix** (inline edit) and **Remove**. The error is tied to the input for screen readers.
- Duplicates are case-insensitive (the server lowercases). Keep the first and show: "Skipped 1 duplicate: jane@example.com."
- Backspace in an empty input removes the last chip; each chip also has a labelled remove button.
- On save, commit any text still in the input first. Invalid chips block saving; the dialog switches to Settings on mobile and scrolls to the notification block.
- Limit: 20 addresses. If an entry would exceed 20, show an error naming the addresses not added instead of silently dropping them.

## States
- Loading: wait for the advisor config, as the existing screen does before showing the list.
- Empty, prefilled, multiple valid chips, invalid chips, duplicate notice, limit exceeded, opt-out, save confirmation, saved.
- Cancel discards unsaved changes.

## Desktop vs mobile
- Desktop: keep the existing side-by-side settings and live preview.
- Phone: keep the full-screen dialog and Settings / Preview tabs. Chips wrap, long addresses break within the chip, and the confirmation buttons stack.

## In scope
- The notification block for all three form uses, the shared chip input, prefill, save confirmation, and persisted opt-out.
- Tests for splitting, duplicates, invalid addresses, limits, prefill, admin acting as an advisor, existing empty forms and opt-out.

## Out of scope
- Changing existing saved forms automatically.
- Changing the notification email template or sending rules.
- B (required choice) and C (setup checklist).
- Test notification email (optional follow-up).
- Production deployment.

## Email option (standing rule, Dec 12)
This feature is itself about email notifications; no additional email is needed for v1, though a "Send test notification" button could be added later.

## Standing rules
- The advisor-only editor and notification email preview are separate from the client-facing form. The client-facing form shows only the advisor's branding.
- Generic fixture data only. Use "Website" wording. No new compliance copy.
- Email Campaigns UI change. Staging only.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Direction | Cloud build | FC Tester + fixes | Total |
|---|---|---|---|
| **A (chosen)** | 2–3 h | 1–1.5 h | **3–4.5 h** |

## Proposed defaults (not yet separately confirmed)

These defaults are proposed. Alex picked only Direction A; the defaults have not yet been separately confirmed.
1. Prefill only **new** forms with the form owner's profile email (`advisorConfig.emailAddress`), falling back to that owner's login email.
2. Existing forms with no addresses aren't changed automatically; saving them shows the confirmation.
3. Allow saving without notifications only through the explicit **Don't notify anyone** choice, remembered for that form.
4. Apply the same chip input to all three form uses.
5. Keep the 20-address limit and warn when it's exceeded.
6. Remove duplicates without regard to capital letters.
7. No test notification button in v1.
