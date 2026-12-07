# #601 FC website: build contract (v1 = FC MCP server; the integrated builder is phase 2)

**Status: re-scoped by Alex on Dec 7 2026 at 2:34 PM PT** (relayed by Chief of Staff). His words: "Yes, rescope as MCP first. Integrated website builder afterwards." **v1 is an FC MCP server.** Advisors build their site with their own AI assistant, connect it to FC through the MCP, and the MCP uploads the site to FTT hosting on FC's Cloudways servers in Canada. The in-FC builder (Direction C) is **phase 2** and kept below unchanged as its contract. Alex's reasons: an in-FC builder covers too much, advisors already build with their own AI, and the pilot advisor prefers this. This matches implementation route A (Question 1 of the open questions for marketing, Alex Dec 7 2:01 / 2:03 PM PT). **Not agent-ready. No build yet.**

**Mocks (v1, only what advisors and admins see inside FC):** [Connect your AI](v1-connect.html) · [Website (advisor)](v1-website.html) · [Admin › Websites](v1-admin.html) · [Reviewer page (email link)](v1-review.html) · [Contact form (visitor, on the advisor's site)](v1-contact-form.html) · [Compliance mode (admin-only)](compliance-mode.html). Add `?s=<scene>`; open at 390 px wide for the phone layout. **Phase 2 — not in v1:** [C. builder chat](c-chat.html).

**Problem in one sentence:** advisors already build sites with their own AI, but those sites have no FC compliance check, no FTT hosting, no approval trail and no safe restore.

## V1. What v1 is
- A remote **FC MCP server** (one URL, e.g. `https://mcp.fc.example.net/mcp`, Streamable HTTP) that any MCP-capable AI assistant can connect to. FC never names a specific assistant or website platform on screen.
- The advisor's AI writes the site (static HTML, CSS, JS, images, fonts). **Static sites only; uploads can't include server code** (decided 3:35 PM, V6b). FC **stores, checks, previews, gets approval for, publishes, restores and reports** on it. FC does not generate or edit site content in v1.
- Inside FC, advisors get two pages (**Connect your AI**, **Website**); admins get **Admin › Websites** plus the existing admin-only compliance-mode controls; compliance reviewers get the **Reviewer page** from the approval email.

## V2. MCP tools (v1)
Every call is scoped to the one advisor behind the connection and written to an append-only audit log (who, tool, site, version, result).

| Tool | What it does | Notes / gates |
|---|---|---|
| `whoami` | Advisor display name, their sites, compliance mode (read-only), limits | Confirms the connection works |
| `list_sites` | Sites for this advisor with hosting type, live and preview versions | Hosting type drives Restore (V7) |
| `get_site_status` | Live version, preview version, last publish time, publish job (in progress / done / failed), approval state, latest checks, mobile PageSpeed | Same data as the Website page |
| `get_brand_kit` | Name, logo, colours, contact details from the FC account | Read-only; proposal tied to b1 (slim), see V10 |
| `put_files` | Add or replace text files (HTML, CSS, JS, SVG) in a draft, batched, up to ~2 MB per call | For chat assistants without a shell |
| `create_upload` / `finalize_upload` | One-time upload URL (15 min, single use, bound to advisor + site) for a zip bundle, then finalize | For agents that can PUT a file |
| `upload_site_bundle` result | Each finalized draft becomes a new **preview version** (immutable, content-hashed) | Validation: static allowlist, size caps, no path traversal, `index.html` present. Server files or off-FC forms still make a normal preview version: `status: ok` with `warnings: ["forms_need_attention"]` and the publish blocker (V6c, 4:04 PM) |
| `run_checks` | FC checker (#964 rules) on every page plus the launch gates (V6) | Returns per-page results with the smallest change, so the AI can fix |
| `get_preview` | Owner-only preview link (opens only for the signed-in advisor in FC) plus 1280 and 390 screenshots as images for the AI | Q4: no shareable links |
| `keyword_research` | Keyword lookups for the build: Canada, province, city | **Capped (c14):** max 3 calls per build, 1 refresh a month, results cached 30 days, admin override with a reason, spend logged per advisor |
| `request_approval` | Sends what needs approval to the route set by the admin-set compliance mode | Email: reviewer page with POST buttons; External: Red Oak attestation; Off: none (Q2) |
| `publish` | Asks to put a preview version live | Blocked until gates pass and approvals are recorded. **Decided (Alex, Dec 7 3:05 PM PT):** the AI can only *request* a publish; the advisor confirms with a button on FC's confirm page, which shows the preview and the check results together. The AI can't acknowledge warnings for the advisor |
| `get_publish_status` | Job progress, Live updated check, failure reason | Q5 must-have |
| `list_versions` | The site's upload/preview versions and which ones were published (history only; **not** a restore source, 4:24 PM) | Read-only |
| `list_restore_points` | **Replaces `list_backups` (4:24 PM).** Static sites: the last 10 **publish snapshots** (newest first, each with time, version and summary), then **daily backups** (2 weeks), each labelled `publish_snapshot` or `daily_backup`. WordPress sites: daily backups and backups before changes (Q35) | Read-only; from FC's record of hosting backups (V7) |
| `restore` | One unified Restore (V7) on hosting backups (4:24 PM): `restore(site, target)` with a restore point id, a published version or a time. FC picks the source (publish snapshot within the last 10 publishes, otherwise the nearest daily backup) and returns `confirm_required`, or `no_restore_point`. `get_restore_status` returns `restoring` / `restored` (source, undo until) / `restore_failed` (live unchanged, support alerted) | **Decided (3:05 PM):** a request only; the advisor confirms on FC's restore confirm page (a snapshot shows the preview of that published version + its re-run checks; a daily backup shows its details) |
| `create_contact_form` | **Decided main path (Alex, Dec 7 2:54 PM PT).** Creates the site's FC contact form and returns its endpoint plus ready markup (name, email, phone, message, unticked newsletter box) with Turnstile and the honeypot already in | Wired to FC from the start; recipients = advisor + the FTT marketing backup inbox (set in config); see V6a |
| `get_form_settings` | The site's forms, their endpoints and recipients, plus the FC signup markup | Read-only (c15) |
| `replace_with_fc_forms` | **New (3:43 PM); keeps the look (3:53 PM).** After the advisor's yes: keeps each form's own markup and CSS, creates the FC form record (contact or signup), rewires the form's action and adds the small FC submit script (#617 pattern), adds the honeypot, Turnstile and an unticked consent box styled with the form's own classes; falls back to FC markup in the site's own styles only for forms it can't map; removes approved server files, saves a new normal preview version and re-runs checks; the offer stays open on every upload with the `forms_need_attention` warning (4:04 PM) | Only item ids from a `forms_need_attention` warning; partial approvals allowed; returns per-form `mode` (`rewired` or `rebuilt`), the field map and anything dropped (V6c) |
| `request_ftt_hosting` | **New (3:43 PM); on request only (4:04 PM).** Asks FTT to contact the advisor about hosting that supports server code. Called only when the advisor asks for it, never on a plain no | Creates one admin alert only (V6c) |

**Not exposed to the AI:** changing compliance mode (admin-only), approving or attesting anything, acknowledging compliance warnings, creating or seeing tokens, DNS changes without the advisor's go-ahead in FC, any other advisor's data.

## V3. Per-advisor auth
- **OAuth 2.1 (authorization code + PKCE)** for assistants that support connector sign-in: the advisor signs in to FC and approves a consent screen (mock `v1-connect.html?s=consent`). Access and refresh tokens are scoped to that one advisor.
- **Connector token** for assistants that ask for a token: random 32 bytes, shown once, stored as a SHA-256 hash only (same pattern as `imports/utils/emailActionTokens.js:23-27`, `hashActionToken`), shown masked afterwards (`fcmcp_••••5GaE`), 90-day expiry, revocable.
- **Revocation:** the advisor revokes any connection on Connect your AI; an admin can revoke all of an advisor's connections in Admin › Websites with a reason. Revocation takes effect on the next call.
- **Admin Log in as limits:** in a Log in as session the admin can view and revoke the advisor's connections and use the Website page (publish confirm, Restore), all recorded as "Pat Reviewer (admin, via Log in as Jane Advisor)". The admin **can't** approve the OAuth consent, create a connector token or see a token value. Log in as stays admin-only (Dec 7, 10:05 AM PT).
- **Tests:** a token for advisor A gets 404 on every tool for advisor B's sites; revoked and expired tokens are rejected; Log in as can't create tokens or approve consent; every tool call lands in the audit log.

## V4. Upload → preview → approval → publish
1. The AI uploads files (`put_files` or a bundle); FC validates them and saves **preview version vN** (immutable, content hash).
2. FC runs the checker and launch gates on vN automatically; the AI and the Website page see the same results.
3. Preview: **owner-only, per the Q4 rule** (shared preview app on a separate origin, noindex header and meta, cross-advisor 404, no shareable links). The AI gets screenshots, not a link it can share.
4. Approval: routed by the **admin-set compliance mode** (Q2): testimonials (marked with `data-fc-testimonial` by the AI; untagged testimonial-like text is flagged) go to the reviewer page (Email) or need a recorded Red Oak attestation (External); they stay hidden on live until approved, bound to vN; any edit voids the approval. The reviewer page follows the email-link rule: opening it changes nothing, Approve / Request changes are POST buttons (`EmailCampaignApprovalLanding.jsx` pattern).
5. Publish: gates pass + approvals recorded + the advisor presses **Publish** on FC's confirm page (decided 3:05 PM PT; the page shows vN's preview and its check results side by side, plus warnings to acknowledge) → deploy vN to FTT hosting → cache purge → Live updated check (Q5).

## V5. Hosting
- **FTT hosting on FC's Cloudways servers in Canada.** The site goes onto a Canadian-region server with room (40 sites per server, Alex Dec 6). Main already has the pieces, read-only: Canadian region list `server/website-publisher/wp-connect/constants.js:64-66` (`DEFAULT_CANADIAN_REGIONS`), region check that fails closed on unknown regions `server/website-publisher/wp-connect/cloudways-v2.js:108-110, 266`, and SFTP chunked upload + unzip `imports/api/cloudwaysApi.js:639` (`cloudways.appendFileChunk`) and `:670` (`cloudways.unzipZipFile`). Those methods are admin-locked (`assertCloudwaysAdmin`, `cloudwaysApi.js:67-71`, tests `tests/cloudways-lockdown.test.js`); the MCP publish job must call server-side code under the same lock, never expose those methods to advisors or the AI.
- Previews don't use advisor slots (Q4 shared preview app).
- **The pilot advisor's site** (non-WordPress, on their own PHP server; the advisor makes major edits themselves; Alex Dec 7 1:58 PM PT) is the v1 self-edit pilot. **v1 hosts static sites only (decided 3:35 PM, V6b)**, so its PHP pieces become FC equivalents when it moves to FTT hosting: the FC contact form (`create_contact_form`) and the FC signup. It **passes the form check as-is**: no contact form, only a mailto link, a scheduling link and a script-submitted subscribe form that already posts to FC (V6a). Until it moves, FC can check it but can't publish or restore it.
- **Sites that need PHP or other server code** go to FTT's existing WordPress hosting, not v1 (decided 3:35 PM).

## V6. Launch gates (publish is blocked until all pass)
| Gate | Rule | Source |
|---|---|---|
| Compliance checker | #964 rules on every page; blocking rules block, warnings need the advisor's acknowledgement (Q1) | Q1 |
| Testimonial approval | Per Q2, routed by the admin-set compliance mode | Q2 |
| **No FC branding** | No FC branding, "Powered by FC" or visible link to the FC domain anywhere, **embeds included** (calculators, widgets, iframes); embeds show the advisor's branding. FC Tester inspects rendered frames at 1280 and 390 | c13 (resolved, widened) |
| **Every form posts through FC** | Every form must post to FC's endpoint so the lead reaches the advisor (and the FTT marketing backup inbox, set in config). Forms from `create_contact_form` and script-submitted forms that already post to FC pass. **Any other form adds the `forms_need_attention` warning to the normal preview, and FC offers to replace it** (V6c). Work continues; only publish waits until it's replaced or removed | c15 (resolved); contact forms a v1 must (2:51 PM); forms through FC (3:08 PM); ask-to-replace (3:43 PM); only publish waits (4:04 PM) |
| **Mobile PageSpeed** | Mobile score **under 70 fails** the launch check (checklist bar, not the script's 50). Run with the same Lighthouse engine against the owner-only preview (public PageSpeed can't reach it), re-checked on live after publish | PageSpeed (resolved, 1:53 PM) |
| **Lookup caps** | `keyword_research` enforces max 3 calls per build, 1 refresh a month, 30-day cache | c14 (resolved, 1:52 PM) |
| **Static only, no server code** | Static allowlist only. PHP, CGI, Python, Ruby, Perl, ASP, JSP, shell, `.htaccess`, server config and executable bits update the preview with the `forms_need_attention` warning (never executed, in preview or live) and block only publish until they're replaced or removed (V6c). Server code is never published; the publish job re-checks (V6b) | Static only (3:35 PM); ask-to-replace (3:43 PM); only publish waits (4:04 PM) |

## V6a. Contact forms (v1 must-have; Alex, Dec 7 2026, 2:51 PM PT)
Alex: "a lot of our sites have contact forms so being able to handle contact forms is a must." **Main path decided (2:54 PM PT, "Yes"):** the MCP's `create_contact_form` tool. **Every form must post through FC (decided 3:08 PM PT). Off-FC forms are replaced only with the advisor's OK (ask-to-replace, 3:43 PM, V6c).**

**What main has today (read-only, verified on `main`):** FC's only public form endpoint is `/api/ses/forms/submit` (`server/api/ses-form-handler.js:239`). It handles **subscribe forms only**. It saves an FTT Mail contact, sends a double opt-in (`sendDoi`, `:172-174`) and sends "New subscriber" alerts through Elastic Email to the form's `notifyEmails` (`:175-204`). It has no message field, so it isn't a contact form. **Most of the plumbing is reused** by adding a `contact` form type to the same SES forms pipeline, not by building a second endpoint:

| Existing piece (reused as is) | Where on main |
|---|---|
| Turnstile and reCAPTCHA verification | `verifyTurnstileToken` `imports/api/helpers/ses_public_subscribe.js:563`, `verifyRecaptchaToken` `:579`; wired in `ses-form-handler.js:214-215, 226-227` |
| Honeypot | `DEFAULT_HONEYPOT_FIELDS` `ses_public_subscribe.js:12`, `honeypotFilled` `:95-103` (form-level extra field name supported) |
| Rate limits per IP and per form (per form = per site, one contact form per site) | `consumeFormRateLimit` `imports/api/helpers/ses_form_rate_limit.js:16-32` (defaults 30 per IP and 10 per email per minute, `:1-3`, settings overrides `ses-form-handler.js:205-213`) |
| Origin allowlist + CORS | `isOriginAllowed` / `resolveCorsOrigin` `ses_public_subscribe.js:330-344`; preflight `server/api/api-preflight.js:10-35` (`writeLegacyApiPreflight`, `SES_FORM_SUBMIT_PREFLIGHT_PREFIX`) |
| `notifyEmails` sanitizing | `sanitizeNotifyEmails` `ses_public_subscribe.js:163`, strict at `:458-459` |
| Elastic Email notify sending | `notificationService.sendEmailViaElasticEmail` loop, `ses-form-handler.js:195-202` (From name "FTT Mail") |
| Blocked-signup stats (spam / origin / rate counters per form) | `recordBlockedSignup` `ses-form-handler.js:70-73`, used at `:106, :223` |
| Embed and hosted markup with Turnstile + honeypot | `buildFormEmbedFragment` `server/api/ses-form-markup.js:323`, `buildUnstyledFormEmbedFragment` `:410`, `buildHostedFormPage` `:481`; honeypot name `:254-255`; Turnstile submit JS `:258-272` |
| Uniform success body (bots don't learn they were caught) | `uniformSuccessBody` `ses_public_subscribe.js:393` |

**New parts (sized in V11):**
1. **Message + phone fields:** a `contact` form type with name, email (required), phone (optional) and message (required, length-capped). Each submission is stored per site for the advisor's view. **Every log line names the advisor and site** (e.g. `[contact-form] advisor=<id> site=<siteId> form=<formId> result=sent|spam|rate_limited|error`) and never logs the visitor's email or message.
2. **Contact alert email template:** HTML + text, "New message from your website (example-advisor.ca)", Reply-To the visitor, sent through Elastic Email to the advisor's `notifyEmails` **and the FTT marketing backup inbox (set in config)** (c15). If the backup address is unset, the advisor still gets it and an admin alert is raised. The email is advisor-facing, so FTT/FC branding is OK there.
3. **No list add without consent:** a contact submission never creates an FTT Mail contact or sends a double opt-in unless the visitor ticks the newsletter box. The box is unticked by default, and its wording is PLACEHOLDER. When ticked, the existing subscribe path runs (consent record + double opt-in).
4. **MCP `create_contact_form` tool (decided main path):** while building, the advisor's AI calls it. FC creates the site's contact form (allowed origins = the site's domains, recipients = advisor + backup inbox) and returns the endpoint plus ready markup with Turnstile, the honeypot and the unticked consent box, built from the existing markup builders. The form is wired to FC from the start. Mock: `v1-website.html?s=create-form`.
5. **Every form posts through FC (decided, Alex Dec 7 2026, 3:08 PM PT).** Every form must post through FC so the lead can be passed to the advisor. On each upload, FC lists every form in the bundle (HTML `form` elements and known script-submitted form markup). A form passes if it came from `create_contact_form` or already posts to FC's endpoint (e.g. the existing script-submitted subscribe forms). **Any other form** (outside form services, Netlify-style form attributes, `mailto:` actions, forms posting to the advisor's own server) **adds the `forms_need_attention` warning to the normal preview and blocks only publish**, and FC offers to replace it with an FC form (V6c: ask-to-replace 3:43 PM; only publish waits 4:04 PM). FC never swaps a form without the advisor's yes, and never publishes an off-FC form.
   - Mocks: `v1-website.html?s=forms-check` (made with the tool; already posting to FC). The ask-to-replace flow is in V6c.
6. **Advisor view:** "Form messages + settings" on the Website page (`?s=forms`): recent submissions, where each went, spam and rate-limit counts, recipients (the backup copy is shown as always on and isn't editable).

**Visitor-facing states (no FC branding; advisor's branding only):** form, newsletter box ticked, sent, invalid email, error, spam-blocked (Turnstile failed; a honeypot hit gets the uniform success body and is counted, not sent), rate-limited (429). Mock: `v1-contact-form.html`. The Cloudflare Turnstile widget is a third-party check, not FC branding.

**FC Tester:** a test submission on the staging site arrives at the advisor's test address and the staging backup-inbox value; a honeypot hit and a failed Turnstile token send nothing; the rate limit returns 429; an unticked box adds no contact, a ticked box adds one with a double opt-in; log lines carry advisor and site; the visitor confirmation shows no FC branding at 1280 and 390.

**The pilot advisor's site passes the form check as-is:** it has no contact form, only a mailto link, a scheduling link and a script-submitted subscribe form that already posts to FC.

## V6b. Static sites only (decided, Alex Dec 7 2026, 3:35 PM PT)
v1 hosts **static sites only**, and uploads through the MCP **can't include server code**. A site that needs PHP or other server code belongs on **FTT's existing WordPress hosting** (outside the MCP); the advisor contacts FTT. Server-side pieces are replaced by FC equivalents: PHP contact forms → `create_contact_form` (V6a); PHP newsletter signup → the FC signup markup (the existing SES subscribe form embed, `buildFormEmbedFragment`, `server/api/ses-form-markup.js:323`, returned by `get_form_settings`).

**Allowlist (static assets; everything else is flagged):** `.html` `.htm` · `.css` · `.js` `.mjs` (run in the visitor's browser) · `.json` `.xml` `.txt` (data, `sitemap.xml`, `robots.txt`, `llms.txt`) · `.webmanifest` · images `.svg` `.png` `.jpg` `.jpeg` `.gif` `.webp` `.avif` `.ico` · fonts `.woff` `.woff2` `.ttf` `.otf` · documents `.pdf` · media `.mp4` `.webm` `.mp3` `.vtt`.

**Always flagged (listed in the `forms_need_attention` warning, V6c):**
- Server scripts: `.php` `.php3`–`.php8` `.phtml` `.phar` `.cgi` `.fcgi` `.py` `.rb` `.pl` `.pm` `.asp` `.aspx` `.ashx` `.jsp` `.jspx` `.sh` `.bash`, and binaries `.exe` `.dll` `.so` `.bin`.
- Server config: `.htaccess` `.htpasswd` `.user.ini` `php.ini` `web.config` `nginx.conf` `httpd.conf`, `.env` files, and anything under `cgi-bin/`.
- Any file with an **executable bit** set (from the zip's file mode), symlinks, and allowlisted files that contain server code (a `<?php` or `<%` opening tag inside `.html`, for example).

**Where it runs:** at upload (`put_files`, `finalize_upload`). Instead of rejecting (Alex, 3:43 PM), FC saves the upload as the **normal preview version** with the `forms_need_attention` warning (Alex, 4:04 PM), listing each flagged file and what it would become (FC contact form, FC signup, or dropped). Flagged files are never executed, in preview or live. Only publish waits; the advisor decides through their AI or on the Website page whenever they like (V6c). The live site is unchanged, and the publish job re-checks that no server code is deployed. The withdrawn `SERVER_CODE_NOT_ALLOWED` block error is replaced by V6c's texts.

## V6c. Forms need attention: a no doesn't block work, only publish waits (decided, Alex Dec 7 2026, 3:43 PM and 4:04 PM PT)
**3:43 PM:** Alex said don't hard-reject. The `SERVER_CODE_NOT_ALLOWED` and `FORM_NOT_ON_FC` block errors are withdrawn. **4:04 PM:** a no (or no answer) to replacement must not stop the advisor working. **The `needs_replacement` hold and the 30-day staged private preview are dropped.** Static-only hosting (V6b) and every form posting through FC (V6a) are **still decided**: such an upload updates the normal preview with a warning, and **only publish waits**.

**Trigger:** an upload contains a non-allowlisted or server-side file (V6b list) or a form that doesn't post to FC's endpoint (V6a).

**What FC does at upload:** it saves the upload as the **normal next preview version** (e.g. v7), like any other upload. The preview updates and stays owner-only (Q4), and the advisor and their AI keep iterating. Every later upload is checked again, so the warning stays until the items are gone.

**Where the warning appears (exactly three places, Alex Dec 7 2026, 4:08 PM PT):**
1. **Every MCP upload response:** `warnings: ["forms_need_attention"]` with the items. The AI tells the advisor in chat and offers the swap (`replace_with_fc_forms`).
2. **FC's Website page, in the pre-publish checklist:** a yellow **"Forms need attention"** item next to the compliance and PageSpeed checks. It lists the items, says server files never run in the preview or live, and has a one-click **Use FC forms** button that calls the same replace flow. It also has small "Choose which" (partial) and "Not now" links.
3. **The Publish button:** greyed out, with the same message as a tooltip and a line under it ("Publish waits: these forms need attention before publishing (3 forms, 2 server files).") until the forms are fixed.

**Nothing on the preview itself.** The preview must look like the real site: no banner, no overlay, no disabled-form note.
- **Server files are never served live, and never executed in the preview either.** They're stored inert (never run, served or listed publicly). The MCP response and the checklist item say so; the preview doesn't.
- In the preview, the flagged forms look exactly as on the real site. Preview submissions are never sent anywhere.
- All other checks run as normal. The version is `publishable: false` with the publish blocker `forms_need_attention`.
- The live site is unchanged.

**Status values:**
- **Upload, normal success:** `status: "ok"` plus `warnings: ["forms_need_attention"]`, a `formsNeedAttention` block and `publishBlockers: ["forms_need_attention"]`. It replaces the withdrawn `status: "needs_replacement"`.
- **Publish request:** `status: "publish_blocked"` with `reason: "forms_need_attention"`, the items and a clear message. Nothing else is blocked: `put_files`, `run_checks`, `get_preview`, `request_approval` and the rest work as usual.
- **After `replace_with_fc_forms`:** a new normal version. Its `warnings` and `publishBlockers` list only what's left, or are empty.

**MCP upload result** (`put_files` / `finalize_upload` / `run_checks`), a normal success:
```json
{
  "status": "ok",
  "site": "site_jane",
  "version": "v7",
  "preview": "updated",
  "warnings": ["forms_need_attention"],
  "formsNeedAttention": {
    "title": "These forms need attention before publishing",
    "items": [
      {"id": "i1", "kind": "server_file", "path": "contact.php", "found": "PHP contact-form mailer", "becomes": "fc_contact_form", "keepsMarkup": true},
      {"id": "i2", "kind": "server_file", "path": "subscribe.php", "found": "PHP newsletter signup", "becomes": "fc_signup", "keepsMarkup": true},
      {"id": "i3", "kind": "form", "page": "/book", "name": "Request a call", "postsTo": "https://forms.outside-service.example/f/abc123", "becomes": "fc_contact_form", "keepsMarkup": true},
      {"id": "i4", "kind": "server_file", "path": ".htaccess", "found": "server config (redirects)", "becomes": "dropped", "note": "FC sets redirects and security headers"},
      {"id": "i5", "kind": "server_file", "path": "cgi-bin/stats.cgi", "found": "CGI script, executable, no FC equivalent", "becomes": "dropped"}
    ],
    "serverFiles": "stored only; never executed or served, in preview or live",
    "replaceOffer": "replace_with_fc_forms"
  },
  "publishable": false,
  "publishBlockers": ["forms_need_attention"],
  "askAdvisor": "<question below>",
  "onYes": "replace_with_fc_forms",
  "onWantsOwnCode": "request_ftt_hosting",
  "message": "<AI-facing text below>"
}
```

**Publish request on that version** (`publish`):
```json
{
  "status": "publish_blocked",
  "site": "site_jane",
  "version": "v7",
  "reason": "forms_need_attention",
  "message": "Publish is waiting: these forms need attention before publishing: contact.php form, subscribe.php signup, \"Request a call\" on /book, .htaccess, cgi-bin/stats.cgi. With the advisor's OK, call replace_with_fc_forms(site, \"v7\", items), or upload a version without them, then request publish again. Everything else can keep changing in preview.",
  "items": [{"id": "i1", "what": "contact.php", "becomes": "fc_contact_form"}, "… i2–i5"]
}
```

**AI-facing text (`message`):** *"Uploaded. Preview v7 is updated, and you and the advisor can keep iterating as normal. Warning: These forms need attention before publishing. FC hosts static sites only, and every form must post through FC so leads reach the advisor, so only publish waits until these items are replaced or removed: the form that posts to contact.php, the signup that posts to subscribe.php, the "Request a call" form on /book (posts to an outside service), .htaccess and cgi-bin/stats.cgi. Server files are stored only: they never run or get served, in the preview or live. The preview itself shows no warning and looks like the real site; the advisor sees this warning on their Website page checklist ("Forms need attention", with a Use FC forms button) and under the greyed-out Publish button. Tell the advisor in chat and offer the swap. FC can fix them and keep the site's look: each form keeps its own HTML and CSS, and FC only rewires where it sends (to FC), adding the honeypot, Turnstile and an unticked newsletter box styled with the form's own classes. .htaccess and cgi-bin/stats.cgi would be removed (no FC equivalent). Ask the advisor the question in askAdvisor when it suits; it does not have to be now. If they say yes to all or some, call replace_with_fc_forms(site, version, items) with the approved item ids. If they say no or don't answer, keep working: the warning stays on each upload and only publish waits. If they want to keep their own server code or forms, mention FTT's WordPress hosting and call request_ftt_hosting(site, note) only if they ask for it."*

**Suggested advisor question (`askAdvisor`):** *"Your site has a few pieces FC can't host as they are: your contact form, your newsletter signup and the "Request a call" form. Is it OK to connect these to FC's pre-wired forms? They'll look exactly the same, with just a small spam check and an optional newsletter box added. Messages will still come straight to you. Two behind-the-scenes server files (.htaccess and cgi-bin/stats.cgi) aren't needed on FC and would be removed. You can keep working on your site either way. Only publishing waits until these are sorted."*

**On yes:** the AI calls **`replace_with_fc_forms(site, version, items)`**, a new MCP tool. **Replaced forms keep the advisor's look (decided, Alex Dec 7 2026, 3:53 PM PT).** This follows the pilot advisor's signup (#617 pattern, "Connect my own form"): their own form HTML and CSS stay exactly as they are, and a small script posts the fields as JSON to `/api/ses/forms/submit/<formId>` with Turnstile, the `website_url` honeypot and consent (the public subscribe API and its doc `docs/public-subscribe-api.md` on main).

**Default for each approved form (`mode: "rewired"`):**
1. **Keep** the existing form markup and styles: same elements, classes, ids, labels, placeholders, button text and stylesheet.
2. **Create** the FC form record: a contact form (the `create_contact_form` logic) or a signup (the #617 API form), with the field map below.
3. **Rewire** the form: set `action` to `/api/ses/forms/submit/<formId>` (so it still works without JavaScript; the endpoint accepts form posts), add `data-fc-form="<formId>"`, remove the old service's hidden fields, attributes and submit script (e.g. `_next`, `_subject`, `data-netlify`, an old reCAPTCHA), and add the small FC submit script as a static file in the bundle (`/fc-form.js`, no FC link or branding, c13). Like the #617 script, it reads the fields, posts JSON with `sourceUrl`, shows the status messages in a `data-fc-status` element and resets Turnstile.
4. **Add** the `website_url` honeypot (hidden off-screen with one CSS rule), the Turnstile widget (`data-fc-turnstile`) and an **unticked** consent box. These reuse the form's own label, input and text classes, fonts and colours, so they look like they were always part of it. A signup that already has a consent box keeps it (made unticked if needed). Consent wording stays a PLACEHOLDER until compliance approves it.

Nothing else on the page changes. The result lists, per form, the field map, what was added and what was dropped.

**Mapping rules (field detection):**
- **How fields are read:** each `input`/`select`/`textarea` by `type`, `name`, `id`, `autocomplete` and its label text (English and French, case-insensitive).
- **Email (required):** exactly one field with `type="email"`, `autocomplete="email"`, or a name/label like email / e-mail / courriel. It maps to `email` and is made `required` if it wasn't.
- **Name:** one field (`name`, `full_name`, `autocomplete="name"`, label "name"/"nom") maps to `name`, which FC splits into first/last (#617 item 7). Separate first/last fields (`given-name`/`family-name`, `first_name`/`last_name`, prénom/nom de famille) map to `firstName`/`lastName`.
- **Phone:** `type="tel"`, `autocomplete="tel"`, or a name/label like phone / tel / mobile / téléphone maps to `phone`.
- **Message:** a `textarea`, or a name/label like message / comments / question / enquiry, maps to `message`. If there are several textareas, the one labelled like a message wins and the rest become custom fields.
- **Form type:** a message field means an FC **contact** form. Email (plus optional name and interest) with no message means an FC **signup**. An interest select or radio on a signup maps to `interest` tags (#617).
- **Extra fields** (a select like "Best time to call", radios, checkboxes, other text fields): **kept as custom fields** (up to 10, each value up to 500 characters, labelled with the form's own label). They show in the alert email and the advisor's Form messages view and are never added to the mailing list or used as tags.
- **Dropped and listed:** hidden fields for the old service, the old service's captcha, password fields, and anything over the 10-field cap.
- **Can't be mapped → fallback:** no email field; more than one email field; a file upload (`type="file"`); a multi-step form (several steps or fieldsets with Next buttons or step script, or one form spread over pages); a form rendered by an outside script or inside an iframe (no `form` element in the uploaded HTML); payment or password fields.

**Fallback (`mode: "rebuilt"`, only for forms that can't be mapped):** FC replaces the form with its own markup (the unstyled embed from #617 item 11, the `buildUnstyledFormEmbedFragment` path in `ses-form-markup.js`). It puts the original form's container, label, input and button classes on that markup and inherits the page's fonts and colours, so it still looks like the site. Steps become one page, step questions become custom fields, a file upload is dropped, and every change is named in the result and on the Website page.

It saves the result as a new normal preview version (v8, "from v7 with FC forms") and re-runs every check. It returns the new version, what changed, and `publishable: true` with no `forms_need_attention` warning when nothing is left. It works on the version named, so the AI usually passes the latest one. The AI may also call `create_contact_form` itself and re-upload; either way works. Publish still goes through the **decided advisor-confirm page** (preview + check results together, 3:05 PM), and the checks pass.

**On no, or no answer (4:04 PM):** nothing blocks the work. Uploads keep updating the preview, and the warning stays on each one. Only publish waits. There's no hold and no expiry: versions are kept like any other version. The AI can mention FTT's WordPress hosting once. **No admin alert fires on a plain no.** `request_ftt_hosting` is called only when the advisor asks for it. AI-facing text after a no: *"The advisor said no for now. Keep working as normal: the preview keeps updating, and the warning comes back on each upload. Publish stays blocked until these forms and files are replaced or removed. Say something like: "No problem, you can keep working on the site. Publishing waits until those forms are on FC. If you need to keep your own server code or forms, FTT can host it on their WordPress hosting instead. Want me to ask FTT to contact you?" Only if they ask, call request_ftt_hosting(site, note). A plain no (or no answer) alerts nobody."* `request_ftt_hosting` creates one admin alert in Admin › Websites and sends nothing outside FC.

**In FC (advisor-facing; names no website platform). UI states:**
- **Status strip:** "Preview updated" as for any upload. No warning chip, and nothing on the preview.
- **Pre-publish checklist ("Before you publish v7"):** the compliance, white-label and PageSpeed checks, plus the yellow **Forms need attention** item ("3 forms, 2 server files"). The item lists each item → what it becomes (each form "keeps its look"), adds "Server files are stored only and never run, in your preview or on your live site", and offers **Use FC forms** (one click, all items) · Choose which · Not now. After a partial replace, it lists only what's left ("2 server files left", button **Remove the 2 files**). Once fixed, it becomes the normal green "Forms post through FC: Passed".
- **Publish button:** greyed out, with the tooltip and a line under it: "Publish waits: these forms need attention before publishing (3 forms, 2 server files)." It turns on when the item passes and the other gates pass. An AI publish request gets `publish_blocked` with the same items.
- **After Not now:** *"No problem. Keep working on your site as usual. Your preview keeps updating. Publishing waits until these forms are connected to FC or removed. If your site needs to keep its own code or forms, FTT has other hosting that supports it."* It comes with an **Ask FTT to contact me** button (the only thing that calls `request_ftt_hosting`) and the note "FTT is contacted only if you press this". The checklist item and the greyed Publish stay.

**Edge cases:**
- **Server files with no FC equivalent** (a random `.php`, a CGI script): listed with `becomes: "dropped"`. On yes they're removed and named in the result. If the advisor wants to keep them, the site can keep iterating in preview, but it can't publish on FC. FTT's WordPress hosting is offered, and the advisor can ask for it.
- **Partial approvals:** `replace_with_fc_forms` replaces only those ids. The new version still carries the warning and the publish blocker for the rest.
- **No answer:** same as a no. The work continues, and only publish waits.
- **Later uploads:** each one is a normal version, checked again. A later upload without the flagged items clears the warning.
- **Allowlisted files containing server code** (`<?php` in `.html`): flagged as server code. The PHP block is never run in the preview (served as inert text, stripped from rendering). It's removed only on yes; if the page can't work without it, it's offered as `dropped` with the page named.
- **Security:** server files are stored inert in every version (never executed, never served as downloads, never listed publicly), and the publish job re-checks that the deployed version has no server code and no off-FC forms.

**FC Tester:**
- **Three places, no more (4:08 PM):** the warning appears in the MCP upload response, the checklist item and the greyed Publish button (tooltip + line), and nowhere on the preview: a screenshot diff of the preview against the same bundle without the warning shows no banner, overlay or note. **Use FC forms** calls the same replace flow as `replace_with_fc_forms` with all item ids.
- **Upload:** a bundle with each flagged type returns `status: ok`, `warnings: ["forms_need_attention"]`, every item named, `publishable: false` and the publish blocker. The preview updates, and further uploads and the other tools keep working.
- **Publish:** `publish` on that version returns `publish_blocked` with the reason and items.
- **Inert server files:** the preview never runs `.php` or CGI and never serves server files.
- **Yes paths:** yes-all gives a version with no warning whose checks pass. A rewired form keeps its markup and CSS unchanged apart from the listed additions (diff test), and its screenshot matches the original apart from the consent box and Turnstile. A submit from a rewired form reaches the advisor's inbox, and the honeypot, Turnstile and rate limits block bad submits. Each can't-map case (no email, file upload, multi-step, iframe or script-rendered) falls back to FC markup with the site's classes and lists what was dropped. Yes-some leaves only the remaining items in the warning.
- **No paths:** a no creates no admin alert. Only **Ask FTT to contact me** or `request_ftt_hosting` creates one.
- **Wording:** advisor-facing FC screens contain no website-platform name.

**Mocks (`v1-website.html`):**

| Scene | Shows |
|---|---|
| `?s=forms-blocked` | MCP upload result with the warning |
| `?s=replace-ask` | the AI tells the advisor in chat (from the MCP response) and offers the swap; the advisor says "not yet" and keeps iterating |
| `?s=server-code` | preview updated (no warning on it); yellow "Forms need attention" checklist item with Use FC forms; Publish greyed with the reason |
| `?s=publish-blocked` | publish request waits, with the `publish_blocked` response |
| `?s=replace-yes` | the same form before and after, the markup diff, a fallback example |
| `?s=replace-partial` | some connected; the checklist item lists the 2 files left; Publish greyed |
| `?s=replace-no` | keep working; the checklist item and greyed Publish stay; the hosting offer only on request |

## V7. One unified Restore on hosting backups (decided, Alex Dec 7 2026, 1:56 PM and 4:24 PM PT)
**4:24 PM (Alex, voice call, relayed by Chief of Staff):** backup and restore use **Cloudways application backups** (per-deploy snapshots plus daily backups), not GitHub. This **replaces the earlier "version rollback for static sites"**. GitHub version control keeps running in parallel for static sites as the full-history floor, but it is **not** the advisor-facing restore path.

- **One Restore control**, not two buttons (Alex, Dec 7 1:56 PM PT). **Advisors self-serve** (Q35 option A). Both static and WordPress sites restore through the same Cloudways app-restore engine (the Q35 `cloudways-backup` job). Only the list of restore points differs.
- **Restore sources for FC static sites, in order:**
  1. **Publish snapshots:** a Cloudways single-app backup (`POST /app/manage/takeBackup`, poll `GET /operation/{id}`) taken by the publish job right after each successful deploy. FC records the snapshot time, operation id and the published version, and lists the **last 10 publishes**.
  2. **Daily backups:** the existing server-level Cloudways schedule, daily at about 2:00 AM PT and kept 2 weeks (Q35 A1/Q2). They cover anything older than the 10th publish.
  3. **Older than that:** not advisor-facing. Support can rebuild from the GitHub history (the full-history floor).
- **WordPress sites on Cloudways** keep Q35 A unchanged: daily backups, the backup FC takes before each change, and Back up now. FC doesn't deploy WordPress, so there are no publish snapshots.
- **How a restore is requested:**
  1. When the advisor asks their AI to roll back or restore, the AI calls `restore(site, target)`. The target is a restore point id, a published version or a time.
  2. FC picks the source on the server. It uses the publish snapshot if the target is within the last 10 publishes, otherwise the nearest daily backup at or before the target time. If nothing covers it, FC returns `no_restore_point` ("contact support").
  3. FC returns `status: confirm_required` with the FC confirm page. **The advisor confirms in FC** (proposal 1, 3:05 PM, still applies); the AI can't.
- **How the restore runs (the Q35 A engine, reused):**
  1. FC takes a fresh backup first (locked; if it fails, the restore doesn't start).
  2. It calls `POST /app/manage/restore` (`type=complete`) with the restore point's `time`, and polls.
  3. It checks the live site and busts the cache (Q5 Live updated).
  4. Undo is available for 24 h (`POST /app/manage/rollback`, last restore only).
- **Restore states and copy** (advisor copy never says Cloudways or GitHub: it says **"publish snapshots"** and **"daily backups"**):
  - **Source shown everywhere:** the list labels each row "Publish snapshot" or "Daily backup". The confirm page names the source, the restore point time (PT) and, for a snapshot, the version.
  - **Confirm, publish snapshot** (`restore-confirm`): a preview of the version that was published (the snapshot was taken right after it went live), its checks re-run, "Usually 1–3 minutes; your site stays up", the 24 h undo, and the failure line.
  - **Confirm, daily backup** (`restore-b-confirm`): it can't be previewed, so the page shows details (what it restores, which publishes it predates). Checks run on the restored site. "Usually a few minutes; your site stays up."
  - **Restoring** (`restoring`): steps (backup of the site as it is now, putting the restore point back, checking the live site and clearing old copies). The current live version stays up until it's done, and the advisor can leave the page.
  - **Restored** (`restored`, `restored-daily`): Live updated, the source named, and **Undo restore** until +24 h.
  - **Didn't finish** (`restore-failed`): "Nothing changed on your live site. Support has been alerted." FC raises an admin alert in Admin › Websites and alerts support (Q35 Q5), and the MCP returns `restore_failed` with `supportAlerted: true`. Recovery is the fresh backup or rollback (Q35 A4). Buttons: Try again / Pick another.
- **Snapshot failures at publish:** the publish stays live. FC retries the snapshot once. If it still fails, FC raises an admin alert ("publish snapshot missing for v7"), and the restore list shows the gap.
- **The 6-hour limit doesn't apply:** publish snapshots are system backups, so Q35's limit on advisor Back up now (FC policy, A2) doesn't count them.
- **Build-time fact checks** (carried from Q35 Q1):
  - Listing restore points: FC lists what it recorded (snapshot operations plus the derived daily times), because the API has no restore-point list.
  - How long Cloudways keeps on-demand app backups, and whether FC can keep exactly the last 10. FC's list shows only the last 10 publish snapshots either way.
- **Sites not hosted by FTT** (e.g. the pilot advisor's own server) show no FC restore until they move.
- **GitHub floor:** for static sites, the publish job also commits each published version to the site's private repo. This is staff-facing only and never shown to the advisor.
- **Mocks:**

  | Scene | Shows |
  |---|---|
  | `v1-website.html?s=restore` | the list: 10 publish snapshots, then daily backups, each labelled |
  | `?s=restore-confirm` | confirm a publish snapshot |
  | `?s=restore-b-confirm` | confirm a daily backup |
  | `?s=restoring` | restore in progress |
  | `?s=restored` / `?s=restored-daily` | restored, with undo |
  | `?s=restore-failed` | restore didn't finish |
  | `?s=restore-mcp` | the MCP request and statuses |
  | `?s=restore-b` → `?s=restore-wp-confirm` | a WordPress site (Q35 unchanged) |

  Phase 2 C's Restore will follow this section when it's built; its mock still shows the older "saved versions" wording.

**How this relates to the Q35 Cloudways backup mock (`/fc-mocks/cloudways-backup/`):**
- **Same engine:** the same one-app endpoints (takeBackup, restore, rollback, operation polling), the locked fresh backup first, the 24 h undo, support alerted on failure, the 2-week daily retention, times in PT, and no platform names in advisor copy.
- **What changes for static sites:** the Q35 A static path (`static-tab`, `restore-static`, `static-done`, method `version-rollback`, a re-publish of a saved version) is **superseded**. Static sites now use the engine, with publish snapshots first and daily backups after.
- **What stays in sync:** the static Backups tab should list "Publish snapshot" and "Daily backup" rows like `v1-website.html?s=restore`. Q35's "No Back up now on static sites, because every publish saves a version" still holds, since every publish saves a snapshot.
- **Not changed here:** that folder belongs to the Q35 job. Its static scenes and its +3.5–6 h static line need updating there.

## V8. Rules carried into v1
- **White-label** (section 4 of phase 2, unchanged) now applies to uploaded sites and every embed (c13). **Form backup copy** (c15) applies to every form. Both keep their acceptance criteria and FC Tester checks in section 4 below.
- **Compliance mode is admin-only** for every value (Alex, Dec 6 11:35 PM PT), changeable in admin Log in as and Admin › Users; Log in as is admin-only for now (Dec 7, 10:05 AM PT). The MCP has no tool to change it. The separate change (section 7 below) stays as is.
- **Generic data only** in code, tests, fixtures and mocks; the pilot advisor is only ever "the pilot advisor".
- **No invented compliance copy:** rule text and acknowledgement wording stay PLACEHOLDER.

## V9. In scope / out of scope (v1)
**In scope:** static sites only (V6b: allowlist; ask-to-replace for server code and off-FC forms, V6c, with `replace_with_fc_forms` and `request_ftt_hosting`), the MCP server and tools (V2), contact forms (V6a: `create_contact_form`, the contact form type, alert email, consent-only list add, advisor view; the publish check that every form posts through FC), per-advisor auth (V3), Connect your AI page, upload + validation + versions, owner-only preview (Q4), checker + launch gates (V6), testimonial approval (Q2) with the reviewer page, publish to FTT hosting in Canada with the domain step, Q5 status + cache-busting, the unified Restore (V7), the advisor Website page, Admin › Websites (sites, audit, revoke, lookup caps), and the separate admin-only compliance-mode change.

**Out of scope for v1:** the in-FC builder chat and AI generation (phase 2, below), Directions A and B, marketing's Q4 (layout families), Q5 (redesign after sign-off), Q6 (voice in the builder) and Q11 (stock photo source) (dropped from v1, 3:36 PM), FC writing or editing site content, server-side code (static only, decided 3:35 PM; PHP sites go to FTT's WordPress hosting) in uploaded sites, the Cloudways backup engine itself (separate job), **any server code in uploads** (PHP sites go to FTT's WordPress hosting, decided 3:35 PM), support staff starting Log in as, automatic server provisioning, DNS automation beyond the existing helper, domain registration, care and monitoring, billing, real legal wording.

## V10. Mapping of the build-process review items (b1–b12, c1–c16)
Proposals unless marked resolved. "v1" = still applies; "Phase 2" = only matters for the in-FC builder; "Drop" = moot.

| # | Item | v1 / Phase 2 / Drop | Why |
|---|---|---|---|
| b1 | Zero-click prefill | v1 (slim) | `get_brand_kit` gives the advisor's AI FC's account data so it doesn't ask; the full intake is phase 2 |
| b2 | Talking intake, brief + sitemap, build record | Phase 2 | The advisor's own AI runs intake in v1 |
| b3 | Local keyword research | v1 | As the capped `keyword_research` tool (c14) |
| b4 | Drag-and-drop uploads | Phase 2 | Assets arrive in the bundle in v1 |
| b5 | 2–3 layout families | Phase 2 | FC doesn't design the site in v1 |
| b6 | Site-quality QA | v1 | More important when FC didn't write the HTML; runs as extra launch checks |
| b7 | Foldable / iPhone widths | v1 | Screenshot checks on the preview |
| b8 | Dealer library + dealer-ready pass | v1 | Compliance applies whoever wrote the site |
| b9 | Written dealer approval | v1 | Gate before publish, routed by compliance mode |
| b10 | Human final yes | v1 | Open; ties to c16 |
| b11 | Launch domain checks | v1 | Publish still connects the domain |
| b12 | Integrations | v1 | Form handler is in (c15); booking, analytics, calculator embeds stay open |
| c1 | Dealer link must open a page + POST | v1 | Applies to every approval email |
| c2 | Dealer preview link vs owner-only | v1 | Previews stay owner-only; the AI gets screenshots |
| c3 | Dealer approval vs compliance mode (double approval) | v1 | Same approval routing |
| c4 | Testimonials-allowed flag | v1 | Gate can reject testimonials when off |
| c5 | No AI rewrites inside testimonials | Phase 2 · **decided 3:36 PM** | FC doesn't write content in v1; the rule returns with FC's builder |
| c6 | Compliance contact admin-only | v1 | Approval emails still go to that contact |
| c7 | FTT footer credit with UTM | v1 | The white-label gate needs the answer |
| c8 | "FC logo match" wording | v1 | Still a launch-checklist question |
| c9 | Dealer submission email link | v1 | Same as c1 |
| c10 | Password-off previews | v1 | Owner-only previews stay |
| c11 | AI / social crawlers | v1 | A robots.txt in the bundle could block them |
| c12 | Generic fixture names | v1 | Code, tests and mocks |
| c13 | Embeds white-label | v1 · **resolved** | Launch gate (V6) |
| c14 | Lookup caps | v1 · **resolved** | `keyword_research` caps |
| c15 | Form backup copy | v1 · **resolved** | Launch gate (V6) |
| c16 | Who pushes live | v1 | The AI asks, the advisor confirms in FC (**decided 3:05 PM**); a human final yes (b10) is still open |

**Counts:** b1–b12: 9 v1, 3 phase 2, 0 drop. c1–c16: 15 v1 (3 resolved), 1 phase 2 (c5, decided 3:36 PM), 0 drop. Still open: b1–b12 (as proposals), c1–c4, c6–c12, c16.

**The other questions for marketing (A/B):** Q1 is decided (route A). **Q4 layout families, Q5 redesign after sign-off, Q6 voice in the builder and Q11 stock photo source are dropped from v1** (Alex, Dec 7 3:36 PM PT; they're about FC's own builder and return with phase 2). Q3 (existing Divi clients) is mostly answered by the unified Restore keeping WordPress sites on Cloudways, but is still open. Q2, Q3, Q7, Q8, Q9, Q10, Q12 and Q13 stay open.

## V11. Estimate (real agent hours: cloud build + FC Tester + fix loop)
| v1 piece | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| MCP server: endpoint, tool registry and schemas, errors, per-advisor rate limits, audit log | 5–8 | 1.5–2.5 | 1–2 | 7.5–12.5 |
| Per-advisor auth: OAuth 2.1 + PKCE consent, connector token (hashed, masked, 90 days), revoke, Log in as limits, cross-advisor tests | 7–11 | 2–3 | 1.5–3 | 10.5–17 |
| Connect your AI page + admin connections, revoke and audit views | 3–4.5 | 1–1.5 | 0.5–1 | 4.5–7 |
| Upload: `put_files`, one-time bundle upload, validation, immutable versions | 4–6.5 | 1–2 | 1–1.5 | 6–10 |
| Q4: shared preview app + isolation + tests (carried from phase-2 numbers) | 7–10 | 2.5–3.5 | 1.5–2.5 | 11–16 |
| Checker on uploaded HTML: text extraction, #964 rules, Q1 gate, results to the AI and the page | 4–6 | 1–1.5 | 1–1.5 | 6–9 |
| Q2: testimonial approval (tagging, Email + Red Oak routes, reviewer POST page, hidden until approved, edit voids) | 8–12 | 2.5–4 | 2–3.5 | 12.5–19.5 |
| Launch gates: white-label incl. embeds (c13), mobile PageSpeed < 70 fails, keyword tool with caps + spend log (c14) (the form part moved to the contact-form lines below) | 5.5–8.5 | 1.5–3 | 1.5–2 | 8.5–13.5 |
| *Contact forms (V6a), new parts only; Turnstile/reCAPTCHA, honeypot, rate limits, CORS preflight, notifyEmails sanitizing, Elastic Email sending, blocked stats and markup builders are reused:* | | | | |
| · Message + phone fields, `contact` form type, per-site storage, advisor/site in every log line | 1.5–2.5 | 0.5–1 | 0.5 | 2.5–4 |
| · Contact alert email template (Reply-To visitor, advisor + backup inbox, unset-config alert) | 1–1.5 | 0.5 | 0–0.5 | 1.5–2.5 |
| · No list add without the consent box (contact path skips contact/DOI unless ticked) | 0.5–1 | 0.5 | 0–0.5 | 1–2 |
| · MCP `create_contact_form` tool (decided main path) + the forms-through-FC publish check and its error text (the check is a form scan on the upload already parsed for the other gates) | 1.5–2.5 | 0.5–1 | 0.5 | 2.5–4 |
| · Advisor Form messages + settings view | 2–3 | 0.5–1 | 0.5 | 3–4.5 |
| **Contact-form subtotal** (was 15–24.5 with the backstop) | **6.5–10.5** | **2.5–4** | **1.5–2.5** | **10.5–17** |
| *Ask-to-replace (V6c, Alex 3:43 PM):* | | | | |
| · `replace_with_fc_forms` tool: keep-the-look rewire (3:53 PM; was 3–5 / 1–1.5 / 0.5–1 = 4.5–7.5 for a plain swap). Field detection and mapping (email/name/phone/message, form type, custom fields, drop list, can't-map detection), rewire of action and attributes, added honeypot/Turnstile/consent using the form's own classes, remove approved server files, new preview version, partial approvals, re-run checks, diff + screenshot tests | 4–6.5 | 1.5–2 | 1–1.5 | 6.5–10 |
| · Fallback rebuild in the site's styles for forms that can't be mapped (unstyled embed + the original classes, steps flattened, dropped fields listed) | 1–1.5 | 0.5 | 0–0.5 | 1.5–2.5 |
| · Generic FC submit script `/fc-form.js`, made from the #617 script (form id from `data-fc-form`, JSON post, status messages, Turnstile render/reset); reuses the #617 API, honeypot, Turnstile, name split, interest tags and consent record on the server | 0.5–1 | 0.5 | 0–0.5 | 1–2 |
| · Custom fields on the contact form type (store up to 10, show in the alert email and Form messages view, never on the list) | 1–1.5 | 0.5 | 0–0.5 | 1.5–2.5 |
| · `forms_need_attention` warning on the normal upload result + `publish_blocked` reason on publish + inert server files in preview + the yellow "Forms need attention" checklist item with one-click **Use FC forms** (reuses the replace flow) + greyed Publish with tooltip/line (4:08 PM: these replace the banner and the preview note, no extra hours) + `request_ftt_hosting` on request only (4:04 PM; was the `needs_replacement` hold + held staged preview + 30-day expiry + ask, 1.5–2.5 / 0.5–1 / 0.5 = 2.5–4) | 1–1.5 | 0.5–1 | 0–0.5 | 1.5–3 |
| **Ask-to-replace subtotal** (3:43 PM 7–11.5; 3:53 PM 13–21) | **7.5–12** | **3.5–4.5** | **1–3.5** | **12–20** |
| Publish to FTT hosting in Canada: deploy job under the Cloudways lock, domain step, 40-site cap, advisor confirm | 5–8 | 1.5–2 | 1–2 | 7.5–12 |
| Q5: preview-vs-live status | 2–3 | 0.5–1 | 0.5–1 | 3–5 |
| Q5: cache-busting + Live updated | 3–5 | 1–1.5 | 1–1.5 | 5–8 |
| Unified Restore on hosting backups (4:24 PM; was "hosting detection, version rollback, dispatch to the Cloudways backup restore", 4–6.5 / 1.5–2.5 / 1–1.5 = 6.5–10.5): hosting detection + dispatch of static and WordPress restores to the Q35 A engine (not re-counted) + `restore` / `get_restore_status` MCP states + failure → admin alert and AI message | 2–3 | 1–1.5 | 0.5–1 | 3.5–5.5 |
| · Publish snapshot after each deploy (`takeBackup` + poll, record time/operation/version, keep the last 10 in the list, retry once + admin alert on failure, publish stays live) | 1.5–2 | 0.5–1 | 0.5 | 2.5–3.5 |
| · `list_restore_points` + source picking (10 snapshots then daily backups, labelled; target version/time → snapshot or nearest daily; `no_restore_point`) + the two confirm-page variants (snapshot with preview; daily backup with details) | 1–1.5 | 0.5 | 0–0.5 | 1.5–2.5 |
| · GitHub full-history floor for static sites (the publish job commits each published version to the site's private repo; staff-facing only) | 0.5–1 | 0–0.5 | 0–0.5 | 0.5–2 |
| Advisor Website page (status, preview, approval, checks, PageSpeed, Restore) | 3–4.5 | 1–1.5 | 0.5–1 | 4.5–7 |
| **v1 MCP total** (was 115.5–184 at 4:08 PM) | **75.5–117** | **25–39** | **16.5–31** | **117–187** |
| Separate change, risk:high: admin-only `complianceMode` (unchanged) | 2.5–4.5 | 1.5–2 | 0.5–1.5 | 4.5–8 |
| **v1 grand total incl. the separate change** (was 120–192 at 4:08 PM) | **78–121.5** | **26.5–41** | **17–32.5** | **121.5–195** |

| Phase 2 piece (builder on top of v1) | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| Builder chat UI + AI generation and edits (reuses v1 versions, checker, gates, publish, Restore) | 16–24 | 3.5–5.5 | 2.5–4.5 | 22–34 |
| C: check results in the chat | 12–17 | 3–4.5 | 2.5–4.5 | 17.5–26 |
| Q3: Ask AI to fix offers options | 1.5–2.5 | 0.5–1 | 0.5 | 2.5–4 |
| Q2 in-chat testimonial UI | 1.5–2.5 | 0.5–1 | 0–0.5 | 2–4 |
| Q5 strip and phone line in the chat | 0.5–1 | 0.5 | 0–0.5 | 1–2 |
| **Phase 2 total** | **31.5–47** | **8–12.5** | **5.5–10.5** | **45–70** |

**Restore on hosting backups (Dec 7, 4:24 PM PT):** v1 goes from **120–192 h to 121.5–195 h** (+1.5–3 h). The old restore line (6.5–10.5 h) included the static version-rollback re-publish, which is dropped. In its place: dispatch and MCP states 3.5–5.5 h, publish snapshots 2.5–3.5 h, restore-point list + source picking + confirm variants 1.5–2.5 h, and the GitHub floor 0.5–2 h, together 8–13.5 h. **Not double-counted with Q35 option A (16.5–26.5 h):** the Cloudways engine (fresh backup first, app restore, polling, 24 h undo, support alert on failure, the 2-week daily schedule and the v2/Access Token prerequisite) is counted only in Q35, and #601 only calls it. Q35's static version-rollback line (+3.5–6 h) is superseded by this decision, so the Q35 job could cut up to that much when it updates its static scenes. That's their call; this job doesn't change that folder. Phase 2 is unchanged at **45–70 h**. Both phases: **165–262 → 166.5–265 h**.

**Three places for the warning (Dec 7, 4:08 PM PT):** no change. The checklist item, the one-click **Use FC forms** button and the greyed Publish line take the place of the 4:04 banner and the preview note. The checklist and Publish button already exist (Website-page and publish lines), the button calls the existing replace flow, and dropping the preview note removes a small piece of work. The FC Tester check for "three places, nothing on the preview" fits in the 1.5–3 h line. v1 stays **120–192 h**, both phases **165–262 h**.

**A no doesn't block work; only publish waits (Dec 7, 4:04 PM PT):** v1 goes from **121–193 h to 120–192 h** (−1 h at each end). Only one line changes: the hold line (2.5–4 h: `needs_replacement` status, held staged preview, 30-day expiry and the delete-with-notice job) becomes the warning line (1.5–3 h). The warning rides on the normal upload result, the publish blocker reuses the existing publish gate path, and there's no separate staged state, expiry job or notice to build and test. Inert server files in preview were already needed and stay. The replace tool, keep-the-look rewire, fallback, submit script and custom fields are unchanged (10.5–17 h). Ask-to-replace subtotal: 13–21 → **12–20 h**. Phase 2 is unchanged at **45–70 h**. Both phases: **166–263 → 165–262 h**.

**Replaced forms keep the advisor's look (Dec 7, 3:53 PM PT):** v1 goes from **115–183.5 h to 121–193 h** (+6–9.5 h). The plain swap line (4.5–7.5 h) becomes the keep-the-look rewire (6.5–10 h), plus the fallback rebuild in site styles (1.5–2.5 h), the generic FC submit script (1–2 h) and custom fields on contact forms (1.5–2.5 h): 10.5–17 h in place of 4.5–7.5 h. **The #617 reuse offset, explicitly:** the server side (JSON and form posts to `/api/ses/forms/submit/<formId>`, CORS allowlist, Turnstile, honeypot names, rate limits, name split, interest tags, consent record, unstyled embed) and the submit script already exist and run on the pilot advisor's signup today, so they cost nothing new except turning the script into a generic one (1–2 h). Without #617, a submit script and API contract written from scratch would add about **3–4.5 h** more (about 124–197.5 h). The mapping rules, can't-map detection and custom fields are the genuinely new work. Ask-to-replace subtotal: 7–11.5 → **13–21 h**. Phase 2 is unchanged at **45–70 h**. Both phases: **160–253.5 → 166–263 h**.

**Ask-to-replace instead of blocking (Dec 7, 3:43 PM PT):** v1 goes from **108–172 h to 115–183.5 h** (+7–11.5 h): the `replace_with_fc_forms` tool and swap logic (4.5–7.5 h; it brings back the form-swap work dropped at 3:08 PM, now only with the advisor's yes) and the `needs_replacement` result, held preview, Website-page ask and `request_ftt_hosting` (2.5–4 h). Phase 2 is unchanged at **45–70 h**. Both phases: **153–242 → 160–253.5 h**.

**Proposals 3 and 4 decided (Dec 7, 3:35 and 3:36 PM PT):** no change. The static allowlist and server-code rejection were already in the upload-validation line (6–10 h); the denylist, executable-bit check and error texts fit inside it. Proposal 4 only moves items out of v1 that were never estimated. v1 stays **108–172 h**, phase 2 **45–70 h**, both **153–242 h**.

**Proposals 1 and 2 decided (Dec 7, 3:05 and 3:08 PM PT):** v1 goes from **112.5–179.5 h to 108–172 h**. The backstop rewire line (4.5–7.5 h) is gone; the forms-through-FC publish check fits in the `create_contact_form` line, and the confirm page with preview + checks fits in the existing publish and Website-page lines. Contact-form subtotal: 15–24.5 → **10.5–17 h**. Both phases: 157.5–249.5 → **153–242 h**.

**Earlier, contact forms (Dec 7, 2:51 and 2:54 PM PT):** v1 goes from **100.5–160 h to 112.5–179.5 h** (+12–19.5 h). The contact-form work goes from 3–5 h (a form-handler line inside the gates) to a **15–24.5 h subtotal** of new parts only, because the spam checks, rate limits, CORS, recipient sanitizing, Elastic Email sending, blocked stats and markup already exist on main. Of that, the backstop rewire (4.5–7.5 h) is a proposal; without it v1 would be **108–172 h**. Both phases: **157.5–249.5 h** (was 145.5–230 h).

**Earlier, at the re-scope (2:34 PM PT):** the old plan (builder + C + separate change) was **102.5–159 h**. New: **v1 100.5–160 h** (96–152 h + the 4.5–8 h separate change), **phase 2 45–70 h**, both together **145.5–230 h**. v1 costs about the same as the old plan: it drops the chat, generation and C (about 55–85 h) but adds the MCP server, OAuth and tokens, bundle validation, the four resolved launch gates, the unified Restore and the admin views. Doing both phases costs more than the old single plan because of the MCP and auth layer and the Cloudways restore wiring.

**Not counted (proposals waiting on your OK):** v1 add-ons from V10, if accepted: b6 QA 6–9.5, b7 widths 2–3.5, b8 dealer library 9.5–14.5, b9 dealer approval (slim) 5–8, b10 final yes 2.5–4, b11 domain checks 4.5–7.5, b12 other integrations 6–9, b1 brand kit 1.5–2.5 (together 37.5–58.5 h); c4 flag 1.5–2.5, c6 admin-only contact 1.5–2. Also not counted: the Cloudways backup engine (separate job), vendor costs (keyword data), and phase-2 b items.

## V12. Decisions (Dec 7) and what's waiting
**Decided today:** **restore on hosting backups (4:24 PM, voice call; V7): Cloudways application backups, with publish snapshots for the last 10 publishes and daily backups for anything older, replace the static version rollback; the AI's restore request triggers a Cloudways restore that the advisor confirms in FC; GitHub keeps running as the full-history floor but isn't advisor-facing; advisor copy says "publish snapshots" and "daily backups" only**; **the warning appears in exactly three places (4:08 PM; V6c): every MCP upload response (the AI tells the advisor in chat and offers the swap), a yellow "Forms need attention" item in the pre-publish checklist with a one-click Use FC forms button, and the greyed Publish button with the same message; nothing on the preview, which must look like the real site**; **a no (or no answer) doesn't block work, only publish waits (4:04 PM; V6c): the `needs_replacement` hold and 30-day staged preview are dropped; uploads update the normal preview with the `forms_need_attention` warning, publish returns `publish_blocked` with the items, server files never run in preview or live, and `request_ftt_hosting` fires only when the advisor asks**; **replaced forms keep the advisor's look (3:53 PM; V6c): keep the form's markup and styles, rewire it to FC with the #617-pattern submit script, and fall back to FC markup in site styles only for forms that can't be mapped**; **ask-to-replace instead of blocking (3:43 PM; V6c)**; re-scope to MCP first (2:34 PM); route A (2:01 / 2:03 PM); c14 lookup caps (1:52 PM); mobile PageSpeed under 70 fails (1:53 PM); unified Restore, advisors self-serve (1:56 PM); the pilot advisor's non-WordPress site is the self-edit pilot (1:58 PM); c13 embeds white-label (1:44 PM) and c15 form backup copy (1:49 PM) kept; **contact forms are a v1 must (2:51 PM)**, with the MCP `create_contact_form` tool as the **main path (2:54 PM, "Yes")** (V6a); **proposal 1 (3:05 PM):** the AI only requests publish or restore, and the advisor confirms with a button on FC's confirm page showing the preview and check results together; **proposal 2 (3:08 PM):** every form must post through FC, any other form blocks publishing, and the upload-time rewire backstop is dropped; **proposal 3 (3:35 PM):** static sites only, no server code in uploads, PHP sites go to FTT's WordPress hosting (V6b); **proposal 4 (3:36 PM):** marketing's Q4, Q5, Q6 and Q11 dropped from v1, c5 to phase 2.

**Needs your OK:** no proposals open. Proposal 1 (3:05 PM), proposal 2 (3:08 PM), proposal 3 (3:35 PM, static only, V6b) and proposal 4 (3:36 PM, Q4/Q5/Q6/Q11 dropped from v1, c5 to phase 2) are all decided.

**Still waiting on Alex (from before):** (a) the Q4 preview isolation requirements and the Q2 testimonial approval flow; (b) whether Software developer checks the Red Oak `campaignVersion` attestation gap read-only. Still open: b1–b12 (awaiting approval), c1–c4, c6–c12, c16, and marketing's Q2, Q3, Q7, Q8, Q9, Q10, Q12, Q13.

---

# Phase 2 — not in v1: integrated builder (Direction C contract, kept as written)
The sections below are the earlier contract for the in-FC builder. They become phase 2 and build on v1's versions, checker, gates, publish and Restore. Their estimate is replaced by V11. Rules in section 4 (white-label incl. embeds, form backup copy) also apply to v1.


**Status (before the Dec 7 re-scope):** Alex picked **Direction C (check results in the chat)** on Dec 6 2026 at 8:23 PM PT. Relayed by Chief of Staff, his words were: "I feel like the check results makes the most sense in the chat". **Not agent-ready. No build yet.** The roadmap has it later in December or January. #601 is still marked idea / parked, Questions 1 (check mode), 2 (testimonials and compliance modes, with Alex's follow-ups), 3 (Ask AI to fix) 4 (one shared preview app, isolated per advisor) and 5 (the existing hand-run pilot site counts as the pilot) were decided by Alex on Dec 6 2026 (section 9). Compliance mode is an admin-only change for every value (Alex, Dec 6 2026, 11:35 PM PT), and a valid "Log in as" session can change it. Log in as itself stays admin-only for now (Alex, Dec 7 2026, 10:05 AM PT), so in practice only admins can change it. **Still waiting on Alex:** whether the preview isolation and testimonial approval flow look right, and whether Software developer should check the Red Oak `campaignVersion` attestation gap read-only.

**Problem in one sentence:** advisors can't build or change their own website inside FC, so they use outside AI site builders that have no compliance check, no FTT hosting and no support contact.

Mocks: [hub](./) · **[C. Checks posted in the chat](c-chat.html) (picked)**. Add `?s=<scene>` for a scene and `&phone=1` for the 390 view. Separate change: [compliance mode read-only for advisors](compliance-mode.html). A ([panel](a-panel.html)) and B ([tab](b-tab.html)) are archived alternatives, not chosen and out of scope.

**Scope = core + C.** Build only from `c-chat.html` and this contract.

### P2-1. Core screens

- **Layout:** chat on the left (400 px) and a live preview of the draft site on the right. The FC app rail stays on the left. The top bar holds the title, the site and draft version, Version history and Publish.
- **Chat:** an empty state with 4 prompt suggestions. The advisor's messages are on the right and the assistant's on the left. The assistant replies with a plan and **Build it** / Change something, then a build progress list, then "Your site is ready". Every edit reply shows a before/after diff with **Show changes** and **Undo this change**.
- **Preview:** a browser frame showing the draft address from the one shared preview app (`preview.example.net/p/<random id>`, placeholder host, see Q4) with a **🔒 Only visible to you** hint, and the page picker. The site's own nav (Home, About, Services, Contact, News) switches pages. Changed blocks get a green outline tagged "Changed" or "Added", and the preview scrolls to them. Flagged text is highlighted in orange for compliance and red for proofreading. Clicking a highlight selects its finding card in the chat.
- **Publish:** step 1 picks the address (own domain `example-advisor.ca`, or a free subdomain on a generic host). If findings are still open, the real acknowledge step follows. Step 2 confirms, then come publishing (which includes "Checks match this version"), live, and error.
- **Pilot must-haves (Q5, section 9):** a **preview-vs-live status strip** above the preview (what's live, what's preview only, when it was last published, publishing / live updated / publish failed); **Version history** with one-click **Restore previous version**; and **cache-busting** so the live site shows the new version straight after publish, confirmed with **Live updated**.

### P2-2. Direction C: check results in the chat

Every check result is an **assistant message** in the thread, posted right after the edit it checked.

**Message anatomy (top to bottom):**
1. A status icon plus a headline. The headline is the real chip label: ✓ No findings / ! *N* to review / ✕ Couldn't run / ✕ Proofreading couldn't run / spinner Checking….
2. The real status-bar sentence (for example "3 to review: 2 compliance, 1 proofreading.").
3. When findings are open, the **actions sit right under the summary**: **Ask AI to fix these** and **Show in preview**.
4. The "PLACEHOLDER: compliance rule wording to be supplied by legal." caption, shown whenever compliance findings are listed.
5. Group headings (Compliance *n*, Proofreading *n*) with finding cards. Each card shows the location, label, “quote”, message and "Suggested: …", then **Fix** (only when fixable) · **Mark reviewed** (compliance) or **Dismiss** (proofreading) · **Show in preview**. A resolved card shows "Reviewed by you · time" with **Undo**.
6. A footer reading "Checked 10:48 AM · Checker v1" with **Run again**.

**State colours:** a left border of green (pass), orange (to review), red (couldn't run) or blue (checking).

**Older results collapse:** when a newer check posts, the previous result shrinks to a one-line "Older check" row ("Replaced by the newer check below…"). Only the latest result has live actions, which matches the real behaviour: findings belong to one content version (`shared/checker.js:250-268`).

**Pinned status strip** above the composer shows the latest check state with **Jump to results**. It covers C's main risk, results scrolling away. The Preview header chip also jumps to the latest result.

**At Publish:** an assistant "Before you publish" message is posted, then the real acknowledge dialog (warn) or blocked dialog opens.

**Phone (390):** Chat and Preview become tabs, and the Preview tab carries a status badge (count, ✓, ! or a spinner). Check scenes open on the Chat tab and show the headline first. **Show in preview** switches to the Preview tab and pulses the highlight. **Jump to results** switches back to Chat. Dialogs go full screen, with buttons stacked full width at least 40 px tall.

#### Scenes (`c-chat.html?s=`)
| Scene | State | What it shows |
|---|---|---|
| `start` | empty | Empty chat with suggestions and the line "Checks run automatically after every change. The results appear here in the chat." Empty preview skeleton, Publish off |
| `typed`, `plan`, `generating` | before the first check | Prompt, plan, build progress ("Checks run when it's done") |
| `checking` | loading | "Checking…" message with the real running copy, pinned strip spinner, Publish off |
| `clean` | success | ✓ No findings message |
| `hero` | success | Edit diff, then a new ✓ message. The earlier check is collapsed |
| `testi` | fail (compliance mode Off: no approval) | The advisor's compliance mode is **Off (no gate)**: the testimonials section is added and the normal checks run on it. ! 3 to review (2 compliance, 1 proofreading) with finding cards and highlights |
| `t-pending` | Q2: testimonial pending (Email mode) | The advisor's mode is **Email (approval copy + APPROVED)**. The section is added, the normal checks run, and the testimonial is **sent for approval** to the compliance contact (Pat Reviewer, compliance@example.com). The preview tags it "Pending approval · hidden on your live site". Actions: What the reviewer sees · Resend · Withdraw |
| `t-review` | Q2: reviewer page | The page the reviewer lands on from the email link. **Opening the link changes nothing**; **Approve** and **Request changes** are POST buttons on the page (one-time, expiring token). Request changes needs a note |
| `t-external` | Q2: External (Red Oak) | The mode is **External (Red Oak attestation)**: no email is sent. The advisor submits in Red Oak, then fills **Record Red Oak approval** with the real attestation fields (External system, Reference id or URL, Approver name, Approval date, Notes) |
| `t-approved` | Q2: approved | "Approved by Pat Reviewer"; it goes live on the next Publish. Editing it voids the approval |
| `t-changes` | Q2: changes requested | Reviewer note (PLACEHOLDER), section stays hidden. Edit the quote · Remove the section |
| `t-voided` | Q2: edited, approval voided | The advisor edits an approved quote: the diff, then "approval voided", hidden again, **Send for approval** |
| `t-publish` | Q2: publish with a pending testimonial | The confirm dialog's Testimonials row: "1 pending approval · stays hidden on your live site until it's approved. Everything else publishes." Button: **Publish without the testimonial** |
| `jump` | fail | Show in preview: the highlight pulses and the card is selected (on a phone, the Preview tab opens) |
| `fixopts` | Q3: options | Ask AI to fix posts a chat message with options for each finding (up to 3 sample rewrites plus **Keep my text**). The site text and highlights **stay unchanged** until the advisor picks. Then come **Apply my choices** / Keep everything as is |
| `aifix` | Q3: applied | The advisor's picks are echoed as their message ("Use … · Keep my text for …"). The options message is locked with the picks shown, the assistant posts the diff of only the chosen rewrites, the checks run again ("Fixed. Checks ran again."), and the finding whose text was kept stays open (! 1 to review) |
| `reviewed` | success | Past performance marked reviewed (Undo), "Nothing left to review here · 1 resolved." |
| `error` | error | ✕ Couldn't run with Try again, Publish off |
| `partial` | error (one group) | ✕ Proofreading couldn't run: compliance 0, proofreading failed, Try again, Publish off |
| `pub-domain`, `pub-confirm`, `publishing`, `success`, `pub-error` | publish | Address, confirm, progress (now with "Clearing old copies from caches" and "Checking visitors see v5"), live (**Live updated** in the dialog, a chat message and the strip), failure (chat message "Publish failed · live still shows v4" with Try again, and the strip turns red). |
| status strip (every C scene) | Q5: preview vs live | Above the preview: **Not published yet** · **Live: v4 · published Dec 3, 4:10 PM / Preview only: v5 · changes not live yet** · **Publishing v5… live still shows v4** · **✓ Live updated** · **✕ Publish failed · live still shows v4 · Try again** · Restoring… · Version history link. On a phone, a one-line version sits under the tabs with a **Versions** link |
| `versions` | Q5: Version history | List of versions with label (Live / Was live / Preview only), summary and time, a Restore and Preview per row, and one-click **↶ Restore previous version (v4)** at the top |
| `restore-confirm` | Q5: restore confirm | "Restore v4 to your live site?" Live now v5 → goes live v4, saved as v6 (restored from v4), v5 kept, checks run first like any publish |
| `restoring` | Q5: restoring | The same publish steps as `publishing` (save, checks match, put live, clear caches, check visitors see v6). Live still shows v5 until done |
| `restored` | Q5: restored | **Live updated**: visitors see the v4 site, saved as v6. A chat message confirms it; v5 stays in Version history |
| `pub-ack` | publish with open findings (warn) | "Before you publish" message plus the acknowledge dialog with the tick box |
| `pub-blocked` | publish with open findings (block-compliance or block-all) | The same dialog with Continue disabled |

#### Copy in C beyond the real checker (builder copy, not compliance copy; review it)
- "Checks run automatically after every change. The results appear here in the chat."
- "Older check" / "Replaced by the newer check below. These results were for the version before your last change."
- "Before you publish" / "3 findings are still unresolved. Review them in the dialog, or go back and fix them here."
- "Ask AI to fix these", "Show in preview", "Jump to results", "publish is off"
- Q3 options: "Pick how to fix each one", "Nothing changes until you choose. Anything you don't choose stays as you wrote it.", "Keep my text", "Apply my choices", "Keep everything as is". The sample rewrites ("a thoughtful advisor", "a patient, clear advisor", "Remove the phrase", "Remove “grew by 12%” and reword the sentence") are placeholders written by the live assistant, which never writes disclosure or legal wording. "I" is the checker's own suggestion.
- Q2 testimonial approval: "Testimonial approval · Pending approval / Approved / Changes requested / Edited · approval voided", "hidden on your live site", "Publishing skips this section", "Send for approval", "Record Red Oak approval", "Publish without the testimonial", the reviewer page text. All of it is builder copy marked **PLACEHOLDER: approval wording to be supplied by legal/compliance.** The mode labels "Email (approval copy + APPROVED)", "External (Red Oak attestation)" and "Off (no gate)" are real (`imports/utils/complianceMode.js:5-9`), as are the Red Oak field names (`imports/utils/externalComplianceAttestation.js:46-59`).
- Preview address hint: "🔒 Only visible to you" (Q4).
- Q5 status and restore: "Not published yet", "Live: … / Preview only: … · changes not live yet", "Publishing v5… · live still shows v4", "Live updated", "Publish failed · live still shows v4", "Clearing old copies from caches", "Checking visitors see v5", "Version history", "Restore previous version", "Restore v4 to your live site?", "Saved as v6 (restored from v4). v5 stays in Version history.", "Restoring never deletes a version. It goes live through the same publish steps and checks as any publish." Builder copy, not compliance copy.
- The partial-state copy is real (`ui/CheckerPanel.jsx:77, 98, 313-317`), with "you can't schedule, email or share this post" adapted to "you can't publish this site".

### P2-3. The real checker C mirrors (read-only code review)

Source: `kartboy16/content-library` **main @ 25956ea0** (Dec 4 2026), path `imports/features/private-posts/`. The checker came from #964 (My posts) through PR #976. Every file cited below is byte-identical on main and on staging @ 8a5e9168, which the first review used, so the line numbers hold. The exceptions are `README.md` and `shared/attribution.js`, which have been re-cited on main. The checker runs when an advisor saves a private ("My posts") post. I checked this read-only through the GitHub API.

#### How it works
- **When it runs:** on every save (create or update) and from the Run check button. The server runs it, and the browser never decides (`server/postCheck.js:2-3`, `shared/checker.js:1-5`).
- **Two groups:** `compliance` and `proofreading` (`shared/constants.js:55`). Each group runs on its own. If one throws, the status is `partial`; if both throw, it's `error`; otherwise it's `ok` (`shared/checker.js:221-247`). A failed run is stored as status `error` (`server/postCheck.js:32-33`).
- **Fields read:** the post's plain text in `name`, `excerpt` and `bodyText` (`shared/checker.js:117-123`). It returns at most 100 findings (`shared/constants.js:57`).
- **Compliance rules are regex placeholders** until Legal supplies the wording (`shared/checker.js:7-8, 13-61`, README line 76):

| Rule id | Label | Matches | Message (verbatim) | Suggestion |
|---|---|---|---|---|
| guarantee | Promissory language | guarantee, guaranteed, guarantees | Avoid promising outcomes. (PLACEHOLDER rule text) | Remove the guarantee or describe it as a goal. |
| risk-free | Risk claim | risk-free, no risk, without (any) risk | Every investment carries some risk. (PLACEHOLDER rule text) | Describe the risk level instead. |
| cant-lose | Promissory language | can't/cannot lose, never lose, sure thing | Avoid saying an investment cannot lose. (PLACEHOLDER rule text) | Remove the claim. |
| outperform | Performance promise | will/always outperform, beat the market | Avoid predicting future performance. (PLACEHOLDER rule text) | aims to improve outcomes (replacement, so **Fix** is offered) |
| superlative | Superlative claim | the best / #1 / number one + advisor, adviser, investment, fund, planner | Superlatives need support. (PLACEHOLDER rule text) | Remove the superlative. |
| past-performance | Past performance | returned / returns of / gained / grew (by) / up + N% | Mentions of past returns need a disclosure. (PLACEHOLDER rule text) | Add disclosure: "Past performance is not indicative of future results." (PLACEHOLDER). Skipped when the text already says "past performance is/does not" |

- **Proofreading:** Repeated word, Extra space, Capitalization ("I" and the start of a sentence), Punctuation (a space after a comma), plus Spelling from a dictionary. A missing dictionary is an error, never a silent pass (`shared/checker.js:66-106, 185-214`).
- **There is no testimonial rule.** The mock does not claim testimonials are flagged. In the `testi` scene the flags come from the **Superlative claim** and **Past performance** rules matching the advisor's quote, and from **Capitalization** on "i".
- **What the owner can do with a finding:** compliance findings can be **Mark reviewed** and proofreading findings can be **Dismiss**ed, each with **Undo** (`shared/constants.js:60-64`, `ui/CheckerPanel.jsx:144-190`). **Fix** shows only when the suggestion is replacement text (`shared/checker.js:139-140, 162`). Today that means `outperform` and the proofreading rules. Past performance has an "Add disclosure" label (`ui/CheckerPanel.jsx:148`), but the rule has no `replace`, so the button doesn't show.
- **Reviewed and dismissed states carry over only while the content is unchanged** (`shared/checker.js:250-268`).

#### Send gate (blocking vs warning)
Source: `shared/sendGate.js:1-69` and `server/gate.js:45`. The mode comes from `resolvePostCheckMode(Meteor.settings)`, which reads the **app-wide** server setting `private.postCheck.mode` (README lines 72-73). It is one value for the whole deployment, not a per-firm or per-advisor setting. These lines were re-checked on main @ 1996ce53 (Dec 6 2026).
- **warn (default):** open findings need the owner's acknowledgement. The owner, or a support or admin user acting for them (`shared/attribution.js:23`), ticks "I've reviewed these findings and want to continue." The acknowledgement is tied to the content hash and to every open finding id.
- **block-compliance:** open compliance findings block, and proofreading findings need the acknowledgement.
- **block-all:** any open finding blocks.
- **Always blocks, in every mode (fail closed):** not checked yet, checked but the content changed since (stale), and a checker error or partial run (`shared/sendGate.js:46-50`). An unknown mode value is treated as block-all (`shared/sendGate.js:16-21`).
- **Error codes and copy** (`shared/constants.js:80-98`): post-check-required, post-check-stale, post-check-error, post-check-unacknowledged, post-check-blocked, post-changed-since-scheduled.

#### UI copy reused verbatim (`ui/CheckerPanel.jsx`)
- **Status chip (68-82):** Not checked · Checking… · Out of date · Couldn't run · *N* to review · No findings
- **Status bar (86-110):** "**Checks** Checking compliance and proofreading…", "**Checks** No findings. Compliance and proofreading both checked.", "**Checks** *N* to review: *c* compliance, *p* proofreading."
- **Checks panel:** the "Checks" title and the Compliance *n* and Proofreading *n* tabs (349-350). The "PLACEHOLDER: compliance rule wording to be supplied by legal." caption (361). Finding cards show the label, the “quote”, the message, "Suggested: …", then Fix, Mark reviewed or Dismiss, and Undo. The "No findings" box says "Nothing to review in compliance." or "No spelling or grammar issues found." (322-324). "Nothing left to review here · *n* resolved." (335). The footer reads "Checked 10:48 AM · Checker v1" with Run again (376-383).
- **Running (288-289):** "Checking compliance and proofreading…" and "This takes a few seconds. You can keep reading. Editing is paused."
- **Acknowledge dialog (420-512):** the title is "Review before you continue". The alert is "*N* findings are still unresolved" with either "You can continue, but you need to confirm you've reviewed them. Your confirmation is saved with the time and your name." (warn) or "Fix or mark reviewed to continue." (blocked). The tick box says "I've reviewed these findings and want to continue." Then the "PLACEHOLDER: acknowledgement wording to be supplied by legal." caption, and the Go back and fix and Continue buttons.
- **Snackbar (`ui/MyPostEditor.jsx:140`):** "Fixed. Checks ran again."

#### Adapted for a website (the wording is new; review it)
- **Channel line:** the real dialog subtitle uses the channel target (`ui/CheckerPanel.jsx:391`: Add to your website / Email my clients / Share on social). The builder needs a new target: **"Publish your website"**.
- **Error copy:** "…You can't schedule, email or share yet." becomes **"…You can't publish yet."** "Your post is saved…" becomes **"Your site is saved…"**. The stale message becomes "This site changed after its last check. Re-run the check, then publish."
- **"Checks run automatically when you save."** becomes "Checks run automatically after every change", because each assistant edit counts as a save.
- **Findings carry a location** ("Home › What clients say") instead of a post field (`name`, `excerpt`, `body`).

#### New in the builder (not in the real checker)
- **Ask AI to fix:** it sends the selected findings to the assistant as a chat turn. The assistant edits the text, and the check runs again on the new version. The assistant never writes disclosure or legal wording itself.
- **Show in preview / click-to-jump,** and highlights drawn in the preview, mapped from finding ranges to the rendered text.
- **Checks re-run before go-live:** the publishing step "Checks match this version" is the gate re-check against the content hash, the same way the schedulers re-check at send time.


### P2-4. Rules applied
- **White-label:** the generated site never links to or shows the FC domain or FC branding. It has no "Powered by" and no FC link in the footer. News page links use the advisor's domain (`example-advisor.ca/news/…`). The FC admin chrome around the builder can say FC; the mocks use the generic "Your Firm Name" logo.
- **Embeds are white-label (Alex, Dec 7 2026, 1:44 PM PT; closes review item c13, widened to every embed):** no embed of any kind on an advisor's website (calculators, widgets, iframes, review or booking blocks) may show FC branding or a visible link to the FC domain. Embeds always show the advisor's branding. An embed's `src` may still be served from FC (same as images and form endpoints).
  - *Acceptance criteria:* every embed renders the advisor's logo/name/colours (or none) and no FC logo, FC name or "Powered by"; no visible `href` inside or around an embed points to the FC domain; an embed that can't meet this isn't offered by the builder.
  - *FC Tester check:* on the live site and the preview, at 1280 and 390, open every page with an embed and inspect the rendered frame: any visible FC branding or any visible link to the FC domain (in the page or inside the frame) is a **FAIL**. A `src` on the FC domain with nothing visible is fine.
  - *Mocks:* no mock shows an embed with FC branding (the current C mock has no embeds; the News page section is native content, not an embed).
- **Form submissions also go to the FTT marketing backup inbox (Alex, Dec 7 2026, 1:49 PM PT; privacy OK; closes review item c15):** by default, every advisor website form submission on an FC-hosted site notifies the advisor **and** the FTT marketing backup inbox (set in config), following the recipient rule in the contact-form appendix of the skills doc. The address lives in configuration, never in code, mocks or tests.
  - *Acceptance criteria:* a submission sends the advisor's notification and one copy to the configured backup inbox; if the backup address is unset, the advisor's notification still sends and an admin alert is raised; the backup address is never shown on the advisor's site.
  - *FC Tester check (at launch, when form testing is allowed):* one test submission arrives at the advisor's test address and at the staging value of the backup inbox config.
  - *Mocks:* the C plan ("Contact form: sends to jane.advisor@example.com, with a backup copy to the FTT marketing backup inbox (set in config)") and both Publish confirm dialogs (new "Contact form" row) show it.
- **Generic data only:** Jane Advisor, Alex Client, Pat Reviewer, Sam Support, Your Firm Name, example-advisor.ca, preview.example.net, compliance@example.com, jane.advisor@example.com, 604-555-0100, 123 Example St.
- **No invented compliance or legal copy:** rule messages are the code's own placeholder text, flagged "(PLACEHOLDER rule text)". The disclosure suggestion, the acknowledgement wording, the site footer disclaimer, the licensing line and the form handler are all marked PLACEHOLDER. The assistant never writes disclosure wording.

### P2-5. Hosting note
Each published site is a static app on **FTT Cloudways servers, which are capped at 40 sites per server**. Publish puts a new site on a server that still has room. When every server is at 40, publishing a new site waits for a new server, which ops provisions by hand. The advisor sees the generic publish error, and support gets an alert. Previews don't use advisor slots (Q4): all drafts live in one shared preview app. If that app runs on a Cloudways server it takes one slot there (that server holds 39 advisor sites); hosting it off the counted servers avoids even that. Alex confirmed the 40-site cap on Dec 6.

### P2-6. In scope / out of scope
**In scope (core + C):**
- Chat UI, plus generation and edits of static HTML and CSS by the assistant
- Draft preview in one shared preview app with owner-only access (Q4), a version per edit, and rollback
- Q5 pilot must-haves: preview-vs-live status, one-click Restore previous version through the publish path, cache-busting with a Live updated check
- Publish flow: domain step, confirm, progress, live, error
- Text extraction per page and section, and running the #964 checker after every edit and again at publish against the version's content hash
- Testimonial approval for compliance-required advisors (Q2 follow-ups: Email and Red Oak routes, hidden until approved, edit voids approval), and the Ask AI to fix options flow (Q3)
- C's check messages, collapsed older results, the pinned strip, highlights and click-to-jump, Ask AI to fix, and the acknowledge or blocked gate
- Phone layout

**Out of scope:**
- Directions A and B
- Live AI prompt tuning beyond v1
- Automatic provisioning of new Cloudways servers
- DNS automation (the existing DNS helper from #845 is reused)
- Real legal or compliance wording
- The optional compliance-officer sign-off email for the whole site before publish (#601 step 4). Per-testimonial approval is in scope
- Letting support staff **start** Log in as (Alex, Dec 7 2026, 10:05 AM PT: "No, keep log in as admin-only for now"). `admin.createLoginTokenForUser` (`server/admin-methods.js:949-990`) stays admin-only
- Admin-only compliance mode, all values (Email, External and Off): a **separate change** (risk:high, Email Campaigns settings and Admin › Users), section 7
- Importing an existing site
- Image and video uploads
- Billing

### P2-7. Estimate (superseded by V11): core + C (real agent hours: cloud build + FC Tester + fix loop)
| Piece | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| Core without preview hosting (chat, generation, versions and basic rollback, publish pipeline, domain step, site-text extraction, form handler with the backup-inbox copy) | 30.5–46.5 h | 7–11 h | 5–8.5 h | 42.5–66 h |
| Q4: shared preview app + isolation + tests | 7–10 h | 2.5–3.5 h | 1.5–2.5 h | 11–16 h |
| C: check results in the chat | 12–17 h | 3–4.5 h | 2.5–4.5 h | 17.5–26 h |
| Q3: Ask AI to fix offers options | 1.5–2.5 h | 0.5–1 h | 0.5 h | 2.5–4 h |
| Q2: testimonial approval | 8–12 h | 2.5–4 h | 2–3.5 h | 12.5–19.5 h |
| **Q5 new:** preview-vs-live status (live/preview state per site, strip + phone line, publish job status with in-progress / done / failed, failure message in chat) | 2–3 h | 0.5–1 h | 0.5–1 h | 3–5 h |
| **Q5 new:** one-click Restore previous version (version list with time and summary, confirm dialog, restore = new version through the same publish path and gates, append-only history, tests) | 2.5–4 h | 1–1.5 h | 0.5–1 h | 4–6.5 h |
| **Q5 new:** cache-busting (content-hashed asset URLs, HTML served no-cache, cache purge after deploy, post-publish check that the live site serves the new version, Live updated confirmation, retry/alert when it doesn't) | 3–5 h | 1–1.5 h | 1–1.5 h | 5–8 h |
| **Builder total** | **66.5–100 h** | **18–28 h** | **13.5–23 h** | **98–151 h** |
| Separate change, risk:high: admin-only `complianceMode`, all values (`updateAdvisorPreferences` allows it only for an admin or a valid Log in as session whose real user has the support or admin role, with the impersonation token passed from SESSettings and MailchimpSettings; editable in Log in as, read-only for the advisor alone; Admin › Users as a second place; confirm step; change history with the real user id, their role and the impersonated advisor; tests for all paths) | 2.5–4.5 h | 1.5–2 h | 0.5–1.5 h | 4.5–8 h |
| **Grand total incl. the separate change** | **69–104.5 h** | **19.5–30 h** | **14–24.5 h** | **102.5–159 h** |

**What changed with the embed and form decisions (Dec 7, 1:44 and 1:49 PM PT):** the grand total goes from **102–158 h to 102.5–159 h** (builder total 97.5–150 h → 98–151 h). Only the backup-inbox copy adds work, inside core (42–65 h → 42.5–66 h): build +0.5 h (a second recipient from config, the unset-config alert) and FC Tester +0–0.5 h (one test submission at launch). The embed rule adds nothing today because the current scope has no embeds; its FC Tester check applies when embeds (calculators, reviews, booking, gap b12) come into scope.

**Earlier, with "keep log in as admin-only" (Dec 7, 10:05 AM PT):** nothing in the numbers. The piece stays **4.5–8 h** and the grand total **102–158 h**. Dropping the support Log in as test to "future" removes one small case from a suite that still covers advisor, admin Log in as, invalid sessions and Admin › Users, which is well inside the ranges. The server rule keeps its support branch unchanged, so no work is removed there.

**Earlier, with the support-staff answer (Dec 7, 9:58 AM PT):** nothing in the numbers. The piece stays **4.5–8 h** (was 4.5–8 h) and the grand total stays **102–158 h** (was 102–158 h). The `canActAsAdmin` check is swapped for a support-or-admin session check that main already has as a pattern (`canOverrideExternalCompliance`, `server/support-impersonation.js:37-64`, which also returns the role); storing the role is one more history field; the support Log in as test is one more case in the same suite. **Not included:** letting support staff *start* Log in as (see the dependency below).

**Earlier, with the Log in as correction (Dec 6, 11:55 PM PT):** the separate piece goes from **3.5–6 h to 4.5–8 h** and the grand total from **101–156 h to 102–158 h**. The builder total is unchanged (97.5–150 h). The added work: resolving the real admin behind a Log in as session (`canActAsAdmin` with the impersonation token passed into `updateAdvisorPreferences`, as `admin.getAdvisorIdentity` already does), an editable control only in that session, history entries that store the real admin id plus the impersonated advisor, and one more test path for FC Tester.

**Earlier, with the admin-only decision (Dec 6, 11:35 PM PT):** nothing in the numbers. The separate change stays **3.5–6 h** (was 3.5–6 h as admin-only Off) and the grand total stays **101–156 h** (was 101–156 h). The scope moved, not grew: the server check gets simpler (reject any `complianceMode` change from a non-admin, instead of checking the target value and the real actor behind log-in-as), which offsets the admin confirm step and change history.

**What changed with Q5 (Dec 6):** was 85.5–130.5 h builder / 89–136.5 h grand. The three pilot must-haves add 12–19.5 h. Core already counted versions, basic rollback and the publish progress/live/error dialogs, so only the new parts are added: the persistent status, one-click restore through the publish path, and cache-busting with a live check. No pilot wait is added (Q5). Assumes the #964 checker, the compliance review email and the Red Oak attestation as they are on main today. Ops work to add servers beyond the 40-site cap isn't counted.

### P2-8. Mobile notes
- The tabs (Chat / Preview with a badge) sit under the top bar. The Version history button is hidden in the top bar at 390, but a one-line live status with a **Versions** link sits under the tabs, and Publish stays visible.
- A check message fills the chat width. On load, the chat scrolls to the latest result's headline, not the bottom of its cards.
- Finding buttons are at least 40 px tall. Show in preview switches tabs, and Jump to results switches back.
- Dialogs are full screen, with the primary button full width at the bottom of the stack.

### P2-9. Decisions

#### Decided
**Q1. Check mode: follow My posts (Alex, Dec 6 2026, 9:02 PM PT, via Chief of Staff: "Follow what happens in private posts for compliance.").**

Publish in the website builder uses the #964 send gate (`evaluatePostSendGate`, `shared/sendGate.js:39-69`) with the same mode setting as My posts. That setting is the app-wide `private.postCheck.mode`, read by `resolvePostCheckMode` (`shared/sendGate.js:16-21`, `server/gate.js:45`). There is no separate builder setting.

| Mode (`private.postCheck.mode`) | Open compliance findings | Open proofreading findings |
|---|---|---|
| `warn` (**default**: unset or empty) | Need an acknowledgement (the tick box) | Need an acknowledgement |
| `block-compliance` | Block Publish | Need an acknowledgement |
| `block-all` | Block Publish | Block Publish |
| any other value | Treated as `block-all` (fail closed) | Treated as `block-all` |

- **Always blocks Publish, in every mode (`shared/sendGate.js:46-50`):** the site has not been checked (`post-check-required`); it changed since its last check (`post-check-stale`, a content-hash mismatch); or the check status isn't `ok`. The last case covers both a full checker error and a **partial** run where only one group ran (`post-check-error`).
- **Findings that are resolved don't count:** compliance findings marked reviewed and proofreading findings dismissed are no longer open, so they don't block or need an acknowledgement.
- **The acknowledgement is valid only** when it comes from the owner, or from a support or admin user acting for them (`shared/attribution.js:23`). It must match the current content hash and cover every open finding id (`shared/sendGate.js:58-67`).
- **Effect on the mock:** none needed. `pub-ack` is warn, `pub-blocked` is block-compliance or block-all, and `error`, `partial` and `checking` turn Publish off. The `pub-blocked` mock note now names the shared setting.
- **Effect on the estimate:** none. The estimate already assumed reusing the #964 gate and setting.

**Q2. Testimonials (Alex, Dec 6 2026, 9:05 PM PT, via Chief of Staff): "We should have two different modes, one for advisors requiring compliance and one for advisors that do not require compliance."**

*Superseded first reading:* Chief of Staff first read this as "no testimonials for compliance-required advisors". Alex corrected it at 9:14 PM (below); the decline scene is removed.

*The flag to reuse (it already exists on main @ 1996ce53, read-only through the GitHub API):* the per-advisor preference **`complianceMode`** on `AdvisorPreferences`.
- **Where it lives:** an allowed field at `imports/collections/advisor_preferences.js:52`, validated at lines 83-84. Values are `email`, `external` and `off` (`imports/utils/complianceMode.js:3`), labelled "Email (approval copy + APPROVED)", "External (Red Oak attestation)" and "Off (no gate)" (lines 5-9).
- **How it resolves:** `resolveComplianceMode(prefs)` (`imports/utils/complianceMode.js:23-27`). An explicit value wins. Otherwise the legacy `compliance` advisor category resolves to `email`, and anything else to `off`. It never auto-assigns `external`.
- **Server read:** `loadAdvisorComplianceMode(advisorId)` (`server/compliance-gate.js:6-9`) already reads it server-side for email sends.
- **Where it's set:** admin user edit (`imports/ui/AdminUserEdit.jsx:597`) and Email Campaigns settings (`imports/ui/EmailCampaigns/SESSettings.jsx:758-765`, "Compliance mode is per-advisor").
- **Proposed rule:** compliance is required when `resolveComplianceMode(prefs) !== 'off'`, so both `email` and `external` count. The builder reads it on the server for every generation and edit and never trusts the client. No new setting is needed.
- **Rule:** compliance is required when the resolved mode is `email` or `external` (Alex confirmed External counts). `off` means testimonials go live with no approval (scene `testi`). The #964 checks run for everyone either way.

**Q2 follow-ups (Alex, Dec 6 2026, 9:14 PM PT, via Chief of Staff):** (1) "I want compliance to have a testimonial section too but we'll need to have a compliance mechanism/approval process." (2) External (Red Oak) counts as compliance required. (3) Only admins can set complianceMode to off; advisors can't switch it off themselves. **Then at 11:35 PM PT, via Chief of Staff:** "Compliance mode should be admin only change". So every compliance-mode change (Email, External and Off) is admin-only. **Corrected at 11:55 PM PT:** "Log in as should be able to change it". **Dec 7, 9:58 AM PT:** "Support staff using log in as can change compliance mode too", so any valid Log in as session (admin or support) can change it.

*Proposed testimonial approval flow (for Alex to confirm; scenes `t-pending` … `t-publish`):*
- **Reuse each advisor's existing route.** **Email mode:** the testimonial goes to the advisor's compliance contact (`complianceOfficerName` / `complianceEmail`, `imports/api/ap.js:50-51`) through the existing compliance review email (`buildComplianceReviewEmailHtml`, `imports/utils/sesFromEmail.js:141`; sent from `server/ses-methods.js` ~589). **External mode:** no email; the advisor records the Red Oak approval with the existing attestation fields and validation (`buildExternalAttestationRecord`, `imports/utils/externalComplianceAttestation.js:46-80`; method `compliance.recordExternalAttestation`, `server/external-compliance-methods.js:72`). The admin/support override with a typed reason (`compliance.recordExternalOverride`, line 115, admin or support only at 138) stays available.
- **Hidden until approved:** an unapproved testimonial never appears on the live site, and Publish skips that section (the rest of the site publishes). The preview and chat show the state.
- **Any edit voids the approval.** The approval is stored against the testimonial's exact text/version. **Finding:** today `hasValidExternalAttestation` (`externalComplianceAttestation.js:82-89`) stores `campaignVersion` but never compares it, so editing a campaign does **not** void a Red Oak attestation. The builder must compare the version (and the campaign gap is worth its own fix).
- **States:** Pending approval · Approved · Changes requested (reviewer note) · Edited (approval voided) → Send for approval.
- **Email-link rule:** a link in an approval email only opens a page. Approving or requesting changes takes a POST button on that page, with a one-time, expiring token. This is the existing campaign pattern: `EmailCampaignApprovalLanding.jsx` calls `approvalLink.inspect` on load (line 230) and `approvalLink.confirm` only on a click (316; approve handler 356-372).
- **No invented wording:** all approval, reviewer and attestation copy is PLACEHOLDER until legal/compliance supplies it.

*Admin-only compliance mode, all values (decided Dec 6 2026, 11:35 PM PT: "Compliance mode should be admin only change"; corrected 11:55 PM PT: "Log in as should be able to change it"; then Dec 7 2026, 9:58 AM PT, via Chief of Staff (card pick): "Support staff using log in as can change compliance mode too". The Dec 7 answer supersedes the `canActAsAdmin`-only rule from Dec 6, 11:55 PM. **Then Dec 7 2026, 10:05 AM PT, via Chief of Staff:** "No, keep log in as admin-only for now", so support staff can't start Log in as and that is out of scope (section 6). Separate change, risk:high, its own PR and estimate in section 7; mock: [compliance-mode.html](compliance-mode.html)):*
- **Today on main an advisor can change their own mode, to any value:** Email Campaigns settings saves through `updateAdvisorPreferences` (`imports/ui/EmailCampaigns/SESSettings.jsx:295-303, 405-407`, Compliance Settings at 750-765; same in `MailchimpSettings.jsx:199`). The server method allows the owner or an admin (`imports/collections/advisor_preferences.js:139-142`), and `complianceMode` is an allowed field (52, normalized 83-84).
- **Who can change it:** anyone in a **valid Log in as session** inside the advisor's Email Campaigns settings, and an admin in **Admin › Users**. Log in as stays admin-only for now (Dec 7, 10:05 AM), so **only admins hit this today**; the support-staff scenes in the mock carry a "Not in this build" banner. All three values (Email, External, Off), always with the confirm step. **The advisor on their own sees it read-only**, with "Your compliance mode is set by your administrator" and a contact-admin note (PLACEHOLDER wording), and no control.
- **Server rule:** `updateAdvisorPreferences` accepts a `complianceMode` change only when **(a)** the caller is an admin (`isAdminUserId`, `server/support-impersonation.js:28`), or **(b)** it's a valid support impersonation session (`getValidImpersonationSession`, 102-120: matching token hash, `targetUserId` is the caller, not revoked, not expired) whose real user (`session.supportUserId`) has the **support or admin** role (`isSupportOrAdminUserId`, 32-35; `isSupportUserId`, 30). The method takes an optional `impersonationToken` argument, as `admin.getAdvisorIdentity` does (`server/admin-methods.js:997-1005`). Main already has this exact check as a pattern: `canOverrideExternalCompliance` (`server/support-impersonation.js:37-64`) returns `admin-impersonation` or `support-impersonation` with the real user id. Unlike that helper, a support user acting on their own account (no session) does not pass. **Kept as is on purpose:** the support branch costs nothing and means nothing changes here if support Log in as is added later; today only admin sessions reach it.
- **How main grants the support role:** roles are `alanning:roles` (Roles@4) checked through `resolveUserIsInRole` (`server/support-impersonation.js:18-24`, from `imports/utils/userRoles`); `isSupportUserId` checks the `support` role (line 30). A session stays valid only while its real user still has support or admin, otherwise it is revoked on the spot (`getValidImpersonationSession`, 115-120). Code search found the `support` role assigned only in tests (e.g. `tests/727-support-reconnect.test.js`), not in an app UI, so support users are set up outside the app today.
- **Log in as stays admin-only (decided Dec 7, 10:05 AM; read-only, main @ 1996ce53):** on main only an **admin** can *start* Log in as. `admin.createLoginTokenForUser` (`server/admin-methods.js:949-990`) requires `isAdmin(this.userId)` (955-956), or an existing session whose real user is an admin (957-963), else "Admin only". That stays as it is: letting support staff start Log in as is **out of scope** (section 6) and not in the estimate.
- **Admin › Users:** already sets the mode (`imports/ui/AdminUserEdit.jsx:597`), saved by `admin.updateAdvisorDetails` (`server/admin-methods.js:774`, admin-only check at 804-806, writes `complianceMode` at 864-867).
- **Confirm step** on every path when the value changes (from → to, "Recorded as Sam Support (support), via Log in as Jane Advisor", "Sam Admin (admin), via Log in as Jane Advisor" or "Sam Admin (admin), Admin › Users").
- **Change history:** each entry stores the **real user id** (`session.supportUserId`, or the admin's own id), **their role** (support or admin), the **impersonated advisor** (for Log in as), the path, the time, and the old and new value. Shown as e.g. "Sam Support (support, via Log in as Jane Advisor) · Email → External". The advisor is never recorded as the actor.
- **Tests:** a plain advisor is rejected for all three values and the stored value is unchanged; admin Log in as succeeds and logs the admin; an expired, revoked or invalid impersonation session (or one whose real user lost the role) is rejected; Admin › Users succeeds and logs the admin; the advisor's other preference fields still save. *Future, not in this build:* support Log in as succeeds and logs support. Its fixture can't be created through the real entry point while `admin.createLoginTokenForUser` is admin-only.

**Q3. Ask AI to fix (Alex, Dec 6 2026, 9:06 PM PT, via Chief of Staff): "It should always notify the advisor in the chat and give the advisor options."**
- Ask AI to fix **never rewrites flagged text on its own.** It posts a chat message with rewrite options for each finding (up to 3) plus **Keep my text**.
- **Nothing changes until the advisor chooses.** The site text, highlights and check results stay as they are.
- Picking an option applies only that rewrite as a new version, with a diff and Undo, and the check runs again. Keep my text leaves the finding open (mark it reviewed, acknowledge it at Publish, or ask for other options).
- The assistant never writes disclosure or legal wording, and the sample rewrites in the mock are placeholders. Scenes: `fixopts` (options, nothing changed yet) and `aifix` (choices applied, re-checked).

**Q4. Previews (Alex, Dec 6 2026, 9:12 PM PT, via Chief of Staff): "Can I have one app where all reviews [previews] reside and make sure that each user never can access another users preview accidentally??? That's my major worry."** He also confirmed the 40-site cap.

*Decision:* **one shared preview app for all advisors and all servers**, kept out of the 40-site cap (section 5). **Cross-advisor isolation is the top requirement.**

*Isolation requirements, proposed by Chief of Staff, for Alex to confirm:*
1. **Owner-only:** a preview opens only for its owning advisor while signed in to FC. The server checks ownership on **every request, including assets** (CSS, images, fonts). A non-owner gets a **404, never a 403** (no hint the preview exists).
2. **Unguessable ids:** long random ids (at least 128 bits, e.g. `/p/7Kq9xV2mT4bR8wZ3nL6cJ1`), never names, domains or sequential numbers.
3. **No discovery:** no listing or index page; `X-Robots-Tag: noindex` header **and** `<meta name="robots" content="noindex">`; `robots.txt` Disallow all.
4. **Tests:** an automated cross-advisor test (advisor B gets 404 on advisor A's preview page **and** its assets; signed out gets 404; an expired or tampered token gets 404) plus an FC Tester check on staging with two test advisors.
5. **No sharing for now.** Any future share link outside FC must be time-limited and revocable, and needs Alex's OK first.

*How it works (design, following patterns already on main @ 1996ce53):*
- **Separate origin.** The preview app runs on its own host (placeholder `preview.example.net`), never on FC's origin, because generated site HTML/JS must not run where FC's login token lives (Meteor keeps it in localStorage).
- **Token in the path, no cookies.** FC's login can't be shared with another origin, and third-party cookies in an iframe get blocked. FC mints a short-lived signed token for the viewer and the preview loads as `/p/<previewId>/t/<token>/…`, so every asset URL carries it and is checked. FC re-mints on expiry. This is the existing private-post preview pattern: HMAC-SHA256 tokens with a 15-minute TTL, verified with `timingSafeEqual` (`imports/server/postVisibility.js:145-185`, `PREVIEW_TTL_MS`).
- **Who gets a token:** FC checks the viewer server-side before minting: the owner, an admin, or a live "log in as" session for that advisor. Same rule as `/html-post` private posts, which serve a non-public post only to its advisor or with a preview token minted for owner, admin or support-as-owner, and otherwise return "the same plain 404 as a missing post" (`server/api/html-post-serve.js:7-12, 56-63`).
- **Log in as:** sessions last up to 24 h (`DEFAULT_IMPERSONATION_TTL_MS`, `server/support-impersonation.js:8`) and are valid only while not revoked and unexpired (`getValidImpersonationSession`, 102-120). Support acting as the advisor gets a token for that advisor's previews only, so it can't reach another advisor's. An ended session gets no new token, and an already-minted one dies within 15 minutes.
- **Response headers:** `Cache-Control: private, no-store`, `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer` (keeps the token out of Referer). Matches private media, which serves signed short-lived URLs, 404s "Not found" on any failure, and sets `noindex` and `private, no-store` (`imports/features/private-media/server/routes.js:1-9, 39-48, 136-150`).
- **Test pattern to copy:** `tests/private-post-leak.test.js:117` (private post is a plain 404 signed out and for another advisor) and `:138` (preview tokens minted for owner/admin/support-as-owner only).
- **White-label:** previews are advisor-only (FC staff included), not client-facing, so FC branding on the preview host would be allowed by the rule. Still proposed: a generic host with no FC name, because advisors share screenshots, and the generated content never links to FC either way.
- **Stale plan on main:** `.cursor/plans/ai-conversational-site-create-edit.plan.md` (#70, Sep 17 2026, fb185915) assumes a Cloudways WordPress app per site, edits on a staging or live site, and prototyping on the playground. #601's static sites plus one shared preview app supersede it; the builder agent should ignore it (or it should be marked superseded).
- **Mock:** the preview address bar shows `preview.example.net/p/7Kq9xV2mT4bR8wZ3nL6cJ1` with "🔒 Only visible to you" on every C scene.

**Q5. Hand-run pilot (Alex, Dec 6 2026, 9:27 PM PT, via Chief of Staff):** Alex agreed that **the existing hand-run pilot site already counts as the pilot.** It has been edited with an AI chat and released preview-then-main since late October. **No new pilot and no waiting.**

*Pilot findings (evidence, anonymised; per Chief of Staff):*
- **4 small releases over 3 days (Oct 23 – Nov 1), none broke anything.** Editing with an AI chat worked; the risk is not the editing itself.
- **The pain was around releasing:** knowing the deploy status, stale caches showing the old version, and wanting an obvious "restore previous version".
- **The copy went live with no compliance check.** That is exactly the gap Q1 (the #964 gate at Publish) and Q2 (testimonial approval by compliance mode) close, so the pilot supports keeping both gates mandatory.

*Must-haves added to C and this contract:*

| Must-have | Already in the mocks/contract before Q5 | Added now |
|---|---|---|
| Clear preview-vs-live status | Partly: Publishing, Live and Publish error **dialogs** (live site unchanged on error), and "Draft v5" in the top bar | A persistent **status strip** above the preview (what's live, what's preview only, last published time, publishing / live updated / failed), a phone line under the tabs, chat messages for **Live updated** and **Publish failed** |
| One-click Restore previous version | Partly: per-edit **Undo this change**, a Version history **button** with nothing behind it, "roll back from Version history" text, "versions and rollback" in core scope | Scenes `versions`, `restore-confirm`, `restoring`, `restored`: version list with time and summary, one-click **Restore previous version**, confirm dialog. Restore saves a new version (v6 restored from v4) and goes live **through the same publish path**: checks must match that version, the Q1 gate and Q2 testimonial approvals apply, and history is never deleted |
| Cache-busting + Live updated | Partly: a "Checking the site loads" publish step | Content-hashed asset URLs (e.g. `/assets/site.<hash>.css`), HTML served `Cache-Control: no-cache`, a cache purge after every deploy, then a check that the live site serves the new version (a version marker in the HTML) before saying **Live updated**. If the check fails: retry, then a "Live, but some visitors may still see the old version for a few minutes" warning and a support alert (wording PLACEHOLDER, not mocked) |
| Publish failed state | Already there: `pub-error` (live site unchanged, Try again, Contact support) | Kept; added the chat message and the red strip |

*Read-only check of main @ 1996ce53 for versioning, restore and cache patterns:*
- **No site versioning, restore or cache purge exists on main.** Nothing wraps a Cloudways app backup/restore or a Varnish/CDN purge; the purge needs a new `cloudwaysApi` method. The Cloudways backup/restore work is still a plan (#165, offboarding: backup then stop the app; open, not built).
- **`cloudways.getOperationStatus`** (`imports/api/cloudwaysApi.js:171-196`) polls an async Cloudways operation and maps an expired one to `operation-expired`. Reuse it for "publishing / done / failed" if a deploy step runs as a Cloudways operation.
- **`cloudways.writeRemoteFile`** (`imports/api/cloudwaysApi.js:1151-1162`) keeps a `.cl-backup-<timestamp>` copy of a file before overwriting it. A single-file safety copy, not a version list; the builder keeps its own version records instead.
- **Restore pattern to copy (#727, `server/website-publisher/wp-connect/delivery-restore.js`):** a read-only preview of what the restore will do feeds the confirm dialog (`disconnectPreview`, 56-73); the confirm copy only claims what's known (`known`, 21-42); a failed later step undoes the switch (`undoDeliverySwitch`, 101-107); a history record is written (`recordDisconnect`, 110-127). The restore confirm and "live still shows v5 until done" follow this.
- **Approved-snapshot pattern (#666, `tests/header-footer-approval-snapshot.test.js`):** an approved campaign sends the header/footer captured at approval, not what's live later. Same idea as binding a testimonial approval to its exact version (Q2).
- **Not reusable:** `server/published-website-history.js` / `imports/utils/publishedWebsiteHistory.js` track which articles were published to advisor websites (backfill), not site versions.
- The old `.cursor/plans/ai-conversational-site-create-edit.plan.md` (edits on staging or live WordPress) has no restore or cache design either.

**Embeds white-label and form backup inbox (Alex, Dec 7 2026, 1:44 and 1:49 PM PT, via Chief of Staff):** review item **c13 resolved and widened**: no embed of any kind may show FC branding or a visible link to the FC domain, and embeds show the advisor's branding. Review item **c15 resolved**: every form submission also goes to the FTT marketing backup inbox (set in config) by default. Both are rules in section 4 with acceptance criteria and FC Tester checks.

*Still open from the build-process review (#601 comments 7491454448 and 7491822597):* gaps b1–b12, conflicts c1–c12, c14 and c16, and the PageSpeed threshold. (Update Dec 7: c14 and the PageSpeed threshold are now resolved, and the mapping is in V10.) They are review proposals, not part of this contract yet, and wait on Alex and marketing.

#### Still waiting on Alex
- **(a)** Do the Q4 preview isolation requirements and the Q2 testimonial approval flow look right?
- **(b)** Should Software developer check the Red Oak `campaignVersion` attestation gap read-only? (`hasValidExternalAttestation`, `imports/utils/externalComplianceAttestation.js:82-89`, stores the version but never compares it.)
