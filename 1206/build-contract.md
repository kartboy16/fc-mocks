# #1206 Build contract: approval landing after a one-time-link action (reload, reuse, expired, invalid)

**Status:** proposed, waiting on Alex's pick. Recommended: **A (Receipt)**. Not agent-ready (the label stays Alex's call).
**Issue:** https://github.com/kartboy16/content-library/issues/1206 · **Mock hub:** https://kartboy16.github.io/fc-mocks/1206/
**Related:** #811 (one-time link signs the owner in), #1192 (24 h cutoff), #1199 (wrong "Approved for …" after Decline), #1205.
**Risk:** Email Campaigns UI is high risk, so this goes as a **risk:high PR to staging**, then FC Tester, then Alex merges to main.

## Problem
After an approver acts through a one-time link and reloads the landing, the token is gone (stripped from the URL, removed from sessionStorage), the owner path loads the handled campaign, `resolveApprovalLandingView` returns `BLOCKED`, and `EmailCampaignApprovalLanding.jsx` never renders `view.message` for SES. The page shows only "Your OK", the subject and "Goes to your audience". No message, no buttons.

## Who sees it
- **Owner advisor**, usually signed in after the click (#811).
- **Signed out**, same tab: compliance reviewers and admin accounts never get a session (#811), and owners can sign out in between.
- **Signed out**, opening the used link again from the email, maybe on another device.
- **Signed in as another account** (the #1199 case).

The page is client-safe: no FC branding, no FC domain links, no partner names. Same card as `ApprovalLinkLandingCard` (640 px white card, #e3e6ea border, 12 px radius, MUI green #2e7d32 primary, uppercase 44 px buttons).

## Direction A (recommended): Receipt
Every reload of a handled campaign renders the styled card (`ApprovalLinkLandingCard`, new state `recorded`) instead of the plain layout.

| State × viewer | Shows | Buttons |
|---|---|---|
| Approve / Decline, owner | "Link already used" chip, icon (✓ green, or ✕ grey for decline), heading (`approvalLinkDoneHeading`), summary box plus receipt rows **Outcome / By / When** | Go to your campaigns · Open this campaign · Not you? Sign out |
| Approve + send in 1 h, owner | Same, plus a **Sends** row, and the existing scheduled copy | Go to your campaigns · **Cancel scheduled send** (red outline) · Open this campaign · Not you? Sign out |
| Handled, signed out, same tab | Chip, icon, heading, summary (no names), "You did this in this tab at 3:42 PM PT." | Sign in to open this campaign · "You can close this tab." |
| Handled, signed out, link opened again | "This link was already used" + "This campaign was already handled, so there's nothing left to approve. Sign in to see where it stands." | Sign in (no "Email me a new link") |
| Handled, other account | Mismatch warning (existing copy) + tab receipt with no owner name | Switch account · Go to your campaigns |
| Expired, owner signed in | Info alert "This link has expired, but you're signed in, so you can still choose." + normal choose card | Approve · Approve and Send in 1 hour · Schedule for later · Decline · Don't send |
| Expired, signed out | Existing expired card | Email me a new link · Sign in instead |
| Invalid / replaced, owner | "This link doesn't work" + "It may have been replaced by a newer link. You're signed in, so you can open the campaign instead." | Open this campaign · Go to your campaigns |
| Invalid / replaced, signed out | "This link doesn't work" + "…Use the newest approval email, or sign in." | Sign in · Email me a new link (only when the URL has a campaign id) |

### Data
- **Resolver:** `BLOCKED` also returns `handledKind` (`declined | already_approved | already_scheduled | already_sent`). For SES with no `sendOptions`, the view still returns a card state.
- **Who and when (owner only):** the latest `one-time-link-used` entry in `approvalLinkHistory` for this campaign (actor display name + timestamp), returned by the existing owner `contentApprovals.get` path. Fall back to `declinedByAdvisorAt` for declines, and hide the By/When rows if neither is present. Never returned to signed-out or non-owner callers.
- **Tab receipt:** at confirm, write `{ action, at }` (no names, no email) to sessionStorage under the existing `fc.approvalLink.` prefix. It lasts 24 h, matching `APPROVAL_LINK_SESSION_MAX_AGE_MS`, and is read only when the viewer isn't the signed-in owner.
- **Signed out, link reused:** the server already returns token status `used`. Add only a boolean, "campaign still waiting", to choose between the used card with a new link and without one. No subject, names or times.
- **Times** are in Pacific Time with a "PT" label, e.g. "Dec 9, 2026 at 3:42 PM PT".

## Direction B: Same done page again
Re-render the exact done card from right after the click (`state="done"`, `approvalLinkDoneHeading` + `approvalLinkDoneMessage`). It's rebuilt from the handled state for the owner and from the tab receipt when signed out. There are no who or when rows and no Cancel. A link opened again shows today's used card, still offering "Email me a new link". The other-account case uses the #1199 wording fix. Expired and invalid stay as today.

## Direction C: Generic used or expired page
Every reload goes to one generic card: "This link was already used" (or "This link has expired"). The owner gets Open this campaign · Go to your campaigns. Signed out gets Email me a new link · Sign in instead. The outcome is never shown, and a new link is offered even when nothing is left to approve.

## Copy (A)
Existing constants are reused wherever possible: `APPROVAL_LINK_USED_HEADING`, `APPROVAL_LINK_EXPIRED_HEADING`, `APPROVAL_LINK_EXPIRED_SIGNED_OUT_MESSAGE`, `APPROVAL_LINK_GO_TO_CAMPAIGNS`, `APPROVAL_LINK_OPEN_CAMPAIGN`, `APPROVAL_LINK_NOT_YOU_SIGN_OUT`, `APPROVAL_LINK_EMAIL_NEW_LABEL`, `APPROVAL_LINK_SIGN_IN_INSTEAD_LABEL`, `APPROVAL_CANCEL_SCHEDULED_SEND_LABEL`, `approvalLinkDoneHeading`, blockedMessage (scheduled), and the owner-mismatch message.

New strings (dashed purple in the mock when "Highlight new copy" is on):
- Chip: "Link already used"
- Receipt labels: "Outcome", "By", "When", "Sends"; By value "<name>, with the one-time link"
- Approve: "Nothing else to do. The approval link no longer works."
- Decline: "Decline was already recorded. Nothing will be sent. The approval link no longer works." (today's resolver says "Don't send was already recorded" for a decline; see open question 2)
- Tab: "You did this in this tab at <time>." · "Sign in to open this campaign" · "You can close this tab."
- Link reused: "This campaign was already handled, so there's nothing left to approve. Sign in to see where it stands." · "Sign in"
- Other account: "This was <verb> in this tab at <time>, for the account that owns the campaign."
- Expired + signed in: "This link has expired, but you're signed in, so you can still choose."
- Invalid: "This link doesn't work" · "It may have been replaced by a newer link. …"

No compliance or legal copy is needed. If any is added later, it must be marked PLACEHOLDER until Alex supplies it.

## States to cover
Loading (existing spinner) · approve · approve + send in 1 h (scheduled) · already sent (same as approve, Outcome "Sent", no Cancel) · decline · don't send (same as decline, heading "Won't be sent") · expired · invalid or replaced · not found (existing "This campaign was not found.") · load error (existing alert + Retry). Each one under owner / signed out same tab / signed out link reused / other account.

## Desktop and mobile
- Desktop: 640 px card centred, 48 px top padding.
- 390 px: card padding 20/16, heading 21 px, buttons stack full width, and receipt rows stack (label above value). No horizontal scroll.

## In scope
- Resolver `handledKind`
- The card `recorded` state
- Tab receipt write and read
- Owner-only who/when on the owner path
- The "campaign still waiting" boolean for reused links
- Expired + signed-in info alert
- Invalid copy
- Tests:
  - SES reload after a link Decline, owner signed in, renders the recorded card, with a mutation proof
  - Reload after Approve and after send in 1 h (Cancel visible)
  - Signed out same tab shows the receipt with no names
  - Link reused shows no who or when, and no new link when handled
  - Other account shows no "Approved for"

## Out of scope
- Changing token lifetime or the 24 h sign-in cutoff
- Mailchimp-only flows beyond sharing the same card
- Email template changes
- An audit UI
- Anything in #1199 beyond not contradicting it

## Estimate (real agent time: cloud build + FC Tester on staging + one fix loop)
| | A | B | C |
|---|---|---|---|
| UI + resolver | 1.25–2 h | 1–1.5 h | 0.5–1 h |
| Server (who/when owner-only, still-waiting flag) | 0.5–0.75 h | – | – |
| FC Tester (staging, desktop + 390) + fix loop | 0.75–1.5 h | 0.5–1 h | 0.5–0.75 h |
| **Total** | **2.5–4.25 h** | **1.5–2.5 h** | **1–1.75 h** |

## Open questions (defaults in brackets)
1. A, B or C? [A]
2. Decline wording: new "Decline was already recorded. Nothing will be sent." or keep today's "Don't send was already recorded"? [new line]
3. Show Cancel scheduled send on a reload after "Approve and Send in 1 hour" (owner only)? The issue suggested skipping it. [show it; the resolver already supports `cancel-schedule` for owners]
4. Is the tab receipt OK to keep for 24 h in sessionStorage? [yes]
5. Should the By row show the name, or "you"? [name, since staff can also act]
6. Invalid or replaced link, signed out: offer "Email me a new link" as a secondary? [yes, only when the URL has a campaign id]
