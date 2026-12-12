# v2: Edit one live post's WordPress categories (Manage Advisor Posts): build contract

**Status:** waiting on Alex's pick. Recommendation: **A, the Edit dialog**. Issue: https://github.com/kartboy16/content-library/issues/1247. Not agent-ready; that label is Alex's call.
**Mocks:** https://kartboy16.github.io/fc-mocks/wp-categories/v2/
**Supersedes:** v1 (https://kartboy16.github.io/fc-mocks/wp-categories/), which edited one post across many advisors' sites. That multi-site version is dropped.
**Risk:** **risk:high.** It writes to an advisor's live WordPress site. It ships as a PR to `staging`, FC Tester runs the full pass on a test WordPress site, and it reaches `main` with the next release.

## What Alex asked for (Dec 11, 9:43 PM PT)

On each advisor's row in **Manage Advisor Posts**, every live post on that advisor's site gets a visible, labelled **Edit** button. Clicking it opens an edit flow for **that one post on that one advisor's site**. There's no multi-advisor selection and nothing is pushed to other advisors. Alex clicks each post on each advisor himself. In this first version **categories are the only editable field**. The title shows read-only, with a small "More fields coming later" note.

## Directions (both open from the same Edit button)

| | What it is | Agent time |
|---|---|---|
| **A. Edit dialog (recommended)** | A centred dialog for the one post: read-only title and link, then the post's WordPress categories, add or remove, create inline, Save. Full screen on a phone. | **2.5–3.75 h** |
| **B. Edit side panel** | The same content in a right-hand panel, so the advisor's row stays visible behind it. Full width on a phone. | **2.75–4 h** |

**Why A:** it's one post and one field, so a focused dialog is the lightest fit. It matches the dialog this screen already uses for scheduling (`AdminPostDistributionDialog`, full screen on a phone). B is the better shell later, once title, excerpt and image become editable; the body is the same component, so moving from A to B later is cheap.

## The Edit button

- Shown on every **live** website post in the Past list (`AdvisorPostsCell` → `TimelineList` in `imports/ui/admin/ManageAdvisorPosts.jsx`), as a small outlined button labelled **Edit** with a pencil icon. It isn't shown on Upcoming (scheduled) posts.
- It's shown on queue-backed posts (`queueId` → `website_post_queue`) and on WordPress-only posts that **Load from WP** merged in (`queueId: "wp:<id>"`, see question 3).
- Categories aren't fetched for the list (no calls to every site on page load). They're read from WordPress when Edit opens. After a save, that row shows the post's new category chips.

## Screens and states (same for A and B)

1. **Loading:** "Reading this post's categories from janeadvisor.example.com…" with skeleton lines. Save disabled.
2. **Loaded:** read-only post block (title, "Published Dec 2, 2026 on host · View on site", "🔒 Title, excerpt and image are read-only here. More fields coming later."), then **WordPress categories**: one chip per current category with ✕ to remove. Removed chips show struck through with **Undo**. Below that, an input "Add a category: search or type a new one, e.g. blog" opens a menu of the site's categories not already on the post, plus **Create "xyz"** when the typed name doesn't exist on the site.
3. **Pending changes:** added chips are dashed blue ("+ News"), or amber when the category will be created ("+ blog"). A summary box reads "Add: blog ("blog" isn't on this site yet, so it will be created when you save) · Remove: Uncategorized · After saving: blog". The footer says "1 to add · 1 to remove". Save is enabled only when something changed.
4. **Last category:** if the edits would leave no categories: "A post needs at least one category. Add one before removing the last, or WordPress files it under its default category." Save is disabled (the server refuses an empty result unless `allowEmpty`).
5. **Saving:** "Creating the category on the site, then saving…" or "Saving to the site…". Inputs locked.
6. **Saved:** "Saved. The post on host now has these categories. "blog" was created on the site first." Final chips, with new ones in green and "Removed: Uncategorized". **Done**.
7. **Save failed:** keeps the edits and shows the reason, with **Retry**:
   - site unreachable: "The site didn't respond (timed out). This is usually temporary."
   - sign-in expired: "Sign-in to this site has expired. Reconnect the website in this advisor's settings, then retry."
   - post gone (404): "This post is no longer on the site (it may have been deleted there)." No Retry.
8. **Couldn't read categories:** the same reasons with **Retry**. Nothing changed.
9. **Can't edit here (blocked, Close only):**
   - **No WordPress post id** on the queue row: "FC doesn't have this post's WordPress id… Click Load from WP on this advisor's row: if the post is on the site it shows up there with its own Edit button."
   - **Categories turned off** (`doNotSendCategoriesAndTags`): "This advisor is set not to receive categories from FC… Turn that off first, then edit here."
   - **Not live** (WordPress status isn't `publish`): "It's a draft (or scheduled) in WordPress. Only live posts can be edited here."

Copy says "news page" if it ever needs to name the page; this flow doesn't. No compliance or legal copy is involved.

## Add AND remove (changed from v1)

v1's default was add-only. Alex now wants **add and remove** on the single post, so both are built in. PR 1's `remove` list already supports it. The empty-result guard stays on.

## Server: what PR 1 and PR 2 already give, and what's missing

- **PR 1 (#1248, merged to staging; in #1251 to main), `admin.updatePublishedPostCategories({ queueId | advisorId+postId, add, remove, dryRun, allowEmpty })`, is the save call for this UI.** It's admin-only, idempotent, creates missing categories, pages through categories, refuses to leave the post empty, and writes an audit entry (`wordpressCategoryEdits`) on the queue row. Status mapping:
  - `updated` → Saved
  - `unchanged` → "Nothing to change" (rare, since the UI only enables Save on a change)
  - `skipped` reasons → the blocked states (`no-wp-post-id`, `do-not-send-categories-and-tags`, `wp-post-not-published`, `wordpress-not-ready`, `wordpress-credentials-missing`, `would-leave-no-categories`)
  - `failed` → save failed.
- **Missing 1, a read call.** The UI needs the post's current categories and the site's category list before any change. `dryRun` can't do that: it requires a non-empty add or remove ("Nothing to add or remove") and doesn't return the site list. Proposed: `admin.getPublishedPostCategories({ queueId } | { advisorId, wpPostId })` → `{ current: [{id,name,slug}], siteCategories: [...], wpStatus, skipReason? }`, reusing the GET and `listAllWordpressCategories` from `wordpress-post-categories.js`, with the same admin and config checks.
- **Missing 2, a failure code.** `failed` returns only a scrubbed `error` string. Add an `errorCode`: `unreachable` (timeout or network), `auth` (401, `jwt_auth_invalid_token`, 403), `not-found` (404 `rest_post_invalid_id`), or `other`. The UI picks its friendly text from that.
- **Missing 3, WordPress-only posts.** PR 1 finds the post through a `website_post_queue` row (`findPublishedWordpressRow`), so `wp:<id>` items can't be saved as it stands. If question 3 is yes: accept `{ advisorId, wpPostId }` with no queue row (same config and pref checks, audit written elsewhere or skipped).
- **PR 2 (#1249, `admin.pushPostCategoriesToSites`) has no caller in this design.** It's the push-to-every-site fan-out, and Alex dropped that. It's in #1251 together with PR 1 and is admin-callable with no UI. This is a note for Software developer, not a request.

## In scope / out of scope

**In:** the labelled Edit button on live posts; one post on one advisor's site; read categories from WordPress; add existing, remove, create new; Save with success and error states; the blocked cases above.
**Out:** any multi-site or multi-advisor action or fan-out; editing title, excerpt, image or tags (read-only now, "more fields coming later"); scheduled posts; embed and PHP sites; changing the library post's own categories.

## Desktop vs mobile

Desktop first. On a phone, A is a full-screen dialog and B a full-width panel, both with a sticky footer (Cancel / Save). Chips wrap and the ✕ and Undo targets are at least 32 px. The real table scrolls sideways on a phone, so the build must check that the Edit button is reachable at 390. The mock's phone preview shows only the Advisor and Posts columns.

## Estimate (real agent time: cloud build + FC Tester + fix loop)

| Direction | Staging PR | Main (next release) | Total |
|---|---|---|---|
| **A. Edit dialog (recommended)** | 2.25–3.25 h | 0.25–0.5 h | **2.5–3.75 h** |
| B. Edit side panel | 2.5–3.5 h | 0.25–0.5 h | **2.75–4 h** |

Both include the read method and `errorCode` (about 0.75–1 h, since PR 1 does the heavy lifting), the UI, and a risk:high FC Tester pass on a test WordPress site (good save, new category, remove, a bad credential, an unreachable site). Supporting WordPress-only posts adds about 0.5 h.

## Open questions for Alex (defaults proposed)

1. **Direction:** A dialog (default) or B side panel?
2. **Remove the last category?** Default: **not allowed**; add another first.
3. **WordPress-only posts** (found by Load from WP, never pushed through FC): Default: **editable** (+0.5 h server). Otherwise their Edit opens a short "can't edit here" note.
4. **Edit on posts with categories turned off for the site:** Default: **blocked** with the reason, no override.
5. **Row chips:** Default: categories show on the row **only after a save** in this session (no calls to every site on page load).
