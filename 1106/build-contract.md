# #1106 Build contract — advisor list website should match View User List

**Issue:** [kartboy16/content-library#1106](https://github.com/kartboy16/content-library/issues/1106)
**Recommended direction:** B (shared list fallback, same order as View User List)
**Status:** for review. **Not agent-ready.** Soft Dev hold until a direction is picked.
**Risk:** `risk:low` for B or C, if the change is limited to the admin *list display* (the Manage Advisor Posts `websiteUrl` projection, a shared helper, tests, and an optional Edit helper line). Raise to `risk:high` if the work also changes `resolveAdvisorSiteUrl` or publish / white-label URL construction, or if A is picked and Edit starts writing `wordpressSetup.siteUrl`. Do not include a `resolveAdvisorSiteUrl` change in a daily low-risk release.
**Path floors:** this does **not** touch `imports/ui/EmailCampaigns/**`, so the Oct 31 Email Campaigns UI path floor does not apply.
**Mocks:** [https://kartboy16.github.io/fc-mocks/1106/](https://kartboy16.github.io/fc-mocks/1106/)
**Research:** read-only clone of `kartboy16/content-library` at `origin/main` `f0dde4a` in `/tmp/content-library-1106`. Never git-wrote in `/workspace/content-library`.

## 1. Problem

For the same advisor, the website shown on Manage Advisor Posts can disagree with View User List, and both can disagree with Edit advisor → Website URL. The three admin surfaces do not share one resolver.

Jane Advisor fixture used in the mocks (generic only):

| Field | Value |
|---|---|
| `AdvisorConfigs.wordpressSetup.siteUrl` (live site) | `https://janefirm.ca` |
| `AdvisorConfigs.websiteAddress` (config website) | `https://old-site.example` |
| `Meteor.users.profile.websiteAddress` (profile website) | `https://profile-site.example` |
| `AdvisorPreferences.sendToWordpressUrl` | empty |

Today that yields:

- View User List shows `https://janefirm.ca`
- Manage Advisor Posts shows `old-site.example`
- Edit advisor → Website URL shows `https://profile-site.example`

Expected for the bug: Manage Advisor Posts shows the same website as View User List. Whether Edit should join that same source is a product choice (see directions).

## 2. Exact sources (file:line on main `f0dde4a`)

### View User List — the reference display

- Route: `/content-library/admin/users`
- UI: `imports/ui/AdminUserList.jsx`. Heading “View User List” (L781–782). `renderWebsite(user.websiteAddress)` at L635–639, compact cards at L885, desktop first column at L963. On desktop the website is in the “Name / Company / Email / Website” column, not a separate column.
- Server: `admin.listAdvisors` in `server/admin-methods.js` L464–468:

```
websiteAddress:
  config?.wordpressSetup?.siteUrl
  || config?.websiteAddress
  || p.websiteAddress
  || ''
```

(`p` is `user.profile`. This does not use `prefs.sendToWordpressUrl`.)

### Manage Advisor Posts — the wrong list

- Route: `/content-library/admin/advisor-posts`
- UI: `imports/ui/admin/ManageAdvisorPosts.jsx` L1703–1736. The Advisor-column link is built by `getAdvisorWebsiteLink(advisor)`.
- Server: `admin.listAdvisorsWithPostActivity` in `server/admin-methods.js` L611–616 sets `websiteUrl: resolveAdvisorSiteUrl({ config, prefs, profile })`.
- `resolveAdvisorSiteUrl` in `imports/utils/advisorSiteUrl.js` L23–30:

```
config?.websiteAddress
|| config?.wordpressSetup?.siteUrl
|| prefs?.sendToWordpressUrl
|| profile?.websiteAddress
```

- `getAdvisorWebsiteLink` (`advisorSiteUrl.js` L37–51) then displays `advisor.websiteUrl` first. So the live site loses to `config.websiteAddress` on this list, which is the opposite of View User List.

### Edit advisor — a third precedence, and a two-field save

- Route: `/content-library/admin/users/:userId`
- UI: `imports/ui/AdminUserEdit.jsx`. Heading “Edit advisor” (L445). “Website URL” field is `form.websiteAddress` at L572, loaded from `admin.getAdvisorDetails` (L161).
- Load: `loadAdvisorDetailsForAdmin` in `server/admin-methods.js` L124:

```
websiteAddress: p.websiteAddress || config?.websiteAddress || ''
```

This is profile first, and it never considers `wordpressSetup.siteUrl`.

- Save: `admin.updateAdvisorDetails` (`server/admin-methods.js`).
  - L832 trims `payload.websiteAddress`.
  - L842 writes `profile.websiteAddress`.
  - L897–906 also `$set`s `AdvisorConfigs.websiteAddress` to the same value.
  - It does **not** write `wordpressSetup.siteUrl`.

The issue text that said save writes `profile.websiteAddress` only is incomplete. A no-op Save on a mismatched advisor will overwrite `config.websiteAddress` with the loaded profile value. It still will not change the live site, so View User List will keep showing `wordpressSetup.siteUrl` when that is set.

### Out of scope unless explicitly asked

- `resolveAdvisorSiteUrl` itself. It is also used to build live white-label / publish URLs, including Send to multiple advisors (`imports/features/send-to-multiple-advisors/`). Do not change that helper as part of this display fix.
- The Send-to-multiple-advisors table from #1090 / #1092. That table has no Website column.
- Other projections that are not these three screens (for example branding status at L1264, AFA import at L1457).

## 3. Directions

### B — Shared list fallback (recommended)

**One-line rule:** Advisor lists show live site, then config website, then profile website. Edit Website URL stays the profile/config field and does not overwrite the live site.

- Extract a shared **display** helper, for example `displayAdvisorWebsiteForAdminList({ config, profile })`, with the View User List order:

```
normalizeAdvisorSiteUrl(config?.wordpressSetup?.siteUrl)
|| normalizeAdvisorSiteUrl(config?.websiteAddress)
|| normalizeAdvisorSiteUrl(profile?.websiteAddress)
|| ''
```

Do not put `sendToWordpressUrl` in this helper. Do not reuse or rewrite `resolveAdvisorSiteUrl`.

- `admin.listAdvisorsWithPostActivity` should set `websiteUrl` from this helper, not from `resolveAdvisorSiteUrl`.
- `admin.listAdvisors` should use the same helper so the inline chain at L464–468 cannot drift again. Display must stay the same as today for View User List.
- `getAdvisorWebsiteLink` can stay as it is: it already prefers the projected `advisor.websiteUrl`.
- Edit load and save stay as they are today (profile first on load; write profile + `config.websiteAddress`; never write the live site).
- Recommended small add: when `wordpressSetup.siteUrl` is set and differs from the Website URL field, show a read-only line under the field: “Live site (shown on advisor lists): &lt;host&gt;.” Drop this line if the smallest possible change is preferred.

### A — Single source of truth (not recommended)

**One-line rule:** All three screens read, and Edit saves, the live site (`wordpressSetup.siteUrl`), then the config website if there is no live site.

The code does not cleanly support a single field. The “correct” list value is already a fallback, and the live site is also the publish URL. Picking A means Edit Website URL loads and saves `wordpressSetup.siteUrl` when a live site exists, which can change where posts are published. Only build this if that is an explicit product choice. Risk becomes `risk:high`.

### C — Shared list value plus a mismatch flag

**One-line rule:** Lists show the same value as B, and flag the other stored websites when they differ.

Same helper and list projection as B. On Manage Advisor Posts and View User List, if another stored website differs, show a “Mismatch” chip and the other values (config / profile). On Edit, keep the editable Website URL as the profile/config field, and show labeled live-site and config values with a “These don’t match” notice. More UI than the bug needs; useful if staff should clean up stale fields.

## 4. Files to change (B)

- `imports/utils/advisorSiteUrl.js` — add the display helper next to, but separate from, `resolveAdvisorSiteUrl`. Do not change the existing helper’s order.
- `server/admin-methods.js` — `listAdvisorsWithPostActivity` (L611–616) and `listAdvisors` (L464–468) use the new helper.
- `tests/advisor-site-url.test.js` — today L87 asserts `websiteUrl: resolveAdvisorSiteUrl` in `admin-methods.js`. That assertion must change. Add unit cases for the new helper (live site wins over config website; config wins over profile; empty `sendToWordpressUrl` is ignored).
- `imports/ui/AdminUserEdit.jsx` — only if the live-site helper line is included.
- New or extended tests for the two list projections and, if built, the Edit helper line.

No UI change is required in `ManageAdvisorPosts.jsx` for B, once `websiteUrl` is projected correctly.

## 5. Migration / backfill

**Proposed default: no one-off backfill script.**

B and C are read-time display fixes. Existing mismatched records will start showing the View User List value on Manage Advisor Posts without rewriting stored fields.

A backfill that copies the live site into `config.websiteAddress` or `profile.websiteAddress` would change `resolveAdvisorSiteUrl` (config website wins) and could change publish / white-label URLs. Do not do that as part of this fix.

A is the only direction that might need a data migration, and only if Edit is taught to write a different field than it does today.

## 6. States

- Advisor with all three fields different (Jane Advisor in the mocks): lists agree on the live site after B/C; Edit still shows the profile value (B/C) or the live site (A).
- Advisor with only a live site: all three screens already agree; no visible change.
- Advisor with no live site but config and profile different: lists show config website (B/C). Edit still shows profile until the next save, which writes both profile and config.
- Advisor with no website on any field: no Advisor-column link, same as today (`getAdvisorWebsiteLink` returns null).
- After B, a no-op Save on Edit still overwrites `config.websiteAddress` with the profile value. That does not change the list display while a live site is set. Leave this save behavior unless A is picked.

## 7. In scope / out of scope

**In scope**

- Manage Advisor Posts Advisor-column website.
- View User List website display staying on the current chain, via the shared helper.
- Optional Edit helper line or, if C is picked, mismatch flags.
- Tests and FC Tester coverage of the three admin screens.

**Out of scope**

- Changing `resolveAdvisorSiteUrl` or any publish / white-label URL construction.
- The Send-to-multiple-advisors picker table.
- Writing `wordpressSetup.siteUrl` from Edit, unless A is picked.
- A data backfill (see §5).
- Search in either list (both already regex `profile.websiteAddress`; widening search is not part of this bug).

## 8. Estimate (real agent time)

Includes cloud build, FC Tester on the three admin screens, and a fix loop. Not human days.

| Direction | Agent time |
|---|---|
| **B (recommended)** | **2–3.5 hours** (shared helper, two list projections, test update, optional Edit helper line, FC Tester, fix loop). Drop the Edit line and the lower end is about 2 hours. |
| A | 4.5–7 hours (save/load path, publish-URL risk, extra tests, possibly a migration question, heavier FC Tester). |
| C | 3.5–5.5 hours (B, plus mismatch UI on three screens, more Tester cases). |

## 9. Questions, with proposed defaults

1. Pick A, B, or C? **Default: B.**
2. On B, show the read-only “Live site (shown on advisor lists)” line on Edit when it differs from Website URL? **Default: yes.**
3. Run a one-off backfill to copy the list value into profile or config? **Default: no** (it can change publish URLs).
4. Change `resolveAdvisorSiteUrl` so publish URLs use the same order as the lists? **Default: no** — not part of this display fix.

## 10. Tester notes

- Use a generic advisor whose three website fields differ, as in the mocks. Do not use real client names or domains.
- Confirm Manage Advisor Posts Advisor-column link matches View User List for that advisor (host may omit the scheme on Manage Advisor Posts, as `displayAdvisorSiteUrl` already does).
- Confirm Edit Website URL still shows the profile/config value under B/C, and that Save does not change the live site.
- Confirm an advisor whose fields already agree is unchanged.
- Confirm Send to multiple / publish URLs still use `resolveAdvisorSiteUrl` (config website still wins there).
- White-label rule: these are admin screens, not client-facing, so the Insights-page host rule does not apply. Still use only generic fixture domains in tests and screenshots.
