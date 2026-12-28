# Build contract: #1338 help chatbot on the ? icon

Issue: https://github.com/kartboy16/content-library/issues/1338
Mock hub: https://kartboy16.github.io/fc-mocks/1338/

Status: waiting for Alex's review, pick and answers to the open questions. Not agent-ready (Alex adds that label).

## Recommended direction
**A. Right-side chat drawer, opened from both ? icons.**
- Help & Support in the profile menu (?-in-circle icon, always present) opens the drawer.
- The floating ? setup button keeps today's setup checklist; that panel gains an "Ask the help chat" card with setup starter questions (only when the chat is available to the viewer).
- A: https://kartboy16.github.io/fc-mocks/1338/a-side-drawer.html?panel=chat
- B (popover above the floating ?): https://kartboy16.github.io/fc-mocks/1338/b-bubble-popover.html?panel=chat
- C (Help & Support page with chat): https://kartboy16.github.io/fc-mocks/1338/c-help-page.html

## Screens
1. **Entry points.** Profile menu: Help & Support gets the helper line "Ask how to do something" and an Experimental badge while flagged. Floating ?: unchanged look; setup panel adds the dashed "Ask how to set these up" card with **Ask the help chat**.
2. **Chat drawer.** Header "Help" + amber **Experimental** badge, subtitle "How-to answers for using the app", start-over and close. Role line: "Answering as admin · admin how-tos included", "Answering as advisor", or "Logged in as Jane Advisor · answers match what the advisor sees, plus admin notes only you see". Body, question box "Ask how to do something…", **Send**, footer "How-to help only. It can't make changes for you." and **Still stuck? Email support**.
3. **Answer.** Short title, numbered steps, **Open {screen} →** button that navigates to the FC screen, "Source: Help article … · {screen path}", "Was this helpful? 👍 👎", **✉ Email me this answer**.
4. **Admin-only question** ("How do I send a post to multiple advisors?", the admin-only Send to multiple advisors feature, #824):
   - Admin: full steps (Content → Share → Send to multiple advisors → Advisors → Extras → Review → Done) with an Admin badge.
   - Advisor: "You don't have access to this feature. It's only available to admins. If you need a post sent to several advisors, contact support and we'll help." + Still stuck? Email support. No admin steps.
   - Admin logged in as advisor: the advisor answer, then a separate purple block **ADMIN NOTE · ONLY YOU SEE THIS** with the admin steps and Open Content →.
5. **Off-topic decline.** "I can only help with how to use the app, so I can't help with that. I can't give financial, investment, tax or legal advice. Here are some things I can help with:" + starters.
6. **Email me this answer.** Toast "Emailed to {address}" with **View email**. Sends to the signed-in user's own login email; during Log in as, to the admin's own address (proposed).
7. **Still stuck? Email support.** Form: Your question (prefilled), Anything to add? (optional), Chat included with your message (read-only transcript + role), Reply to (read-only). **Send to support** → "Sent to support. We'll reply to {address}." with Back to chat.
8. **Flag off / advisor while experimental.** Help & Support opens today's email-only page; floating ? keeps today's setup panel; no chat.

## States
| State | Behaviour / copy |
|---|---|
| First open / empty | "Hi {first name}, what would you like to do?" + "Ask me how to do something in the app. I can explain the steps and point you to the right screen. I can't make changes for you." + 3–4 starter questions (role-filtered; setup starters from the setup panel). |
| Typing / loading | User bubble + animated dots, "Looking that up…" |
| Answer (success) | Steps, Open button, sources, feedback, Email me this answer. |
| No access | Advisor asks about an admin-only feature: no-access message, no admin steps. |
| Admin note | Log in as only; separate block under the advisor answer. |
| Off-topic | Polite decline + starters. |
| Error | "Sorry, I couldn't get an answer just now." + **Try again**. |
| Rate-limited | "You've asked a lot of questions in a short time. Please wait a few minutes and try again, or email support." Input disabled until the window resets. |
| Unavailable | "The help chat isn't available right now. You can still email support." + Email support. |
| Feedback | 👍 "Thanks for the feedback." 👎 "Thanks. We'll review this answer." |
| Email sent | Toast "Emailed to {address}". Email failure: "Couldn't send the email. Try again." |
| Support sent | "Sent to support. We'll reply to {address}." |

## Copy
All copy above is proposed for Alex. No compliance copy is involved. If any disclaimer is needed later (for example about AI answers), mark it PLACEHOLDER until Alex supplies it.

## Data and server
- **Knowledge base:** curated, versioned help articles in the repo (for example private/help-kb/), each with roles (advisor, admin or both) and the FC screen it describes. Updated in the same PR as the feature it describes.
- **Role decided on the server** for every question from this.userId plus a validated impersonation token (getValidImpersonationSession). Client role or admin flags are ignored. Expired, revoked or forged tokens count as advisor.
- **Role filter before retrieval reaches the model:** admin-only articles never enter an advisor's prompt. A test proves this, including jailbreak-style questions.
- **Log in as:** answer built for the advisor; admin notes returned as a separate field, rendered in the admin-note block, only when the session's supportUserId is an admin.
- **Model:** Grok / xAI API; key in server settings only. Explains only, never acts, never reads advisor data.
- **Rate limit** per user plus a global cap, enforced on the server.
- **Logging:** question, answer, role context, sources, feedback, declined/unanswered flag. No advisor client data. Admin list of unanswered, declined and thumbs-down questions, capped and paged.
- **Experimental flag (#1337):** chat UI hidden and server methods refuse unless the flag is on for the caller, until it graduates. During Log in as, follows Alex's #1337 decision (shown when the admin's own toggle is on).
- **Email me this answer:** server re-checks that the answer belongs to the caller; recipient is the caller's login email (admin's own email during Log in as). No live send without Alex's OK.
- **Email support:** sends question, transcript and role context to the support address the Help page uses.

## White-label note (email)
The issue says the chat lives inside the app, so white-label rules don't apply. The standing white-label rule also allows FC branding in system emails to advisors. The mock still shows the advisor's "Email me this answer" email white-labelled (Your Firm Name sender and header, links on the advisor's own domain, no FC branding or links), because it is cheap and safe. Admin answer emails can use app branding. Conflict to confirm with Alex: branded vs white-label advisor answer email. Default: white-label.

## In scope
Entry points, drawer UI and states, knowledge base and role-filtered retrieval, xAI provider, role detection incl. Log in as, admin notes, rate limit, logging and admin review list, thumbs feedback, Email me this answer, support handoff, experimental flag gating, tests in the issue, FC Tester pass on staging.

## Out of scope
Taking actions for the user, reading advisor data, financial/investment/tax/legal advice, fixing the /help route in Preferences and CreateContent (separate small fix), changing the setup checklist itself, live email tests without Alex's OK.

## Desktop vs mobile
- Desktop: drawer 420 px on the right (setup sheet is 400 px), screen behind dimmed; profile menu anchored to the rail Profile avatar.
- Phone (390 px checked): drawer full screen; header buttons at least 36–44 px; starters full width; composer stays at the bottom; C stacks topics above the chat.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Part | A | B | C |
|---|---|---|---|
| UI panel | 1.5–2.25 h | 1.25–2 h | 1.75–2.5 h |
| Role-aware backend + knowledge base | 2.5–3.5 h | 2.5–3.5 h | 2.5–3.5 h |
| Email me this answer | 0.5–0.75 h | 0.5–0.75 h | 0.5–0.75 h |
| Support handoff | 0.5–0.75 h | 0.5–0.75 h | 0.5–0.75 h |
| Log in as admin notes | 0.5–0.75 h | 0.5–0.75 h | 0.5–0.75 h |
| FC Tester + fix loop | 1.75–2.5 h | 1.75–2.5 h | 1.75–2.5 h |
| **Total** | **7.25–10.5 h** | 7–10.25 h | 7.5–10.75 h |

Depends on #1337. Staging first; Alex merges to main.

## Email option (standing rule)
Yes, alongside the chat: "Email me this answer" and "Still stuck? Email support" are part of the mock. Email does not replace the chat.

## Open questions (proposed defaults)
1. Which ? : **both** (menu opens drawer; floating ? setup panel links to chat).
2. Log in as admin notes: **show, clearly marked**.
3. Starter questions: **yes**.
4. Support role: **advisor-level answers**.
5. Log in as "Email me this answer": **to the admin's own address**.
6. Advisor answer email branding: **white-label**.
7. Model, key, cost caps, article authors: Alex.
