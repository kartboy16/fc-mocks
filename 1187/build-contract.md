# #1187 Contacts export by tag: build contract

**Status:** mock published at https://kartboy16.github.io/fc-mocks/1187/. Not agent-ready. Waiting for Alex or marketing to pick a direction (A, B or C). FC Designer recommends **A**.

**Issue:** [#1187](https://github.com/kartboy16/content-library/issues/1187). Builds on #1030 / #1042 (export follows list filters) and #589. **Track:** basic enhancement, PR to `staging`, FC Tester gate, then main per the Oct 31 2026 rule. Suggested label **risk:low** (read-only export, no sends, no data changes).

## 1. Problem in one line
Advisors (and admins acting as an advisor) need to export their contacts by tag as a CSV that Excel opens cleanly, including every status when they ask for it, with Any/All tag matching and an option for one CSV per tag in a zip.

## 2. Who and where
- **Who:** every advisor on FTT Mail, plus admins in "Log in as" for that advisor (sees only that advisor's contacts; `assertAdvisorOrAdmin` stays).
- **Where:** Email campaigns › Contacts › **Subscribers** tab, the existing **Export** button in the toolbar (`SESContacts.jsx`).
- Desktop first; works at 390 px (dialog goes full screen).

## 3. What exists today vs what's new
| Area | Today (staging, read via gh api) | New in #1187 |
|---|---|---|
| Entry | **Export** button downloads at once, no dialog (`handleExportCSV`) | A/B: opens an Export dialog. C: Export becomes a split menu + short confirm |
| Filters sent | `listId`, `searchQuery`, `status`, `tagIds` (#1030) | adds `status: 'all'` and `tagMatch: 'any' \| 'all'` |
| Status | `buildSesContactsQuery`: no status ⇒ `subscribed` (Alex, Nov 26). The list's blank option is labelled **"All statuses"** but means subscribed | Export accepts `status: 'all'` ⇒ `allStatuses: true` (subscribed, unsubscribed, pending, bounced). List filter's blank option relabelled **"Subscribed (default)"** so the label stops lying. C also adds a real "All statuses" option to the list filter |
| Tag match | `tags: { $in: tagIds }` (Any) | `tagMatch: 'all'` ⇒ `tags: { $all: tagIds }`. Any stays the default |
| STATUS column | exists (`STATUS`, raw value) | unchanged; now filled with all four values when All statuses |
| TAGS column | each name wrapped in quotes, joined with `,`, then escaped again ⇒ the cell is `"""Newsletter"",""Retirees"""`, Excel shows `"Newsletter","Retirees"` | plain `Newsletter, Retirees` (rules in section 6) |
| Encoding | no BOM, `\n` line ends, `text/csv;charset=utf-8` blob | UTF-8 BOM + CRLF, so Excel on Windows reads accents and line ends right |
| File name | `contacts-export-YYYY-MM-DD.csv` | unchanged for one file; zip naming in section 7 |
| Per-tag zip | none | new; no zip library in package.json today (add `fflate`, ~8 KB, or a small store-only zip helper; the mock uses a 40-line store-only writer) |
| Count | `ses.getContactsCount` uses the same query helper | same helper with the two new params; dialog shows a live count and per-status breakdown |
| Batching | `fetchSesContactsForExport`, 500 per batch, sorted `createdAt,_id` | unchanged (bounded queries, no loading every user) |
| Re-import | `parseTagsValue` takes quoted tags, else splits on `, ; \|` | unchanged: the new plain TAGS round-trips through Import CSV |

## 4. Directions
| | Direction | Good at | Weak at | Estimate |
|---|---|---|---|---|
| **A (recommended)** | One dialog: left "Who to export" (list, status chips incl. All statuses, tag chips, Any/All); right "File" (one CSV / one per tag) and "What you'll get" (live count + breakdown, Excel/raw preview or zip contents) | Everything on one screen, count and preview always visible, list view semantics untouched | Wider dialog (stacks on phone) | **3.5–5.5 h** |
| B | Two-step wizard: 1 Contacts (filters + count) → 2 File (format + preview) | Calm, one decision per step | Extra click; preview hidden until step 2 | 4–6 h |
| C | Export split menu (This view / One CSV per tag / Everyone) + short confirm with preview; list Filters gain a real All statuses and Any/All | Export always equals what the list shows; no duplicated filter UI | Changes list filter, count and header behaviour (more regression surface, revisits the Nov 26 default) | 4–6.5 h |

Hours are real agent time: cloud build + FC Tester + fix loop. See section 11.

## 5. Screens and states (all directions)
| State | What shows |
|---|---|
| Entry | Subscribers list with filter chips; Export button. Dialog starts from the list's filters (blank list status ⇒ dialog status **All statuses**, see open question 1). |
| Default | Live count, e.g. **2,217 contacts** · 1,742 subscribed · 241 unsubscribed · 140 pending · 94 bounced. Preview tab "In Excel" (default) or "Raw CSV". |
| All statuses picked | Hint: "All statuses exports subscribed, unsubscribed, pending and bounced. The STATUS column shows which." plus a yellow note "Includes people who unsubscribed or bounced. Don't email them from another tool. **[PLACEHOLDER: compliance wording to confirm]**". |
| Several tags | "Contacts with ◉ Any of these tags (default) ○ All of these tags". Count updates live. |
| One CSV per tag | Count shows "3 files · Newsletter 1,636 · Retirees 945 · Webinar 2026 657". Zip contents list (click a file to preview it). Info: "A contact with two of these tags is in **both** files. 677 contacts appear in more than one file." Any/All is greyed: "Doesn't apply to one file per tag: each file has everyone with that tag." Option disabled with "Pick at least one tag first." when no tag is picked. |
| Empty | Count turns amber "0 contacts". "No contacts match. Bounced contacts with all of Sample Tag, Test Tag. Try All statuses or Any of these tags." Export disabled. For zip, files with 0 rows are still listed as "0 rows" and skipped from the zip; Download is disabled only when every file is 0. |
| Building (≤ 10,000 rows) | Spinner "Building your CSV…" then green "Downloaded contacts-export-2026-12-09.csv, 2,217 contacts." Done. |
| Large: preparing (> 10,000 rows) | "Preparing 12,480 contacts…" progress bar, "You can close this window. When it's ready we'll email a download link to jane.advisor@example.com. The link works for 7 days and only for you." Button "Close, email me". **Add-on, see section 10.** |
| Large: ready | "Your export is ready. [Download contacts-export-2026-12-09.csv] 2.4 MB · 12,480 contacts. We also emailed this link…" Email: subject "Your contacts export is ready", one link, expires in 7 days. |
| Error | Red "Couldn't build the export. The server didn't answer in time. No file was made and nothing changed in your contacts. Ref: EXPORT_TIMEOUT · <time PT>". Cancel / Try again. |
| Phone 390 | Dialog full screen; A's two columns stack (Who → File → What you'll get); sticky footer with Cancel / Export. C's menu becomes a bottom sheet. Preview table scrolls sideways. |

## 6. CSV columns and quoting rules
**Columns:** keep today's full Mailchimp-style header list and order (`Email Address` … `TAGS` … `STATUS`, `CREATED_AT`, then custom fields). The mock preview shows 8 of them. No column added or removed. `STATUS` holds the raw value: `subscribed`, `unsubscribed`, `pending`, `bounced`.

**Rules (one `toCsvCell` helper for every field):**
1. **TAGS value:** tag names resolved from ids, sorted as stored, joined with `", "` (comma + space): `Newsletter, Retirees`. No quotes added around each name (drop today's `.map(name => \`"${name}"\`)`).
2. **Quote only when needed:** wrap a field in double quotes only if it contains `,` `"` CR or LF. So a single tag (`Retirees`) has no quotes at all, and two tags become `"Newsletter, Retirees"` in the raw file, which Excel and Sheets show as `Newsletter, Retirees`.
3. **Embedded quotes:** double them inside a quoted field (`O"Example` ⇒ `"O""Example"`). Never quote twice (today's bug is double escaping).
4. **Encoding:** prefix the file with a UTF-8 BOM (`\uFEFF`) so Excel on Windows shows accents; use CRLF line ends; keep `text/csv;charset=utf-8`.
5. **Formula safety (proposed):** if a cell starts with `=`, `+`, `-` or `@`, prefix a `'` so Excel doesn't run it. Ask Alex (open question 4); not in the issue.
6. **Tag names containing a comma** (allowed today by `ses.createTag`) stay as-is inside the quoted field; they'll split on re-import. Open question 5.

Raw sample:
```
Email Address,First Name,Last Name,Phone,City,TAGS,STATUS,CREATED_AT
pat.example@example.com,Pat,Example,604-555-0101,Vancouver,"Newsletter, Retirees",subscribed,2026-03-14 09:12:40
lee.sample@example.ca,Lee,Sample,250-555-0144,Kelowna,Retirees,unsubscribed,2025-11-20 11:05:19
chris.demo@example.com,Chris,"Demo, Jr.",,Surrey,"Newsletter, Retirees, Prospects",pending,2026-12-01 08:30:00
morgan.example@example.com,Morgan,"O""Example",,Langley,"Retirees, Sample Tag",subscribed,2026-02-27 15:45:33
```

## 7. File naming
- One file: `contacts-export-2026-12-09.csv` (unchanged). Date = advisor's local date (America/Vancouver default).
- Zip: `contacts-by-tag-2026-12-09.zip`.
- Each file in the zip: `<tag-slug>_2026-12-09.csv`, e.g. `newsletter_2026-12-09.csv`, `webinar-2026_2026-12-09.csv`.
- Slug: NFKD, strip accents, lower case, any run of non `a-z0-9` ⇒ `-`, trim dashes, max 60 chars, empty ⇒ `tag`; on a clash add `-2`, `-3`. (The issue's example `contacts-Test-Tag-2026-12-09.csv` is the same idea; this keeps names short and lower case. Open question 6.)
- **Overlap:** a contact with two picked tags appears in **both** files (default yes). Each file still honours the list, search and status filters. Any/All doesn't apply to per-tag files.

## 8. Server and client changes (for Software developer)
- `buildSesContactsQuery`: accept `status === 'all'` ⇒ skip the status clause; accept `tagMatch` (`'any'` default ⇒ `$in`, `'all'` ⇒ `$all`). Keep blank status ⇒ subscribed for the list (Nov 26 decision) unless open question 1 changes it.
- `ses.exportContactsCSV`: add `tagMatch` and `perTag: Boolean` to the `Match.ObjectIncluding` check (old payloads still pass). `perTag` returns `{ files: [{ tag, filename, csv, count }] }`, one bounded query per tag (cap picked tags at 20).
- `ses.getContactsCount` (or a small `ses.getExportCounts`): same params; returns `{ total, byStatus }` (A/B dialog) and per-tag counts for zip. One aggregation, not N finds.
- Client: Export dialog (A) built from existing MUI parts (Dialog, ToggleButtonGroup/Chip, RadioGroup, Tabs, Table). Zip on the client with `fflate`. Download keeps `downloadCSV`, now with the BOM.
- List filter: relabel the blank status option to "Subscribed (default)" (copy-only). C only: add an "All statuses" option and the Any/All radios to the list popover and send them to the list publication and count.

## 9. Scope
**In:** dialog or menu per the picked direction; status=all; Any/All; TAGS fix; BOM + CRLF; per-tag zip; live count; empty, building, done and error states; phone layout; Mocha tests for status=all, any vs all, TAGS formatting (incl. comma and quote in names) and per-tag zip contents; admin "Log in as" scoping test.
**Out:** the large-export email link (add-on, section 10, unless Alex wants it now); choosing columns; scheduled or recurring exports; exporting Lists or Tags tabs; Mailchimp-side exports; changing import; any send.

## 10. Large exports (add-on)
Up to 10,000 rows: direct download as today (batched 500). Over 10,000: background job writes the CSV/zip to a private S3 object (aws-sdk is already a dependency), shows progress, and emails the advisor a signed link valid 7 days; a nightly cleanup removes expired files. **+2.5–4 h** on any direction. Recommend shipping without it first: no advisor in the issue is near 10,000 contacts.

## 11. Estimate (real agent time)
| | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| **A (recommended)** | 2–3 h | 0.75–1 h | 0.75–1.5 h | **3.5–5.5 h** |
| B | 2.5–3.5 h | 0.75–1 h | 0.75–1.5 h | 4–6 h |
| C | 2.5–4 h | 1–1.25 h | 0.5–1.25 h | 4–6.5 h |
| Large-export email link (add-on) | 1.5–2.5 h | 0.5–0.75 h | 0.5–0.75 h | +2.5–4 h |

FC Tester: staging test advisor only, no sends; checks counts vs list for Any and All, opens the CSV in Sheets (TAGS plain, STATUS for all four), unzips the per-tag zip and checks overlap rows, and Log in as scoping.

## 12. Open questions
1. With the list on its default (subscribed), should the export dialog start on **All statuses** (issue wording, what the mock does) or on **Subscribed** with All one click away? Unsubscribed contacts in a file is a compliance risk; the note copy is a placeholder.
2. Should the list's own status filter also get a real "All statuses" option (C does this), or only the export?
3. Ship the large-export email link now or later?
4. Add formula-injection protection (`'` prefix for cells starting with `= + - @`)?
5. Tag names with commas: leave as-is, or block commas in new tag names?
6. Zip file names: `newsletter_2026-12-09.csv` (mock) or the issue's `contacts-Newsletter-2026-12-09.csv`?

Fixtures are generic only (Jane Advisor, Your Firm Name, example.com; tags Newsletter, Retirees, Webinar 2026, Prospects, Sample Tag, Test Tag).
