# #1055 Build contract: automatic UTM tags on Email Campaigns links

**Status:** for review. Not agent-ready. Alex picks a direction and merges (**risk:high**: Email Campaigns UI, and the change rewrites links in sent email).
**Mocks:** [hub](index.html) · [A (recommended)](a-send-settings.html) · [B](b-default-chip.html) · [C](c-link-inspector.html). Every page takes `?s=<state>` and `&phone=1`.
**Researched against:** kartboy16/content-library `staging` at fd2620d and `main` at ce33d62 (Dec 1, 2026). Line numbers below are from staging.

## What we found in the code (read-only)

| Fact | Where |
|---|---|
| The campaign editor is one full-screen dialog, "Create New Campaign" or "Edit Campaign". It has Name, Subject, From, Send to List/Tags, compliance copy, approval email, Email Content (header, body, footer), Plain Text, a sticky "When to send" box, and Save Draft, Send Test, Send Approval Email and Send Now/Schedule. There is no step wizard. | `imports/ui/EmailCampaigns/CreateCampaign.jsx` (dialog ~L1381–1893) |
| Account settings are the Email Campaigns › Settings tab, "Email Settings" (`SESSettings.jsx`). Its sections are From Settings (including the per-account **default subject prefix**, #458), Custom domain, Mailing address (CASL), Email Approvals, Compliance Settings and Email Provider. This is the place for an account default. | `imports/ui/EmailCampaigns/SESSettings.jsx` ~L469–812, `SubjectPrefixSettingField.jsx` |
| The account-default precedent: `ses.updateDefaultSubjectPrefix` stores `defaultSubjectPrefix` on **AdvisorPreferences** (`ownedBy: advisorId`). The owner or an admin can change it. It is copied into a new campaign at create time. | `server/ses-methods.js` ~L2907; `imports/utils/subjectPrefix.js` (`prefillNewCampaignSubject`) |
| A single HTML builder serves live send, test send, approval email and compliance PDF: `buildWrappedCampaignEmailHtml(campaign, config)`, which adds the header snapshot, body and footer. | `server/ses-campaign-html.js` |
| Live send: `doSendSESCampaign` → `sesService.sendCampaignEmails`. That adds the unsubscribe footer, applies merge tags for each recipient, replaces `{unsubscribe_url}` and sends raw MIME through SES. | `server/ses-methods.js` L294; `server/ses-campaign-service.js` ~L777–835 |
| Test send is `ses.sendCampaignTestEmail`, and only the advisor can run it (`this.userId === advisorId`). Its banner says "[TEST EMAIL] … Links and merge tags are sample values". | `server/ses-methods.js` ~L3132 |
| Click tracking: every send passes the tenant's SES **configuration set**, which has a CLICK/OPEN event destination. SES rewrites each `href` to its own tracking redirect **after** we hand over the MIME, and the redirect then sends the reader to our href unchanged. If we add UTM before `sendRawEmail`, the visitor lands on the tagged URL. Click events store `event.click.link`, which would be the tagged URL. | `server/ses-campaign-service.js` ~L236–267, ~L402; `server/api/ses-sns-webhook.js` L211–217 |
| The unsubscribe link is built on the app host (`Meteor.absoluteUrl()` + `api/ses/unsubscribe/…`), never the advisor's site, so the domain rule skips it anyway. | `server/ses-campaign-service.js` L923–938 |
| The `[postUrl]` shortcode is resolved to the advisor's live website article URL before send (`ensureSesCampaignPostUrlResolved`). That is a big source of own-site links. | `server/ses-post-url-shortcode.js` |
| The existing **Link Check** panel ("N links · OK" chip) lists body, header and footer links with a broken/unverified status. It already skips `mailto:`, `tel:`, `#`, `javascript:`, merge tags and unsubscribe placeholders (`extractLinksFromHtml`), and caps at 50 URLs. | `server/ses-link-inspector.js` L71–90, `MAX_URLS`; `imports/ui/EmailCampaigns/EmailContentEditor.jsx` ~L2062–2180 |
| Website address is stored in **two** places: `AdvisorConfigs.websiteAddress` (account config, edited on the Brand page as "Website Address") and `users.profile.websiteAddress` (filled by WordPress connect when blank; any mismatch is only logged). | `imports/collections/advisor_configs.js` L40; `imports/ui/Brand.jsx` ~L183; `server/website-publisher/wp-connect/profile-address.js` |
| Some advisor sites are subdomains on a shared hosted platform (subdomain keys), so matching on the "registrable domain" would tag sibling advisors' sites. | `imports/utils/subdomainKeys.js` |
| No UTM code exists today. `rg utm_` finds nothing in server or imports. | n/a |
| Mailchimp-provider advisors use a separate dialog (`imports/ui/EmailCampaigns/mailchimp/`). Mailchimp has its own Google Analytics link-tracking option. | out of scope (open question 8) |

## Directions

- **A. "Track website visits" section in the campaign (recommended).** A new card in the Edit Campaign dialog, just above "When to send". It has the toggle, three fields, a live preview of a real link from this email, a summary ("4 tagged · 1 kept as typed · 5 left alone") and an expandable link list. The account default lives in **Settings › Email Settings › Website visit tracking**.
- **B. Account default first.** The full settings live in Settings, which is shown above the Approvals section. Each campaign shows a compact "Website tracking: On · newsletter / email / slug · Change" chip under Send to List, and Change opens a right-hand override drawer.
- **C. Link inspector.** This extends the existing Link Check panel into "Links & tracking" next to the email content. The toggle and fields sit at the top, and every link is listed as Tagged, Kept your tags or Left alone (with the reason) and filterable. The account default is in Settings, as in A.

**Recommendation: A.** The campaign dialog is already one scrolling form where every send option sits (compliance, approval, when to send), so a section there is where advisors look and where FC Tester can test it. The account default copies the existing default-subject-prefix pattern exactly: it is stored on AdvisorPreferences, editable by the owner or an admin, and copied to new campaigns at create time. A still gives per-link transparency through "Show links", without overloading Link Check, which is about broken links, capped at 50 and coupled to the editor. B hides the per-campaign state behind a chip that is easy to miss on a risk:high feature that rewrites links. C is the most transparent but the most expensive, and it mixes two jobs in one panel. A's link list can grow into C later.

## Screens and states (all directions)

| State (`?s=`) | What shows |
|---|---|
| `off` | The toggle is off. "Off. Links go out exactly as written. Your account default is off." |
| `on` | The toggle is on, with defaults newsletter / email / `december-market-update` from the campaign name. The preview shows the RRSP tips link tagged, and the summary shows counts. |
| `edited` | The values are changed (`client-newsletter`, `dec-update-2026`), with an "Edited" chip and "Reset to campaign name". In B they are labelled "This campaign only". |
| `invalid` | A value has spaces or symbols, shown with a red field, the rule text and a "Use december-update" fix. Save Draft, Send Test and Send are disabled with the reason "Fix the tracking tag to save or send". |
| `nosite` | No website address is on file. The toggle is disabled with the explanation and a link to the Brand page › Website Address. |
| `noown` | The toggle is on but no link goes to the site. A warning says nothing will be tagged, and the preview shows a home-page example. |
| `existing` | A link already has `utm_source=linkedin`. It is kept byte-for-byte, "Kept your tags", and ours are not added. The list is expanded. |
| `settings` | Email Settings › Website visit tracking has "Turn on for new campaigns", the default source and medium, a read-only campaign field (always the campaign-name slug), the website and subdomain explanation, an example and Save. |
| `loginas` | The support-session banner, with the same controls. Changes save to the advisor's campaign. |

## Tagging rules (exact)

1. **When:** tags are applied **at send time** to the final HTML. That is after header and footer wrapping, `[postUrl]` resolution and merge tags, and before `sendRawEmail` and SES click-tracking rewrite. They are **never saved** into `campaign.htmlContent`, so turning the toggle off restores the original links and editing never shows tagged hrefs. One pure function, `applyUtmTags(html, { siteHost, source, medium, campaign })`, is used by:
   - the live send (each recipient, in `sendCampaignEmails`, after merge tags)
   - the test send (`ses.sendCampaignTestEmail`)
   - the approval email body (`ses.sendCampaignApprovalEmail`)
   - the UI preview and link list, which uses the same rules in a shared util with client and server tests
2. **Which host:** the website host comes from the advisor's website address. That is `AdvisorConfigs.websiteAddress`, with `users.profile.websiteAddress` as fallback (open question 2). To normalize it: lowercase, drop the scheme, port, path and trailing dot, and drop one leading `www.`.
3. **Domain match:** this applies to `http`, `https` and protocol-relative `//` links. Lowercase the link host, then strip the trailing dot and one leading `www.`. It **matches** if it equals the site host or ends with `.` + the site host (subdomains such as `events.example-advisor.ca`). It **never** matches on the registrable domain, so a site at `jane.platform.example` doesn't tag `sam.platform.example`.
4. **Always left alone:**
   - `mailto:`, `tel:`, `sms:`, `#anchor`, `javascript:` and relative links
   - hrefs with merge tags or placeholders (`{{…}}`, `*|UNSUB|*`, `{unsubscribe_url}`)
   - links to other hosts, which includes social links, the platform's own app host and unsubscribe, manage-preferences, approval and report links
   - links whose query already has **any** `utm_*` key (case-insensitive). These are left byte-for-byte unchanged (open question 1).
5. **How:** append `utm_source`, `utm_medium` and `utm_campaign` in that order after the existing query, using `&` if there is a query and `?` if not, and keep the `#fragment` at the end. Existing params keep their order and encoding. Do string-append, not a `URLSearchParams` re-serialize. Values pass through `encodeURIComponent`, though the slug rule already makes them URL-safe. Write the result back into the `href` with HTML attribute escaping that matches the existing serializer. Each tagged link is processed once (idempotent: a link that now has `utm_*` is skipped on a second pass).
6. **Value rule:** `^[a-z0-9_-]{1,50}$`. The UI lowercases as you type. Spaces and symbols show an error and a slug suggestion. Server-side `check()` enforces the same regex, and an invalid stored value blocks send with a clear error. No value is ever silently rewritten on the server.
7. **Campaign slug:** from the campaign name, NFD-normalize, strip accents, lowercase, turn each run of anything outside `a-z0-9` into `-`, trim `-` and cut to 50 characters. The value stays in "auto" mode and follows renames until the advisor edits it ("Edited" plus "Reset to campaign name").
8. **Storage:**
   - The campaign gets `campaign.utmTracking = { enabled, source, medium, campaign, campaignAuto }`, added to `ses.updateCampaign` / `createCampaign` `check()`.
   - The account gets `AdvisorPreferences.utmDefaults = { enabledForNew, source, medium }` through a new `ses.updateUtmDefaults`, for the owner or an admin, mirroring `updateDefaultSubjectPrefix`.
   - New campaigns copy the defaults at create time. A **missing `utmTracking` means off**, so existing, scheduled and draft campaigns never change.
   - Duplicate copies the settings, and the campaign slug re-derives from the new name if it was in auto mode.
9. **Plain-text part:** if a plain-text version is sent, apply the same rule to bare URLs in it (open question 6).

## Permissions

- **Advisor (owner):** sees and edits the campaign toggle, fields and account default.
- **Admin or support in Log in as:** a Log in as session runs as the advisor. `ses.createCampaign` and `ses.updateCampaign` require `this.userId === advisorId`, and the comment in `enforceFromEmailPolicy` notes "support login-as … use currentUserId === advisorId". So support in Log in as gets the same campaign controls as the advisor, and the support banner is shown. A plain admin who is not in Log in as can't edit campaigns today, and this feature doesn't change that. The account default follows `updateDefaultSubjectPrefix` (owner or admin). Send Test keeps its existing advisor-session-only rule.
- Nothing new appears for compliance or approval recipients, beyond seeing tagged links in the approval email.

## Desktop vs mobile

- CreateCampaign is a fullScreen MUI Dialog on every size.
- On a phone the three fields stack, the preview URL wraps (`word-break: break-all`), and the link list drops the "Where" column (C shows cards).
- Actions stack full-width with tap targets of 44 px or more, and the B drawer goes full-width.

## In scope

- The per-campaign toggle and fields, the account default in Email Settings, send-time rewriting for live, test and approval sends, the preview and link list, and the states above.
- Unit tests for the rewriter covering:
  - query, fragment, existing `utm_*` (mixed case) and `www` or subdomain matches
  - a sibling subdomain on a shared platform domain, which must not match
  - non-site domains, relative, `mailto:` and `tel:` links, placeholders, protocol-relative links, ports, and encoded characters in existing params
  - idempotency
- An e2e test that sends a test email and checks a tagged and a skipped href.

## Out of scope

- Mailchimp-provider campaigns.
- `utm_content` or `utm_term`, and per-link overrides.
- Extra domains beyond the website address.
- Reports changes (see open question 7).
- Weekly or Monthly Picks and other automated sends.
- Back-filling existing campaigns.

## Open questions for Alex

1. **Existing UTM on a link:** should we skip the whole link if it has any `utm_*` (recommended, so the advisor's own tag wins), or fill in only the missing keys?
2. **Source of truth for the website:** `AdvisorConfigs.websiteAddress` (Brand page) or `users.profile.websiteAddress` (WordPress connect)? They can differ today. Should we tag both hosts when they differ?
3. **Subdomains:** should we tag every subdomain of the site host (recommended), or only the exact host plus `www`?
4. **Default for new accounts:** is the account default off unless turned on (recommended, per "off by default"), or on for everyone with a website?
5. **Compliance PDF:** should it show links as sent (tagged) or as written? Test and approval emails show tagged links, per the acceptance criteria.
6. **Plain-text version:** should we tag bare website URLs there too?
7. **Reports:** per-link click stats will show the tagged URL. Should we strip `utm_*` when grouping and displaying links (ties to #1054 per-link export)?
8. **Mailchimp-provider advisors:** leave them to Mailchimp's own GA tracking setting, or match the feature later?
9. **Lowercase:** GA is case-sensitive. Is it OK to force lowercase (recommended)?

## Estimates (real agent time: cloud-agent build + FC Tester + fix loop)

| Direction | Build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| **A (recommended)** | 5–7 h (the rewriter and tests are ~2–3 h of this) | 1.5–2 h | 1–2 h | **8–11 h** |
| B | 6–8 h | 2 h | 1–2 h | **9–12 h** |
| C | 8–10 h (Link Check panel coupling, per-link status) | 2–3 h | 1–2 h | **11–15 h** |

Risk: **high**. Alex picks the direction, reviews and merges to main. Ship on staging first with the toggle off by default.
