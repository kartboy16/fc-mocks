# Build contract: #1338 help chatbot on the ? icon (final, A only)

Issue: https://github.com/kartboy16/content-library/issues/1338
Decision: https://github.com/kartboy16/content-library/issues/1338#issuecomment-8168096066
Mock hub: https://kartboy16.github.io/fc-mocks/1338/
Chosen mock, A: https://kartboy16.github.io/fc-mocks/1338/a-side-drawer.html?panel=chat

Status: direction A chosen by Alex on Dec 28, 2026. This contract waits only for Alex to OK the proposed defaults below. Not agent-ready (Alex adds that label).

## Decisions (Alex, Dec 28)
1. **Design A: right-side chat drawer.**
2. **Help articles:** bots draft them from the code, and Alex reviews them before they go live.
3. **"Email me this answer" stays**, sent as a normal FinancialContent (FC) system email, not white-labeled. It goes to the advisor themselves, never to their clients. This replaces the earlier white-label default for this email. "Still stuck? Email support" also stays.

## Proposed defaults for Alex to OK
All items in this section are **proposals**, not decisions.

**a. Grok model and xAI key (proposed).** Use `grok-4.20-0309-non-reasoning`, a non-reasoning model xAI describes as high-performance with industry-leading speed. It is among the lowest-priced text models in the [xAI models docs](https://docs.x.ai/docs/models) checked Dec 28, 2026: US$1.25 per 1M input tokens and US$2.50 per 1M output tokens (under 200k prompt tokens). The server reads the model from a setting (for example `helpChat.model`) so it can be swapped without a code change. Disable web search and other paid tools; the chat answers from approved help articles only.
Key source: use a new, dedicated xAI API key for each environment. Store it as a server-only private Meteor/Galaxy setting, for example `Meteor.settings.XAI_API_KEY` at the top level of settings, **never** under `Meteor.settings.public`. It is never sent to the client, published, or written to logs. Staging and production use separate keys. If the key is missing, show the unavailable state.

**b. Cost cap (proposed numbers, not decided).**
- **Proposal: 30 questions per user per day**, resetting at midnight Pacific time. A short burst limit (proposal: 5 questions per minute) also applies.
- **Proposal: US$50 per month** total xAI spend for the help chat in production, resetting on the first day of each calendar month (Pacific time). Staging has its own lower cap (proposal: US$5 per month).
- All limits are read from server settings and count all model calls, including admin-note calls and retries.
- When a cap is hit, show a friendly message with **Still stuck? Email support** (copy below). Support email remains available.

**c. Admin notes during Log in as (proposed).** Show advisor-level answers plus a separate purple block labelled **ADMIN NOTE · ONLY YOU SEE THIS** when relevant. Admin notes follow the real admin through `supportUserId`, the same way #1337 resolves the experimental flag. Only a valid impersonation session whose `supportUserId` is currently an admin gets admin notes.

**d. Starter questions (proposed).** Four per role, returned by the server and filtered by role. Only show a starter if its help article is approved and live.

| Role | Four starters |
|---|---|
| Advisor | 1. How do I connect a WordPress site? 2. How do I schedule a social post? 3. How do I send an email campaign? 4. How do I add my logo and branding? |
| Admin | 1. How do I connect a WordPress site? 2. How do I schedule a social post? 3. How do I send a post to multiple advisors? 4. How do I approve new users? |
| Admin in Log in as | Same four as Advisor. |
| Support | Same four as Advisor. |
| Opened from the floating setup ? | 1. How do I connect a WordPress site? 2. How do I connect my social accounts? 3. How do I set up email sending? 4. How do I add my logo and branding? (all roles) |

**e. Which ? opens the panel (proposed).** Both, as in A. **Help & Support** in the profile menu opens the drawer. The floating setup-help **?** button keeps its setup checklist and adds an **Ask the help chat** card with setup questions.

**f. Support role (proposed).** Support users get advisor-level answers, not admin answers, both in their own account and when logged in as an advisor. No admin notes.
Alternative: give support the same access as admins (full admin answers, and admin notes during Log in as), or admin notes only during Log in as while keeping their own account at advisor level. This makes support easier but exposes admin-only instructions to support users.

**g. Experimental badge (proposed).** The chat and its amber **Experimental** badge sit behind the #1337 flag. In an admin's own account, the chat shows only when that admin's toggle is on. During Log in as, it follows the real admin (`supportUserId`) toggle. Advisors don't see it until the feature graduates; after graduation, remove the Experimental badge.

**h. Email recipient during Log in as (proposed).** Send "Email me this answer" to the real admin's own address, including any admin note, so admin notes never reach the advisor's inbox.

## Screens
1. **Entry points.** Profile menu: Help & Support gets the helper line "Ask how to do something" and an amber Experimental badge while flagged. Floating ?: unchanged look and visibility; its setup panel adds the dashed "Ask how to set these up" card with **Ask the help chat**, only when the chat is available.
2. **Chat drawer.** Header "Help" + amber **Experimental** badge, subtitle "How-to answers for using the app", start-over and close buttons. Role line, conversation, question box "Ask how to do something…", **Send**, footer "How-to help only. It can't make changes for you." and **Still stuck? Email support**. Close with ✕, Esc or by clicking outside; return focus to the control that opened it.
3. **Answer.** Short title, numbered steps, **Open {screen} →** button, "Source: Help article … · {screen path}", "Was this helpful? 👍 👎", **✉ Email me this answer**. Buttons open only allow-listed FC screens; the user's normal permissions still apply.
4. **Admin-only question** ("How do I send a post to multiple advisors?", Send to multiple advisors, #824):
   - Admin: full steps (Content → Share → Send to multiple advisors → Advisors → Extras → Review → Done) with an Admin badge.
   - Advisor: "You don't have access to this feature. It's only available to admins. If you need a post sent to several advisors, contact support and we'll help." + Still stuck? Email support. No admin steps.
   - Admin logged in as advisor: the advisor answer, then **ADMIN NOTE · ONLY YOU SEE THIS** with the admin steps and Open Content →.
5. **Email me this answer.** Toast "Emailed to {address}" with **View email** (the preview is mock-only). See Email answer below.
6. **Still stuck? Email support.** Form: Your question (prefilled), Anything to add? (optional), Chat included with your message (read-only transcript + role), Reply to (read-only). **Send to support** → "Sent to support. We'll reply to {address}." with Back to chat. Sends to the support address the Help & Support page already uses. Keep admin notes out of anything shown or sent to the advisor.
7. **Flag off / advisor while experimental.** Help & Support opens today's email-only page (`/content-library/help`); floating ? keeps today's setup panel; no chat.
8. **Admin review of logged questions.** Admins can see unanswered, declined and thumbs-down questions in a capped, paged list.

## States
| State | Behaviour / copy |
|---|---|
| Empty / first open | "Hi {first name}, what would you like to do?" + "Ask me how to do something in the app. I can explain the steps and point you to the right screen. I can't make changes for you." + 4 starter questions. Empty submissions do nothing. If no approved articles exist, show "The help chat isn't available right now." and Still stuck? Email support. |
| Loading | User bubble + animated dots, "Looking that up…". Disable Send while waiting. |
| Success | Title, steps, Open button, approved source, feedback, Email me this answer. |
| No access | Advisor or support asks about an admin-only feature: no-access message, no admin steps. |
| Admin note | Valid admin Log in as only; separate marked block under the advisor answer. |
| Off-topic | "I can only help with how to use the app, so I can't help with that. I can't give financial, investment, tax or legal advice. Here are some things I can help with:" + starters. |
| No matching article | "I don't have a help article for that yet." + **Still stuck? Email support**. Log as unanswered. |
| Error | "Sorry, I couldn't get an answer just now." + **Try again** and Still stuck? Email support. Keep the conversation. |
| Rate-limited (burst or xAI 429) | "You've asked a lot of questions in a short time. Please wait a few minutes and try again, or email support." + **Still stuck? Email support**. Input disabled until the window resets. |
| Daily limit hit | "You've reached today's limit of help chat questions. You can ask again tomorrow." + **Still stuck? Email support**. |
| Monthly spend cap hit | "The help chat has reached its limit for this month, so it's paused for now. Our team can still help." + **Still stuck? Email support**. |
| Unavailable | "The help chat isn't available right now. You can still email support." + Still stuck? Email support. |
| Feedback | 👍 "Thanks for the feedback." 👎 "Thanks. We'll review this answer." |
| Email | Sending: disable the button to prevent duplicates. Sent: toast "Emailed to {address}". Failure: "Couldn't send the email. Try again." |
| Support sent | "Sent to support. We'll reply to {address}." Failure: "Couldn't send to support. Try again." and keep the form contents. |

## Copy
- Use "Website" and "news page" in help articles, never other names for those screens.
- Generic names only: "Jane Advisor", "Your Firm Name", example.com.
- All newly added copy is proposed. Any compliance or AI disclaimer copy is **PLACEHOLDER** until Alex supplies it; none is written here.

## Role logic
The server decides the role for every request (starters, questions, feedback, answer email, support email) from `this.userId` plus a validated impersonation token (`getValidImpersonationSession`). Client role, flag or admin values are ignored.

| Who | Answer | Admin notes | Experimental access |
|---|---|---|---|
| Advisor | Advisor-approved articles only. Admin-only feature: no access, contact support. | Never | Only after graduation |
| Admin | Full answers, including admin-only features. | Not needed | Only when their own #1337 toggle is on, until graduation |
| Admin in Log in as | What the advisor sees. | Separate marked block, only if the validated session's `supportUserId` is an admin and that admin's flag allows it (or the feature graduated) | When the real admin's toggle is on |
| Support | Advisor-level answers (proposed). | Never (proposed), including when support is logged in as an advisor | Only after graduation (proposed) |

- **Acting as:** the admin is still signed in as themselves, so they get admin answers according to their own toggle.
- Expired, revoked or forged impersonation tokens are treated as a regular advisor session: no admin notes, and no experimental access unless graduated. Before graduation this means the server refuses.
- Filter by role **on the server before retrieval reaches the model**. Admin-only articles never enter an advisor's or support user's prompt. For Log in as, generate the advisor answer from advisor content and the admin note from a separate server-side call.
- Store conversation history on the server, tied to the effective user and the real user. Re-check the role before reusing history, returning answers or sending email. After the admin returns to their account or the session ends, admin notes must not appear to the advisor.
- To show a specific no-access message without exposing admin content, use a small approved list of admin-only feature names, or return the generic no-access/off-topic response. Never send the admin article itself.

## Help article workflow
1. **Draft.** Bots read the code and draft versioned Markdown help articles, for example under `private/help-kb/`. Each article records title, roles (advisor, admin or both), FC screen and route, source files or commit, and status.
2. **Review.** Bots open a pull request. Alex reviews each draft and requests changes or approves it. Record the approval against that version.
3. **Publish.** Only articles Alex has approved go live. The chat never retrieves drafts, rejected articles or unapproved changes.
4. **Update.** When a feature changes, bots draft an update to its article and Alex reviews it before the update goes live. The previous approved version can remain live only if it is still accurate; otherwise remove it until approved. Unanswered, declined and thumbs-down questions feed the next round of drafts.
- Use generic names, correct UI terms ("Website", "news page"), and no secrets or client data. Mark any compliance copy **PLACEHOLDER**.
- Review happens in GitHub; no new article-editing admin UI is needed.

## Email answer
**Offered alongside the chat**, not instead of it. Decided by Alex: a normal FC system email, with FC branding, **not white-labeled**.

- Reuse the existing FC system email template and sender. Header shows **FinancialContent**. Subject: "Your help answer: {title}".
- Body: greeting, the answer and its numbered steps, an **Open {screen}** link into the FC app, and the help article source. Footer: "Sent because you chose “Email me this answer” in Help." Send HTML and plain text.
- Recipient: the signed-in user's own login email. The advisor emails themselves, **never their clients**. No recipient field, no CC or BCC.
- The server re-checks that the answer belongs to the caller and that the caller may still see its content, and rate-limits repeat sends. Don't accept arbitrary email content or recipients from the browser.
- During Log in as, proposed: send to the real admin's own address (see proposed default h).
- This decision applies only to this system email and does not change client-facing posts, share links, news pages or emails to advisors' clients, which remain white-labeled.
- No live send without Alex's OK. Test with a mocked mail sender.

## Data and server
- Add an xAI provider (the current `server/ai-service.js` supports OpenAI, Anthropic and Google only).
- The chat explains only. It never sends, publishes, connects or changes settings, and never reads advisor data (contacts, campaigns, posts). Give the model no action tools.
- Decline off-topic questions, financial/investment/tax/legal advice, general chat, other products, and requests for another advisor's data.
- Enforce limits on the server atomically, including concurrent requests. Reserve an upper estimate of each call's cost before calling xAI and settle it from returned usage; stop before the cap would be exceeded. Limit question length, conversation history and output tokens.
- During Log in as, count daily usage against the real user (`supportUserId`), so switching advisors doesn't reset the limit and doesn't use up the advisor's allowance.
- Log question, answer, role context, sources, model, token usage, cost, feedback, and declined/unanswered flags. No advisor client data and no API keys.
- Experimental flag (#1337): chat UI is hidden and server methods refuse unless the flag allows the caller, until it graduates. If the chat is ready before #1337, keep it behind its own off-by-default server check.

## In scope
Design A only: both entry points, right-side drawer and all states, desktop and mobile; knowledge base with approval gating; role-filtered retrieval; xAI provider and settings; role detection including Log in as; admin notes; daily limits and monthly spend cap; logging and admin review list; thumbs feedback; Email me this answer as a normal FC email; support handoff; experimental flag gating; tests; FC Tester pass on staging. Article drafting and review are estimated separately.

## Out of scope
- Directions B (floating bubble popover) and C (chat on the Help & Support page).
- A custom white-label version of the answer email, and sending answers to advisors' clients.
- An article-editing or approval screen inside the app.
- Taking actions for the user, reading advisor data, web search, financial/investment/tax/legal advice.
- Fixing the `/help` route in Preferences and CreateContent (separate small fix), changing the setup checklist itself, live email tests without Alex's OK.

## Desktop vs mobile
- **Desktop:** drawer 420 px on the right (setup sheet is 400 px), screen behind dimmed; profile menu anchored to the rail Profile avatar. Keyboard: Tab stays in the open drawer, Esc closes it.
- **Phone (390 px):** drawer is full screen; header buttons at least 44 px; starter questions full width; composer stays at the bottom and remains usable when the on-screen keyboard opens; long email links wrap.

## Tests
- Role detection: advisor, admin, admin in Log in as, support, Acting as; client-supplied role ignored; expired, revoked or forged token.
- Admin-only articles never reach an advisor's or support user's prompt, response, email or history, including attempts to bypass the rules.
- Admin notes appear only for a valid admin `supportUserId`.
- Flag off: chat hidden and server refuses. Flag on: admin sees it. Log in as: follows the real admin's toggle. Advisor before graduation: hidden.
- Unapproved articles and unapproved edits are never retrieved.
- Off-topic refusal; model has no actions or advisor data.
- Per-minute, daily and monthly caps, including concurrent requests; settings change takes effect.
- API key absent from client bundles, publications, responses and logs.
- Email uses the FC system template, goes only to the correct recipient, and admin notes never go to the advisor. Mocked mail only.
- Desktop and 390 px phone layouts and keyboard use.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Part | Earlier A | Final A | Change |
|---|---:|---:|---|
| UI panel (entry points, chat, states, mobile) | 1.5–2.25 h | 1.5–2.25 h | None |
| Role-aware answer backend + help knowledge base | 2.5–3.5 h | 2.5–3.5 h | None |
| Configurable model and keys, article approval gating, daily and monthly spend caps | — | 0.5–0.75 h | Added for these decisions and proposed defaults |
| Email me this answer | 0.5–0.75 h | 0.25–0.5 h | Reduced by reusing the normal FC system email |
| Still stuck? Email support | 0.5–0.75 h | 0.5–0.75 h | None |
| Log in as admin notes | 0.5–0.75 h | 0.5–0.75 h | None |
| FC Tester + fix loop | 1.75–2.5 h | 2–2.75 h | Adds cap, approval and email checks |
| **Build total** | **7.25–10.5 h** | **7.75–11.25 h** | |
| **Help article drafting and review (separate)** | — | **1–1.5 h** | Initial set of about 10–12 articles: bots draft from code, apply Alex's review changes, FC Tester checks steps. Alex's own review time is not included. |
| **Total including articles** | | **8.75–12.75 h** | |

Depends on #1337. Staging first; Alex merges to main.

## Email option (standing rule)
Yes. **The email answer is offered alongside the chat:** each answer has **Email me this answer**, and **Still stuck? Email support** is always available in the drawer. Email does not replace the chat.
