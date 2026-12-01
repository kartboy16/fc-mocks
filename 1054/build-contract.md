# #1054 Export campaign report stats as CSV: build contract

**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a direction.
**Risk:** risk:high (Email Campaigns UI, `imports/ui/EmailCampaigns/**`). Staging track. Alex picks the direction and merges to main.
**Mocks:** [hub](./) · [A one Export button + picker (recommended)](a-export-button.html) · [B link on each section](b-section-links.html) · [C Export menu + API tease](c-export-menu.html)
**Research base:** `kartboy16/content-library` staging @ `fd2620d` (Dec 1 2026), read-only clone. `SESReports.jsx` differs on main, but the report data, share and public-report code are the same on both branches.

## 1. What exists today (research facts)

| Topic | Fact | Where |
|---|---|---|
| Providers | Each advisor uses one of two providers. **FTT Mail (Amazon SES)** is the default (`provider \|\| 'ses'`), or **Mailchimp**. Mailgun is not in the Email Campaigns report path. Each provider has its own Reports UI. | `imports/ui/EmailCampaigns/EmailCampaigns.jsx:116`, `SESReports.jsx`, `mailchimp/MailchimpReports.jsx` |
| SES summary stats | Stored on the campaign doc `stats`: `sent, delivered, opens, uniqueOpens, clicks, uniqueClicks, bounces, complaints` (plus `failed`, `skippedAtSend`). The Reports list shows Recipients, Delivered, Open Rate, Click Rate and Bounces. The report window shows Sent, Delivered, Unique Opens, Unique Clicks and Bounces. Rates = unique / (delivered or sent). | `server/ses-methods.js:1016`, `server/api/ses-sns-webhook.js:400-430`, `SESReports.jsx:349-420, 505-530` |
| SES per-recipient | `campaign.recipientEmails` (who actually received it, capped at **10,000**) plus `sesEvents` rows per email: `Send, Delivery, Open, Click (clickUrl), Bounce (bounceType, bounceSubType), Complaint` with `timestamp`. Indexed on `campaignId+email+timestamp`. | `server/ses-methods.js:390`, `imports/collections/ses_events.js`, `server/ses-delivery-details.js:19-36` |
| SES per-link | Not shown as a per-link table today. It can be computed from `Click` events (`clickUrl`): total clicks and unique emails per URL. | `server/ses-methods.js:898-935` (`getCampaignReportData`) |
| SES unsubscribes | **Not recorded per campaign.** The `Unsubscribe` event has `advisorId, email, timestamp, source` and **no `campaignId`**. There is no `stats.unsubscribes`. | `server/api/ses-unsubscribe.js:60-67` |
| Mailchimp data | Read live from the Mailchimp API with the advisor's passphrase-unlocked key: `reports.getCampaignReport` (emails_sent, opens, clicks, bounces hard/soft, `unsubscribed`, industry averages), `getCampaignOpenDetails` and `getCampaignClickDetails` (count 1,000, `urls_clicked` with total_clicks, unique_clicks, click_percentage). Per-member email activity (`getEmailActivityForCampaign`, 100 per call) is **admin-only** today. | `server/mailchimp/reports-methods.js:33-82`, `mailchimp/MailchimpReportDetail.jsx` |
| Bounced CSV (only CSV today) | **Mailchimp only.** Built in the browser from the Bounced tab rows. Header `Email,Type,Bounced at`, file `bounced-<campaign-slug>.csv`, via a Blob download. SES has no CSV in Reports (its Bounces tab is `CampaignBounceGuidance`). | `imports/utils/mailchimpCampaignBounces.js:76-96`, `mailchimp/MailchimpBouncedList.jsx:45-95, 209` |
| 30-day report link (SES) | "Email report link" calls `ses.createReportShare` (the owner only, not admin), then `sendCampaignReportShareInternal`: a random 20-char password, a salted sha256 hash, `expiresAt = now + 30 days` stored in `SESReportShares`, and the link `/public/ses-report/<campaignId>`. The public page checks `expiresAt` and shows "This report link has expired." | `server/ses-methods.js:153-200, 2508-2522`, `server/api/ses-report-public.js:248-275` |
| 30-day report link (Mailchimp) | Same pattern: `expiresAt = now + 30 days`, a password-gated public page. | `server/mailchimp/report-share.js:43-82`, `mailchimp/MailchimpCampaignReportPublic.jsx` |
| Signed-in data lifetime | The signed-in Reports page reads the campaign doc and `sesEvents`. There is no TTL index on `sesEvents`, so the data outlives the 30-day link. **The expiry applies only to the shared link.** | `imports/collections/ses_events.js` |
| Unbounded read to avoid | `getCampaignReportData` loads **all** `sesEvents` for a campaign. Export must not reuse it as-is: it needs a capped, paged, projected query. | `server/ses-methods.js:898-902` |
| Background-job precedent | The Mailchimp import runs as a server background job (#916). The Delivery tab uses capped, paged reads (limit 25/50, recipient cap 10,000, `maxTimeMS` 20 s). | `server/mailchimp/import-job.js`, `server/ses-delivery-details.js:6-26` |
| Admin-only detail | The Delivery tab and delivery timeline are admin or Log in as only (`ses.canViewDeliveryDetails`, #890). The advisor already sees bounces with type, and opens and clicks per email. | `server/ses-delivery-details.js:439-451` |

## 2. Directions

| | A. One Export button + picker (recommended) | B. Download link per section | C. Export menu + API tease |
|---|---|---|---|
| Entry point | "⬇ Export" on each Reports row, plus an Export button in the report window header | A link on each section: Summary (above the stat cards), Recipients, Links (**new tab** for SES), Bounces | An "Export ▾" menu button in the report window header |
| Choose type | Radio picker: Summary / Per recipient / Per link / Bounced addresses, with a live CSV preview and file name | Each link downloads one file | Menu items, then a preview |
| API | none | none | Menu item "API access · Coming soon · Ask us" opens an info dialog (no API built) |
| Phone (390) | Picker is a full-screen dialog | Links in each tab; tabs scroll | Menu renders inline under the button |

**Recommendation: A.** One control, the same four file types for both providers, and the exact columns visible before download. It also folds today's Mailchimp-only bounced CSV into one place. B means 4 entry points × 2 provider UIs plus a new SES Links tab, with more to build and test. C sets an API expectation we haven't scoped (key management and auth review).

## 3. Screens and states (all directions)

| Scene | What it shows |
|---|---|
| Reports list | The existing table. "Report emailed" shows "link expires <date>" or **"Link expired <date>"** (orange). |
| Report with export | The existing report window with the direction's export control |
| Picker / section / menu | Choosing the export type, with a CSV preview (header plus sample rows) and the generic file name |
| Per recipient | Adds the personal-data note (placeholder copy) and who can export |
| Emailed link expired | The signed-in report for a campaign whose shared link expired. A banner says the expiry only affects the shared link, and export still works. |
| Empty (no sends) | The real empty copy "No sent campaigns yet. Send a campaign to see reports here." No export control (C shows it disabled). |
| Preparing file | A spinner and progress bar, the file name and row count. Buttons are disabled. |
| Large file (background) | Over the threshold (proposed: 5,000 rows): a background job, with "Recent exports" and an email to the advisor's account address containing a sign-in link only (**no file or data in the email**) |
| Error | "We couldn't prepare the file. Nothing was downloaded." with Try again |
| Downloaded | A snackbar with the file name and row count |
| Log in as (admin) | A red support-session bar and "Exporting for: Jane Advisor". The export is logged to the support user. |

Every export screen carries: "Export works any time from your Reports page while you're signed in. It doesn't depend on the emailed report link, so it still works after that link expires."

## 4. CSV files (exact columns)

File names: `your-firm-name_<campaign-slug>_<sent-date YYYY-MM-DD>_<type>.csv`, where the firm slug comes from the advisor's firm name (e.g. `your-firm-name_november-market-update_2026-11-15_recipients.csv`). Encoding UTF-8 with BOM (so Excel opens it cleanly), RFC 4180 quoting. Timestamps are ISO 8601 with an offset in the advisor's time zone. Counts must equal the Reports screen.

### 4.1 Summary (1 row)
`campaign_name, subject, sent_at, sent_to, sent, delivered, unique_opens, total_opens, open_rate, unique_clicks, total_clicks, click_rate, bounces, complaints, failed_to_send`

| Column | SES source | Mailchimp source |
|---|---|---|
| campaign_name / subject / sent_at | `name`, `subject`, `sentAt` | `campaign_title`, `subject_line`, `send_time` |
| sent_to | the list or tag label shown on Reports | `list_name` |
| sent | `stats.sent` | `emails_sent` |
| delivered | `stats.delivered` | emails_sent − bounces (open question) |
| unique_opens / total_opens | `stats.uniqueOpens` / `stats.opens` | `opens.unique_opens` / `opens.opens_total` |
| open_rate / click_rate | unique ÷ (delivered or sent), same as the Reports list | `opens.open_rate` / `clicks.click_rate` |
| unique_clicks / total_clicks | `stats.uniqueClicks` / `stats.clicks` | `clicks.unique_subscriber_clicks` / `clicks.clicks_total` |
| bounces | `stats.bounces` | `bounces.hard_bounces + soft_bounces + syntax_errors` |
| complaints | `stats.complaints` | `abuse_reports` |
| failed_to_send | `stats.failed` | blank |
| *(unsubscribed)* | **not recorded per campaign, so omitted** (open question 1) | `unsubscribed` exists. Add the column only if SES gets it too. |

### 4.2 Per recipient (1 row per recipient, cap 10,000)
`email, delivered, delivered_at, opens, first_opened_at, last_opened_at, clicks, last_clicked_at, clicked_links, bounced, bounce_type, bounced_at, complained`

- SES: rows come from `campaign.recipientEmails`, joined to `sesEvents` by `campaignId+email` (index `campaignId_email_timestamp`). Read in pages of 500 recipients with a projection of `email, eventType, timestamp, clickUrl, bounceType` only. `clicked_links` holds the unique URLs joined with ` | `. `bounce_type` is `Permanent` or `Transient` (SES `bounceType`).
- Mailchimp: built from `reports/{id}/email-activity`, paged at 100 per call (today that method is admin-only, so it needs an owner-or-admin variant).

### 4.3 Per link (1 row per URL)
`url, total_clicks, unique_clicks, share_of_clicks`
- SES: aggregate `Click` events by `clickUrl` in Mongo (`$group`: count and distinct email). B also needs a new Links tab for this.
- Mailchimp: `urls_clicked[]` with `url, total_clicks, unique_clicks, click_percentage`.

### 4.4 Bounced addresses
`Email, Type, Bounced at`, the **same header as today's Mailchimp bounced CSV** (`campaignBouncesToCsv`), so existing users aren't broken. SES gets the same file from `Bounce` events (Type: Hard = Permanent, Soft = Transient).

## 5. Scope

**In scope:** CSV export of one sent campaign's Summary, Per recipient, Per link and Bounced addresses, for both providers, from the signed-in Reports page (list row and report window). Includes the states above, a server method that is owner-or-admin, capped, paged and projected, the CSV util with tests, and the expired-link banner and chip on Reports.

**Out of scope:** API or API keys (C shows only a "Coming soon" tease), multi-campaign or date-range exports, scheduled exports, changes to the public password report page, unsubscribe-per-campaign tracking (unless Alex says yes to open question 1), and XLSX.

## 6. Permissions

| Who | Can export | Notes |
|---|---|---|
| Advisor (owner) | Their own campaigns only | `assertAdvisorOrAdmin(this.userId, advisorId)`, and the campaign must match `advisorId` |
| Admin | Any advisor's campaigns, via Log in as | The support-session bar shows. The export is written to an audit log (actor, advisor, campaign, type, rows, time). |
| Log in as (support session) | Same as admin, inside the session | The impersonation token is checked like `ses.canViewDeliveryDetails` |
| Report-link recipient (no account) | **No** | The public password page stays view-only |

Per-recipient data is personal data. The placeholder note shows only on that type: "This file has personal information… Only you, and our support team when they sign in to help you, can export it." **The wording is a placeholder for Alex.**

## 7. Desktop vs mobile

- Desktop 1280: a dialog at max 820–980 px over Reports, and a scrollable CSV preview.
- Phone 390: the dialog is full screen, the stat cards go 2-up, the Reports table hides the numeric columns, and actions stay visible. Buttons are 44 px tall. In C the menu renders inline. The snackbar sits at the top of the dialog.
- Downloads on iOS Safari open in the Files share sheet, and FC Tester must check this.

## 8. Build notes (for the cloud agent)

- New server method, e.g. `reports.exportCampaignCsv(campaignId, advisorId, type, impersonationToken?)`. It is owner-or-admin, `check()` on all args, returns `{ filename, csv }` when rows ≤ 5,000, and otherwise queues a job and returns `{ jobId }`.
- Never call `getCampaignReportData` for export (it's unbounded). Use paged, indexed queries with `maxTimeMS`. Hard cap at 10,000 recipients.
- Shared CSV util next to `imports/utils/mailchimpCampaignBounces.js` (reuse `csvCell`, `slugifyCampaignTitle`). Unit-test the headers, quoting and file names.
- Mailchimp needs the passphrase that the Reports page already holds in the session. Never store it in the job.
- Background job email: send it to the advisor's account email with a sign-in link to Reports › Recent exports. No attachment and no data. Keep a ready file for 7 days (open question 4).
- Test fixtures must use generic data only (Jane Advisor, client1@example.com).

## 9. Open questions for Alex

1. **Unsubscribes per campaign:** FTT Mail (SES) doesn't record which campaign an unsubscribe came from. Should we start recording it (add `campaignId` to the unsubscribe token and event, going forward only, with no backfill) and add an `unsubscribed` column? Or ship without it?
2. **Mailchimp parity:** do both providers in the first cut, or FTT Mail (SES) first? Mailchimp per-recipient needs a non-admin version of the email-activity call.
3. **Delivered per recipient:** advisors don't see per-recipient delivery today (the Delivery tab is admin-only, #890). Is it OK to include `delivered` and `delivered_at` in the advisor's per-recipient CSV?
4. **Large files:** use a background job above 5,000 rows, keep the file for 7 days, and email a sign-in link? Or keep everything synchronous under the 10,000 cap?
5. **Privacy copy:** what wording should go on the per-recipient export (placeholder in the mocks)? Should there be an "I'll keep this safe" tick?
6. **Expired public link page:** should the public "This report link has expired." page add a line like "If you sent this report, sign in to view and export it"? (Not in scope unless you want it.)
7. **C only:** if C is picked, does "Let me know" log an API interest request for the team, or only show text?
8. **Timestamps:** advisor's local time with offset (proposed), or UTC?

## 10. Estimates (real agent hours: cloud agent build + FC Tester + fix loop)

| Direction | Build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| **A** (both providers, sync ≤ 5,000 rows) | 5–7 h | 1.5–2 h | 1–2 h | **7.5–11 h** |
| **B** (adds the SES Links tab and 4 links × 2 UIs) | 7–9 h | 2–2.5 h | 1.5–2 h | **10.5–13.5 h** |
| **C** (A + menu + API tease dialog) | 6–8 h | 1.5–2 h | 1–2 h | **8.5–12 h** |
| Add-on: background job + Recent exports + email | +3–4 h | +1 h | +1 h | **+5–6 h** |
| Add-on: per-campaign unsubscribe tracking (Q1) | +2–3 h | +0.5 h | +0.5–1 h | **+3–4.5 h** |
| Saving: FTT Mail (SES) only (Q2) | −2 h | −0.5 h | −0.5 h | **−3 h** |

risk:high, so Alex reviews and merges to main after FC Tester passes on staging.
