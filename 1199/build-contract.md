# #1199 Build contract: the done page after a one-time-link action

**Status:** waiting on Alex's or marketing's pick. The recommendation is **A**. Not agent-ready; that label is Alex's call.
**Mocks:** https://kartboy16.github.io/fc-mocks/1199/
**Issue:** https://github.com/kartboy16/content-library/issues/1199 (related: #811, #1206, main port #1196)

## Problem
On main, the `existingSessionKept` branch of `approvalLinkDoneMessage` (`imports/utils/approvalLink.js`) hard-codes `Approved for ${who}.`, whatever the action. When another account is signed in and the advisor declines through the one-time link, the page reads "… is declined. Approved for Jane Advisor. You're signed in as someone else." The done card (`ApprovalLinkLandingCard.jsx`, `state === 'done'`) also always shows a green ✓, and "Go to your campaigns" opens the *other* account's campaigns.

## Who and where
- **Who:** the campaign owner (advisor), who opens their own one-time approve link. The page is advisor-facing, so no white-label change is needed. It must still show no client data beyond what the card shows today.
- **Screen:** the done state of the approval landing page (`EmailCampaignApprovalLanding.jsx` → `ApprovalLinkLandingCard`). It's one card, with no new screens.

## Inputs (all already available on the client)
| Input | Source |
|---|---|
| action | `doneAction`: approve, now, schedule, decline, dont_send |
| approver name | `result.ownerName` (from the link's campaign owner, never `Meteor.user()`) |
| firm name | owner's firm, if already in `sendOptions`; otherwise omit (open question 6) |
| session | `none` = no login after the action; `same` = `ownerSignedIn`; `other` = `existingSessionKept` |
| signed-in name (A only) | current `Meteor.user()` display name, client side |
| reason | `dontSendReason` when action is dont_send and one was typed |
| recorded time | the time of the confirm call (client clock, Pacific Time label) |

## States (every direction)
Five actions × three session states = 15 done states. Headings stay exactly as `approvalLinkDoneHeading` returns them today.

| Action | Heading | Sentence | Icon | Main button colour |
|---|---|---|---|---|
| approve | Campaign approved | {Subject} is approved. | green ✓ | green |
| now | Approved, sending in 1 hour | {Subject} is approved and will send at {time} Pacific Time (Vancouver). You can cancel before then. | green ✓ | green |
| schedule | Scheduled | {Subject} is scheduled for {date time} Pacific Time (Vancouver). You can cancel before then. | green ✓ | green |
| decline | Declined | {Subject} is declined. Nothing will go out. | grey ✕ (`#eceff1` / `#546e7a`) | blue `#1976d2` |
| dont_send | Won't be sent | {Subject} won't be sent. Nothing will go out. + "Your reason: …" block if a reason was typed | grey ✕ | blue |

- Remove the `Approved for ${who}.` sentence and the in-sentence "You're signed in as …" from `approvalLinkDoneMessage`.
- Fix the dont_send verb: "won't be sent" replaces "set not to send".
- Below the sentence, show the campaign summary box (subject, list line), reusing the `#f8f9fb` box from the choose state.

## Direction A (recommended)
- In the summary box, add "Recorded for **{owner}** · {firm}" with initials avatar, and the recorded time on the line under it.
- **none:** buttons Go to your campaigns (primary) + Open this campaign (text). Both go through sign-in as today. No sign-out link.
- **same:** the same buttons, plus the footer "Signed in as {owner}. Not you? Sign out".
- **other:** a grey info note: "You're signed in as **{other}** on this device. This was recorded for **{owner}**'s campaign, not {other}'s." The buttons are **Switch to {owner}** (primary; signs out, then opens sign-in with the campaign as the return path) and **Stay as {other}** (text; goes to `/content-library/email-campaigns`). "Go to your campaigns" and "Open this campaign" are not shown.

## Direction B
- In the summary box, add "For **{owner}** · {firm}" plus the time. The session is never mentioned.
- **none / same:** the same as today's buttons; "Not you? Sign out" only when signed in.
- **other:** only Open this campaign (it lands on the existing owner-mismatch screen with Switch account) and "You can close this tab."

## Direction C
- There are no names. The summary box shows the subject, the list line (without "From …") and "Recorded {time}".
- **All sessions:** Open this campaign + "You can close this tab." Add "Sign out of this device" when any session exists.

## Desktop and mobile
- The card stays at 640 px max, with the existing padding (32 px desktop, 20/16 px phone).
- At 390 px and below, buttons stack full width (the existing `@media (max-width: 390px)` rule). The note and reason block wrap.
- The mocks were checked at 1280 and 390.

## Out of scope
- The blank page on reload (#1206). Recommendation: the reload reads the campaign state and shows this same done page, built together if Alex agrees.
- Any change to what Decline, Don't send or Approve actually do on the server.
- Any notification or "what happens next" copy after a Decline (open question 3). If added, it's marked PLACEHOLDER until Alex or marketing gives wording.
- The choose, confirm, expired and used states of the landing card.

## Tests (FC Tester on staging)
- For decline and approve × none, same and other: the heading, sentence and attribution match the table. The word "Approved" never appears after a decline or dont_send.
- dont_send with a reason echoes the reason, and without one shows no reason block.
- A/other: Switch signs out and returns to sign-in. Stay goes to the other account's campaigns. No "Go to your campaigns" is shown.
- Unit tests in `tests/811-approval-link-signin.test.js` for `approvalLinkDoneMessage` cover every action × session. They use generic fixture names only.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Direction | Staging PR | Main port | Total |
|---|---|---|---|
| **A** | 1.25–2 h | 0.25–0.5 h | **1.5–2.5 h** |
| B | 0.75–1.25 h | 0.25 h | 1–1.5 h |
| C | 0.75–1.25 h | 0.25 h | 1–1.5 h |

The change is client-only, with no server change. It's risk:high (Email Campaigns UI floor): staging PR → FC Tester → Alex merges to main.

## Open questions
1. Pick A, B or C (A recommended).
2. Decline vs Don't send: on main, the card's Decline button records dont_send ("Won't be sent"). Keep two headings or merge them?
3. Does a Decline notify anyone or open a revision? If so, what copy should say so? PLACEHOLDER until then.
4. A: is it OK to show the signed-in account's name, or should it stay "someone else"?
5. Should a reload (#1206) show this same done page?
6. Should the firm name show next to the approver?
