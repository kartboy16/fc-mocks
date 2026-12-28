# Build contract: #1337 admin "Show experimental features" toggle

Issue: https://github.com/kartboy16/content-library/issues/1337
Mock hub: https://kartboy16.github.io/fc-mocks/1337/

Status: waiting for Alex's review and pick. Not agent-ready (Alex adds that label).

## Recommended direction
**A. Toggle as the last row of the ADMIN section in the profile menu.** The app's admin menu is the ADMIN section of the profile menu in ContentLibrary.jsx (desktop: Profile avatar at the bottom of the left rail; phone: avatar at the top right of the mobile bar).
- A: https://kartboy16.github.io/fc-mocks/1337/a-profile-menu.html?menu=1
- B (toggle on a new Experimental features admin page, with the flags list): https://kartboy16.github.io/fc-mocks/1337/b-admin-page.html
- C (optional read-only flags list, alongside A): https://kartboy16.github.io/fc-mocks/1337/flags.html

## Screens
1. **Profile menu, ADMIN section (A).** Last row under ADMIN, after the existing admin items and before Help & Support: flask icon, **Show experimental features**, helper line **Only you see these. Off by default.**, switch on the right. Row has a faint warm background so it reads as a setting, not a link. Clicking the row or the switch flips it. Shown only when the signed-in user is an admin and not in a "Log in as" session.
2. **Feature screen with toggle on (admin).** Each flagged feature renders in its normal place with a small amber **Experimental** badge beside its title (sample: **AI headline suggestions** panel on Social Media). A flagged entry in the left rail (sample: Calendar "New view") gets a small amber dot on its icon.
3. **Same screen with toggle off, or advisor.** Nothing experimental renders: no panel, no badge, no dot. Advisors never see the ADMIN section or the toggle row.
4. **Log in as (red support banner "{support} is signed in as {advisor} for support." + Return to my account).**
   - Hidden (recommended): identical to the advisor's own screen.
   - Shown with badge (alternative): experimental features appear with the badge if the admin's own toggle is on; still no ADMIN section.
5. **Acting as (blue "Acting as: Jane Advisor" bar).** Admin stays signed in; toggle applies as on their own account.
6. **B only:** ADMIN item **Experimental features** (small "On" tag when on) opens /content-library/admin/experimental: card with the switch, then the flags table. Non-admins are redirected to /content-library.
7. **C only:** read-only flags table (Feature, Where, Status, Who sees it now) plus a line showing the admin's own toggle state.

## States
| State | Behaviour / copy |
|---|---|
| Default | Toggle off for every admin (missing value = off). |
| Saving | Switch disabled, helper text **Saving…** (B: label shows Saving…). |
| Saved on | Toast **Experimental features are on for you.** with **Undo**. Flagged features appear without reload. |
| Saved off | Toast **Experimental features are hidden again.** with **Undo**. Flagged features disappear; nothing is deleted. |
| Save error | Switch returns to its previous value. Inline error **Couldn't save. Your setting was not changed.** with **Try again**. |
| Loading preference | Treat as off until loaded (never flash experimental UI). |
| Flags list loading (B/C) | Skeleton rows. |
| Flags list empty (B/C) | **No experimental features right now.** / When a feature ships hidden behind a flag, it appears here. |
| Flags list error (B/C) | **Couldn't load experimental features.** with **Try again**. |
| Non-admin opens B/C page | Redirect to /content-library. |

## Copy (proposed)
- Toggle label: **Show experimental features**
- Helper: **Only you see these. Off by default.**
- Badge: **Experimental**
- Toasts: **Experimental features are on for you.** / **Experimental features are hidden again.** / **Undo**
- Error: **Couldn't save. Your setting was not changed.** / **Try again**
- B/C page title: **Experimental features**; statuses **Off**, **Experimental**, **On for all**
- No compliance copy is involved.

## Data and server
- **Registry** (code): one entry per experimental feature with key, label, description, where it appears, and status off | experimental | all (default off). No master switch. Remove the entry and its checks when the feature graduates.
- **Per-admin preference:** e.g. user.profile.showExperimentalFeatures (Boolean, default false). Publish only this field to the signed-in user.
- **Method** experimentalFeatures.setShow(Boolean): requires the calling user to be an admin (server role check, e.g. resolveUserIsInRole), writes only the caller's own record, rejects non-booleans.
- **Visibility rule (client and server):** feature status is experimental AND calling user is an admin AND preference is true AND not a "Log in as" session (recommended). Status all = everyone; off = nobody.
- **Server enforcement:** every method, publication and job of an experimental feature calls one shared guard and refuses otherwise, even if the UI is bypassed.
- Any listing of admins for this feature stays capped (limit, paging, field projection).

## "Log in as" behaviour options
- **Hidden (recommended default).** "Log in as this user" swaps the login token, so Meteor.userId() is the advisor and the admin check fails naturally. The support view matches what the advisor sees.
- **Shown with badge.** Server must validate the support session token and read the preference of session.supportUserId (admin only). Adds about 0.5–0.75 h and makes the support view differ from the advisor's.
- **Acting as** (contentLibrary_actingAsAdvisorId) keeps the admin signed in: proposed default is that the toggle applies as usual.

## In scope
Registry, per-admin preference and method, toggle UI (A), Experimental badge component, visibility helper, server guards for flagged features, tests listed in the issue, FC Tester pass on staging (toggle off by default, admin-only, advisor cannot see or call, server rejects).

## Out of scope
Per-advisor pilot rollout (later idea in the issue), editing flag statuses from the UI, playground changes, building any specific experimental feature, email notifications, the flags list (C) unless Alex asks for it.

## Desktop vs mobile
- Desktop: toggle row inside the profile menu anchored to the rail Profile avatar; menu scrolls if tall.
- Phone (390 px checked in the mock): same menu opens from the top-right avatar and spans the screen width with 8 px margins; row height at least 44 px; badge wraps under the title if needed; B/C tables become stacked cards.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Server + registry | UI | FC Tester + fix loop | Total |
|---|---|---|---|---|
| **A** | 1–1.5 h | 0.75–1.25 h | 1–1.25 h | **2.75–4 h** |
| B | 1–1.5 h | 1.25–2 h | 1.25–1.5 h | 3.5–5 h |
| C added to A | +0.1 h | +0.25–0.5 h | +0.15 h | +0.5–0.75 h |

risk:high once it reaches main, because hidden feature code ships to production; flags must be off by default before release. Staging first; Alex merges to main.

## Email option (standing rule)
No, neither instead nor alongside. This is an internal admin display setting that takes effect on screen immediately. If the later per-advisor pilot rollout happens, an email telling a pilot advisor a feature is ready could make sense then.

## Open questions (proposed defaults)
1. Log in as: keep experimental features hidden? **Default: yes, hidden.**
2. Acting as: **Default: toggle applies as on the admin's own account.**
3. Support role: **Default: no toggle, no experimental features.**
4. Include the read-only flags list (C) in the first build? **Default: no.**
5. Badge style: **Default: small amber "Experimental" pill; amber dot on flagged rail icons.**
