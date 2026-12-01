# #1062 Mailchimp Subscribers search should match first and last name: build contract

**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a direction.
**Risk:** `risk:high` on main, because `.github/risk-paths.txt` on main includes `imports/features/mailchimp-subscribers/**` (added in #995). The change itself is small and read-only (copy, a post-filter, highlight, empty state). Staging’s copy of `risk-paths.txt` is missing that line (drift) and would not force the floor. Label the PR `risk:high` to match the path floor; Alex merges the main port. Do not treat this as a daily low-risk batch item.
**Mocks:** [hub](./) · [A search by name or email (recommended)](a-name.html) · [B same search plus a cap notice](b-cap.html)
**Research base:** `kartboy16/content-library` staging and main, read-only via `gh api` into `/tmp/cl-1062`. Never git-wrote in `/workspace/content-library`. Staging HEAD used for line numbers: `30847e98` (#1056 follow-up, 1 Dec 2026). Main HEAD at research: `0d6a6810`. The feature files listed below are the same idea on both branches (shipped via #914 / #959 / #966).

## 1. What exists today (research facts)

| Topic | Fact | Where |
|---|---|---|
| Surface | **Mailchimp Subscribers** tab on the Mailchimp hub (Email Campaigns), only for advisors still on Mailchimp. Paged table, 50 per page, rows show **Edit** and **History** only. Unsubscribe / Remove / Permanently delete live in the Edit drawer (#908 lock). | `imports/features/mailchimp-subscribers/ui/MailchimpSubscribersTab.jsx` (rendered by `MailchimpHub`) |
| List (no search) | `mailchimpSubscribers.list` with no (or short) search calls `GET /lists/{listId}/members?count=50&offset=…&fields=…&sort_field=last_changed&sort_dir=DESC`. Archived members are dropped. | `server/methods.js` 226–246; `server/mailchimpApi.js` `fetchMemberPage` 45–54 |
| Search API | When `cleanSearch(search)` is non-empty, the same method calls Mailchimp **`GET /search-members?query={q}&list_id={listId}&fields={SEARCH_FIELDS}`**. There is **no** `count` / `offset` on this endpoint. Results are merged from `exact_matches.members` then `full_search.members`, deduped by email, archived dropped, cut to `PAGE_SIZE` (50). Offset in the response is always `0`. The UI hides Previous / Next while searching. | `mailchimpApi.js` `searchMembers` 56–77; `methods.js` 237–239; `MailchimpSubscribersTab.jsx` 193–200 |
| **Why names fail** | After mapping each Mailchimp member, the server keeps a row only when `m.email.includes(query)`. Name-only hits from `search-members` are discarded. This is the bug. | `mailchimpApi.js` line 70: `if (!m.email \|\| m.status === 'archived' \|\| seen.has(m.email) \|\| !m.email.includes(query)) continue;` |
| Query cleanup | `cleanSearch` trims, lowercases, slices to 254 chars, and returns `''` unless length ≥ `MIN_SEARCH_CHARS` (3). A 1–2 character box is “no search” (the first page is listed instead). The UI debounces 350 ms before sending. | `shared/subscribers.js` 8–9, 127–131; `MailchimpSubscribersTab.jsx` 90–100, 189 |
| Names in the row | `mapMember` reads `merge_fields.FNAME` and `merge_fields.LNAME` into `firstName` / `lastName`. The table shows `[firstName, lastName].join(' ')`. Other merge fields (PHONE, CITY) and tags are displayed, not searched. | `shared/subscribers.js` 203–217; `MailchimpSubscribersTab.jsx` 33, 249–250 |
| Copy today | Placeholder **Search by email**. Hint: **Type at least 3 characters of an email address.** Empty search: **No Mailchimp subscribers match that email.** Loading: **Loading Mailchimp subscribers…** Status chips: Subscribed / Unsubscribed / Pending / Cleaned. | `shared/subscribers.js` 59–67; tab 185–216, 250–251 |
| Auth | Advisor-scoped: caller must be that advisor or an admin acting as them, and `provider === 'mailchimp'`. Search is read-only (no Mailchimp writes). No Mailchimp ↔ FTT Mail sync. | `methods.js` `authorize` 81–122; README |
| Tests | `#908 search by email uses search-members…` asserts the path, a 50-cap, and `res.items.every((m) => m.email.includes('subscriber'))` — that last assertion encodes the email-only post-filter and must be rewritten. | `tests/server.test.js` 352–370; `tests/shared.test.js` 37–39 for `cleanSearch` |
| Mailchimp docs | Official `GET /3.0/search-members`: `query` “should be a valid email, or a string representing a contact's first or last name.” Optional `list_id`. Response: `exact_matches` and `full_search`, each with `members` and `total_items` (“the total number of items matching the query regardless of pagination”). **No page parameters are documented.** Official docs do **not** state a 10 + 10 numeric cap. That cap is a hunch from the issue and from common reports; it is unverified here. | [Search members](https://mailchimp.com/developer/marketing/api/search-members/list) |

### What it takes to support each query shape

Do not invent a second strategy (do not walk `/lists/{id}/members` for a local filter, and do not raise the 50 cap).

| Query | What we know | What to build |
|---|---|---|
| Partial first name, e.g. `jane` | Mailchimp `full_search` is documented as partial matches. FC already requires 3+ characters. How short/fuzzy Mailchimp really is (e.g. `jan` → Jane) is unverified on a test audience. | Send `query=jane`. After removing the email post-filter, keep Mailchimp’s rows (minus archived / duplicates / 50-cap). |
| Partial or full last name, e.g. `sample` or `advisor` | Official query is “a contact's first or last name.” Last-name-only should work once the post-filter is gone. | Same: send the string as-is. |
| Full name, e.g. `Jane Advisor` or `John Sample` | Docs say “first **or** last name,” not clearly a two-word phrase. Whether Mailchimp matches `John Sample` as a unit is an **open question**. `cleanSearch` will send `john sample` (lowercased). | Send the full string as one `query`. If a test audience shows zero hits for a known full name, see open question 1 — do not invent a whole-audience scan. A safe optional fallback (only if verification fails): two `search-members` calls for the first token and the last token, intersect by email, still cap at 50, still no list walk. |
| Email, e.g. `client1@example.com` or `client1` | Already works today because of the email post-filter. Must keep working. | Unchanged path; just stop dropping non-email hits. |

## 2. Directions

| | A. Search by name or email (recommended) | B. Same search, plus a cap notice |
|---|---|---|
| Box | One field, placeholder **Search by name or email**, aria-label the same. Clear (×) when there is text. 350 ms debounce, 3+ character minimum, max 254. Hint under the box when 1–2 characters are typed: **Type at least 3 characters of a first name, last name or email.** | Same |
| Matching | Server: keep using `search-members` restricted to this audience, with the existing field projection. **Remove** `!m.email.includes(query)`. Keep archived-out, email dedupe, and the 50 safety cut. Client: highlight the matched text in the **Name** and **Email** cells (and in the phone cards). | Same |
| Count | While searching: **4 matches** / **1 match** / **0 matches**. Previous / Next stay hidden (the endpoint has no paging). The unfiltered list still uses **1–50 of 1,284**. | Same, except when truncated (below). |
| Empty | **No subscribers match “xyz”. Try a first name, last name or email.** with a **Clear search** action that empties the box and restores the first page. | Same |
| Loading | Existing spinner + **Loading Mailchimp subscribers…** (keep). | Same |
| Status | Unchanged status column / chips (Subscribed, Unsubscribed, Pending, Cleaned). Row actions stay **Edit** and **History** only. | Same |
| Truncated results | If `exact_matches.total_items` or `full_search.total_items` is greater than the members actually returned (after dedupe / archived filter / 50 cut), add a short count line: **Showing 20 of 36 matches.** No banner. (If totals are missing or equal, just show **N matches**.) | Same rule, plus a visible info banner: title **Showing the first matches only.** Body: **Mailchimp’s search returns a limited set and has no next page. Try a first name plus last name, or an email, to narrow it.** The mock’s 20 of 36 is a stand-in; use Mailchimp’s `total_items` in the product. |

**Recommendation: A.** It is the smallest change that fixes the removal-request case: one box, honest copy, name matches kept, email still works. Put a quiet “Showing N of M matches” on the count when totals are higher, so a common last name is not silently truncated. Pick B if you want that limit explained in a banner.

## 3. Behaviour (both directions, unless noted)

### 3.1 Search rules
- Unchanged: 3-character minimum, 350 ms debounce, `cleanSearch` trim + lowercase + 254 cap, advisor-scoped `mailchimpSubscribers.list`, read-only.
- Send the cleaned query to `GET /search-members?query=&list_id=` with the existing `SEARCH_FIELDS` projection. Do not add a new server method. Do not page search by walking the member list.
- **Remove the `m.email.includes(query)` keep-filter.** Keep: skip empty email, skip `archived`, dedupe by email, stop at 50.
- Do not locally re-filter Mailchimp’s hits against FNAME/LNAME either — that could drop matches whose matching rules we do not fully know (e.g. punctuation). Trust the API, then project with `mapMember`.
- Highlighting is client-side and case-insensitive, on the query tokens, in the name and email only.
- A multi-word query is sent as one string (e.g. `john sample`). See open question 1.
- Previous / Next remain hidden during search. Do not invent search paging.

### 3.2 Copy

| Situation | Copy |
|---|---|
| Placeholder / aria-label | Search by name or email |
| Hint (1–2 characters typed) | Type at least 3 characters of a first name, last name or email. |
| Count, unfiltered | 1–50 of 1,284 (unchanged) |
| Count, search | 4 matches / 1 match / 0 matches |
| Count, truncated | Showing 20 of 36 matches (use real totals) |
| Empty search | No subscribers match “{query}”. Try a first name, last name or email. |
| Empty search action | Clear search |
| Loading | Loading Mailchimp subscribers… (unchanged) |
| B banner title | Showing the first matches only |
| B banner body | Mailchimp’s search returns a limited set and has no next page. Try a first name plus last name, or an email, to narrow it. |

### 3.3 Out of scope
- Changing #908 locked row actions, or putting Unsubscribe / Remove / Permanently delete on the list (including “inline on results because this is a removal request”).
- A Name \| Email scope toggle.
- FTT Mail contact search, or any Mailchimp ↔ FTT Mail sync.
- Searching tags, PHONE, CITY, or other merge fields.
- Walking the whole audience, raising PAGE_SIZE, or adding a new Mailchimp write.
- Changing Add / Edit / History / consent behaviour.

### 3.4 Desktop and phone
- Desktop: same table as today (Email, Name, Status, Tags, Last changed, Edit / History). Search field in the existing toolbar, min width ~280px.
- Phone (390): existing card list. Search is full width, 44px targets, Clear and empty-state action included. Highlighting and count work the same.

### 3.5 Files to touch
- `imports/features/mailchimp-subscribers/server/mailchimpApi.js` — remove the email-only post-filter in `searchMembers`; optionally return `total` from Mailchimp `total_items` (max of the two groups, or a documented sum after dedupe — see open question 2) so the UI can show “Showing N of M”.
- `imports/features/mailchimp-subscribers/server/methods.js` — pass through any new total if needed; no auth change.
- `imports/features/mailchimp-subscribers/shared/subscribers.js` — `COPY.searchPlaceholder`, `searchHint`, `emptySearch`; maybe a small `highlight` helper if it stays pure and is tested.
- `imports/features/mailchimp-subscribers/ui/MailchimpSubscribersTab.jsx` — new copy (already bound to `COPY`), highlight in name/email, empty state + Clear search, search count wording, B banner if picked.
- `imports/features/mailchimp-subscribers/README.md` — search is no longer “email type-ahead.”
- `imports/features/mailchimp-subscribers/tests/server.test.js` and `tests/shared.test.js` — rewrite the email-only assertion; add cases: first name, last name, full name (once verified), email still works, archived still excluded, 50-cap still held, short text still lists the page. Generic fixtures only (Jane Advisor, John Sample, client1@example.com).
- Do **not** need to touch `imports/ui/EmailCampaigns/**` unless wiring copy there; keep the change in the feature folder. (`MailchimpHub` already renders this tab.)

### 3.6 API notes for the builder
- Confirm on a **test Mailchimp audience only**: (1) `query=jane` and `query=sample` return name matches; (2) `query=john sample` (full name) does or does not return John Sample; (3) what `exact_matches.members.length`, `full_search.members.length`, and both `total_items` look like for a common last name. Record the numbers in the PR. Do not assume 10 + 10 until measured.
- `fields=` must keep `merge_fields` on both groups so FNAME/LNAME still project (already in `SEARCH_FIELDS`).
- Searched text is already redacted from error logs (`query=`). Keep that.
- Never load the whole audience to “make paging work.”

## 4. Test checklist (FC Tester)

Use a **test Mailchimp audience only**. Generic names in any new fixtures. Wait for the staging tip gate (about 6 minutes) before testing.

- [ ] Placeholder reads **Search by name or email**. Hint appears only when 1–2 characters are typed.
- [ ] Typing a first name (partial and full, case-insensitive) returns people whose FNAME matches, including someone whose email does **not** contain that string. Matched text is highlighted. Status is visible.
- [ ] Typing a last name (partial and full) returns LNAME matches, same rules.
- [ ] Typing a full name like **John Sample** either returns that person, or matches the decided fallback from open question 1. Record what Mailchimp actually returned.
- [ ] Email search still works (`client1@example.com` and a partial local-part).
- [ ] No matches: the empty copy includes the query, and **Clear search** restores the first page of the list (with Previous / Next back).
- [ ] Loading: spinner and existing loading copy while the request is in flight.
- [ ] Under 3 characters does not call `search-members`; the first page stays up.
- [ ] Search results stay ≤ 50, field-projected, advisor-scoped, and do not include archived members. Previous / Next are hidden while searching.
- [ ] If Mailchimp’s totals are higher than the returned rows, A shows “Showing N of M matches.” B also shows the banner. There is no control that pages further or fetches the rest of the audience.
- [ ] Row actions are still only Edit and History. Opening Edit still has Unsubscribe / Remove / Permanently delete as today.
- [ ] Desktop and phone (390): search is usable, 44px targets on phone, highlight and empty state work.
- [ ] FTT Mail advisors still do not see this tab. Log in as / support login still authorized as today. No Mailchimp writes from search.
- [ ] Existing add / edit / unsubscribe / remove / delete and history still work (no regression on #908).

## 5. Open questions

1. **Full name (`John Sample`).** Official docs describe the query as an email or “a contact's first or last name.” Please confirm on a test audience whether a two-word query returns the person. If it does not, should v1 tell the advisor to try a first or last name alone, or should the server make two `search-members` calls (first token, last token) and intersect? Do not scan the audience.
2. **Result cap and `total_items`.** Official docs do not document a 10 exact + 10 full-search cap, but they do give `total_items` “regardless of pagination” and no page parameters. What does a common last name actually return? Use those measured totals for “Showing N of M.” How should M be computed if both groups have `total_items` (max, or sum minus overlap)? 
3. **How partial is partial?** Does `jan` match Jane? Does a typo match? v1 should not invent fuzzy/typo search; ship whatever `search-members` returns after the post-filter is removed.
4. **Hyphenated or accented names** (e.g. Mary-Anne, José) are unverified. Flag what the test audience does; don’t special-case unless it fails a real advisor case.

## 6. Estimates (agent time only; not on the mock pages)

| Direction | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| A (recommended) | 2–3 h | 1–1.5 h | 1–1.5 h | **4–6 h** |
| B | 2.5–3.5 h | 1–2 h | 1.5–2 h | **5–7.5 h** |

Build covers the post-filter removal, copy, highlight, empty/clear, tests, and a test-audience check of full-name + cap behaviour. Tester includes desktop, phone, and the #908 regression pass. The fix loop covers mismatches between Mailchimp’s real search and the assumptions above.

## 7. Acceptance (from the issue, mapped)

- [ ] Search matches email, FNAME and LNAME, partial and case-insensitive; full name works or is answered by question 1.
- [ ] Results stay capped (≤ 50) with field projection; the whole audience is never loaded. Search is not paged.
- [ ] Search box copy says it searches name or email.
- [ ] Clear “no matches” state.
- [ ] Advisor-scoped auth unchanged; search is read-only.
- [ ] Generic names only in mocks and tests.
