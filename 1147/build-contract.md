# #1147 Build contract: auto-fill FTT Mail setup (logo, headshot, company, From Name, General default list)

**Issue:** [kartboy16/content-library#1147](https://github.com/kartboy16/content-library/issues/1147)
**Recommended direction:** A (fill, then tell)
**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a direction.
**Risk:** `risk:high`. It adds a server-side fetch of advisor-supplied URLs, writes to `AdvisorConfigs` and `AdvisorPreferences` (collections shared with appsforadvisors), changes `ses.createList` on the shared `sesLists` collection, and edits files under `imports/ui/EmailCampaigns/**` (the Oct 31 path floor applies). Alex merges to staging, PR by ftt-dev-bot, FC Tester passes before any promote.
**Mocks:** https://kartboy16.github.io/fc-mocks/1147/
**Track:** staging. The brand lookup this builds on (#724) is on `origin/staging` only; `origin/main` does not have it.
**Research:** read-only clone of `kartboy16/content-library` at `origin/staging` `e351453` (main is `25956ea`) in `/tmp`. Nothing was git-written in `/workspace/content-library`. Everything below is read from code; nothing was run.

## 1. Problem

Setting up FTT Mail is manual. After "Switch to FTT Mail" the advisor has to upload a logo and a headshot, type the company name and From Name, and create a first list. FC already knows most of this (profile, website). The issue asks FC to fill it, keep everything editable, and make "General" the default list when the first list is created.

## 2. What exists today, and what must be built

| Piece | Exists? | Where (staging `e351453`) |
|---|---|---|
| Switch Mailchimp → FTT Mail | Exists. Just flips the provider. | `imports/ui/EmailCampaigns/mailchimp/MailchimpSettings.jsx` (confirm dialog "Switch to FTT Mail?", `switchToFttMail`), method `mailchimp.setProvider(advisorId, 'ses')` in `server/mailchimp/settings-methods.js` L110. Provider is `MailChimpSettings.provider`, default `'ses'`. |
| FTT Mail settings, From Name field | Exists. | `imports/ui/EmailCampaigns/SESSettings.jsx`: From Name L517–523, `handleFromNameChange` → `ses.updateFromSettings` (`server/ses-methods.js` L2927, stores `AdvisorPreferences.fromName`). Warning shown when `advisorConfig.name` or `companyName` is empty (L556). "Setup Default Email Address" only appears once both exist. |
| Company name | Exists as data, blank for some. | `Meteor.users.profile.companyName` and `AdvisorConfigs.companyName`. Setup wizard maps the profile value in `server/advisor-setup-methods.js` `formFromRecords`. |
| Advisor name | Exists. | `AdvisorConfigs.name` (set at config creation, #530) and `formatAdvisorDisplayName(user)` in `imports/utils/advisorDisplayName.js`. |
| Logo / headshot images used by FTT Mail email | Exist as fields. | `AdvisorConfigs.companyLogoUpload` → email header, `AdvisorConfigs.photoUpload` → footer, via `imports/utils/emailHeaderResolve.js` (`resolveSimpleHeaderImagePath`, `resolveSimpleFooterImagePath`; email-only overrides `emailHeaderSimpleImageUrl`, `emailFooterSimpleImageUrl` win). Auto-filling these two fields is enough for the header/footer to pick them up. No resolver change. |
| Image upload and storage | Exists. | `uploadAdvisorMedia` in `server/user-methods.js` L159 (GridFS bucket `uploadfs`, kinds `photo`, `companyLogo`, `email`). Email-safe formats and limits: `imports/utils/emailImageFormats.js` (JPG, PNG, GIF; 5 MB; WebP/AVIF converted; SVG not email-safe). UI: `imports/ui/AdvisorConfigManager.jsx` (logo accepts png/jpg/svg, photo `image/*`, 5 MB). |
| Website brand lookup | **Partly exists (staging only).** | `server/brand-lookup.js` (`runAdvisorBrandLookup`, runs from `advisorConfig.ensureExists` at signup, Undo/Redo/`resetField`), `imports/utils/brandSiteParse.js` (`extractLogoUrl`: og:image, apple-touch-icon, `<img alt=logo>`), `imports/utils/brandKit.js` (sources `auto-site`, banner copy "We set up your brand from … Change anytime"). It stores a hot-linked `brandLogoUrl`, colours, fonts and a site name. It does **not** copy a logo into `companyLogoUpload`, has no headshot, and does not run on switch. |
| SSRF-hardened fetch | Exists, separate. | `imports/features/social-csv-upload/server/imageCheck.js` (#880): http/https only, default ports, private/loopback/link-local blocked, DNS pinned, 3 redirects max, 5 s timeout, 8 MB cap. `brand-lookup.js` `fetchText`/`fetchImageBuffer` do **not** have these checks. The new fetch must use the hardened one. |
| Website URL source | Exists, three different orders. | #1106 order (use this): `config.wordpressSetup.siteUrl`, then `config.websiteAddress`, then `profile.websiteAddress`. `resolveAdvisorSiteUrl` (`imports/utils/advisorSiteUrl.js`) puts `config.websiteAddress` first. `resolveBrandLookupSite` uses `config.websiteAddress` then the login email's domain. |
| Lists | Exists, no default flag on the list. | `ses.createList` (`server/ses-methods.js` L1507) inserts into `sesLists` (shared with appsforadvisors) with no default field. Created from `imports/ui/EmailCampaigns/SESLists.jsx` L106 and four places in `SESContacts.jsx` (L476, L655, L712, L872). |
| "Default list" | Exists as a setting, no UI on the Lists tab. | `MailChimpSettings.defaultSesListIds` (array) via `ses.addDefaultList` / `ses.removeDefaultList` / `ses.getDefaultListIds` (`server/ses-methods.js` L1460–1505), UI `SESDefaultListsSetup.jsx`. Consumers: `ContentLibrary.jsx` L2127–2174 and `AdminPostDistributionDialog.jsx` L212 pre-select them when sending; multi-advisor send falls back to `all_subscribers` when empty. A separate single `AdvisorPreferences.defaultSesListId` exists only in the Add-user setup wizard (`advisor-setup-methods.js`) and has no consumer found. Do not use it. |
| Logo / headshot found on the website | **Must build.** | Fetch the page, pick an image, validate (format, size, dimensions), copy it into `uploadfs`, write the field only if blank. Headshot finder is net-new and best effort. |
| Trigger on switch | **Must build.** | Hook after `mailchimp.setProvider` succeeds with `'ses'`, plus a first-open check in `SESSettings` for advisors who start on FTT Mail. |
| Badges, banner, Reset, Undo, review or suggest UI | **Must build.** | New components under `imports/ui/EmailCampaigns/`. Reuse the `brandKit` banner pattern and `BrandPreviewPanel` badge styling. |
| First list General + default | **Must build.** | `ses.createList` option, dialog prefill and tick, "Make default" row action on the Lists tab. |

## 3. Screens and states (what the mocks show)

All three directions share these screens. Names in the left column are mock views.

| Screen | What it shows | States covered |
|---|---|---|
| Switch dialog | Existing "Switch to FTT Mail?" copy plus one new sentence about filling the sender profile. | Open, Cancel, Switch. |
| Sender profile (FTT Mail → Settings) | Company name, From Name, Website ("where we look"), Logo, Headshot, with an email preview beside it. | Loading (images only), found everything, no logo, no headshot, too small, wrong format, site unreachable, no website on file, already set, websites differ (picker), no live site (fallback). |
| Lists tab | Table with the virtual All subscribers row, Default chip and Make/Remove default. Create list dialog. | No lists yet, already has lists, first-list dialog, created. |
| Email preview | Sample email with the header logo, footer headshot, From line and company. | Filled, empty box where nothing is set, applied vs not applied (B and C). |
| Upload dialog (logo and headshot) | Manual add. | OK, too small, wrong format. |

Desktop vs mobile: desktop is two columns (form left, sticky preview right, label / value / badge columns per row). At 390 px everything stacks: label, value, then the badge and Reset on one wrapping line; the preview moves below the form; buttons are at least 44 px tall. No horizontal scroll in either.

### Directions

- **A. Fill, then tell (recommended).** Values are written on switch. One banner: "We filled in your sender profile from example-advisor.ca and your profile. Check it, and change anything, anytime." with Undo and ×. Each filled field has a badge ("From your website", "From your profile"), edit in place turns it into "Edited by you" with "Reset to the original", Undo clears only values the fill wrote and left unedited, "Fill again" brings them back.
- **B. One-time review step.** The same lookup, but results sit in a "Review your sender profile" card. Nothing is written to the advisor's settings until "Looks good, use these" (or "Skip"). After that the page looks like A without the banner.
- **C. Suggest, advisor accepts.** Each value is a suggestion with Use this / Not this, plus "Use all suggestions". Dismissed suggestions can be shown again. The first-list dialog suggests General and a default instead of pre-filling.

## 4. Copy

Every string marked *(new)* is proposed placeholder copy for Alex to confirm. None of it is compliance or legal wording. Strings without a mark already exist in the app.

| Where | Copy |
|---|---|
| Switch dialog, extra sentence *(new)* | We'll also fill in your sender profile from your website and profile. You can change all of it afterwards. |
| A banner, filled *(new)* | We filled in your sender profile from {host} and your profile. Check it, and change anything, anytime. |
| A banner, partial *(new)* | We filled in what we could from {host} and your profile. Add the rest below, and change anything, anytime. |
| A banner, already set *(new)* | We filled in the blanks and left what you'd already set alone. Change anything, anytime. |
| A banner, unreachable *(new)* | We couldn't read {host}. We filled in your name and company; add your logo and headshot below. |
| A banner, no website *(new)* | We filled in your name and company. Add your website and we'll look for your logo and headshot. |
| A banner, undone *(new)* | Auto-fill undone. Your sender profile is back to how it was. |
| Badges *(new)* | From your website · From your profile · Edited by you · Yours · left as is · Suggestion (C) |
| Reset *(new)* | Reset to "{original}" (text) · Reset to the one from your website (image) |
| Loading *(new)* | Looking for your {logo or headshot} on {host}… You can keep going, we'll fill it in when we find it. |
| Not found *(new)* | We couldn't find a {logo or headshot} on {host}. |
| Too small *(new, numbers are placeholders)* | We found a {logo or headshot} on {host} but it's too small ({w × h} px). We need at least {100 × 32 or 150 × 150} px. |
| SVG *(new)* | The {logo or headshot} on your website is an SVG. Outlook can't show SVG images in email. Upload a PNG or JPG version. |
| Unreachable *(new)* | We couldn't reach {host} just now. |
| No website *(new)* | Add your website above and we'll look for your {logo or headshot}. |
| Website picker *(new)* | Looked on {host} ({source label}) · Use a different website · Look again · Only fills a logo or headshot you haven't set. Anything you've added stays. |
| B card *(new)* | Review your sender profile · We found these from {host}. Nothing goes into your emails until you confirm. Edit anything first. · Looks good, use these · Skip, I'll fill these in myself |
| C banner *(new)* | We found {n} suggestions for your sender profile. Nothing is used until you accept it. |
| Create list dialog *(new)* | Name pre-filled "General" · Use as my default list · A default list is pre-selected when you send a campaign. Change it anytime from the lists table. |
| Lists table *(new)* | Default chip · Make default · Remove default |
| Upload wrong format (existing) | Outlook cannot display this image format. Use JPG, PNG, or GIF (AVIF/WebP are converted automatically when your browser can read them). (`EMAIL_IMAGE_UNSAFE_REJECT_MESSAGE`) |

The source labels for the picker are: your live website, the website in your settings, the website in your profile.

## 5. Fill rules (all directions)

1. **Blank only.** A field is blank when it is missing or only whitespace. Non-blank is never overwritten, including `companyLogoUpload` set by an admin and an email-only `emailHeaderSimpleImageUrl`.
2. **Company name** ← `profile.companyName`, else existing `AdvisorConfigs.companyName`. Not the site name that #724 may have found. Written to `AdvisorConfigs.companyName`.
3. **From Name** ← `formatAdvisorDisplayName(user)` (same as `AdvisorConfigs.name`). Never an email address (that helper already refuses one as a name). Written to `AdvisorPreferences.fromName` via the same rules as `ses.updateFromSettings`.
4. **Website** ← `resolveFttMailSiteUrl(config, user)`, a new shared helper: `config.wordpressSetup.siteUrl` → `config.websiteAddress` → `profile.websiteAddress`. No email-domain fallback. Normalise with `normalizeAdvisorSiteUrl`. Do not change `resolveAdvisorSiteUrl` or publish URL logic. If no website, the images stay blank with the "no website" state. The inline website field, if used, writes `AdvisorConfigs.websiteAddress` only, never `wordpressSetup.siteUrl` (which is the publish URL, see #1106).
5. **Logo** ← best logo candidate from the home page (reuse `extractLogoUrl`, then `<img>` in header/nav with logo-like alt or file name). Reject favicons, tracking pixels, anything under the minimum, anything over 5 MB, SVG and ICO. WebP/AVIF are converted to PNG. Copy the bytes into `uploadfs` as kind `companyLogo`, write `companyLogoUpload` only if blank.
6. **Headshot** ← best effort. In order: schema.org `Person.image` in JSON-LD, then an `<img>` whose alt or file name matches headshot, portrait, photo of, or the advisor's name, on the home page or one About/Team page link. Only fill on a confident match; otherwise "not found". Minimum 150 × 150 px. Copy into `uploadfs` as kind `photo`, write `photoUpload` only if blank. We make no accuracy promise; see risks.
7. **Fetch limits.** Use the `imageCheck.js` style hardening for every request (public IPs only, 5 s per request, 20 s overall like `BRAND_LOOKUP_TIMEOUT_MS`, 1.5 MB HTML, 5 MB image, 3 redirects). No JavaScript rendering, so JS-only sites will report "not found".
8. **Idempotent and single-flight.** One run per advisor at a time (same `inFlight` idea as brand lookup). A second switch does not repeat a completed run unless the advisor asks ("Try again", "Look again").
9. **Failure is quiet.** Any failure leaves the field blank with a per-field reason. No error toast and no blocked switch. The text fields never wait on the network.
10. **First list.** `ses.createList` gets an optional `makeDefault` flag. The client sets it only when the advisor has zero lists and the box is ticked. The server re-checks that the advisor's `sesLists` count is zero before honouring it, then calls the same logic as `ses.addDefaultList` (`$addToSet` into `MailChimpSettings.defaultSesListIds`). The "General" name is a client pre-fill, not forced. If an advisor already has a list called General, there is no pre-fill. Later lists are never default. Existing advisors with lists are untouched. A Make/Remove default row action calls `ses.addDefaultList` / `ses.removeDefaultList`.

## 6. Data model changes

Additive only, because these collections are shared with appsforadvisors.

`AdvisorPreferences.fttMailAutofill` (new subdocument, per advisor):

```
{
  status: 'pending' | 'done' | 'partial' | 'failed',
  at: Date, trigger: 'switch' | 'first-open' | 'retry',
  siteUrl: String, siteSource: 'wordpressSetup.siteUrl' | 'config.websiteAddress' | 'profile.websiteAddress' | '',
  fields: {
    companyName: { state: 'filled' | 'kept' | 'empty', source: 'profile', original: String },
    fromName:    { state: ..., source: 'profile', original: String },
    logo:        { state: 'filled' | 'kept' | 'notFound' | 'tooSmall' | 'badFormat' | 'unreachable' | 'noSite',
                   source: 'website', sourceUrl: String, original: String /* stored path */, width: Number, height: Number },
    headshot:    { same as logo },
    defaultList: { state: 'set' | 'declined' | 'none', listId: String }
  },
  bannerDismissed: Boolean,
  confirmedAt: Date          // B only
  // B and C only: staged values live in fields.*.suggested and are not written to the real fields until accepted
}
```

- "Edited by you" is derived (current value ≠ `original`), not stored. Reset writes `original` back. Undo (A) blanks only fields whose current value still equals `original`.
- `AdvisorConfigs`: no new keys. Writes `companyName`, `companyLogoUpload`, `photoUpload`, and `websiteAddress` (only from the website field).
- `AdvisorPreferences`: `fromName` plus the subdocument above. Check the `advisorPreferences` update whitelist in `imports/collections/advisor_preferences.js` before relying on a client write; do these writes from server methods.
- `MailChimpSettings.defaultSesListIds`: existing, written by the existing logic.
- `sesLists`: no new fields.
- New server methods: `fttMailAutofill.run(advisorId, { trigger })`, `fttMailAutofill.undo`, `fttMailAutofill.redo`, `fttMailAutofill.resetField(field)`, `fttMailAutofill.setWebsite(url)` (A), plus `fttMailAutofill.apply` (B) and `fttMailAutofill.accept(field)` / `acceptAll` / `dismiss(field)` (C). Owner-or-admin only, like `advisorBrand.*`.
- Collections or methods in appsforadvisors that read `sesLists` or `advisorPreferences` must keep working; nothing is removed or renamed.

## 7. In scope and out of scope

**In scope:** the trigger on switch and first open; website helper in the #1106 order; company name, From Name, logo, headshot fill; provenance, badges, Reset, Undo; manual upload on every image row; the sender-profile preview; first-list General default and Make/Remove default; the states in section 3; tests (blank-only rule, website order, SSRF refusal, format and size checks, idempotence, first-list rule); mobile layout.

**Out of scope:**
- Changing any existing value, existing campaigns, or existing lists. (Issue non-goal.)
- Creating the sending address or verifying a domain (`ses.ensureDomainReady`). The "Setup Default Email Address" button stays. Open question below.
- Importing Mailchimp contacts.
- Changing `resolveAdvisorSiteUrl`, publish URLs, white-label URLs, or the #724 brand colours and fonts.
- Colours, fonts, tagline, phone, address or disclaimer fill.
- Any new compliance, legal or unsubscribe wording. Header and footer text stays the existing template.
- Scraping beyond the home page plus one About/Team link; JavaScript-rendered pages; social profile photos.
- Sending any email.

## 8. Defaults chosen and open questions

| Question | Default in the mock | Needs Alex |
|---|---|---|
| Which website | #1106 order; no login-email fallback | Confirm no email-domain fallback (#724 has one). |
| Overwrite | Never | no |
| Minimum sizes | Logo 100 × 32 px, headshot 150 × 150 px, 5 MB | Confirm the numbers. |
| SVG logo | Skipped with a message | Rasterising SVG is possible later. |
| Headshot confidence | Only confident matches | Accept that many sites will say "not found". |
| Trigger | Switch, plus first open for advisors who start on FTT Mail | Confirm the second trigger. |
| Re-run | Only on "Try again" / "Look again" / "Fill again" | no |
| First list | Pre-filled General, ticked default, first list only | Should General be auto-created on switch instead? Default: no (avoids an empty list). |
| Name edited on the first list | Still becomes the default if ticked | no |
| Default meaning | Existing `defaultSesListIds` (pre-selected on send) | Confirm that is what "default" means in the issue. |
| Create the sending address too? | No, button stays | Should name + company filling auto-run `ses.ensureDomainReady`? |
| Wrong headshot risk | A shows it in the live preview and offers Reset; B/C add a gate | Pick A if speed matters, B if a wrong photo in an email is the bigger worry. |

## 9. Estimate (agent time)

Cloud agent build, then FC Tester, then the fix loop. Real agent time, not human days. These are estimates from reading the code, not measurements.

| Direction | Cloud agent build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| **A. Fill, then tell** | 4–6 h | 1–1.5 h | 1–1.5 h | **6–9 h** |
| **B. One-time review step** | 5–7.5 h | 1–1.5 h | 1.5–2 h | **7.5–11 h** |
| **C. Suggest, advisor accepts** | 5.5–8 h | 1.5–2 h | 1.5–2 h | **8.5–12 h** |

Phasing option (any direction): ship the text fields, the website helper, provenance and the General default list first with no network fetch (about 2.5–4 h in total for A), then the image fetch and headshot finder (about 4–5 h in total). Phase 1 already fills the From Name and company and removes the "set your name and company" warning for most advisors.

What drives the range: the headshot finder (the least predictable part), the SSRF-safe fetch and image conversion with their tests, and the five `ses.createList` call sites.

## 10. Risks

- **Wrong headshot.** A heuristic can pick the wrong person or a stock photo. A shows it next to a live preview with one-click Reset; B and C add a gate at the cost of the manual work the issue wants gone. Hit rate is unmeasured.
- **SSRF and abuse.** The website field is advisor-controlled and an admin can set it too. The fetch must refuse private addresses and cap size and time.
- **Shared collections.** `sesLists`, `advisorPreferences` and `advisorConfigs` are shared with appsforadvisors. Additive fields only.
- **#724 overlap.** It may already have saved a site name as `companyName` before an advisor reaches FTT Mail; the fill rule then treats it as already set. Decide whether the profile company should win in that case (default: no, never overwrite).
- **Two orders of website.** Anyone who later calls `resolveAdvisorSiteUrl` for this will get a different site than #1106. Use the shared helper only.
- **JavaScript-only sites** report "not found" because nothing renders.
- **Release.** `risk:high`, path floor `imports/ui/EmailCampaigns/**`: Alex merges, PR by ftt-dev-bot, staging first, FC Tester before promote.

## 11. Verified vs assumed

**Verified (read in code on staging `e351453`):** every file, method and field named in section 2; that `origin/main` lacks #724 (`server/brand-lookup.js`, `brandKit.js`); that `emailHeaderResolve.js` reads `companyLogoUpload` / `photoUpload`; that `ses.createList` has no default option; that default lists are `defaultSesListIds`.

**Assumed (not run, not measured):** the behaviour of the live site; how many advisor websites expose a usable logo or headshot; that WebP conversion can reuse the existing email-PNG optimiser or the client-side path; that `advisorPreferences` accepts the new subdocument from a server method; the size minimums; all estimates.
