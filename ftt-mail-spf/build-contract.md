# FTT Mail: SPF-aware custom-domain setup. Build contract

**Mocks:** https://kartboy16.github.io/fc-mocks/ftt-mail-spf/ (hub, one page and one image per state)
**Brief:** `/workspace/plans/ftt-mail-spf-merge-mock-brief.md` (Alex, Dec 5 2026)
**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a State 2 option and a State 5 option.
**Risk:** `risk:high`. It makes server-side DNS lookups of advisor-supplied domains, can write to a client's DNS through a third-party API, stores a backup of DNS records, and edits `imports/ui/EmailCampaigns/**` (the Oct 31 path floor applies). Staging first, Alex merges, PR by ftt-dev-bot, FC Tester before any promote.
**Audience:** FTT staff only (admins, or support using "Log in as"). Not shown to advisors or their clients.
**Research:** read-only clone of `kartboy16/content-library` at `origin/staging` `e351453` in `/tmp`. Nothing was git-written in `/workspace/content-library`. Everything below is read from code; nothing was run.

## 1. Problem

The "TXT Record (SPF)" box in the custom-domain flow is static. `server/ses-campaign-service.js` `verifyDomain()` returns `spfRecord: 'v=spf1 include:amazonses.com ~all'` for every domain and the UI shows it as "add this". Advisors on Microsoft 365 or Google already have an SPF record. A domain may only have one, so following the box gives two and receivers reject all mail. The new box reads the domain's real DNS, works out the one correct record, shows what changes, and either lets staff copy it or (GoDaddy only) apply it after a confirm.

## 2. What exists today and what must be built

| Piece | Exists? | Where (staging `e351453`) |
|---|---|---|
| Panel "Email Campaign From Settings", default / own-domain toggle, From Name / From Email | Exists | `imports/ui/EmailCampaigns/SESSettings.jsx` (accordion at L488). |
| "Custom domain" heading, amber "Step N of 4" alert, Domain Name + Verify Domain | Exists | `SESSettings.jsx` L574–625. Gated by `ses.canManageCustomDomain`. |
| Verified Domains chips (green check / amber warning, click opens dialog, x removes, Check Status) | Exists | `SESSettings.jsx` L627–647. |
| "DNS Records to Add" accordion with the five record boxes | Exists | `SESSettings.jsx` L649–710. Boxes: `_amazonses` verification, three DKIM CNAMEs, SPF. |
| "DNS Records for {domain}" dialog with the same boxes | Exists | `SESSettings.jsx` L880–940 (SPF box at L921). |
| The SPF value | Exists, **static** | `verifyDomain()` in `server/ses-campaign-service.js` L428–445 (also returns a DMARC `p=none` suggestion, which is the subject of #845). Methods `ses.verifyDomain` / `ses.checkDomainVerification` in `server/ses-methods.js` L1342 and L1371. |
| DNS lookups of a domain's TXT/NS records | **Not found** for this purpose | Node `dns` is used only by `server/ses-link-inspector.js`, `server/website-php/site-test.js` and the SSRF guard in `imports/features/social-csv-upload/server/imageCheck.js`. No `resolveTxt` call anywhere. |
| SPF parser, merger, lookup counter | **Must build** | Pure functions with unit tests (see section 6). |
| GoDaddy DNS API client | **Must build** | The only "godaddy" matches in the repo are unrelated (`imports/api/cloudwaysApi.js`, `MigrateViaSSH.jsx`). |
| Audit log for the backup | **Not found by name** | No `AuditLog` collection turned up in a search of `server` and `imports`. Confirm where the "audit log" in the brief lives, or add a small `dnsChangeBackups` collection. |
| Status chip beside each domain chip | **Must build** | New. Informational only. |
| New SPF box, State 0 to State 5 | **Must build** | New components under `imports/ui/EmailCampaigns/`. Existing MUI patterns only (outlined `Paper`, `Alert`, `Chip`, `Dialog`). |

## 3. Screens and states

Every state has a page and a PNG at 1280 px in the hub. State 2 also has the 390 px view.

| Group | States | Notes |
|---|---|---|
| 0 | Checking; couldn't check (warning with Try again) | Skeleton plus "Checking janefirm.ca's current DNS…". Never an error wall. |
| 1 | No SPF record; with GoDaddy Apply; after Re-check found; after Re-check not found yet; confirm for a new record | Apply button is **absent** (not disabled) when unavailable, with a one-line "paste it instead" help line. |
| 2 | Merge needed, **Option A** (Before / After side by side) and **Option B** (part-by-part list), each for the paste route and the Apply route; confirm dialog; 390 px view | The main state. |
| 2 variants | Already included; included through another service; two SPF records (blocking); too many lookups (blocking); needs manual review (redirect); no ending rule; allows anyone (`+all`); very long record; "extra spaces tidied" note | Same layout, different alert. |
| 3 | Progress (five steps); progress with Technical details open; success | Opens as a dialog after Apply. Steps: read, compare, back up, update SPF only, read back. |
| 3 failures | 401, 403, 404, 422, 429 with countdown, network or timeout, DNS changed since review, written but couldn't confirm, mismatch and restored, mismatch and restore failed | Each: plain title, one-line cause, next step, collapsed Technical details. |
| 4 | Paste fallback for GoDaddy (ineligible), Cloudflare, Microsoft 365, unknown host | State 1 or 2 with no Apply, plus one short "Where is your DNS hosted?" paragraph. |
| 5 | **A** no input needed; **B** one-time token dialog; bad token | Alex chooses. |
| Chip | `SPF ok`, `SPF: add record`, `SPF: needs merge`, `SPF: 2 records`, `SPF: too many lookups`, `SPF: unknown` | Icon plus text. Informational only. |
| Dialog reuse | "DNS Records for janefirm.ca" with the new SPF box | See section 5. |

### Recommendation and the choices Alex needs to make

- **State 2: recommend A.** Before and After side by side (stacked on a phone), the added `include:amazonses.com` highlighted green and also written out as "added: include:amazonses.com". It shows exactly what the DNS provider will hold. B (a table of kept and added parts, then the new record) is easier to read aloud on a call and handles very long records well. Both are mocked.
- **State 5: no recommendation from design; mocked both.** A is the least work for the person on the call. B needs a client-created token but keeps FTT from holding access to client DNS. This is a product and security choice for Alex.
- **Confirm dialog:** a grey "No changes made yet" pill at the top, a footer reading "Nothing written yet", and an orange-outlined box "Clicking Apply to GoDaddy is the first moment anything is written." Apply is never a single click from the panel.

## 4. Copy

All copy in the mocks is proposed. None is compliance or legal wording. Key strings (full text is in the pages):

- Panel and step names are today's: "Email Campaign From Settings", "Custom domain", "Step 2 of 4: Add DNS records", "Verified Domains", "DNS Records to Add".
- State 0: "Checking janefirm.ca's current DNS…"; "We couldn't check janefirm.ca right now".
- State 1: "janefirm.ca has no SPF record yet. Add this one record."; "Add this as a new TXT record. Do not add a second SPF record later."; "Found it. janefirm.ca now has one SPF record that includes FTT Mail."; "Not found yet. DNS changes can take a few minutes."; "Apply for me isn't available for this domain; paste it instead."
- State 2: "janefirm.ca already has an SPF record. We'll add FTT Mail to it instead of adding a second one."; "DNS lookups used: 2 now, 3 after (limit 10)"; "Everything else in your record stays. The ending -all is kept as is."; buttons Copy new record, Re-check, Review & apply.
- Confirm: "Apply this change to janefirm.ca's DNS?"; "Your other TXT records (2) will be left untouched"; buttons Cancel, Apply to GoDaddy.
- Failures use the brief's titles, causes and next steps verbatim.
- Headings avoid acronyms. Terms such as "RFC 7208" appear only inside Technical details.

## 5. Which states to reuse in the "DNS Records for janefirm.ca" dialog

Reuse the **same SPF box component**, read-only apart from Copy and Re-check: State 0, State 1, State 2 and all its variants, State 4's host help, and the status chip. The dialog does not host the Apply route: State 3, State 5 and the confirm dialog stay in the panel. From the dialog, "Review & apply" closes it and opens the confirm dialog from the panel, so two dialogs never stack. Mock: `s6-dialog-reuse.html`.

## 6. Behaviour rules

1. **One SPF record, ever.** The UI never offers "add a second TXT record" when one exists. Two found: blocking, no copy, no Apply.
2. **Nothing is written before Apply and the confirm dialog.** Read, compare, back up, update SPF only, read back.
3. **Merge:** insert `include:amazonses.com` before the ending rule (`-all`, `~all`, `?all`, `+all`). Keep every other term and the ending rule as is. If there is no ending rule, add none. If the record has `redirect=`, do not merge (manual review). If it already includes `amazonses.com`, directly or through another include, change nothing.
4. **Lookups:** count DNS lookups by following `include`, `a`, `mx`, `ptr`, `exists` and `redirect`. After the merge, more than 10 is blocking. Counting needs recursive lookups with a depth and time cap.
5. **Long records:** over 255 characters, publish as one record split into 255-character parts.
6. **Apply route:** read apex TXT records, re-read and compare with what was reviewed, store a backup, replace the apex TXT set with every other record unchanged, read back. If the read-back differs, restore the backup. If the restore fails, show the backup values to copy.
7. **Secrets:** tokens and keys are never logged or returned to the client; Technical details show them as dots. A State 5B token is used for one run and not stored.
8. **Status chip** is informational. It never blocks using a domain.
9. **Fetch safety:** DNS lookups only for the domain being set up; the GoDaddy client calls only the GoDaddy API host. No user-supplied URLs are fetched.
10. **Accessibility:** icon plus text for every status; copy buttons are labelled ("Copy name @", "Copy value"); `details` elements are keyboard operable; dialog focus starts on the title and returns to the opener; the Before/After diff has the text equivalent.

## 7. Data model changes

Additive only.

- Per-domain SPF result cached on the tenant's domain object (`verifiedDomains[]`): `spf: { status, checkedAt, recordCount, currentRecord, lookups: { now, after }, host }`. The chip reads `status`.
- `dnsChangeBackups` (new, or the existing audit log if one is found): `{ advisorId, domain, at, by, before: [records], after: [records], result }`.
- New server methods (admin or acting-as only, like `ses.verifyDomain`): `ses.spfCheck(advisorId, domain)`, `ses.spfApply(advisorId, domain, { reviewedHash, token? })`. A shared pure module for parse, merge and count.
- `verifyDomain()` keeps returning the static `spfRecord` as the fallback for the DMARC and DKIM boxes, but the SPF box stops using it.

## 8. In scope and out of scope

**In scope:** everything on the hub: States 0 to 5, the chip, the dialog reuse, mobile layout, unit tests for the parser, merger and counter, tests for each failure with a faked GoDaddy API, and host detection from the domain's name servers.

**Out of scope:** DMARC and DKIM changes (see #845); other DNS hosts' write APIs (Cloudflare, Microsoft 365 are paste-only); any advisor-facing view; changing the Domain Name or Verify Domain flow; any new compliance or legal wording; sending email.

## 9. Desktop and mobile notes

Desktop: content stays inside the current panel (about 720 px). Before and After are two columns with an arrow. Mobile (390 px): Before and After stack with a down arrow, buttons are full width and at least 44 px tall, the dialogs fill the width, and nothing scrolls sideways. Records wrap at spaces and break inside very long tokens.

## 10. Defaults and assumptions in the mocks

- GoDaddy shown as the only Apply host; others paste.
- Lookup counts, the GoDaddy error messages, record counts and verification strings are made-up samples.
- The hosted-DNS detection (State 4) is assumed to come from the domain's name servers; unverified.
- The "audit log" is assumed to exist or be added (see section 2).
- The 429 countdown is 40 seconds as in the brief.
- Step 3 (backup) failing is not in the brief; the mocks do not show it. Proposed behaviour: stop before writing and say nothing was changed.

## 11. Estimate (agent time)

Cloud agent build, then FC Tester, then the fix loop. Real agent time, not human days. From reading the code, not measured.

| Phase | Build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| 1. Paste route: States 0, 1, 2 with variants, 4, chip, dialog reuse, parser, merger, counter, host detection | 5–7 h | 1.5–2 h | 1.5–2 h | **8–11 h** |
| 2. Apply route with State 5 **A** (staff-held access), States 3 and failures, backup | 4–6 h | 1.5–2 h | 1–2 h | **6.5–10 h** |
| 2. Apply route with State 5 **B** (one-time token) instead | 5–7 h | 1.5–2 h | 1–2 h | **7.5–11 h** |
| Both phases together (A or B) | | | | **about 15–21 h** |

State 2 Option A or B changes the estimate by under an hour. Phase 2 testing needs either a GoDaddy test account or a faked API; with only a faked API the real error shapes are unverified.

## 12. Risks

- A wrong merge breaks a client's mail. The confirm dialog, backup, read-back and restore exist for this.
- Recursive lookup counting can be slow or loop; cap depth and time.
- Holding access to client DNS (5A) or handling a client token (5B) is a security decision.
- GoDaddy API availability and eligibility vary by account.
- Shared collections with appsforadvisors: additive fields only.

## 13. Verified vs assumed

**Verified (read in code on staging):** the panel structure, the chips, the DNS boxes and the dialog; the static `spfRecord`; no existing DNS TXT lookup or GoDaddy client.
**Assumed (not run, not measured):** all estimates; the GoDaddy API shapes; host detection from name servers; the audit-log location; sample numbers and messages in the mocks.
