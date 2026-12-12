**Superseded (Dec 11, 2026) by v2:** https://kartboy16.github.io/fc-mocks/wp-categories/v2/ (one post on one advisor's site, categories only, add and remove).

# Edit WordPress categories on published posts (Manage Advisor Posts): build contract

**Status:** waiting on Alex's pick. Recommendation: **C, the side drawer**. No GitHub issue yet; Software developer is filing it. Not agent-ready; that label is Alex's call.
**Mocks:** https://kartboy16.github.io/fc-mocks/wp-categories/
**Risk:** **risk:high.** It touches `server/website-publisher/**` (listed in `.github/risk-paths.txt`) and writes to advisors' live WordPress sites. It ships as a PR to `staging`, FC Tester runs the full pass, and it reaches `main` with the next release.

## Problem

The Year End Tax Tips posts (individual and business) were pushed to advisor WordPress sites without the `blog` category. Some sites only show a post on their news page when it has that category. Alex wants to fix the categories from the admin screen **Manage Advisor Posts**, on the published posts already listed there, without logging in to each advisor's site.

## What the code does today (read-only research)

- **Push:** `server/website-publisher/adapters/wordpress.js`, function `[…]WordpressPost` (the part that publishes). It builds `postValues` and calls `POST {site}/wp-json/wp/v2/posts`.
- **Where categories come from:** `server/website-publisher/html-prep.js` sets `postCategories: htmlPost.postCategories || htmlPost.advisorCategories || []`. If that list is empty, `categories` is left out of the request and WordPress files the post under its default category. That is the likely reason these posts arrived without `blog`. We haven't looked at the two posts' data, so this is unconfirmed.
- **Category matching:** `server/website-publisher/wordpress-taxonomy.js`. `getCategoriesFromWordpress` reads `/wp/v2/categories?per_page=100` (first page only). `resolveCategoryIds` matches by **slug**, and creates a missing category with `POST /wp/v2/categories` (it tolerates `term_exists`).
- **Silent failure:** if that taxonomy step throws, the adapter only does `console.warn` and still publishes the post without categories.
- **Per-advisor opt-out:** `AdvisorPreferences.doNotSendCategoriesAndTags` (read in `getAdvisorWpPrefs`) makes the push skip categories and tags entirely.
- **Is the WP post id stored per site? Yes.** Each published push writes `website_post_queue` rows (`imports/collections/website_post_queue.js`) with `advisorId`, `postId` (the library post), and `wordpress: { wpPostId, wpPostUrl, wpStatus, adapter, publishedAt }`. `buildTimelinesByAdvisor` in `server/admin-methods.js` already selects `postId` and `wordpress` for the Past list, so the data is reachable from the screen. WordPress-only items that `admin.fetchAdvisorWordpressPosts` merges in (`queueId: "wp:<id>"`) have no library post link.
- **Auth and updating a post:** `getAdvisorWpPrefs(advisorId)` returns the site URL and auth header (JWT with refresh, or an application password that cannot refresh). `wpPostWithAuth` already does the 401 refresh and is used for `POST /wp/v2/posts/<id>` (featured image, draft to publish). It is not exported yet.
- **Admin guard pattern:** `admin.fetchAdvisorWordpressPosts` in `server/admin-methods.js` (`isAdmin(this.userId)`). The Past list and its **Load from WP** button live in `imports/ui/admin/ManageAdvisorPosts.jsx` (`AdvisorPostsCell`, `TimelineList`, `loadWordpressPostsForRow`).
- **Progress pattern to copy:** `sendToMultipleAdvisors.confirm` / `getSend` / `retryAdvisor` (`imports/features/send-to-multiple-advisors/`): a result document, polled, with a per-advisor row and Retry.

## The three directions (all inside Manage Advisor Posts)

| | What it is | Best for |
|---|---|---|
| **A. Popover per post** | A tag icon on each Past item opens a small popover: pick or add a category, Save, result inline. One post on one site. | One-off fixes |
| **B. Select rows, bulk action** | Tick posts in the Past lists (or "Select this post on all N sites"), then **Edit categories** in a bottom bar opens a dialog covering every ticked post. | Fixing several posts at once |
| **C. Side drawer per post** | **Edit categories** next to a post's category chips opens a drawer for that library post, listing every site it went to, with each site's current categories, per-site include checkbox, confirm, and live results. | Fixing one post on all its sites (this job) |

**Recommended: C.** The job is "this post is missing a category on every site it went to". C starts from the post, so the server already knows all sites and the admin never has to tick across a paginated table (B) or repeat a popover 14 times (A). It shows each site's current categories before anything changes, and it covers the one-site case by unticking the others. B is the natural follow-up for "two posts at once", and its dialog and server job are the same ones C uses.

## Screens and states (shared by B and C unless noted)

1. **Posts column:** each Past item shows a chip row of the post's current categories on its site (read-only chips). A shows a tag icon button; B shows a checkbox; C shows an **Edit categories** link after the chips. Chips only appear after **Load from WP** (default; avoids fanning out HTTP calls to every site on page load).
2. **Loading:** "Finding the sites that received this post and reading each site's categories…" with skeleton rows.
3. **Error (list could not load):** "Couldn't load the site list… Nothing was changed." with **Try again**.
4. **Empty:** "No WordPress sites to update. This post hasn't been published to any advisor's WordPress site yet. Sites on the embed or PHP option have no WordPress categories to edit."
5. **Edit:** category picker (existing categories pulled from the sites, with "on N of M sites"; type to search; **Create "xyz"** row for a new name), per-category note ("blog · on 11 of 14 sites · will be created on 3 sites" plus the site names when 4 or fewer), then a site list: checkbox, name, firm, host, current category chips with the planned addition as a dashed chip, and a per-site note ("Will create "blog" on this site first", "Already has blog", "set not to receive categories"). Footer: counts and **Review changes** (disabled until a category is picked and at least one site will change).
6. **Confirm:** "Add "blog" on 11 sites?" with bullets: updates published posts on each advisor's own site, which sites get the category created first, categories already on the post are kept, how many are skipped and why, how many were unticked. Buttons **Back** / **Update 11 sites**.
7. **In progress:** progress bar, "N of M done", pills (updated, in progress, waiting, failed, skipped), one row per site. Safe to close; progress is kept on the job.
8. **Results:** per site **Updated** (with "Created "blog" and added it" where relevant), **Failed** (friendly reason + **Retry**, or "Nothing to retry" for a deleted post), **Skipped** (reason). Header: all done (green) or "8 of 11 updated, 3 failed" with **Retry N failed**.
9. **A only:** popover states are Loading, Pick, Create new, Saving, Saved, Failed (unreachable / sign-in expired / post gone), and "can't read this site" (Try again).
10. **Optional (flagged in the mocks):** a checkbox "Also add to the library post", off by default, so future and not-yet-published sends include the category and this doesn't happen again.

### Copy (final unless marked PLACEHOLDER; no compliance or legal copy is involved)

- Dialog or drawer title: "Edit categories on published posts" (B) / the post title with "Edit categories · Sent to 14 WordPress sites" (C).
- Failure reasons: "Site didn't respond (timed out). This is usually temporary." · "Sign-in to this site expired. Reconnect the website in this advisor's settings, then retry." · "This post is no longer on the site (it may have been deleted there)." · "Skipped: this site is set not to receive categories." · "Skipped: already has blog."
- Success: "All 11 sites updated. This post now carries blog on each site, so it can show on the news page." ("can" because a site's own cache or theme may still hide it for a while.)
- Use "news page" for the page on the advisor site. The category itself can be named `blog`.

## Server needs (for B and C; A needs the single-site subset)

New admin-only methods (same `isAdmin` guard as `admin.fetchAdvisorWordpressPosts`):

1. `admin.wpCategories.preview({ postId })`: finds every `website_post_queue` row for that library post with `deliveryAdapter: 'wordpress'` and `status: 'published'` (include `wpStatus` draft). For each site, with concurrency about 5 and a 10 s timeout per call: `GET /wp-json/wp/v2/categories?per_page=100&page=N` (paginate, unlike today's helper) and `GET /wp-json/wp/v2/posts/<wpPostId>?_fields=id,categories,status&context=edit`. Returns `{ sites: [{ advisorId, name, firm, host, queueId, wpPostId, wpStatus, noCategoriesPref, currentCategories, siteCategories, error? }] }`. A site that fails to answer is returned with `error`, never failing the whole call.
2. `admin.wpCategories.apply({ targets, add: [{ name }], confirmCount, alsoLibrary })`: `confirmCount` must equal the server's own count (like `confirmSend`). Creates a job document in a new collection (for example `wp_category_edits`) with one row per site: `{ advisorId, queueId, wpPostId, status: queued|running|success|failed|skipped, reason, before, after, attempts }`. Per row: skip if `doNotSendCategoriesAndTags` or the post already has the category; create missing categories (`POST /wp/v2/categories`, tolerate `term_exists`, match by slug); union with the post's current category ids; `POST /wp/v2/posts/<wpPostId>` with `{ categories: [...] }`; read the response and confirm the ids are present. Concurrency about 3. Cap about 200 sites per job (same as send-to-multiple).
3. `admin.wpCategories.getJob(jobId)` (polled about every 1.5 s) and `admin.wpCategories.retryRow({ jobId, queueId })`.
4. Reuse `getAdvisorWpPrefs` and `wpPostWithAuth` (export them), and the helpers in `wordpress-taxonomy.js`. Application-password sites cannot refresh, so a 401 or 403 becomes the "sign-in expired" reason.
5. Reason mapping: timeout or network error → "didn't respond"; 401, `jwt_auth_invalid_token`, 403 `rest_forbidden` → "sign-in expired"; 404 `rest_post_invalid_id` → "no longer on the site"; term errors → "couldn't create the category on this site" (add to the copy list).
6. Idempotent by design: the union and `term_exists` handling make a re-run or a retry safe. Record who ran it and when on the job document (no UI).
7. **Client:** `normalizeWebsiteTimelineItem` needs to pass `postId` and `wordpress.wpPostId` through to the Past item. **Load from WP** also returns each post's categories (add `categories` to `_fields` in `wordpress-wp-posts-fetch.js` and resolve names).
8. **Optional library default:** when `alsoLibrary` is set, add the categories to the library post's `postCategories` (the field `html-prep.js` reads at push time). That library post is shared by every advisor, so keep it admin-only and behind its own confirm line.
9. **Tests:** unit tests with the WP fetch mocked (success, term_exists, 401 refresh, app-password 401, 404, timeout, noCategories pref, already has). FC Tester needs a staging advisor with a connected test WordPress site, plus one site with a bad credential to see the failure row.

## In scope / out of scope

**In:** admin-only editing from Manage Advisor Posts; adding categories (existing or new) to already-published posts on WordPress sites; per-site results and Retry; confirm step with counts.
**Out (default):** removing or replacing categories; editing tags; WordPress-only posts that have no library post link (`wp:<id>` items); scheduled posts that haven't published yet; draft-to-publish changes; embed and PHP sites; advisors editing their own categories; any live WordPress changes during testing outside the staging test site.

## Desktop vs mobile

- Desktop first. The real table is about 1100 px wide and scrolls sideways on a phone.
- **Phone (390):** the dialog (B) and drawer (C) go full screen with a sticky footer; the site rows stack (name, status, then the chips and note); the popover (A) becomes a bottom sheet. The mock's phone preview shows only the Advisor and Posts columns to keep the shots readable; the build must confirm the entry control (tag icon, checkbox, or **Edit categories** link) is reachable without hunting sideways.
- Targets at least 40 px on phone for checkboxes and Retry.

## Estimate (real agent time: cloud build + FC Tester + fix loop)

| Direction | Staging PR | Main (next release) | Total |
|---|---|---|---|
| A. Popover (one site at a time) | 2–3.5 h | 0.25–0.5 h | **2.25–4 h** |
| B. Bulk select + dialog | 4.5–6.5 h | 0.25–0.5 h | **4.75–7 h** |
| **C. Side drawer (recommended)** | 3.75–5.5 h | 0.25–0.5 h | **4–6 h** |
| Optional library default (add to B or C) | +0.75–1.25 h | | |

Most of B and C is the shared server job, retry and tests (about 2.5–3.5 h of it); the UI differs by about 1–2 h. risk:high means a full FC Tester pass with a real test WordPress site.

## Open questions for Alex (defaults proposed; say so and I'll adjust)

1. **Add only, or also remove/replace?** Default: **add only**, existing categories stay. Remove can come later.
2. **Sites set not to receive categories** (`doNotSendCategoriesAndTags`): Default: **skip with a reason**, no override in v1.
3. **Draft posts** (sites set to always receive drafts): Default: **include them**; the category is applied to the draft.
4. **WordPress-only posts** with no library link: Default: **out of scope** for v1.
5. **Library default so it doesn't happen again** (the optional checkbox): Default: **leave it out of this build** and file it separately; it changes a post shared by all advisors. Say yes if you want it in this build (+0.75–1.25 h).
6. **Category chips on the Past list:** Default: show them **only after Load from WP** (no automatic calls to every site).
7. **Category name:** Default: matched by slug, as the push does today, so "Blog" and "blog" are the same; a new one is created with the name as typed.
8. **Direction:** C (default), or tell me A or B.
