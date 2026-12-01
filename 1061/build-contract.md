# #1061 Insert email template dialog: add search: build contract

**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a direction.
**Risk:** `risk:low` if the change stays client-side in `imports/features/send-to-multiple-advisors/` and does not touch `imports/ui/EmailCampaigns/**` or `EmailTemplates.list`. Staging track.
**Mocks:** [hub](./) · [A search box (recommended)](a-search.html) · [B search + sticky + A–Z](b-az.html)
**Research base:** `kartboy16/content-library` staging and main, read-only clones in `/tmp`. Both branches have the **same** bytes for the two source files. Staging HEAD used for line numbers: `30847e9` (#1056 follow-up, 1 Dec 2026). Main HEAD at research: `0d6a681`.

## 1. What exists today (research facts)

| Topic | Fact | Where |
|---|---|---|
| Surface | Local `TemplatePicker` in the Send-to-multiple-advisors modal, opened from Extras › **Send emails with this post** › **Insert template**. Dialog title is **Insert email template**. `maxWidth="sm"` `fullWidth`. | `imports/features/send-to-multiple-advisors/ui/SendToMultipleAdvisorsModal.jsx` lines 415–456 (picker), 562–594 (Extras wiring) |
| List today | On open it calls `Meteor.callAsync('EmailTemplates.list', { name: 1 }, null)`, shows the full result in a dense `List`, sorted by `name`. Each row: `primary={t.name}`, `secondary={t.subject}`. **Cancel** / **Insert** (Insert disabled until a row is picked). No search. Opening resets the selection (`setPicked('')`). | same file, 420–454 |
| How templates load | `EmailTemplates.list` does `EmailTemplates.find({}, { sort, fields: EMAIL_TEMPLATES_LIST_FIELDS }).fetchAsync()` — **all templates at once, no skip/limit/paging**. | `server/api/email-templates-api.js` 183–187 |
| List fields | `name`, `subject`, `updatedAt`, `htmlPostId`. Body HTML is omitted here and loaded later with `EmailTemplates.get` on Insert. | `imports/collections/email_templates.js` 12–17 (`EMAIL_TEMPLATES_LIST_FIELDS`) |
| Typical count | **Not recorded in the repo.** Prod is clearly a long, scroll-only list. The mock uses **37** generic templates as a representative long list. Search can stay client-side because the full list is already in memory after `EmailTemplates.list`. | — |
| Insert | `EmailTemplates.get` for the picked id, then `onPick` fills subject and body on the extras block. Cancel / backdrop close does not insert. | `SendToMultipleAdvisorsModal.jsx` 428–433, 594 |
| Not Email Campaigns | This picker is **not** reused in Email Campaigns. Campaigns use `HeaderFooterTemplatePicker` (header/footer templates, a different list). Keep this change out of `imports/ui/EmailCampaigns/**` so it stays `risk:low`. | issue #1061 |
| Tests | Existing send-to-multiple tests are server-side only (`imports/features/send-to-multiple-advisors/tests/`). There is no test for `TemplatePicker`. | — |

### Admin notify-advisor dialog (the existing search to copy)

`imports/ui/admin/AdminAdvisorNotifyEmailPanel.jsx` — **Insert Email Template** dialog. Same `EmailTemplates.list` load (line 99). This is the reference UX. v1 does **not** have to extract a shared component (issue NG-3).

| Behaviour | What the admin dialog actually does | Lines |
|---|---|---|
| Control | MUI `TextField`, `label="Search by name or subject"`, `size="small"`, `fullWidth`, `sx={{ mb: 1.5 }}`, `autoFocus`. **No** placeholder, **no** search icon, **no** clear (×) button, **no** result count, **no** match highlighting. | 276–283 |
| Open / close | Opening clears `templateSearch` and `selectedTemplateId`, then loads the list. Closing also clears both. | 92–113 |
| Matching | No debounce. On every `onChange`: `q = templateSearch.trim().toLowerCase()`; if `q` is empty, show all; else keep a row when `name.includes(q) \|\| subject.includes(q)` (case-insensitive substring on title and subject). | 115–123, 279 |
| Empty states | Unfiltered list empty: **"No email templates found."** (search field is not shown). Filtered list empty: **"No matching templates."** (plain typography, no Clear action). | 270–288 |
| Selection | `selectedTemplateId` is independent of the filter. If the selected row is hidden by the query, **Insert stays enabled**. There is no “selected, hidden by search” note. | 294, 312 |
| Keyboard | No special handling. MUI `Dialog` `onClose` means **Esc closes the dialog immediately**, even if the search box has text. Enter does not insert, even when one row matches. | 256–258, 308–316 |

Direction A **copies that filter, autoFocus, and label**, and adds the cheap polish called out in the mock brief (clear button, count, highlight, a clearer empty state, and the proposed Esc / Enter behaviour). Those extras are **not** in the admin dialog today.

## 2. Directions

| | A. Search box (recommended) | B. Search + sticky + A–Z |
|---|---|---|
| Search | Auto-focused outlined field at the top, label **Search by name or subject**, search icon, clear (×) when there is text. Filters as you type, no debounce, same matching as the admin dialog. | Same search as A |
| Highlight | The matching text in the title and subject is highlighted. | Same |
| Count | Unfiltered: **37 templates**. Filtered: **4 of 37 templates**. | Same |
| Empty | **No templates match “xyz”** with a **Clear search** action. The unfiltered empty state stays **No email templates found.** (no search field). | Same |
| Sticky / grouping | List scrolls under the actions; the search sits at the top of the body (scrolls away if the list is long). No letter headers. | Search bar is **sticky** at the top of the list. When the box is empty, rows are grouped under sticky **A–Z** section headers. While a query is active, the list is flat (same as A) so groups don’t break a short result set. |
| Recently used | Not in A. | **Not in B either.** `EmailTemplates.list` does not return a last-used time (only `updatedAt`), and a new “recently used” store is out of scope. |

**Recommendation: A.** It is the same interaction admins already have in the notify-advisor dialog, plus a little polish, and it stays a small client-side change in `TemplatePicker`. B’s sticky bar and A–Z headers help when someone is browsing a long list without a query, but they are extra UI to build and test for a request that was “I need an ability to search through the templates.”

## 3. Behaviour (both directions, unless noted)

### 3.1 Search
- The box is focused when the dialog opens (`autoFocus`, same as admin).
- Typing filters the visible list immediately (no debounce). Matching is case-insensitive substring on `name` (title) and `subject` (subtitle).
- Clearing the box (×, **Clear search**, or deleting the text) restores the full list, still alphabetical by `name`.
- Search state is reset when the dialog opens and when it closes (same as admin).

### 3.2 Selection and Insert
- **Cancel** / **Insert** stay as they are. Insert stays disabled until a row is picked. Picking and Insert still call `EmailTemplates.get` and fill subject and body.
- The selected template **stays selected** while the list is filtered, including when the selected row is hidden by the current query. Insert stays enabled in that case (same as admin). The mock shows a short note, “Selected: … (hidden by this search). Insert stays available.” — include that note in the product if it is cheap; see open question 3.
- Opening the dialog still clears the previous selection.

### 3.3 Keyboard (proposed; see open questions 1 and 2)
- **Esc:** if the search box has text, the first Esc **clears the search** and returns focus to the box. A second Esc (empty box) closes the dialog without inserting. This is **new** relative to the admin dialog, which closes on the first Esc.
- **Enter:** if exactly one template matches, Enter inserts that template (and closes). If several match and a row is selected, Enter inserts the selected one. Otherwise Enter does nothing. This is **new** relative to the admin dialog.

### 3.4 Out of scope
- Email Campaigns and `HeaderFooterTemplatePicker` (NG-1).
- Changing `EmailTemplates.list` (no new cap, page, or search param) (NG-2). If someone later wants a server-side search, it must be capped and/or paged; do not add an uncapped new server search.
- Extracting a shared picker with the notify-advisor dialog (NG-3, optional later). A follow-up could bring the polish (clear, count, highlight, Esc/Enter) back to the admin dialog.
- Changing how title / subtitle are displayed, including when the subtitle repeats the title (NG-4).
- Recently-used grouping, server search, or rewriting the extras step.

### 3.5 Desktop and phone
- Desktop: the picker stays a `maxWidth="sm"` dialog on top of Send to multiple advisors. The search field and list are in the scrollable content; **Cancel** / **Insert** stay in `DialogActions`.
- Phone (390): the picker is full-screen. The search field and rows use at least 44px targets. Actions stack full-width at the bottom (Insert above Cancel in the stacked order is fine; keep the existing action order if that is easier). In B, the sticky search and letter headers still work in the scrolling body.

### 3.6 Copy

| Situation | Copy |
|---|---|
| Field label | Search by name or subject |
| Clear button (aria) | Clear search |
| Count, unfiltered | N templates |
| Count, filtered | N of M templates |
| No matches | No templates match “{query}” plus a **Clear search** button |
| Empty library | No email templates found. |
| Hidden selection note (if kept) | Selected: {name} (hidden by this search). Insert stays available. |

Generic fixture names only (`test-fixture-names`): Jane Advisor, Sam Planner, Your Firm Name, example.com. Template titles in tests and mocks stay generic (e.g. Market update – December, Welcome new client, RRSP deadline reminder).

## 4. Files to touch

- `imports/features/send-to-multiple-advisors/ui/SendToMultipleAdvisorsModal.jsx` — extend `TemplatePicker` only (around lines 415–456). Reuse MUI `TextField` as in the admin dialog. A clear `IconButton` in `InputAdornment` is fine. Highlight can be a small helper that wraps the match in a `<mark>` (or MUI equivalent) inside `ListItemText` primary/secondary.
- New tests under `imports/features/send-to-multiple-advisors/tests/` for `TemplatePicker`: open focuses the field; filter on name; filter on subject; mixed case; clear restores the full alphabetical list; no-match empty state; unfiltered empty library; selection persists when filtered out; Insert still loads via `EmailTemplates.get`; Cancel does not insert. Cover Esc and Enter once those questions are decided.
- Do **not** edit `imports/ui/EmailCampaigns/**`, `server/api/email-templates-api.js`, or `EMAIL_TEMPLATES_LIST_FIELDS`.
- Optional later, not v1: extract a shared “searchable template list” used by `AdminAdvisorNotifyEmailPanel.jsx`.

## 5. States to implement and test

| State | What to show |
|---|---|
| Today (reference) | Current dialog, no search, long alphabetical list |
| Open / default | Search focused, full alphabetical list, count “37 templates”, Insert disabled |
| Typing with results | e.g. “estate” — matching rows only, highlights, “N of 37 templates”, clear (×) visible |
| One match | e.g. “rrsp” — a single row; Enter would insert it |
| No match | e.g. “xyz” — “No templates match “xyz”” and **Clear search** |
| Cleared | Full list restored, field focused |
| Selected | A row highlighted, Insert enabled |
| Selected, hidden by search | Query hides the selected row; Insert stays enabled; optional note |
| Empty library | “No email templates found.” No search field |

## 6. Test checklist (FC Tester)

1. Open Send to multiple advisors › Extras › check **Send emails with this post** › **Insert template**.
2. The search box is focused on open. The full alphabetical list is shown when the box is empty. Count is visible.
3. Type a partial title and a partial subject, including mixed case. Only matching rows remain, with the matching text highlighted.
4. Type a string that matches nothing. Confirm the empty state and **Clear search**. Clear (button, ×, or deleting the text) restores the full list.
5. Pick a row in the filtered list and **Insert**. Subject and body fill. **Cancel** (and backdrop click) close without inserting.
6. Pick a row, then type a query that hides it. Confirm Insert stays enabled (or follow Alex’s answer to question 3). Clear the query; the same row is still selected.
7. Keyboard: confirm the agreed Esc and Enter behaviour (questions 1 and 2).
8. Repeat on a narrow viewport (~390px): full-screen picker, 44px targets, actions usable, list scrolls under a sticky search if B is picked.
9. Empty library still shows “No email templates found.” with no search field.
10. Confirm no change to Email Campaigns header/footer template pickers.

## 7. Open questions for Alex

1. **Esc:** should the first Esc clear the search (recommended), with a second Esc closing the dialog, or should Esc always close immediately (what the admin dialog and MUI Dialog do today)?
2. **Enter:** when exactly one template matches, should Enter insert it (recommended)? When several match, Enter inserts only if a row is already selected?
3. **Hidden selection:** if a selected template is hidden by the current filter, should Insert stay enabled (recommended, and what the admin dialog does)? And should we show the short “Selected: … (hidden by this search)” note?
4. **Admin dialog follow-up:** after A (or B) ships, should the same polish (clear, count, highlight, and the agreed keyboard) be copied to the notify-advisor **Insert Email Template** dialog? Out of scope for this issue.

## 8. Estimates (agent time only: cloud build + FC Tester + fix loop)

Do not put these numbers on the mock pages.

- **A (recommended):** 2.5–4 hours
- **B:** 3.5–5.5 hours (A, plus sticky positioning and A–Z headers, including the “flat list while typing” behaviour)

