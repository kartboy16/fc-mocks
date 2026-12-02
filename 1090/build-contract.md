# #1090 Build contract — paginate the Send to multiple advisors table

**Issue:** [kartboy16/content-library#1090](https://github.com/kartboy16/content-library/issues/1090)
**Recommended direction:** A (page controls + 25 / 50 / 100 page size)
**Risk:** high — `imports/features/send-to-multiple-advisors/**` is already a high path, and Select all of the matching set changes who can be sent to (today the UI can only send the first 50).
**Mocks:** https://kartboy16.github.io/fc-mocks/1090/

## 1. Problem

The advisor table in Send to multiple advisors step 1 stops at 50 and has no next page. Admins cannot reach or select the rest.

This is a UI gap, not a missing list API:

- `shared/advisorList.js` — `LIST_PAGE_SIZE = 50`. `clampListPage` will not return a `limit` above 50.
- `sendToMultipleAdvisors.listAdvisors` already accepts `skip` / `limit` and returns `{ advisors, hasMore, skip, limit }`. It does **not** return a total.
- The modal (`ui/SendToMultipleAdvisorsModal.jsx`) never passes `skip`. `loadAdvisors` always requests the first page.
- When `hasMore` is true, copy is: “Showing the first 50 matching advisors. Type a name, email, firm or tag to find others.”
- The header checkbox aria-label is “Select all”, but `toggleAll` only adds or removes the current page’s rows.
- The footer is “N selected of M shown”, and `selectedIds` (what Next / review / confirm use) is computed only from `visibleAdvisors` on the loaded page. Off-page selection would be dropped even if the Set kept it.
- AC-6 prunes the selection to advisors on the loaded page when filters change. Once paging exists, prune only advisors who fall out of the **current search + include/exclude set**, not anyone who is merely off the current page.

## 2. In scope

- Page the step 1 table through the whole matching set.
- Direction A (recommended): Previous / Next, “Page N of M”, page-size selector 25 / 50 / 100 (default 50).
- Direction B (if picked): a Load more button that appends the next page (50, or the current default page size) until the set is exhausted. No page-size selector required.
- “Showing X of Y” count, using the filtered matching total. For A use a range: “Showing 1–50 of 214”. For B: “Showing 50 of 214”.
- Honest Select all (see §4).
- Search + include/exclude (#827 / #1067) interact with paging (see §5).
- Selection persists across pages. Footer “N selected” counts the whole selection, not just the current page. Clear selection clears the whole selection. Next stays disabled when N is 0.
- Loading, empty search, empty filters, and a short last page.
- Desktop and 390px (existing modal already collapses Products / This send under the name).
- Return a total (or a clearly labeled lower bound) from `listAdvisors`.
- Raise the clamp max so a 100-row page is legal if A is picked. Default page size stays 50.
- A server-side “ids for this filter” path for Select all matching, capped at `MAX_ADVISORS_PER_SEND` (200), with field projection (`_id` only). Do not ship every matching id just to tick a box, and do not walk the list page-by-page on the client to build the set.

## 3. Out of scope

- Redesigning include/exclude, changing Include ALL (#1067), or changing “search skips include”.
- Changing extras, review, confirm, or send processing, except that `advisorIds` passed to review/confirm may now include off-page ids (still capped at 200).
- Raising `MAX_ADVISORS_PER_SEND` above 200.
- Loading every advisor into the browser, or removing `LIST_SCAN_CAP` (500) on the unfiltered / search path.
- MAP’s own category filters, one-post-suggestion, or other advisor pickers.
- A full page-number strip (1 2 3 …). Page N of M plus Previous / Next is enough.

## 4. Select all

Default: the header checkbox covers **the current page only** (A) or **the rows already loaded** (B). It must be labeled that way.

| Situation | Header | Banner / action |
|---|---|---|
| No rows selected | Unchecked. Aria: “Select the 50 on this page” (or “Select the 50 loaded advisors” in B). | None |
| Some of the page selected | Indeterminate | None |
| Every row on this page (or loaded set) selected, but not the whole matching set | Checked | “All 50 on this page selected. **Select all 214 matching advisors**” (B: “All 50 loaded advisors selected. …”) |
| Whole matching set selected, and it is ≤ 200 | Checked | “All 187 matching advisors selected.” + Clear selection |
| Matching set > 200 and Select all matching was used | Checked on pages whose rows are in the first 200 (name-sorted); unchecked on the remainder | “This send is limited to 200 advisors. The first 200 of 214 matching advisors were selected.” If the current page has leftover rows: “14 on this page were not included because this send is limited to 200.” + Clear selection |

Unchecking one row after Select all matching leaves select-all-matching mode and keeps the other selected rows.

**Server:** add something like `sendToMultipleAdvisors.idsForFilter` with the same `search`, `includeSlugs`, `excludeSlugs`, `includeMatch: 'all'`, and `postId` (for private-post scoping) as the list method. Return `{ ids, total, capped }` where `ids` is at most 200, name-sorted, `_id` only. The client uses that list as the selection. review / confirm still receive an explicit `advisorIds` array, already capped by `checkAdvisorIds`.

Do not ask the client to request every page to collect ids. Do not return tens of thousands of ids if the cap were ever raised; the cap of 200 makes a single projected id list safe today.

## 5. Search, include, exclude, and paging

- Any change to search, include, or exclude **resets to page 1** (A) or back to the first page of loaded rows (B).
- The count, the banner, and Select all matching all use the **filtered** matching set, not the unfiltered catalog.
- Keep #1067 Include ALL: an advisor must have every selected include category. Exclude stays ANY.
- Keep today’s search exception: a non-empty search skips include, but not exclude or archive (`pickerIncludeSlugsForQuery`).
- Archive stays always hidden. Filter summary uses the matching total, e.g. “214 matching (archive always hidden)”, not the page length.
- Selection that still matches the new filter is kept, including off-page rows. Selection that no longer matches is pruned (updated AC-6).
- Changing page size in A also resets to page 1 and does not clear the selection.
- Debounce search as today (300 ms when non-empty). Keep the search box mounted while a request is in flight.

## 6. Server-side vs client-side paging

**Server-side paging, with a cap and a field projection. Do not load all advisors at once.** This is already the list method’s job; wire the UI to it.

- Keep paging the table with `skip` / `limit`. If A is picked, allow `limit` of 25, 50, or 100. Introduce `LIST_MAX_PAGE_SIZE = 100` and keep `LIST_PAGE_SIZE = 50` as the default. `clampListPage` should cap at the max, not the default.
- Return `total` when the server knows the exact matching count. The ALL-include path (`pageCompleteMatchAdvisorIds`) already materializes the complete name-sorted match set, so `total` is `matched.length` and is cheap.
- On the unfiltered / search path, `LIST_SCAN_CAP` (500) still applies. If the scan is exhausted, `total` is exact. If the cap is hit with more users to scan, return a lower bound (`totalAtLeast`) plus `hasMore: true`, and show “Showing 1–50 of 500+”. Select all matching then applies only to the known matching set, with a short notice that more may exist — do not walk the rest of the collection in that request (Nov 13 rule).
- Facts loaded for the visible page stay on the existing `publicFacts` projection (`deep: false`). Do not refresh social tokens on list.
- Select all matching is a separate, projected id query, capped at 200 — see §4.

## 7. Copy

| Situation | Copy |
|---|---|
| Count, A | Showing 1–50 of 214 (use the real range and total) |
| Count, B | Showing 50 of 214 |
| Filter summary | 214 matching (archive always hidden) |
| Loading | Loading advisors… (unchanged) |
| Empty search | No advisors match that search / Try a different name, email, firm or tag. / Clear search |
| Empty filters | No advisors match these filters / Widen include, clear exclude, or reset to defaults. / Reset filters |
| Header, page | Select the 50 on this page |
| Header, B | Select the 50 loaded advisors |
| Banner, page selected | All 50 on this page selected. Select all 214 matching advisors |
| Banner, B loaded selected | All 50 loaded advisors selected. Select all 214 matching advisors |
| Banner, all matching ≤ 200 | All 187 matching advisors selected. |
| Banner, over cap | This send is limited to 200 advisors. The first 200 of 214 matching advisors were selected. |
| Footer | N selected · Clear selection · Next (keep the existing Next label; do not rename to Continue) |
| Load more (B) | Load more / All matching advisors loaded |

Drop “Showing the first 50 matching advisors. Type a name…” once paging is in place.

## 8. Files to touch (expected)

- `imports/features/send-to-multiple-advisors/ui/SendToMultipleAdvisorsModal.jsx` — page controls or Load more, banners, footer, selection, `skip` / `limit` / `total` on `loadAdvisors`.
- `imports/features/send-to-multiple-advisors/shared/advisorList.js` — `LIST_MAX_PAGE_SIZE`, `unwrapAdvisorList` grows a `total` (and optional `totalAtLeast`), copy helpers if useful.
- `imports/features/send-to-multiple-advisors/server/methods.js` — return `total`; new `idsForFilter` method.
- `imports/features/send-to-multiple-advisors/server/advisorFacts.js` — `listAdvisorIdsForPicker` returns `total` / `totalAtLeast`; reuse for ids-only.
- `imports/features/send-to-multiple-advisors/tests/listCap.test.js` and new coverage for paging, total, select-all cap, and AC-6 off-page keep.
- README: note that the list now pages in the UI, and that Select all matching is server-resolved and capped at 200.

## 9. Open questions (proposed defaults)

1. **Matching set larger than 200.** Proposed: Select all matching takes the first 200 in the current name sort and shows the cap banner. Do not raise `MAX_ADVISORS_PER_SEND` in this issue.
2. **Page size 100.** Proposed: yes, raise the clamp max to 100. Default stays 50.
3. **Exact total when `LIST_SCAN_CAP` is hit.** Proposed: show “500+” (or the real lower bound) and limit Select all matching to the known set, with a notice. Do not scan the rest of the users table in that request.
4. **Footer label.** Proposed: keep “Next”. The mocks put “N selected” and Clear selection in the footer beside it.
5. **Select all matching IDs.** Proposed: a new `idsForFilter` method as in §4, not a filter object passed through to confirm (that would be a larger change to the send pipeline).
6. **Search vs include.** Proposed: keep today’s “search skips include” behavior. Do not hitch a filter-semantics change to this paging fix.

## 10. Estimate (real agent time)

Includes cloud agent build, FC Tester, and a fix loop. Not human days.

| Work | A (recommended) | B |
|---|---|---|
| Server total + clamp max + `idsForFilter` | 45–75 min | 45–75 min (no clamp-max change unless a page size is added) |
| Modal UI, selection, banners, footer, tests | 60–90 min | 45–75 min |
| FC Tester (desktop + 390, filters, search, cap, last page, persist) | 30–45 min | 30–45 min |
| Fix loop | 20–45 min | 20–45 min |
| **Total** | **2.5–4.5 hours** | **2–4 hours** |

The list method already pages, so this should be a short build once the direction is picked. It is not literally a few minutes, because Select all matching, the 200 cap, a real total, and the AC-6 / `selectedIds` fixes have to be tested. If Alex wants the smallest possible A, ship Previous / Next at a fixed 50 plus the Select all banners and `idsForFilter`, and leave the 25 / 100 page sizes for a follow-up — that trims about 20–30 minutes.

## 11. Tester notes

- Generic names only in fixtures and screenshots (Jane Advisor, John Sample, Your Firm Name, example.com).
- Default include Content, default exclude No longer a client, archive always hidden.
- Confirm Next / review / confirm actually send the off-page selection, not only the visible page.
- Confirm a 214-match Select all results in 200 ids, name-sorted, and that the leftover rows stay unchecked.
- Private-post scoping and draft exclusion stay in place on both list and `idsForFilter`.
- White-label: this is an admin modal, not a client-facing Insights page.
