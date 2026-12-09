# #1187 Contacts export by tag: build contract (direction A, chosen)

**Status:** **Direction A chosen** by Alex on Dec 9, 2026 at 10:32 AM PT ("Go with A"). Mock: https://kartboy16.github.io/fc-mocks/1187/a-one-dialog.html. Not agent-ready yet: Alex sets `agent-ready`.

**Issue:** [#1187](https://github.com/kartboy16/content-library/issues/1187). Builds on #1030 / #1042 (export follows list filters) and #589. **Track:** basic enhancement, PR to `staging`, FC Tester gate, then main per the Oct 31 2026 rule. Suggested label **risk:low** (read-only export plus a small tag-name validation; no sends, no data migration).

## 1. Problem in one line
Advisors (and admins acting as an advisor) need to export their contacts by tag as a CSV that Excel opens cleanly, with an explicit All statuses choice, Any/All tag matching and an option for one CSV per tag in a zip.

## 2. Decisions
| Date (PT) | Decision | Made by |
|---|---|---|
| Dec 9, 10:32 AM | Direction **A** (one dialog with sections) | Alex |
| Dec 9 | Export opens on **Subscribed**; **All statuses** is an explicit choice. No compliance note in the dialog. | Default proposed by Chief of Staff; Alex can override |
| Dec 9 | The list's own status filter is **unchanged** (blank = subscribed, as decided Nov 26) | Default proposed by Chief of Staff; Alex can override |
| Dec 9 | Emailed link for big exports is **out of v1**. v1: direct download with a building state up to 50,000 rows, and a cap message above that (section 9) | Default proposed by Chief of Staff (out of v1); the 50,000 cap is FC Designer's pick; Alex can override |
| Dec 9 | **Formula guard on**: a `'` prefix on cells starting with `=` `+` `-` `@` tab or CR | Default proposed by Chief of Staff; Alex can override |
| Dec 9 | **Commas blocked in new tag names**; existing comma tags left as they are | Default proposed by Chief of Staff; Alex can override |
| Dec 9 | Zip files named like `newsletter_2026-12-09.csv` | Default proposed by Chief of Staff; Alex can override |

## 3. Who and where
- **Who:** every advisor on FTT Mail, plus admins in "Log in as" for that advisor (sees only that advisor's contacts; `assertAdvisorOrAdmin` stays).
- **Where:** Email campaigns › Contacts › **Subscribers** tab, the existing **Export** button (`SESContacts.jsx`, `handleExportCSV`) now opens the Export dialog.
- Desktop first; at 390 px the dialog is full screen.

## 4. What exists today vs what's new
| Area | Today (staging, read via gh api) | New in #1187 |
|---|---|---|
| Entry | **Export** downloads at once, no dialog | Opens the Export dialog (A) |
| Filters sent | `listId`, `searchQuery`, `status`, `tagIds` (#1030) | adds `status: 'all'`, `tagMatch: 'any' \| 'all'`, `perTag` |
| Status | `buildSesContactsQuery`: no status ⇒ `subscribed` | Dialog opens on **Subscribed (default)**; chips Unsubscribed, Pending, Bounced, **All statuses** (new, sends `'all'` ⇒ `allStatuses: true`). List filter unchanged. |
| Tag match | `tags: { $in: tagIds }` (Any) | `tagMatch: 'all'` ⇒ `tags: { $all: tagIds }`; Any stays the default |
| STATUS column | exists, raw value | unchanged; holds all four values when All statuses is picked |
| TAGS column | each name wrapped in quotes then escaped again ⇒ Excel shows `"Newsletter","Retirees"` | plain `Newsletter, Retirees` (section 7) |
| Formula guard | none | `'` prefix (section 7) |
| Encoding | no BOM, `\n` | UTF-8 BOM + CRLF |
| File name | `contacts-export-YYYY-MM-DD.csv` | unchanged for one file; zip naming in section 8 |
| Per-tag zip | none | new; add `fflate` (~8 KB) and zip on the client |
| Count | `ses.getContactsCount` with the shared helper | same helper with the new params; returns `{ total, byStatus }` and per-tag counts |
| Batching | `fetchSesContactsForExport`, 500 per batch | unchanged; plus a 50,000-row cap check (count first) |
| Tag names | `ses.createTag` accepts any string; no rename method or UI exists | commas rejected (section 10) |
| Re-import | `parseTagsValue` splits plain values on `, ; \|` | unchanged; the new plain TAGS round-trips |

## 5. Screens (A)
One dialog, **Export contacts**, subtitle "Starts from your current filters. Changes here don't change your list view."
- **Left, "1 · Who to export":** List select; **Status** chips: Subscribed (default), Unsubscribed, Pending, Bounced, All statuses; **Tags** chips with "N picked · Clear"; with 2+ tags, **Contacts with ◉ Any of these tags (default) ○ All of these tags**.
- **Right, "2 · File":** ◉ One CSV file `contacts-export-2026-12-09.csv` · ○ One CSV per tag, in a .zip (disabled with "Pick at least one tag first." when none).
- **Right, "3 · What you'll get":** live count ("1,742 contacts · Only subscribed contacts", or with All statuses "2,217 contacts · 1,742 subscribed · 241 unsubscribed · 140 pending · 94 bounced"); preview tabs **In Excel** / **Raw CSV**, or **Zip contents** for per-tag.
- **Footer:** "UTF-8 CSV · opens cleanly in Excel and Google Sheets" · Cancel · **Export N contacts** / **Download .zip (N files)**.

## 6. States
| State | What shows |
|---|---|
| Default | Opens on Subscribed with the list's tags pre-picked. Hint: "Only subscribed contacts (default). Pick **All statuses** to also include unsubscribed, pending and bounced." |
| All statuses | Hint: "All statuses exports subscribed, unsubscribed, pending and bounced. The STATUS column shows which." Count shows the per-status breakdown. |
| All tags match | Count updates live (e.g. Any 1,742 ⇒ All 285 for Newsletter + Retirees, subscribed). |
| One CSV per tag | Count "3 files · Newsletter … · Retirees … · Webinar 2026 …"; zip contents list (click a file to preview it); info "A contact with two of these tags is in **both** files. N contacts appear in more than one file."; Any/All greyed with "Doesn't apply to one file per tag: each file has everyone with that tag." |
| Empty | Amber "0 contacts", "No contacts match. Bounced contacts with all of Sample Tag, Test Tag. Try All statuses or Any of these tags." Export disabled. Per-tag: 0-row files are listed and left out of the zip; Download disabled only if every file is 0. |
| Building | Spinner "Building your CSV…" (any size). Over 10,000 rows the copy reads "Building 12,480 contacts… Big exports can take up to a minute. Keep this window open; the file downloads when it's ready." Cancel disabled. |
| Done | Green "Downloaded contacts-export-2026-12-09.csv, N contacts." Done. |
| Over 50,000 (cap) | Amber "That's 63,200 contacts, more than the 50,000 one export can hold. Pick a status, a list or fewer tags to make it smaller. Nothing was exported." Close / Change filters. |
| Error | Red "Couldn't build the export. The server didn't answer in time. No file was made and nothing changed in your contacts. Ref: EXPORT_TIMEOUT · <time PT>". Cancel / Try again. |
| Phone 390 | Full-screen dialog; sections stack (Who ⇒ File ⇒ What you'll get); sticky footer; preview table scrolls sideways. |

## 7. CSV columns, quoting and the formula guard
**Columns:** today's full header list and order stay (`Email Address` … `TAGS` … `STATUS`, `CREATED_AT`, then custom fields). No column added or removed. `STATUS` = `subscribed` / `unsubscribed` / `pending` / `bounced`.

One `toCsvCell(value)` helper for every field, applied in this order:
1. **Formula guard:** if the value starts with `=`, `+`, `-`, `@`, tab (`\t`) or CR (`\r`), prefix `'`. **Exception:** values that are only a number or phone number (`/^[+-]?[\d\s().-]+$/`, e.g. `+1 604-555-0100`, `-12.5`) are left alone so phones stay readable. The `'` is visible in the cell when the file is opened (that is how the guard works in a CSV).
2. **TAGS value:** tag names resolved from ids and joined with `", "`: `Newsletter, Retirees`. No per-name quotes (drop today's ``.map(name => `"${name}"`)``). The guard applies to the joined value as well.
3. **Quote only when needed:** wrap in double quotes only if the value contains `,` `"` CR or LF. A single tag (`Retirees`) has no quotes; two tags are `"Newsletter, Retirees"` in the raw file, which Excel shows as `Newsletter, Retirees`.
4. **Embedded quotes:** doubled inside the quoted field (`O"Example` ⇒ `"O""Example"`). Never escape twice.
5. **Encoding:** UTF-8 BOM (`\uFEFF`) + CRLF, `text/csv;charset=utf-8`.

Raw sample (as the mock downloads it):
```
Email Address,First Name,Last Name,Phone,City,TAGS,STATUS,CREATED_AT
pat.example@example.com,Pat,Example,604-555-0101,Vancouver,"Newsletter, Retirees",subscribed,2026-03-14 09:12:40
chris.demo@example.com,Chris,"Demo, Jr.",,Surrey,"Newsletter, Retirees, Prospects",pending,2026-12-01 08:30:00
morgan.example@example.com,Morgan,"O""Example",,Langley,"Retirees, Sample Tag",subscribed,2026-02-27 15:45:33
jordan.sample@example.com,Jordan,Sample,+1 604-555-0122,Richmond,Newsletter,subscribed,2026-10-30 12:00:00
formula.test@example.com,'=SUM(1+1),Tester,,'@Vancouver,"Newsletter, Retirees",subscribed,2026-11-02 14:10:00
```

## 8. File naming and slugs
- One file: `contacts-export-2026-12-09.csv` (unchanged). Zip: `contacts-by-tag-2026-12-09.zip`. Date = the advisor's local date (America/Vancouver default).
- Each file in the zip: `<tag-slug>_<YYYY-MM-DD>.csv`, e.g. `newsletter_2026-12-09.csv`, `webinar-2026_2026-12-09.csv`.
- **Slug:** Unicode NFKD, strip accents (`Retraités` ⇒ `retraites`); lower case; every run of characters outside `a-z0-9` becomes one `-` (`Webinar 2026` ⇒ `webinar-2026`, `Smith, Jones` ⇒ `smith-jones`); trim leading/trailing `-`; max 60 characters; empty ⇒ `tag`; if two tags give the same slug, add `-2`, `-3` in tag order.
- **Overlap:** a contact with two picked tags appears in **both** files. Each file honours the list, search and status filters; Any/All doesn't apply.

## 9. Big exports in v1 (no emailed link)
Fits today's code path (`ses.exportContactsCSV` batches 500 at a time and returns the CSV to the browser):
- Count first with the same query. **Up to 50,000 rows:** build and download directly, with the Building state (larger copy above 10,000 rows). 50,000 × ~25 columns is roughly 10–15 MB, which the existing method path handles.
- **Over 50,000 rows** (single CSV, or the sum of all files in a per-tag zip): don't build; return `{ capped: true, count }` and show the cap message. Nothing is exported.
- The emailed link (background job, private S3 file, 7-day signed link) is a later add-on.

## 10. Comma validation for tag names
- **Rule:** a new tag name can't contain a comma. Server-side in `ses.createTag` (throws `Meteor.Error('tag-name-comma', …)`), and the same check in any future rename method.
- **Copy (inline field error, MUI `TextField` helperText, shown as soon as a comma is typed; Create disabled):** "Tag names can't include commas. Commas separate tags in exports and imports."
- **Where it lives:** Contacts › **Tags** tab "Create New Tag" dialog (`SESLists.jsx`, "Tag Name" field); the inline "create tag" fields in `SESContacts.jsx` (Add/Edit contact, bulk apply, CSV import); the create-tag field in Forms (`SESForms.jsx`). There is no rename UI or method today; if one is added, it uses the same rule and copy.
- **Automatic tag creation** (CSV import `ses.importContactsWithTags` auto-create, Mailchimp import, forms interest auto-tag): `parseTagsValue` already splits plain values on commas; for a quoted name that still holds a comma (Mailchimp style), replace each comma with a space and collapse spaces (`"Smith, Jones"` ⇒ `Smith Jones`) instead of failing the import. (Proposed; flag if Alex wants a different mapping.)
- **Existing comma tags** stay as they are (no migration). In export they appear as-is inside the TAGS cell (`"Smith, Jones, Newsletter"`), so on re-import they split into two tags; in a per-tag zip the file name uses the slug (`smith-jones_2026-12-09.csv`).

## 11. Server and client changes (for Software developer)
- `buildSesContactsQuery`: `status === 'all'` ⇒ no status clause; `tagMatch` `'any'` (default, `$in`) or `'all'` (`$all`). Blank status still ⇒ subscribed.
- `ses.exportContactsCSV`: add `tagMatch` and `perTag` to the `Match.ObjectIncluding` check (old payloads still pass). Cap check first. `perTag` returns `{ files: [{ tag, filename, csv, count }] }`, one bounded query per tag (cap picked tags at 20).
- Counts: `ses.getContactsCount` (or `ses.getExportCounts`) with the same params, returning `{ total, byStatus }` and per-tag counts in one aggregation.
- `toCsvCell` helper (section 7) replaces `escapeCSVField`; TAGS built without per-name quotes.
- Client: Export dialog from MUI parts (Dialog, Chip/ToggleButton, RadioGroup, Tabs, Table); `fflate` zip; `downloadCSV` adds the BOM.
- Tag comma validation (section 10).

## 12. Scope
**In v1:** the A dialog; Subscribed default + All statuses; Any/All; TAGS fix; formula guard; BOM + CRLF; per-tag zip with slug naming; live count; empty, building, done, cap and error states; phone layout; comma validation for new tag names (server + the create-tag fields) and the import comma mapping; Mocha tests for status=all, any vs all, TAGS formatting (comma and quote in names), the formula guard (incl. phone exception), slugs and clashes, per-tag zip contents and overlap, the 50,000 cap, `ses.createTag` comma rejection, and Log in as scoping.

**Out of v1:** emailed link / background export; choosing columns; scheduled exports; changing the list's own status filter; migrating existing comma tags; a tag rename feature; exporting the Lists or Tags tabs; any send.

## 13. Estimate for A (real agent time)
| Part | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| A as mocked (old estimate) | 2–3 h | 0.75–1 h | 0.75–1.5 h | 3.5–5.5 h |
| Formula guard + tests | 0.25 h | included | 0–0.25 h | +0.25–0.5 h |
| Comma validation (server + 3 UIs + import mapping + tests) | 0.25–0.5 h | 0.25 h | 0–0.25 h | +0.5–1 h |
| Cap check instead of a big-export path | ~0 | included | ~0 | +0 |
| **Final for A** | | | | **4.25–7 h** |

FC Tester: staging test advisor only, no sends. Checks Subscribed default and All statuses counts vs the dialog, Any vs All, opens the CSV in Sheets (TAGS plain, STATUS for all four, a `=` test name shows `'=`), unzips the per-tag zip (names, overlap rows), tries a comma in Create New Tag (blocked with the copy), and Log in as scoping.

## 14. Still open (Alex can override any default above)
1. The 50,000-row cap for v1 (FC Designer's pick).
2. Import mapping for comma tag names (comma ⇒ space) is proposed.

## Appendix: directions not chosen (kept for reference)
| | Direction | Why not chosen | Estimate at the time |
|---|---|---|---|
| B | Two-step wizard: Contacts, then File ([mock](https://kartboy16.github.io/fc-mocks/1187/b-wizard.html)) | Extra click; preview hidden until step 2 | 4–6 h |
| C | Export split menu from the list's filters; list gets a real All statuses and Any/All ([mock](https://kartboy16.github.io/fc-mocks/1187/c-export-menu.html)) | Changes list filter, count and header behaviour; revisits the Nov 26 default | 4–6.5 h |

B and C still show the earlier emailed-link state and are not updated for the Dec 9 defaults.

Fixtures are generic only (Jane Advisor, Your Firm Name, example.com; tags Newsletter, Retirees, Webinar 2026, Prospects, Sample Tag, Test Tag).
