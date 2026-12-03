# #1105 Build contract — replace “Insights” wording in the suggestion email flow

**Issue:** [kartboy16/content-library#1105](https://github.com/kartboy16/content-library/issues/1105)
**Recommended direction:** A (“news page”)
**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks.
**Risk:** high — the same strings appear in the outbound suggestion email and on the advisor-facing approve / confirm / preview pages, so this is email-sending copy. Alex merges the main port after FC Tester PASS on staging.
**Mocks:** https://kartboy16.github.io/fc-mocks/1105/
**Research:** read-only clone of `kartboy16/content-library` at `origin/main` `f0dde4a` in `/tmp/content-library-ro`. Never git-wrote in `/workspace/content-library`.

## 1. Problem

The “send a post suggestion by email” flow still labels the website channel and related copy as Insights. That word was specific to one advisor’s site and must not appear for others. Replace every user-facing Insights string in this flow with the approved generic wording.

Do not rename the PHP site route `/insights/<slug>`. That is a URL path, not the UI label.

## 2. Research

User-facing Insights strings on `main` (`f0dde4a`), confirmed in the read-only clone:

| Location | File:line | Current string |
|---|---|---|
| Channel label | `imports/features/one-post-suggestion-email/shared/channels.js:17` | `Website (Insights)` |
| Channel label (COPY) | `.../shared/constants.js:86` | `websiteLabel: 'Website (Insights)'` |
| Helper text | `.../shared/constants.js:85` | `Website (Insights) is required. Social and Email are included...` |
| Preview / “Approving will” line | `.../shared/previewCopy.js:9` | `Publish to Insights` |
| Drawer fallback helper | `.../ui/SendSuggestionDrawer.jsx:489` | `Publishes to the advisor’s Insights page` (only when there is no white-label URL and the advisor is not WordPress-ready) |
| Approve-notice sentence | `.../shared/channels.js:132` | `puts this post on {your/their} website’s Insights page` |
| Channel detail in the email | `.../shared/channels.js:150` | `Your Insights page: {url}` or `Your website’s Insights page` |
| Preview banner | `.../shared/constants.js:99` | `Preview only — this post is not on your Insights page yet.` |
| Confirm-page button | `.../shared/constants.js:101` | `View on your Insights page` (`COPY.viewOnInsights`) |
| Approve result page | `.../shared/pages.js:148` | `This post is going on your website’s Insights page.` (fallback if `model.resultLead` is missing) |
| Schedule result page | `.../shared/pages.js:159` | `This post will publish to your website’s Insights page on {date}.` |

`emailHtml.js` does not hard-code Insights. It pulls the strings above from `channels.js` / `constants.js` / `previewCopy.js`. The drawer helper when a white-label URL exists is `Publishes to {url}` and does not say Insights. The WordPress-ready fallback is `Publishes to the advisor’s WordPress site` and also does not say Insights. Leave both of those as they are.

Tests that assert the current wording (must be updated): `imports/features/one-post-suggestion-email/tests/shared.test.js` (for example 87, 90, 92, 317–321, 346–349) and `tests/server.test.js:551` (preview banner). Matches of `/insights/` in tests are URL paths and must stay.

Comments and docs only (not user-facing, optional cleanup in the same change): `channels.js` lines 2 and 125, `previewCopy.js` line 14, `README.md` line 45. `README.md` line 71 describes the URL path `<site>/insights/<slug>` and should be left alone.

**No per-advisor page name field exists today.** Searches for a display-name / page-title field on the advisor website turned up nothing relevant. `newsPageUrl` in `WordpressConnectCard.jsx` is a URL, not a label. Other `pageName` hits in the repo are Facebook page names. A third direction (custom name with a generic fallback) is therefore not cheap and is out of scope.

**Existing generic copy to match (direction A).** Website connect already uses “news page” as the standing advisor-facing phrase, and never Insights:

- `imports/ui/components/website-publishing/wpConnectCopy.js` — “your news page”, “View my news page” tick copy, “posts will stop going to my news page”
- `imports/ui/components/website-publishing/WordpressConnectCard.jsx` — button “View my news page”
- `imports/ui/WordpressSettingsPanel.jsx:131` — “publish full articles to your news page”

## 3. Recommended direction

**A, “news page.”** Same build cost as B. Shorter channel label. Consistent with the website-connect copy already in the product.

B, “latest news page,” is the wording suggested in the issue. If Alex prefers that phrase, use the B column below with no other product change.

## 4. Exact string replacements

Keep a single source of truth in `COPY` / `CHANNEL_LABELS` / `previewCopy` so the drawer, the email, and the confirm pages cannot drift. Prefer reading the channel label from `COPY.websiteLabel` (or have `CHANNEL_LABELS.website` equal `COPY.websiteLabel`) so the two current copies of `Website (Insights)` cannot diverge again.

If `COPY.viewOnInsights` is renamed (for example to `viewOnNewsPage`), update every caller. Behavior is unchanged: the button still links to `whiteLabelUrl`.

Apostrophes in the live strings are typographic (`’`, U+2019). Keep them that way.

### Direction A (recommended)

| Key | After |
|---|---|
| Channel label | `Website (news page)` |
| Helper text | `Website (news page) is required. Social and Email are included by default and can be edited or removed before you send.` |
| Fallback helper | `Publishes to the advisor’s news page` |
| Preview step | `Publish to your news page` |
| Approve clause | `puts this post on {your/their} website’s news page` |
| Detail with URL | `Your news page: {url}` |
| Detail without URL | `Your website’s news page` |
| Preview banner | `Preview only — this post is not on your news page yet.` |
| Result button | `View on your news page` |
| Approve lead | `This post is going on your website’s news page.` |
| Schedule lead | `This post will publish to your website’s news page on {date}.` |

### Direction B (if picked)

Same table, with “news page” replaced by “latest news page”, and “Publish to your latest news page” / “View on your latest news page” / “Your latest news page: {url}”.

The composed sentences stay as they are today, for example:

- `Nothing publishes, posts, or sends until you approve. Approving puts this post on your website’s news page, posts it to social, and sends the email.`
- `Approving will: Publish to your news page · Post to social · Send the email`

Social and Email clauses still drop when those channels are removed. The “their” variant (`until the advisor approves` / `their website’s … page`) stays.

## 5. Files to change

- `imports/features/one-post-suggestion-email/shared/constants.js`
- `imports/features/one-post-suggestion-email/shared/channels.js`
- `imports/features/one-post-suggestion-email/shared/previewCopy.js`
- `imports/features/one-post-suggestion-email/shared/pages.js` (hard-coded fallback leads on the approve and schedule result pages)
- `imports/features/one-post-suggestion-email/ui/SendSuggestionDrawer.jsx` (fallback helper only)
- `imports/features/one-post-suggestion-email/tests/shared.test.js`
- `imports/features/one-post-suggestion-email/tests/server.test.js` (preview banner assertion)
- Optional: comments in `channels.js` and `previewCopy.js`, and the user-facing wording mention in `README.md` line 45. Do not change `README.md` line 71 or any `/insights/` URL construction.

After the copy is centralized, grep the feature folder for `Insights` and confirm the only remaining hits are comments you chose to leave, tests of the URL path, or `README.md` line 71.

## 6. In scope

- Every user-facing Insights string in the table in §2.
- Updating tests that assert those strings.
- Optional comment / README cleanup as above.
- Desktop and 390 already work on these surfaces; no layout work is required beyond checking that longer B labels still wrap cleanly (“Website (latest news page)”, “View on your latest news page”).

## 7. Out of scope

- The PHP renderer path `/insights/`, zip name `fc-insights.zip`, and any other technical route.
- Changing the advisor website itself, or renaming the page on the advisor’s site.
- Adding a per-advisor custom page name.
- Email Campaigns, website-connect copy (already generic), social-network “page name”, or any Insights mention outside this feature.
- The service-message footer on the suggestion email (vendor name and mailing address). Leave it as it is.
- Rewriting suggestion emails that have already been sent (see §8).
- Changing channel behavior, tokens, buttons, or schedule rules.

## 8. Already-sent emails

Do not attempt to edit mail that is already in inboxes. Those messages will keep the old Insights wording.

New sends use the new copy.

Confirm, preview, approve, and schedule pages are rendered at request time from the shared copy. After deploy they will show the new wording even if the advisor arrived from an older email that still says Insights. That is the intended default: one source of truth, no per-token copy version. Call this out to Alex (question 2). If he wants landing pages to stay in sync with the email the advisor already has, that would need stored copy or a generation stamp — do not build that unless he asks.

## 9. States to keep working

Unchanged behavior, still to check:

- Drawer with a white-label URL (`Publishes to {url}`).
- Drawer fallback with no URL, not WordPress-ready (new wording).
- WordPress-ready fallback (`Publishes to the advisor’s WordPress site`) — unchanged.
- Email with and without a white-label URL in the website channel detail.
- Social removed / Email removed (notice and “Approving will” drop those clauses).
- Preview banner, approve confirm, approve result (including “View on your … page”), schedule picker, schedule result.
- Expired, already used, skipped, and the other existing result pages, which do not say Insights today.

## 10. Open questions for Alex

1. **A or B?** Proposed default / recommendation: **A, “news page”**, because it matches website-connect copy. B if he prefers the issue’s “latest news page.”
2. **Already-sent emails.** Proposed default: leave old emails as they are; landing pages switch to the new wording on deploy, including clicks from old emails. Confirm this is acceptable.
3. **Optional docs cleanup.** Proposed default: yes, update the non-user-facing comments and the wording mention in `README.md` line 45 in the same change. Leave URL-path docs alone.

## 11. Estimate (real agent time)

Same for A or B. Copy change only; no new screens or API.

| Step | Time |
|---|---|
| String replacements, single source of truth, test updates | 45–75 min |
| FC Tester on staging (drawer, sent email, preview, approve, schedule, leftover Insights scan, `/insights/` URLs unchanged) | 45–75 min |
| Fix loop | 15–45 min |
| **Total** | **2–3.5 hours** |

This is cloud build + FC Tester + the fix loop, not human days.
