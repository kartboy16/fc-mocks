# #601 AI website builder: build contract (Direction C, picked)

**Status:** Alex picked **Direction C (check results in the chat)** on Dec 6 2026 at 8:23 PM PT. Relayed by Chief of Staff, his words were: "I feel like the check results makes the most sense in the chat". **Not agent-ready. No build yet.** The roadmap has it later in December or January. #601 is still marked idea / parked, Questions 1 (check mode), 2 (testimonials and compliance modes) and 3 (Ask AI to fix) were decided by Alex on Dec 6 2026 (section 9). The Q2 interpretation still needs his confirmation, and Q4 and Q5 are still open.

**Problem in one sentence:** advisors can't build or change their own website inside FC, so they use outside AI site builders that have no compliance check, no FTT hosting and no support contact.

Mocks: [hub](./) · **[C. Checks posted in the chat](c-chat.html) (picked)**. Add `?s=<scene>` for a scene and `&phone=1` for the 390 view. A ([panel](a-panel.html)) and B ([tab](b-tab.html)) are archived alternatives, not chosen and out of scope.

**Scope = core + C.** Build only from `c-chat.html` and this contract.

## 1. Core screens

- **Layout:** chat on the left (400 px) and a live preview of the draft site on the right. The FC app rail stays on the left. The top bar holds the title, the site and draft version, Version history and Publish.
- **Chat:** an empty state with 4 prompt suggestions. The advisor's messages are on the right and the assistant's on the left. The assistant replies with a plan and **Build it** / Change something, then a build progress list, then "Your site is ready". Every edit reply shows a before/after diff with **Show changes** and **Undo this change**.
- **Preview:** a browser frame showing the draft address (`jane-advisor.example.net`, placeholder host) and the page picker. The site's own nav (Home, About, Services, Contact, News) switches pages. Changed blocks get a green outline tagged "Changed" or "Added", and the preview scrolls to them. Flagged text is highlighted in orange for compliance and red for proofreading. Clicking a highlight selects its finding card in the chat.
- **Publish:** step 1 picks the address (own domain `example-advisor.ca`, or a free subdomain on a generic host). If findings are still open, the real acknowledge step follows. Step 2 confirms, then come publishing (which includes "Checks match this version"), live, and error.

## 2. Direction C: check results in the chat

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

### Scenes (`c-chat.html?s=`)
| Scene | State | What it shows |
|---|---|---|
| `start` | empty | Empty chat with suggestions and the line "Checks run automatically after every change. The results appear here in the chat." Empty preview skeleton, Publish off |
| `typed`, `plan`, `generating` | before the first check | Prompt, plan, build progress ("Checks run when it's done") |
| `checking` | loading | "Checking…" message with the real running copy, pinned strip spinner, Publish off |
| `clean` | success | ✓ No findings message |
| `hero` | success | Edit diff, then a new ✓ message. The earlier check is collapsed |
| `testi` | fail (compliance mode Off) | The advisor's compliance mode is **Off (no gate)**: the testimonials section is added and the normal checks run on it. ! 3 to review (2 compliance, 1 proofreading) with finding cards and highlights |
| `testi-req` | Q2: compliance required | The advisor's compliance mode is **Email (approval copy + APPROVED)**: the assistant doesn't add a testimonials section and offers another section instead. The wording is PLACEHOLDER pending Alex's confirmation of the Q2 reading. The top bar shows the advisor's compliance mode (desktop only) |
| `jump` | fail | Show in preview: the highlight pulses and the card is selected (on a phone, the Preview tab opens) |
| `fixopts` | Q3: options | Ask AI to fix posts a chat message with options for each finding (up to 3 sample rewrites plus **Keep my text**). The site text and highlights **stay unchanged** until the advisor picks. Then come **Apply my choices** / Keep everything as is |
| `aifix` | Q3: applied | The advisor's picks are echoed as their message ("Use … · Keep my text for …"). The options message is locked with the picks shown, the assistant posts the diff of only the chosen rewrites, the checks run again ("Fixed. Checks ran again."), and the finding whose text was kept stays open (! 1 to review) |
| `reviewed` | success | Past performance marked reviewed (Undo), "Nothing left to review here · 1 resolved." |
| `error` | error | ✕ Couldn't run with Try again, Publish off |
| `partial` | error (one group) | ✕ Proofreading couldn't run: compliance 0, proofreading failed, Try again, Publish off |
| `pub-domain`, `pub-confirm`, `publishing`, `success`, `pub-error` | publish | Address, confirm, progress, live, failure (live site unchanged) |
| `pub-ack` | publish with open findings (warn) | "Before you publish" message plus the acknowledge dialog with the tick box |
| `pub-blocked` | publish with open findings (block-compliance or block-all) | The same dialog with Continue disabled |

### Copy in C beyond the real checker (builder copy, not compliance copy; review it)
- "Checks run automatically after every change. The results appear here in the chat."
- "Older check" / "Replaced by the newer check below. These results were for the version before your last change."
- "Before you publish" / "3 findings are still unresolved. Review them in the dialog, or go back and fix them here."
- "Ask AI to fix these", "Show in preview", "Jump to results", "publish is off"
- Q3 options: "Pick how to fix each one", "Nothing changes until you choose. Anything you don't choose stays as you wrote it.", "Keep my text", "Apply my choices", "Keep everything as is". The sample rewrites ("a thoughtful advisor", "a patient, clear advisor", "Remove the phrase", "Remove “grew by 12%” and reword the sentence") are placeholders written by the live assistant, which never writes disclosure or legal wording. "I" is the checker's own suggestion.
- Q2 (compliance required): "I didn't add a testimonials section… the builder doesn't offer testimonials to advisors who need compliance." The wording is a PLACEHOLDER pending Alex's confirmation. The mode labels "Email (approval copy + APPROVED)" and "Off (no gate)" are real (`imports/utils/complianceMode.js:5-9`).
- The partial-state copy is real (`ui/CheckerPanel.jsx:77, 98, 313-317`), with "you can't schedule, email or share this post" adapted to "you can't publish this site".

## 3. The real checker C mirrors (read-only code review)

Source: `kartboy16/content-library` **main @ 25956ea0** (Dec 4 2026), path `imports/features/private-posts/`. The checker came from #964 (My posts) through PR #976. Every file cited below is byte-identical on main and on staging @ 8a5e9168, which the first review used, so the line numbers hold. The exceptions are `README.md` and `shared/attribution.js`, which have been re-cited on main. The checker runs when an advisor saves a private ("My posts") post. I checked this read-only through the GitHub API.

### How it works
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

### Send gate (blocking vs warning)
Source: `shared/sendGate.js:1-69` and `server/gate.js:45`. The mode comes from `resolvePostCheckMode(Meteor.settings)`, which reads the **app-wide** server setting `private.postCheck.mode` (README lines 72-73). It is one value for the whole deployment, not a per-firm or per-advisor setting. These lines were re-checked on main @ 1996ce53 (Dec 6 2026).
- **warn (default):** open findings need the owner's acknowledgement. The owner, or a support or admin user acting for them (`shared/attribution.js:23`), ticks "I've reviewed these findings and want to continue." The acknowledgement is tied to the content hash and to every open finding id.
- **block-compliance:** open compliance findings block, and proofreading findings need the acknowledgement.
- **block-all:** any open finding blocks.
- **Always blocks, in every mode (fail closed):** not checked yet, checked but the content changed since (stale), and a checker error or partial run (`shared/sendGate.js:46-50`). An unknown mode value is treated as block-all (`shared/sendGate.js:16-21`).
- **Error codes and copy** (`shared/constants.js:80-98`): post-check-required, post-check-stale, post-check-error, post-check-unacknowledged, post-check-blocked, post-changed-since-scheduled.

### UI copy reused verbatim (`ui/CheckerPanel.jsx`)
- **Status chip (68-82):** Not checked · Checking… · Out of date · Couldn't run · *N* to review · No findings
- **Status bar (86-110):** "**Checks** Checking compliance and proofreading…", "**Checks** No findings. Compliance and proofreading both checked.", "**Checks** *N* to review: *c* compliance, *p* proofreading."
- **Checks panel:** the "Checks" title and the Compliance *n* and Proofreading *n* tabs (349-350). The "PLACEHOLDER: compliance rule wording to be supplied by legal." caption (361). Finding cards show the label, the “quote”, the message, "Suggested: …", then Fix, Mark reviewed or Dismiss, and Undo. The "No findings" box says "Nothing to review in compliance." or "No spelling or grammar issues found." (322-324). "Nothing left to review here · *n* resolved." (335). The footer reads "Checked 10:48 AM · Checker v1" with Run again (376-383).
- **Running (288-289):** "Checking compliance and proofreading…" and "This takes a few seconds. You can keep reading. Editing is paused."
- **Acknowledge dialog (420-512):** the title is "Review before you continue". The alert is "*N* findings are still unresolved" with either "You can continue, but you need to confirm you've reviewed them. Your confirmation is saved with the time and your name." (warn) or "Fix or mark reviewed to continue." (blocked). The tick box says "I've reviewed these findings and want to continue." Then the "PLACEHOLDER: acknowledgement wording to be supplied by legal." caption, and the Go back and fix and Continue buttons.
- **Snackbar (`ui/MyPostEditor.jsx:140`):** "Fixed. Checks ran again."

### Adapted for a website (the wording is new; review it)
- **Channel line:** the real dialog subtitle uses the channel target (`ui/CheckerPanel.jsx:391`: Add to your website / Email my clients / Share on social). The builder needs a new target: **"Publish your website"**.
- **Error copy:** "…You can't schedule, email or share yet." becomes **"…You can't publish yet."** "Your post is saved…" becomes **"Your site is saved…"**. The stale message becomes "This site changed after its last check. Re-run the check, then publish."
- **"Checks run automatically when you save."** becomes "Checks run automatically after every change", because each assistant edit counts as a save.
- **Findings carry a location** ("Home › What clients say") instead of a post field (`name`, `excerpt`, `body`).

### New in the builder (not in the real checker)
- **Ask AI to fix:** it sends the selected findings to the assistant as a chat turn. The assistant edits the text, and the check runs again on the new version. The assistant never writes disclosure or legal wording itself.
- **Show in preview / click-to-jump,** and highlights drawn in the preview, mapped from finding ranges to the rendered text.
- **Checks re-run before go-live:** the publishing step "Checks match this version" is the gate re-check against the content hash, the same way the schedulers re-check at send time.


## 4. Rules applied
- **White-label:** the generated site never links to or shows the FC domain or FC branding. It has no "Powered by" and no FC link in the footer. News page links use the advisor's domain (`example-advisor.ca/news/…`). The FC admin chrome around the builder can say FC; the mocks use the generic "Your Firm Name" logo.
- **Generic data only:** Jane Advisor, Alex Client, Your Firm Name, example-advisor.ca, jane-advisor.example.net, jane.advisor@example.com, 604-555-0100, 123 Example St.
- **No invented compliance or legal copy:** rule messages are the code's own placeholder text, flagged "(PLACEHOLDER rule text)". The disclosure suggestion, the acknowledgement wording, the site footer disclaimer, the licensing line and the form handler are all marked PLACEHOLDER. The assistant never writes disclosure wording.

## 5. Hosting note
Each published site is a static app on **FTT Cloudways servers, which are capped at 40 sites per server**. Publish puts a new site on a server that still has room. When every server is at 40, publishing a new site waits for a new server, which ops provisions by hand. The advisor sees the generic publish error, and support gets an alert. Section 9 asks whether previews count toward the cap.

## 6. In scope / out of scope
**In scope (core + C):**
- Chat UI, plus generation and edits of static HTML and CSS by the assistant
- Draft preview, a version per edit, and rollback
- Publish flow: domain step, confirm, progress, live, error
- Text extraction per page and section, and running the #964 checker after every edit and again at publish against the version's content hash
- Testimonials gated by the advisor's compliance mode (Q2), and the Ask AI to fix options flow (Q3)
- C's check messages, collapsed older results, the pinned strip, highlights and click-to-jump, Ask AI to fix, and the acknowledge or blocked gate
- Phone layout

**Out of scope:**
- Directions A and B
- Live AI prompt tuning beyond v1
- Automatic provisioning of new Cloudways servers
- DNS automation (the existing DNS helper from #845 is reused)
- Real legal or compliance wording
- The optional compliance-officer sign-off email before publish (#601 step 4)
- Importing an existing site
- Image and video uploads
- Billing

## 7. Estimate: core + C (real agent hours: cloud build + FC Tester + fix loop)
| Piece | Cloud build | FC Tester | Fix loop | Total |
|---|---|---|---|---|
| Core (chat, generation, preview, versions and rollback, publish pipeline, domain step, site-text extraction) | 34–52 h | 8–12 h | 6–10 h | 48–74 h |
| C: check results in the chat (messages, collapsed older results, pinned strip, highlights and jump, acknowledge and blocked gate, partial and error states, phone tabs) | 12–17 h | 3–4.5 h | 2.5–4.5 h | 17.5–26 h |
| Q2: testimonials gated by compliance mode (server-side read of `complianceMode`, a testimonials section type the assistant must not create when compliance is required, server-side validation, the decline reply, tests for both modes) | 2–3.5 h | 1 h | 0.5–1 h | 3.5–5.5 h |
| Q3: Ask AI to fix offers options (options message, a choice per finding, Keep my text, apply only the chosen rewrites, re-check, no change until a choice is made) | 1.5–2.5 h | 0.5–1 h | 0.5 h | 2.5–4 h |
| **Total** | **49.5–75 h** | **12.5–18.5 h** | **9.5–16 h** | **71.5–109.5 h** |

**C with Q2 and Q3: 23.5–35.5 h**, up from 17.5–26 h. Q2 adds 3.5–5.5 h and Q3 adds 2.5–4 h. Q1 didn't change the estimate. The Nov 25 C figure was 16.5–25 h; the Dec 6 revision added 1 h for the pinned strip, collapsed older results and the partial state. The estimate assumes the #964 checker as it is on main today. Ops work to add servers beyond the 40-site cap isn't counted.

## 8. Mobile notes
- The tabs (Chat / Preview with a badge) sit under the top bar. Version history is hidden at 390, and Publish stays visible.
- A check message fills the chat width. On load, the chat scrolls to the latest result's headline, not the bottom of its cards.
- Finding buttons are at least 40 px tall. Show in preview switches tabs, and Jump to results switches back.
- Dialogs are full screen, with the primary button full width at the bottom of the stack.

## 9. Decisions

### Decided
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

*Proposed interpretation, not yet confirmed by Alex (Chief of Staff's reading):*
- **Compliance-required advisors:** the builder offers no testimonials section. The assistant won't create one and offers another section instead (scene `testi-req`).
- **No-compliance advisors:** they can add testimonials, and there is no testimonials-specific check.
- **Q1 still applies to everyone:** the #964 checker and gate run for every advisor. The #964 gate doesn't read the advisor's compliance mode, so the existing rules (for example Superlative claim and Past performance) still flag text inside testimonials. Scene `testi` shows this.
- **Testimonial rule:** no testimonial rule is added. If Legal ever adds one, its wording stays a placeholder until Legal supplies it.

*The flag to reuse (it already exists on main @ 1996ce53, read-only through the GitHub API):* the per-advisor preference **`complianceMode`** on `AdvisorPreferences`.
- **Where it lives:** an allowed field at `imports/collections/advisor_preferences.js:52`, validated at lines 83-84. Values are `email`, `external` and `off` (`imports/utils/complianceMode.js:3`), labelled "Email (approval copy + APPROVED)", "External (Red Oak attestation)" and "Off (no gate)" (lines 5-9).
- **How it resolves:** `resolveComplianceMode(prefs)` (`imports/utils/complianceMode.js:23-27`). An explicit value wins. Otherwise the legacy `compliance` advisor category resolves to `email`, and anything else to `off`. It never auto-assigns `external`.
- **Server read:** `loadAdvisorComplianceMode(advisorId)` (`server/compliance-gate.js:6-9`) already reads it server-side for email sends.
- **Where it's set:** admin user edit (`imports/ui/AdminUserEdit.jsx:597`) and Email Campaigns settings (`imports/ui/EmailCampaigns/SESSettings.jsx:758-765`, "Compliance mode is per-advisor").
- **Proposed rule:** compliance is required when `resolveComplianceMode(prefs) !== 'off'`, so both `email` and `external` count. The builder reads it on the server for every generation and edit and never trusts the client. No new setting is needed.
- **To confirm with Alex:** (a) whether `external` counts as compliance-required (proposed: yes); (b) whether an advisor who can change their own mode in Email Campaigns settings should be able to unlock testimonials that way (proposed: the builder uses the same field, and only admins should switch an advisor from `email` or `external` to `off`).

**Q3. Ask AI to fix (Alex, Dec 6 2026, 9:06 PM PT, via Chief of Staff): "It should always notify the advisor in the chat and give the advisor options."**
- Ask AI to fix **never rewrites flagged text on its own.** It posts a chat message with rewrite options for each finding (up to 3) plus **Keep my text**.
- **Nothing changes until the advisor chooses.** The site text, highlights and check results stay as they are.
- Picking an option applies only that rewrite as a new version, with a diff and Undo, and the check runs again. Keep my text leaves the finding open (mark it reviewed, acknowledge it at Publish, or ask for other options).
- The assistant never writes disclosure or legal wording, and the sample rewrites in the mock are placeholders. Scenes: `fixopts` (options, nothing changed yet) and `aifix` (choices applied, re-checked).

### Still open (with proposed defaults)
- **Q4. Previews and the 40-site cap:** **Proposed default:** previews don't count. Drafts are served from one shared preview app per server, and only live sites count toward the cap.
- **Q5. Hand-run pilot first:** **Proposed default:** yes. As #601 says, host one advisor's static site by hand (GitHub plus Cloudways Git deploy) for 1–2 months and track edits, breakages and support requests before the build starts later in December or January.
