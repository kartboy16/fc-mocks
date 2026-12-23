# Cloudways backup and restore for FC-hosted advisor sites: build contract

Issue: [#1313 Backup and restore tab for advisor websites, with homepage screenshots](https://github.com/kartboy16/content-library/issues/1313).

Status: **Direction A chosen, and the backup and restore design was decided on Dec 7 2026.** The homepage screenshots were added on Dec 23 2026 (#1313); their capture rules are marked *proposed* in the issue. **Not agent-ready** until Alex says so. Risk: **high** (it changes live advisor sites and uses the Cloudways account token), so Alex merges to main.

Mocks: https://kartboy16.github.io/fc-mocks/cloudways-backup/ · **A `a-selfserve.html` (chosen, Dec 7)** · B `b-request.html` (not chosen, Dec 7) · C `c-admin.html` (not chosen, Dec 7). Build only from A. Scenes use `?s=<scene>`, and `&phone=1` gives the 390 view. Requested by Alex on Nov 25 2026. It replaces the generic backup idea.

## Corrections (Alex, Dec 23 2026, in #1313)
1. **Backups are kept for up to 4 weeks, not 2.** That is how the Cloudways servers are set. This replaces the Dec 7 two-week value everywhere: list copy, counts, the done screen, deletion of screenshots. Screenshots are kept for the same 4 weeks and deleted when their backup ages out.
2. **A third hosting case: a site on our servers that isn't WordPress.** Its live site is an app on our Cloudways hosting, not WordPress, and not published by FC; GitHub Actions copies its files to the app over SSH. #1313 puts it in scope. See the section below.

## Third hosting case: a site on our servers that isn't WordPress
The server's hosting check now has **three results**:

| Detected (server-side) | Method | Steps |
|---|---|---|
| WordPress app on our Cloudways hosting | Full Cloudways backup restore | All steps, including the WordPress-only ones |
| Static site published by FC | Version rollback / publish snapshots per #601 | #601 owns this path |
| **A site on our servers that isn't WordPress** (a Cloudways app that isn't WordPress and isn't published by FC) | **Cloudways restore for that app** (`takeBackup` first, `POST /app/manage/restore` with `type=complete`, `rollback` for undo) | Same guards (locked backup first, typed site address, 24-hour undo), **without the WordPress-only steps** |

*Proposed default for detection:* FC stores a hosting type on the site record (`wordpress`, `fc-static`, `cloudways-non-wp`), set by an admin when the site is connected, because Cloudways' app list alone doesn't tell FC whether FC publishes the site. If the type is missing, fall back to today's rule (Cloudways `appId` present, so treat as WordPress) and flag it for support.

**WordPress-only steps, skipped for this case** (from this contract):
- Checking the WordPress connection to FC after the restore (#727 check in "After restore"). Replaced by a plain check that the site loads.
- Re-sending the news posts FC published to WordPress after the restore point (`website_post_queue` re-send, A3). FC doesn't publish to this site.
- The "What will change" warnings about WordPress users and passwords, and about form entries or comments saved in WordPress. Replaced by a general line about anything visitors left on the site, if it stores it.
- The WordPress wording in the hosting strip and "What's in a backup?" (plugins, themes, WordPress users). This case says pages, images, files and data.
- Staff-only restore types `web` / `database` stay staff-only for every case; nothing changes there.

Kept for this case: locked "Back up your site first", typed site address, progress polling, failure alert to support, 24-hour undo, audit log, homepage screenshots.

**Restore order.** Alex's Dec 7 order for #601 applies: the last 10 publish snapshots first, then daily backups, **but only if FC can use the snapshots that this site's GitHub deploy makes.** Read-only check (Dec 23, GitHub API only; no server login, no Cloudways API call):
- The site's live deploy workflow, before it uploads, archives the web root on the server as a `.tgz` in the deploy user's home folder and keeps the last 10. It then uploads with rsync without `--delete`.
- Those archives are plain files made by the deploy script. They are **not** Cloudways application backups, so the Cloudways restore endpoint can't restore them. Using them would need server file access for FC plus an extract step, and FC has no such access recorded in the code searched (`content-library` has no reference to that backup folder).
- So **it isn't confirmed that FC can use them.** **Open question O3.** **Fallback, shown in the mock: daily Cloudways backups only.**

**GitHub deploy warning.** After a restore, the next GitHub deploy puts the repo's version of the files back. #1313 asks to warn staff and the advisor, or pause deploys until the repo matches. The mock shows a plain warning before the person confirms (step 2 and again on step 3), and a reminder on the done screen. Wording is **proposed**:
> **Before you restore: your next website update could undo it.** Your website is updated by automatic deploys from GitHub, where the latest version of your site's files is kept. If you restore an older backup now, the next deploy from GitHub puts the GitHub version back, and the restore is undone. **What to do:** if you want the restored version to stay, ask whoever updates your website from GitHub to pause deploys, or to change the files in GitHub to match, before the next deploy. Questions? Contact support.

Pausing deploys automatically isn't designed here (open question O4). Staff see the same warning.

**Screenshots for this case (proposed default):** nightly, like other sites on our Cloudways hosting, as close as practical to the scheduled backup, and right before Back up now and the locked pre-restore backup. Add one after a deploy **only if** FC can detect a deploy (for example a deploy notification from the workflow). Nothing shows FC gets one today, so the default is nightly only.

**Mock scenes (A):** `other-tab` (list, 28 daily backups over 4 weeks, grouped by week, thumbnails), `other-pick` (pick step with the homepage screenshot), `other-preview` (what will change + GitHub warning), `other-confirm` (confirm + warning repeated), `other-progress`, `other-done`. The mockbar buttons "Not WordPress: …" are the site-type selector. The hosting-type label appears only in those mock controls and in this contract, not in advisor copy.

## New Dec 23 2026: homepage screenshots (#1313)
Alex, Dec 23: "I want a tab for Backup and Restore in FC that runs the backup restore on Cloudways API. But I also want FC to take a screenshot of the full homepage so a user can see what the site looked like on the day selected for restore."

The Dec 7 decisions stand: direction A; one Restore button with the server picking the method (WordPress backup restore or static version rollback); "We host your site in Canada." is final copy; 4-week retention; files-only and database-only restores are staff-only; a failed restore alerts support; the Cloudways API v2 move comes first as its own task. Advisor copy talks only about the advisor's own site.

Changes in A:
1. The advisor tab is named **Backup and Restore** (it was "Backups").
2. The backup list shows a homepage thumbnail beside each backup that has one.
3. Restore step 1 (pick) shows the chosen day's full homepage, top to bottom, in a scrollable frame, with the date and time it was taken in PT. Changing the day changes the screenshot.
4. States: no screenshot for this backup, screenshot failed, loading, and the first weeks after launch, when older backups have none. Restore still works in every state.
5. The screenshot's own time is shown separately from the backup time, and copy says it may not match the backup exactly.
6. Static sites get the same thumbnail and full-page view, one per publish.

### Screenshot screens and states (A scene keys)
| Scene | What it shows |
|---|---|
| `tab` | Website › **Backup and Restore** tab. New **Homepage** column: a thumbnail (top of the homepage) beside each backup that has one; a dashed "–" with "No screenshot" or "!" with "Screenshot failed" otherwise. Footer note: "The homepage picture beside each backup was taken close to that backup, not at the same moment." |
| `pick` | Restore step 1: backup list on the left, **Your homepage** pane on the right with "Backup {time} PT" and "Screenshot taken {time} PT" shown separately, the full homepage in a scrollable frame (about 380 px tall on desktop, 360 px on phones), "Scroll inside the frame to see the whole homepage, top to bottom.", and the note "The screenshot has its own time. We take it close to each backup, but not at the same moment, so your homepage may have changed slightly in between. It shows your homepage only, not the rest of your site." Picking another backup swaps the screenshot and both times. On phones the list sits above the pane, in a list about 230 px tall that scrolls. |
| `pick-none` | "No screenshot for this backup · We couldn't match a homepage screenshot to this backup. You can still restore this backup." Next stays enabled. |
| `pick-failed` | "We couldn't take a screenshot of your homepage for this backup. You can still restore this backup." Next stays enabled. |
| `pick-loading` | "Loading the homepage screenshot…" with a spinner. Next stays enabled. |
| `tab-early` / `pick-early` | First weeks after launch: "Homepage screenshots started on Nov 12, 2026, when this feature launched. Backups from before then don't have one. You can still restore them." Older rows show the dashed placeholder. |
| `static-tab` | Static versions list with a Homepage thumbnail per publish. |
| `restore-static` | Static restore dialog: versions on the left, the same pane on the right with "Version published {time} PT" and "Screenshot taken {time} PT", note "We take the screenshot right after each publish, so it has its own time, usually a minute or so later. It shows your homepage only, not the rest of your site." Picking another version swaps the screenshot. |
| `static-none` / `static-failed` / `static-loading` / `static-early` | Same states for static versions ("No screenshot for this version…", "…for this version.", loading, first weeks). Restore this version stays enabled. |

The sample homepages are drawn in HTML/CSS for a fictional site (Your Firm Name, Jane Advisor, example-advisor.ca). They are not captures of any real site. The mock's launch date, Nov 22 2026, is a sample.

### Screenshot copy
- Pane title: "Your homepage". Time labels: "Backup" / "Version published" and "Screenshot taken". Missing time shows "–".
- Scroll hint: "Scroll inside the frame to see the whole homepage, top to bottom."
- WordPress note: "The screenshot has its own time. We take it close to each backup, but not at the same moment, so your homepage may have changed slightly in between. It shows your homepage only, not the rest of your site."
- Static note: "We take the screenshot right after each publish, so it has its own time, usually a minute or so later. It shows your homepage only, not the rest of your site."
- None: "No screenshot for this backup" / "No screenshot for this version", with "You can still restore this backup/version."
- Failed: "We couldn't take a screenshot of your homepage for this backup/version. You can still restore this backup/version."
- Loading: "Loading the homepage screenshot…"
- First weeks: "Homepage screenshots started on {launch date}, when this feature launched. Backups from before then don't have one."
- Never call the screenshot a picture of the backup, and never say it shows the backup.
- No compliance or legal wording is added. If any is needed later (for example about storing images of advisor sites), it is a PLACEHOLDER for review.

### Full-size view (Alex, Dec 23 2026, in #1313)
Alex: "For the homepage image capture, I should be able to click the image for a full size view."

**Required (Alex):** every homepage screenshot can be clicked to open a full-size view: each list thumbnail and the larger preview in the restore pick step, for all three site types (WordPress, static sites published by FC, and a site on our servers that isn't WordPress).

The details below came from Chief of Staff as suggestions. They are built into A and are **proposed defaults**, not Alex's decisions:
- **What opens:** an overlay showing the full-length capture at full size. The image area scrolls down through the whole homepage. The header shows the date and time in PT: "Backup {time} PT" (or "Version published {time} PT") and "Screenshot taken {time} PT". Opened from a list thumbnail, both times are shown too: the backup or publish time, and "Screenshot taken" with the screenshot's own time, the same time the pick step shows for that backup or version. The existing note is repeated: "The screenshot has its own time. We take it close to each backup, but not at the same moment, so your homepage may have changed slightly in between. It shows your homepage only, not the rest of your site." (Static: the "right after each publish" note.)
- **Closing:** the × button or Escape closes it and returns to the same place: the same selected backup or version, the same scroll position (page, dialog, pick list and preview frame), and keyboard focus back on the image that was clicked. Clicking the dark area outside the dialog also closes it (mock only; proposed).
- **Keyboard:** each image is a real `<button>` with a visible focus outline. Enter or Space opens it. Focus moves to × on open, Tab and Shift+Tab stay inside the overlay, and Escape closes it.
- **Touch and phones (390):** tapping opens it. On a phone the overlay opens at **Full size** (scale 1, the 960 px-wide capture), so the text is readable; the person pans sideways and scrolls down inside the overlay. "Fit width" shrinks it to the phone's width for an overview, and − / + zoom between 0.2× and 2×. Only the overlay's image area scrolls or pans sideways; the page behind never scrolls sideways.
- **Desktop:** opens fit to width (the capture at its own size when it fits), with the same zoom controls.
- **Click safety:** clicking an image only opens the view. It never selects a different backup or starts a restore. In the mock, list thumbnails aren't inside clickable rows and pick-list rows have no thumbnails; if the build puts a thumbnail inside a clickable row or link, the thumbnail's click and key press must stop there (`preventDefault` + `stopPropagation`).
- **Placeholders aren't clickable:** "No screenshot", "Screenshot failed" and "Loading…" placeholders are not buttons, don't look clickable (no zoom cursor, no hint) and take no keyboard focus. The pick-step preview button is disabled, with `tabindex="-1"`, in those states, and updates when the chosen day changes.
- **Hint:** list thumbnails carry a small "⤢" badge in the corner; the pick-step preview carries a "⤢ View full size" badge.
- **Accessible names:** "View homepage screenshot for the backup from {date, time} PT, taken {screenshot date, time} PT, full size" (list, backups), "View homepage screenshot for the version published {date, time} PT, taken {screenshot date, time} PT, full size" (list, static), "View homepage screenshot taken {date, time} PT full size" (pick-step preview). The overlay is `role="dialog" aria-modal="true"`, labelled "Homepage screenshot, full size"; × is labelled "Close full-size view".

**Copy:** title "Homepage screenshot, full size"; zoom buttons "−", "Fit width", "Full size", "+"; close "×".

**States:** loading (the overlay opens with "Loading the homepage screenshot…" while the full image loads, proposed default), loaded, and load error ("We couldn't load the full-size screenshot. Close this and try again." proposed default; the restore flow is unaffected). The overlay never opens from a placeholder.

**Access:** the full-size image follows the same access rules as the thumbnails and previews: only the site's owner, support and admins; no public URL; served through the same signed-in FC route (or short-lived signed URL).

**Stored thumbnail:** yes, recommended. Each list shows up to about 28–30 rows over 4 weeks. If each row loaded the full capture (up to about 1 MB), the list could load tens of MB. Store a small version made at capture time (top of the homepage, 320 px wide, a few tens of KB; proposed default) and use it for list thumbnails. The pick-step preview can use a mid-size version or the full capture, loaded only for the selected day. The full-size overlay loads the full capture only when it opens. The record fields above already include the small thumbnail.

**Test in the mock:** real clicks, taps, Enter and Space at 1280 and 390, opening from the list and the pick step for all three site types, closing with × and Escape. Checked: selected backup unchanged, scroll positions unchanged, focus back on the clicked image, scene unchanged (no restore starts), focus stays inside on Shift+Tab, placeholders not clickable, no sideways page scroll, no console errors.

### When FC takes a screenshot (proposed in #1313)
- Once a night for each site hosted on FTT's Cloudways servers, as close as practical to the scheduled backup (**proposed**).
- Right before every backup FC starts itself: Back up now, and the locked backup before a restore (**proposed**).
- For static sites that FC publishes, right after each publish (**proposed**).
- Nothing is created for dates before launch.

### Matching a screenshot to a restore point
- Cloudways runs the nightly backup itself, so the screenshot and the backup aren't taken at the same moment. Store and show the screenshot's own capture time, and never present it as an exact picture of the backup.
- Match a screenshot to a restore point only within a set window. Outside it, show "No screenshot for this backup".
- **Matching window: proposed default ±60 minutes** between the screenshot's capture time and the restore point's time. If more than one screenshot falls inside, use the closest. For Back up now and the locked pre-restore backup, FC takes the screenshot right before it starts the backup, so the match is direct.
- Static versions: the screenshot taken right after that publish belongs to that version (match by version id, no time window).
- Because restore-point listing is unconfirmed (Q1), nightly restore-point times may be estimates. If they are, a nightly backup whose estimated time falls outside the window shows "No screenshot for this backup" rather than a wrong one. *Proposed default:* widen nothing automatically; log the gap for support.

### Record fields (proposed)
Per screenshot: `siteId` (advisor's site record), `kind` (`nightly` / `on-demand` / `pre-restore` / `publish`), `capturedAt` (UTC; shown in PT), `restorePointTime` or `backupOperationId` or `versionId` it belongs to, `status` (`ok` / `failed` / `skipped`), `failureReason`, `width`, `height`, `truncated` (hit the max height), `bytes`, `storageKey` (private), `expiresAt` (when its backup ages out), and a small thumbnail (generated from the top of the image).

### Capture rules and technical limits (from #1313, checked against `main` `1b12aa2f`)
- FC already has headless Chrome in `server/chrome-launch.js`. It allows one Chrome at a time because of memory limits, and PDFs share it. Screenshots need a queue that goes one site at a time, spreads sites out overnight and gives way to PDFs. One failing site must not block the rest.
- Don't reuse `enablePdfRequestFilter`. It blocks scripts and fonts, so many WordPress homepages would look broken.
- Scroll the page first so lazy-loaded images appear. Set a maximum height and a compressed file size. *Proposed defaults:* desktop width 1280 px, max height 12,000 px (mark `truncated` if cut), WebP at quality 70, target under about 1 MB, thumbnail 320 px wide.
- Measure memory on real homepages before switching this on for every site. If FC's container can't take it, use a separate worker.
- Spread the page loads across each Cloudways server so the screenshots don't cause a load spike.
- Take the URL from FC's own site record, never from the client, and refuse private or internal addresses.
- Page load timeout: *proposed default* 45 s per site, one retry later in the night, then `failed`.

### Failure rules
- A failed screenshot never blocks or fails a backup or a restore. The advisor sees the failed state and can still restore.
- A screenshot failure must not affect PDFs or other sites.
- Failures are logged for support; no advisor alert. *Proposed default.*

### Access
- Only the site's owner, support and admins can see a site's screenshots. Don't use a public image URL. Serve images through an FC route (or short-lived signed URLs) that checks the signed-in user, and log-in-as sessions see what the advisor sees.
- An advisor can't see or restore another advisor's site or screenshots (acceptance).

### Deletion
- Delete a screenshot when its backup ages out, after 4 weeks (#1313, Dec 23).
- Static versions: *proposed default* keep a version's screenshot as long as that version is kept. The static mock still marks version retention as an assumption, and #601 owns it.

### Needed first / dependencies
- `imports/api/cloudwaysApi.js` still calls Cloudways API v1. Backup calls must use API v2 with an access token; `server/website-publisher/wp-connect/cloudways-v2.js` already has a v2 client to build on. This is the prerequisite task below.
- **Cloudways restore-point listing is unconfirmed.** Confirm with Cloudways how to list a site's restore points through the API. The contract found no documented endpoint (Q1). Without one, FC can list only the backups it started and the times it expects the nightly ones, which may not match exactly. This also affects screenshot matching.
- **#601 is a dependency for static version rollback** and for static versions' screenshots (one per publish, taken right after each publish).

### Acceptance (#1313)
- An advisor can open the tab, back up their own site, and restore it with the guards in this contract.
- Picking a restore point shows the matching full-homepage screenshot and when it was taken, or says there isn't one.
- An advisor can't see or restore another advisor's site or screenshots.
- A screenshot failure doesn't affect backups, restores, PDFs or other sites.
- Old screenshots are deleted on schedule.
- The first live restore test runs on an FTT test site, with Alex's OK.

### Email option
Email doesn't replace this tab, because choosing a day and looking over the full homepage needs a screen. Alongside it, an optional plain email to the advisor when a restore finishes, linking back to the tab, could make sense; this contract already lists plain emails before and after a restore. No email flow is mocked.

## Decisions (Alex, Dec 7 2026, relayed by Chief of Staff)
1. **1:54 PM PT: direction A**, advisor self-serve backup and restore. B and C are marked "Not chosen (Dec 7)" and kept for reference only.
2. **1:55 PM PT: "We host your site in Canada."** is final copy, exactly as written. It isn't a placeholder.
3. **1:56 PM PT: one unified Restore control.** There's one **Restore…** button (plus the per-row "Restore this backup / version" links, which open the same dialog with that point picked). There are never two buttons for two methods. FC detects where the site is hosted and picks the method itself:

| Site (detected server-side) | Hosting label in the dialog | Method that runs | What it restores | Undo |
|---|---|---|---|---|
| WordPress app on FTT's Cloudways servers (`advisorWebsites` has `selectedServer` + `appId`, confirmed in `GET /server`) | **WordPress · hosted by us** | **Full backup restore**: locked `takeBackup` first, then `POST /app/manage/restore` (`type=complete`) | The whole WordPress site, files and database: pages, posts, media, plugins, themes, settings, WordPress users | `POST /app/manage/rollback`, last restore only, 24 h |
| Static or builder site that FC publishes and hosts (it has a published-version history in FC; this includes #601 MCP-uploaded sites, even though they sit on FTT's Cloudways servers) | **Static site · hosted by us** | **Version rollback**: re-publish an earlier saved version (same mechanism as the site-versions mock, https://kartboy16.github.io/fc-mocks/site-versions/) | The whole published site at that version: pages, text, images, styles, menus | The replaced version stays in the list; put it back any time |
| Connected only, hosted elsewhere | none | No Restore button | n/a | n/a (`host` empty state) |

Rules: the method is decided on the server from the site record, never by the client. The advisor never picks the method. If detection is unclear (for example a WordPress record with no `appId`), show the `host` empty state and alert support rather than guessing. Most advisor sites are WordPress today, and more static sites are expected, so both paths ship together.

## One site per backup and restore: technical notes (revisions Nov 25 2026, per Alex)
Every backup and restore in every direction is for **one advisor site** only. Advisors only ever see their own site, so advisor-facing copy never mentions other sites, the server or a "this site only" label (Alex, 2:37 PM PT: "why mention anything about other sites???"). Copy just says what happens to the advisor's site. Server and per-app details stay in these notes and in C's staff console; B's staff queue and review also show the server for each request.

FC calls only these one-app Cloudways API v2 endpoints. Each takes one `server_id` (to locate the app) plus one `app_id`, and acts on that one app:
| FC action | Endpoint (API v2, `https://api.cloudways.com/api/v2`) | Required fields | Scope |
|---|---|---|---|
| Restore one site | `POST /app/manage/restore` | `server_id`, `app_id`, `time`, `type` (`complete` / `web` / `database`) | One app |
| Back up one site (incl. the locked "Back up your site first") | `POST /app/manage/takeBackup` | `server_id`, `app_id` | One app |
| Undo the last restore of one site | `POST /app/manage/rollback` | `server_id`, `app_id` | One app |
| Poll progress | `GET /operation/{id}` | operation id | The one operation |

**No server-level restore endpoint is called.** Re-checked Nov 25 2026, 1:45 PM PT against the official Cloudways API v2 reference (https://developers.cloudways.com/docs/, spec file `https://developers.cloudways.com/api.yaml`, version 2.0.0): the spec has **no server-level restore endpoint at all**. The only restore-type endpoints are `POST /app/manage/restore` and `POST /app/manage/rollback` (both "Flexible - App Management", one app), plus the unrelated security-scan `POST /app/security/{app_id}/files/restore`. FC also does **not** call `POST /server/manage/backup` (server-wide on-demand backup) or `POST /server/manage/backupSettings`. These were removed from the mocks in this revision. The nightly automatic schedule stays configured by an admin in the hosting dashboard; C shows it in one small admin-only note.

## The problem in one sentence
Advisors whose WordPress site FTT hosts on Cloudways can't see when their site was last backed up or get it rolled back from FC, and staff have to go into the Cloudways dashboard by hand to do it.

## What Cloudways actually supports (checked Nov 25 2026)
Sources:
- **[S1]** the official Cloudways Platform API spec, `https://developers.cloudways.com/api.yaml` (OpenAPI 3, version 2.0.0, base `https://api.cloudways.com/api/v2`). It's the file behind https://developers.cloudways.com/docs/.
- **[S2]** Help Center, "How to Configure a Server-level Backup": https://support.cloudways.com/en/articles/5123324-how-to-configure-a-server-level-backup
- **[S3]** Help Center, "How to Do a Point-in-time Restore of Your Application": https://support.cloudways.com/en/articles/5123320-how-to-do-a-point-in-time-restore-of-your-application
- **[S4]** Help Center, "How to Backup a Specific Application": https://support.cloudways.com/en/articles/5123364-how-to-backup-a-specific-application
- **[S5]** Help Center, "How to Create and Manage Cloudways API Access Tokens": https://support.cloudways.com/en/articles/5136065-how-to-create-and-manage-cloudways-api-access-tokens
- **[S6]** https://developers.cloudways.com/v1/ (v1 end-of-life banner)

| Fact | Status | Source |
|---|---|---|
| Automatic backups are **server-level**: one job backs up every app (web files and database) on the server. | Confirmed | S2 |
| Schedule settings: `POST /server/manage/backupSettings` with `server_id`, `local_backups` (required), `backup_frequency` (`1h`, `3h`, `6h`, `12h`, `1`–`7` days), `backup_retention` (enum 8, 15, 22, 29), and `backup_time` (`HH:MM`, UTC). `GET /backup-frequencies` lists the options. | Confirmed | S1, S2 |
| The default is daily, sometime between 1 and 5 AM UTC, kept for 1 week. Retention can be 1 to 4 weeks, and times are in UTC. | Confirmed | S2 |
| On-demand **server** backup: `POST /server/manage/backup` with `server_id`. It returns `operation_id`, and it doesn't change the schedule. | Confirmed | S1, S2 |
| On-demand **single-app** backup: `POST /app/manage/takeBackup` with `server_id` and `app_id`. It returns `operation_id` and covers only that app's `public_html`, `private_html` and database. | Confirmed | S1, S4 |
| Restore is **per app** to a point in time: `POST /app/manage/restore` with `server_id`, `app_id`, `time` ("Timestamp of restore point") and `type` (`complete`, `web` or `database`). It returns `operation_id`. | Confirmed | S1, S3 |
| A restore can be **files only** (`web`) or **database only** (`database`). | Confirmed | S1, S3 |
| Cloudways backs the site up **right before** a restore. `POST /app/manage/rollback` (`server_id`, `app_id`) undoes the **last** restore only. That pre-restore backup is deleted automatically after 24 hours, or right away with `DELETE /app/manage/backup`. | Confirmed | S1, S3 |
| There's **no "back up first" flag** on `/app/manage/restore`. FC's locked "fresh backup first" step is a separate `takeBackup` that FC runs and waits on before it restores. | Confirmed (no flag in spec) | S1 |
| Everything is **async**. Poll `GET /operation/{id}`, which returns `is_completed` (0 in progress, 1 completed, -1 failed), `message` and `estimated_time_remaining`. | Confirmed | S1 |
| `GET /app/manage/backup` (`server_id`, `app_id`) is documented as "Get Application Backup operation status". It **isn't a list of restore points**. | Confirmed | S1 |
| **Listing an app's restore points (date and time)**: no public endpoint found in the v2 spec. The Cloudways dashboard shows a "Restore Point" dropdown (S3), but the API that feeds it isn't documented. | **Gap: open question Q1** | S1, S3 |
| Restore needs about **2.5× the app's size in free disk** on the server. Time depends on data size. | Confirmed | S3 |
| Hourly or 3-hour schedules can overload a server and cause skipped backups. For servers over 100 GB, use 12 hours or more. | Confirmed | S2 |
| `GET /server` returns `backup_frequency` and `local_backups` per server. Retention and `backup_time` don't appear in the example response. | Partly confirmed | S1 |
| API rate limit of 100 requests a minute. | **Unconfirmed**: not in the spec or the articles above. Only a third-party guide states it. Design for polling every 15–30 s with backoff. | none |
| API v1 reached end of life on Mar 31 2026, and the legacy API key reaches end of life on **Oct 15 2026** (replaced by Access Tokens). | Confirmed | S5, S6 |

### Prerequisite found in the code
On `main` today, `imports/api/cloudwaysApi.js` still calls `https://api.cloudways.com/api/v1/...` and authenticates with the legacy email plus `secret_key` API key, and both are past Cloudways' end-of-life dates (S5, S6). The backups feature has to sit on **v2 plus an Access Token**. Treat that migration as its own `risk:high` task first (estimate below). If live calls are still working, Cloudways may still be honouring v1 for now, and that isn't safe to depend on.

## What a backup covers (and doesn't)
**Covered** (on the Cloudways server, S2 and S4): the site's `public_html` and `private_html` folders and its database. For the advisor that means pages, posts, the news page and the posts FC published to it, the media library, plugins, themes, WordPress settings and users.

**Not covered**, because it lives in FC's own database rather than on the WordPress server (checked in the code: `imports/collections/email_contacts.js`, `email_lists.js`, `email_campaigns.js`, `ses_*`, `html_posts.js`, `website_post_queue.js`, `social_post_queue.js`):
- the FC content library and post history
- email contacts, lists and campaigns
- social posts and connections
- the FC account and settings
- the domain or DNS and email mailboxes, which sit with the advisor's domain provider

FC publishes to WordPress over the REST API (`server/website-publisher/adapters/wordpress.js`, `/wp-json/wp/v2/posts`) and stores each `remotePostId` in `website_post_queue`. After a restore, posts published after the restore point are gone from WordPress, while FC still has their `remotePostId`.

## Directions
| | **A. Advisor self-serve (chosen, Dec 7)** | B. Request, then staff run it (not chosen) | C. Admin console only (not chosen) |
|---|---|---|---|
| Advisor sees list, schedule and retention | ✓ | ✓ | ✓ (read-only) |
| Advisor "Back up now" (`takeBackup`, 1 per 6 h) | ✓ | ✓ | — |
| Advisor restore | Runs it | Sends a request | Contacts support |
| Who picks the restore type (this site's files and database, files only, database only) | Staff only, advisor gets files and database | Staff, in the queue review | Staff |
| Nightly schedule | Admin, in the hosting dashboard (not FC) | same | same, shown in an admin-only note |
| Staff surface | Console | Console plus **Restore requests queue** (like the #727 Website setup queue) | Console |

**Decision: A (Alex, Dec 7 2026).** The guards in A carry the risk that B would have routed through a person: the locked backup-first step, the typed site address, the 24-hour undo for WordPress, and the support alert on failure. For the record, the earlier recommendation was B: a restore rewrites a live WordPress database that also holds FC's own connection (users and application passwords). It needs a disk-space check on the hosting server, Cloudways keeps only one 24-hour rollback slot, and today every Cloudways method in FC is admin-only (`isAdminUserId`, #523 lockdown). B gives advisors the safe self-serve part (seeing backups, backing up their own site) and routes the risky step through a person, using the same queue pattern as #727. A can follow later once restores have run cleanly for a while. C is the cheapest, but it gives advisors little.

**Backup now decision:** FC only offers the advisor "Back up now", which calls `POST /app/manage/takeBackup` and backs up only that one app (S4). FC has no button that backs up more than one site.

## Screens and states (scene keys)
| Scene | A | B | C | What it shows |
|---|---|---|---|---|
| `tab` | ✓ | ✓ | ✓ | Website › **Backup and Restore** tab (NEW; renamed from "Backups" on Dec 23). Dec 23 correction: in A the list shows all backups from the last **4 weeks** (30 sample backups: 28 nightly + 2 on demand), **grouped by week** (This week, Last week, 2 weeks ago, 3 weeks ago), so it stays easy to scan at 1280 and 390, with no "Show older". B and C keep their old short list with "Show older", only the retention text changed. Original text: last backup, next automatic backup, kept for 4 weeks, a short "We back up your site automatically every night" line, list (8 shown, Show older, newest first), times labelled PT. |
| `covers` | ✓ | ✓ | ✓ | "What's in a backup?" dialog with the included and not-included lists. |
| `bk-confirm` / `bk-progress` / `bk-done` / `bk-failed` / `bk-limit` | ✓ | ✓ | — | The site-only on-demand backup: confirm, running (steps, can leave the page), saved (new row on top), failed (nothing changed, Try again), and the 6-hour limit with the next available time. |
| `pick` → `preview` → `restore-wp` (A; the old `confirm` key still opens it) / `confirm` (B) | ✓ | ✓ | staff `s-pick`/`s-preview`/`s-confirm` | WordPress sites, 3 steps. In A, steps 1 and 3 show the hosting strip: "WordPress · hosted by us", "We checked where your site is hosted. Restore will run: **Full backup restore**", and what it restores. Then: pick a restore point (radios, PT, staff also see UTC). What will change: "Your site's pages, posts and settings go back to how they were on {date}. Changes made since then will be lost.", form entries and comments are lost, WP users roll back, and the 3 FC news posts since then will be re-sent. Then confirm: "Take a fresh backup of this site first" checked and **locked**, and the button stays disabled until the advisor types `example-advisor.ca`. |
| `static-tab` | ✓ | | | Static site version of the Backup and Restore tab: "We host your site in Canada.", one **Restore…** button (no Back up now, because every publish saves a version), Live version / Site type / Versions we keep, and a versions table (Published PT, What changed, Published by, "Live now" chip, row link "Restore this version"). |
| `restore-static` | ✓ | | | The same Restore dialog for a static site: hosting strip "Static site · hosted by us", "Restore will run: **Version rollback**", pick a version (the live one is disabled), What this restores, Not affected, Cancel / **Restore this version**. No typed confirm, because the rollback deletes nothing and can be switched back. |
| `static-done` | ✓ | | | "Your site is back to the version from {date}", live now, the replaced version is still in the list, "Put back {date} version". |
| `requested` | | ✓ | | Advisor banner: Restore requested, Waiting for support, Cancel request. Request button disabled (one open request per site). |
| `queue` / `review` | | ✓ | | Staff queue (filters, 25 per page, search). Review: request details, advisor's note, checks (restore point still kept, free space ≥ 2.5× site size, no other restore running), restore type select, locked fresh backup, typed site address, Run restore or Decline with a note. |
| `progress` / `run-progress` | ✓ | ✓ | ✓ | Steps: fresh backup saved, (staff) space check, restoring files and database, checking the FC connection, re-sending 3 news posts. |
| `done` / `run-done` / `adv-done` | ✓ | ✓ | ✓ | Restored to the chosen time, connection OK, posts re-sent, fresh backup kept, **Undo until +24 h**. |
| `failed` | ✓ | ✓ | ✓ | Didn't finish (example: out of disk space). The fresh backup is safe. Advisor: support alerted. Staff: Retry or Undo. |
| `rollback` / `rolledback` | ✓ | ✓ | ✓ | Undo confirm (last restore only, 24 h window), then done. |
| `staff` | ✓ | ✓ | ✓ | Staff console: sites table (25 per page) with Open. C only: server chips (Server 1–4, Canada) to choose which server's sites to list, "Sites on Server 3", UTC times, and one small admin-only note about the nightly schedule. |
| `site` | | | ✓ | Staff view of one site's backups, with UTC. |
| `roles` | ✓ | ✓ | ✓ | Permissions table for that direction. |
| `host` | ✓ | ✓ | ✓ | Connected-only site (not on FTT Cloudways): "Backups are managed by your host." |

## Key copy
- Explainer: "We back up your site automatically every night. You can also back it up any time with Back up now."
- Covers: "Included: your WordPress site … Not included: things kept in FC … Backing up or restoring your website doesn't change them."
- Preview: "Your site's pages, posts and settings go back to how they were on {date}. Changes made since then will be lost."
- Hosting strip (A, Dec 7): "We checked where your site is hosted. Restore will run:" + **Full backup restore** with label "WordPress · hosted by us", or **Version rollback** with label "Static site · hosted by us".
- Header line on every Backup and Restore tab: "We host your site in Canada." Final copy (Dec 7). Not a placeholder.
- Static: "We save a version of your site every time you publish. Restore puts an earlier version back, and the version it replaces stays in this list." Confirm button "Restore this version". Done: "Your site is back to the version from {date}", action "Put back {date} version".
- Buttons: "Back up now", "Restore…" (A) / "Request a restore" (B) / "Contact support to restore" (C), row action "Restore this backup" (A) / "Request a restore" (B), confirm "Restore this backup" (A) / "Request a restore" (B), "Undo restore". Staff: "Run restore".
- Locked checkbox: "Back up your site first · Always on · So you can go back to how the site is right now if the restore isn't what you wanted."
- Typed confirm: "To confirm, type example-advisor.ca". Mismatch: "That doesn't match. Type example-advisor.ca exactly."
- Undo: "You can undo this restore until {time + 24 h}. Undo puts the site back exactly as it was at {fresh backup time}."
- Not hosted: "Backups are managed by your host. … it's hosted somewhere else, so we can't see or restore its backups."
- There's no legal copy. Every time is shown in America/Vancouver and labelled **PT**. Staff screens add UTC for matching the Cloudways dashboard.

## Cloudways API mapping
| FC action | Cloudways call | Notes |
|---|---|---|
| Detect hosting and pick the restore method (A, Dec 7) | FC server method reads the site record: WordPress app on Cloudways → full backup restore; FC static/builder site with published versions → version rollback; neither → `host` state | Server-side only. The method is never a client parameter. |
| Static version rollback | FC re-publishes the chosen saved version (site-versions / #601 publish history), then checks the live site responds | No Cloudways backup call. Logged in the same audit log with method `version-rollback`. |
| Find the site's server and app | FC `advisorWebsites.selectedServer` + `appId`, checked against `GET /server` (apps per server) | No `appId` means the site is connected only, so show the `host` empty state. |
| Show "next automatic backup" | `GET /server` (`backup_frequency`, read-only) + FC config for time and retention | Read-only. GET doesn't return retention or time (S1). |
| Back up now | `POST /app/manage/takeBackup` → poll `GET /operation/{id}` | FC enforces 1 per 6 h per site (FC policy). |
| List restore points | **Not in public API.** See Q1. | Fallback: FC logs every backup it starts (operation done time) plus the scheduled run times it can derive. |
| Back up your site first | `POST /app/manage/takeBackup` → wait for `is_completed=1` | Always on, can't be skipped. If it fails, the restore doesn't start. |
| Restore | `POST /app/manage/restore` (`time`, `type=complete` by default; staff can pick `web` or `database`) → poll | The `time` format must match what Cloudways returns for restore points (Q1). |
| Undo | `POST /app/manage/rollback` → poll | Only the last restore, within 24 h (S3). |
| Discard the pre-restore copy | `DELETE /app/manage/backup` | Optional. Cloudways removes it after 24 h anyway (S3). Not shown in the mocks. |
| After restore | FC: check the WP connection (#727), then re-send the `website_post_queue` items published after `time` | Assumption: see A3. |

## Permissions
- **Advisor (A, chosen):** sees their own site's backups or versions, backs up their own WordPress site (1 per 6 h), restores it with the one Restore control, and undoes within the window. (In B, not chosen, the advisor would only request a restore.)
- **Support:** everything in the queue, plus running restores and undo on any FC-hosted site, and choosing the restore type. No schedule changes.
- **Admin:** everything support can do. The nightly schedule and retention are changed in the hosting dashboard, not in FC.
- **Log in as** (full advisor parity, Nov 21): staff get the advisor's rights in a session, recorded as "Sam Support (as Jane Advisor)".
- Every Cloudways call stays on the server side behind the existing admin check (#523). Advisor actions go through narrow FC methods that only act on the caller's own `appId`.
- Audit log: who, site, server, method (`backup-restore` or `version-rollback`), operation id or version id, restore time, type, and result.

## In scope
The Backup and Restore tab (WordPress and static variants), homepage screenshots (capture queue, storage, thumbnails, full-page view, matching, access checks, deletion), the one Restore control with server-side hosting detection, the static-site version rollback dialog and done state, on-demand site backup, the restore wizard, staff queue and console, undo, the connected-only empty state, emails to the advisor before and after a restore (plain, no legal copy), post re-send after a restore, and the audit log.

## Out of scope
Any server-level backup or restore from FC (`/server/manage/backup`, `/server/manage/backupSettings`), downloading backups, local backups (`local_backups`), off-Cloudways or SnapShooter storage, staging-app restores, offboarding backups (#165), building the static-site version store itself (it comes from site-versions / #601 publish history; this feature only reads it and calls its re-publish), anything from B or C (request queue, staff-only restore), and backing up FC-side data. For screenshots (#1313): screenshots of pages other than the homepage, and creating screenshots for dates before this ships.

## Mobile (390)
The 4-week list is grouped by week in both the tab and the restore picker; the picker list scrolls inside about 440 px on desktop and 220 px on phones. The rail collapses to a top bar. The backups table becomes one column with the type and who started it under the date. Dialogs go full screen. Buttons stack and are at least 44 px tall. The typed-confirm input is full width. The staff queue keeps Site, Status and Review. In the restore pick step, the backup list and the homepage pane stack, list first; the list scrolls inside about 230 px and the homepage frame is about 360 px tall and scrolls on its own. Thumbnails shrink to 72 px wide.

## Assumptions (to confirm)
- **A1** FTT's schedule is daily at about 2:00 AM PT, kept 4 weeks, on Servers 1–4. These are mock values.
- **A2** The 6-hour limit on site-only backups is an FC policy, not a Cloudways one.
- **A3** After a restore, FC re-sends the news posts published after the restore time, and re-checks the WordPress connection, because restoring the database can revert WP users and application passwords.
- **A4** What happens to the site when a restore fails partway (it may be left half restored). Rollback to the fresh backup is the recovery path.
- **A6** The FC app sends the advisor emails, and nothing is shown to the advisor's clients. No financial-content domain links appear on any client-facing page.

## Open questions from #1313 (Dec 23) and earlier questions
- **O1** Matching window for screenshots: **proposed default ±60 minutes**.
- **O2** Max screenshot height and size: **proposed defaults** 12,000 px, WebP quality 70, under about 1 MB.
- **O3** Can FC use the deploy snapshots (the last 10 archives the GitHub deploy makes on the server) for a site on our servers that isn't WordPress? **Not confirmed.** Fallback: daily Cloudways backups only.
- **O4** After a restore of that site, warn only, or also pause GitHub deploys until the repo matches? **Proposed default:** warn the advisor and staff before confirming; no automatic pause.
- **O5** How is the third hosting type recorded? **Proposed default:** an admin-set hosting type on the site record.
- **O6** Capture timing is **proposed** in #1313 (nightly near the scheduled backup, before FC-started backups, after each publish for FC static sites).

## Earlier questions
The build uses what the A mock shows. Only Q1 is still a fact to check during the build, not a product decision.
- **Q1** (build-time fact check) How do we list restore points by API? Ask Cloudways support whether there's a supported endpoint behind the dashboard's Restore Point dropdown, and what format `time` takes. Without one, FC can list only the backups it started plus the derived schedule times, which might not match Cloudways exactly.
- **Q2** Retention: **up to 4 weeks** (Alex, Dec 23; replaces the Dec 7 two-week value).
- **Q3** B only. Not needed: in A the advisor undoes on their own within 24 hours.
- **Q4** "Files only" and "Database only" stay **staff-only**, as A shows. The advisor's WordPress restore is always files and database.
- **Q5** A failed restore alerts **support** ("Support has been alerted"), as the mock shows.
- **Q6** The v2 and Access Token migration goes **first**, as its own task (prerequisite row below).

## Estimates (real agent hours: cloud agent build + FC Tester + fix loop)
Earlier A estimate (Dec 7):

| Line | Build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| A. Advisor self-serve (chosen), WordPress path as first estimated | 10–15 h | 1.5–2.5 h | 1.5–3 h | 13–20.5 h |
| A, added Dec 7: one Restore control with hosting detection + static version rollback path | 2.5–4 h | 0.5–1 h | 0.5–1 h | +3.5–6 h |
| **A total (Dec 7)** | 12.5–19 h | 2–3.5 h | 2–4 h | **16.5–26.5 h** |

Dec 23 update for #1313:

| Line | Build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| Old total: A (Dec 7) | 12.5–19 h | 2–3.5 h | 2–4 h | 16.5–26.5 h |
| Removed: static version rollback, now covered by #601 | −1.5–2.5 h | −0.25–0.5 h | −0.25–0.5 h | −2–3.5 h |
| Added: homepage screenshots (tab rename, thumbnails, full-page pane, states, capture queue on shared Chrome, matching, private access, deletion, 4-week grouped lists) | 7–11 h | 1.5–2.5 h | 1–2 h | +9.5–15.5 h |
| Added: third hosting case, a site on our servers that isn't WordPress (third detection result, skip WordPress-only steps, GitHub deploy warning, daily-backup fallback list) | 2–3.5 h | 0.5–1 h | 0.5–1 h | +3–5.5 h |
| Added: full-size view (clickable list thumbnails and pick-step preview for all three site types, overlay with zoom and phone panning, keyboard and focus handling, stored thumbnail served for lists, private access for the full image) | 2–3.5 h | 0.5–1 h | 0.5–1 h | +3–5.5 h |
| **A total (Dec 23, with corrections and full-size view)** | 22–34.5 h | 4.25–7.5 h | 3.75–7.5 h | **30–49.5 h** |

Check: low 16.5 − 2 + 9.5 + 3 + 3 = 30 h; high 26.5 − 3.5 + 15.5 + 5.5 + 5.5 = 49.5 h. Before the full-size view the total was 27–44 h. By column, low: build 12.5 − 1.5 + 7 + 2 + 2 = 22, tester 2 − 0.25 + 1.5 + 0.5 + 0.5 = 4.25, fix 2 − 0.25 + 1 + 0.5 + 0.5 = 3.75, sum 30; high: build 19 − 2.5 + 11 + 3.5 + 3.5 = 34.5, tester 3.5 − 0.5 + 2.5 + 1 + 1 = 7.5, fix 4 − 0.5 + 2 + 1 + 1 = 7.5, sum 49.5.

**How the removed amount was derived:** the Dec 7 line "one Restore control with hosting detection + static version rollback path" (+3.5–6 h) had no separate static-rollback line. I split it as about 60% static rollback (the `static-tab`, `restore-static` and `static-done` scenes and calling the re-publish) and about 40% hosting detection and the shared Restore dialog (+1.5–2.5 h, which stays). So about 2–3.5 h comes out.

| Other lines | Total |
|---|---|
| B. Request + staff queue (not chosen) | 17–25.5 h |
| C. Admin console only (not chosen) | 10.5–16 h |
| Prerequisite: move `cloudwaysApi.js` to API v2 + Access Token (first, its own task) | **4.5–7.5 h** |

**Dependencies:** #601 for static rollback (and static versions' screenshots). These assume Q1 is answered. If FC has to build its own restore-point log, add 2–3 h. If memory testing shows screenshots need a separate worker, add about 2–4 h. If O3 finds FC can use the deploy snapshots, add about 2–4 h for listing and restoring them. If #601 isn't ready, the WordPress path and the third case can ship first.
