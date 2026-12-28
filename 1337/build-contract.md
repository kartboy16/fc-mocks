# Build contract: #1337 admin "Show experimental features" toggle (final, design A)

Issue: https://github.com/kartboy16/content-library/issues/1337
Mock hub: https://kartboy16.github.io/fc-mocks/1337/
Chosen mock: https://kartboy16.github.io/fc-mocks/1337/a-profile-menu.html?menu=1

Status: Alex chose design A and the Log in as behaviour on Dec 28, 2026, 3:00 PM PT (https://github.com/kartboy16/content-library/issues/1337#issuecomment-8165679095). Not agent-ready (Alex adds that label).

## Decision
- **Design A:** "Show experimental features" switch as the last row of the ADMIN section in the profile menu; flagged features get the amber **Experimental** badge when on.
- No separate admin page (B) and no per-feature flags list UI (C) for now.
- **Log in as:** show experimental features while logged in as an advisor when the real admin's own toggle is on. The flag follows the real admin user, not the impersonated advisor. Advisors themselves never see experimental features.

The app's admin menu is the ADMIN section of the profile menu in ContentLibrary.jsx (desktop: Profile avatar at the bottom of the left rail; phone: avatar at the top right of the mobile bar).

## Screens
1. **Profile menu, ADMIN section.** Last row under ADMIN, after the existing admin items and before Help & Support: flask icon, **Show experimental features**, helper line **Only you see these. Off by default.**, switch on the right. Row has a faint warm background so it reads as a setting, not a link. Clicking the row or the switch flips it. Shown only when the signed-in user is an admin on their own account (not in a "Log in as" session).
2. **Feature screen with toggle on (admin).** Each flagged feature renders in its normal place with a small amber **Experimental** badge beside its title (sample: **AI headline suggestions** panel on Social Media). A flagged entry in the left rail (sample: Calendar "New view") gets a small amber dot on its icon.
3. **Same screen with toggle off, or advisor.** Nothing experimental renders: no panel, no badge, no dot. Advisors never see the ADMIN section or the toggle row.
4. **Log in as (red support banner "{support} is signed in as {advisor} for support." + Return to my account).**
   - Real admin's toggle on: experimental features appear with the **Experimental** badge, as on the admin's own account. No ADMIN section and no toggle row, because the session is signed in as the advisor.
   - Real admin's toggle off: nothing experimental appears.
   - Mock: https://kartboy16.github.io/fc-mocks/1337/a-profile-menu.html?session=lia&on=1 (toggle on) and https://kartboy16.github.io/fc-mocks/1337/a-profile-menu.html?session=lia (toggle off).
5. **Acting as (blue "Acting as: Jane Advisor" bar).** Unchanged: the admin stays signed in, so the toggle applies as on their own account.

## States
| State | Behaviour / copy |
|---|---|
| Default | Toggle off for every admin (missing value = off). |
| Saving | Switch disabled, helper text **Saving…** |
| Saved on | Toast **Experimental features are on for you.** with **Undo**. Flagged features appear without reload. |
| Saved off | Toast **Experimental features are hidden again.** with **Undo**. Flagged features disappear; nothing is deleted. |
| Save error | Switch returns to its previous value. Inline error **Couldn't save. Your setting was not changed.** with **Try again**. |
| Loading preference | Treat as off until loaded (never flash experimental UI). |

## Copy
- Toggle label: **Show experimental features**
- Helper: **Only you see these. Off by default.**
- Badge: **Experimental**
- Toasts: **Experimental features are on for you.** / **Experimental features are hidden again.** / **Undo**
- Error: **Couldn't save. Your setting was not changed.** / **Try again**
- No compliance copy is involved.

## Data and server
- **Registry** (code): one entry per experimental feature with key, label, description, where it appears, and status off | experimental | all (default off). No master switch. Remove the entry and its checks when the feature graduates. No UI for the registry.
- **Per-admin preference:** e.g. user.profile.showExperimentalFeatures (Boolean, default false).
- **Method** experimentalFeatures.setShow(Boolean): requires the calling user to be an admin (server role check, e.g. resolveUserIsInRole), writes only the caller's own record, rejects non-booleans.
- **Visibility rule (client and server):** feature status is experimental AND the effective admin (see Log in as rule) has the preference on. Status all = everyone; off = nobody.
- **Server enforcement:** every method, publication and job of an experimental feature calls one shared guard and refuses otherwise, even if the UI is bypassed.
- Any listing of admins for this feature stays capped (limit, paging, field projection).

## "Log in as" rule (Alex, Dec 28)
- "Log in as this user" swaps the login token, so Meteor.userId() is the advisor.
- The server resolves the flag from the **real admin**: validate the impersonation token against the support session (getValidImpersonationSession), take session.supportUserId, confirm it is still an admin, and read that admin's showExperimentalFeatures preference.
- Show experimental features in the Log in as session only when that admin's toggle is on.
- An expired, revoked or forged impersonation token, or a supportUserId that is not an admin (for example the support role), means no experimental features.
- The client must not decide this from localStorage flags; it uses the server's answer.
- Advisors signed in normally never see experimental features.
- **Acting as** (contentLibrary_actingAsAdvisorId) keeps the admin signed in: unchanged, the toggle applies as usual.

## Tests
- Toggle off by default for every admin.
- Admin with toggle off: no experimental features. Admin with toggle on: sees them with the badge.
- Advisor never sees the toggle or any experimental feature, and cannot call a flagged method or publication.
- Log in as with the real admin's toggle on: experimental features shown with the badge.
- Log in as with the real admin's toggle off: nothing experimental.
- Log in as with an invalid token: nothing experimental.
- Server rejects a flagged method/publication/job when the flag is off.

## In scope
Registry, per-admin preference and method, toggle row in the profile menu ADMIN section (A), Experimental badge component, visibility helper including the Log in as rule, server guards for flagged features, tests above, FC Tester pass on staging.

## Out of scope
Separate Experimental features admin page (B), per-feature flags list UI (C), per-advisor pilot rollout (later idea in the issue), editing flag statuses from the UI, playground changes, building any specific experimental feature, email notifications.

## Desktop vs mobile
- Desktop: toggle row inside the profile menu anchored to the rail Profile avatar; menu scrolls if tall.
- Phone (390 px checked in the mock): same menu opens from the top-right avatar and spans the screen width with 8 px margins; row height at least 44 px; badge wraps under the title if needed.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Part | Server + registry | UI | FC Tester + fix loop | Total |
|---|---|---|---|---|
| A | 1–1.5 h | 0.75–1.25 h | 1–1.25 h | 2.75–4 h |
| Show during Log in as | +0.25–0.5 h | +0.1 h | +0.15 h | +0.5–0.75 h |
| **A + show during Log in as (final)** | | | | **3.25–4.75 h** |

risk:high once it reaches main, because hidden feature code ships to production; flags must be off by default before release. Staging first; Alex merges to main.

## Email option (standing rule)
No, neither instead nor alongside. This is an internal admin display setting that takes effect on screen immediately. If the later per-advisor pilot rollout happens, an email telling a pilot advisor a feature is ready could make sense then.

## Remaining defaults (not decided by Alex)
1. Acting as: toggle applies as on the admin's own account.
2. Support role: no toggle, no experimental features; a Log in as session started by support shows none.
3. Badge style: small amber "Experimental" pill; amber dot on flagged rail icons.
