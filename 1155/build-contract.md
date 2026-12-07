# #1155 + #1154 Build contract: auto-save email campaigns before Save as Draft, and AI chats saved to the account

**Status:** Mock published at https://kartboy16.github.io/fc-mocks/1155/. **Not agent-ready until Alex picks.** No code, server or UI, starts before the pick (#1155 decision 8, #1154 decision 7).
**Scope of build:** one combined risk:high PR into `staging` for #1155 + #1154, one pstack review, one FC Tester gate. Main port opened as `ftt-dev-bot`; Alex merges main.
**Hard rule (Alex, Dec 7 2026):** "Auto-save should never send emails." Nothing in this UI triggers a send. Auto-saved rows have no Send, Send test or approval actions.

Sources read (read-only, staging `0670933d`): `SESCampaignsList.jsx` (Create New Campaign dialog, Campaigns table, row icon actions), `CreateCampaign.jsx` (full editor action bar), `mailchimp/MailchimpCreateCampaignDialog.jsx`, `mailchimp/MailchimpCampaignsList.jsx`, `EmailCampaigns.jsx` (hub tabs), `EmailContentEditor.jsx` (Create with AI drawer, Start over), `components/AiImageChatDrawer.jsx`, `SESSettings.jsx` (Settings accordions), `client/main.jsx` (MUI theme).

## 1. Screens and scenes

| # | Screen | Mock scenes |
|---|---|---|
| 1 | Campaigns list (FTT Mail) and Mailchimp Campaigns list, with Auto-saved rows in the same list as drafts | [A FTT](drafts.html#s=a-ftt) · [A Mailchimp](drafts.html#s=a-mc) · [B FTT](drafts.html#s=b-ftt) · [B Mailchimp](drafts.html#s=b-mc) · [A empty](drafts.html#s=a-empty) · [A discard](drafts.html#s=a-ftt-discard) · [A phone](drafts.html#s=a-ftt&dev=phone) |
| 2 | Editor action bar save status: FTT Mail "Create New Campaign" dialog, full editor, Mailchimp create dialog | [A Saved](editor.html#s=st-a-editor-saved) · [A Saving…](editor.html#s=st-a-editor-saving) · [A retrying](editor.html#s=st-a-editor-retry) · [A nothing yet](editor.html#s=st-a-editor-none) · [B Saved](editor.html#s=st-b-editor-saved) · [A FTT dialog](editor.html#s=st-a-sesDialog-saved) · [A Mailchimp dialog](editor.html#s=st-a-mc-saved) · [A phone](editor.html#s=st-a-editor-retry&dev=phone) |
| 3 | Close behavior and provider switch | [Saved → toast](editor.html#s=close-saved) · [Not saved → warning](editor.html#s=close-unsaved) · [Saving… → warning](editor.html#s=close-saving) · [Provider switch toast](editor.html#s=switch-toast) |
| 4 | Draft restored notice | [Restored](editor.html#s=restored) |
| 5 | Existing scheduled campaign: Hold vs Block | [Hold prompt](editor.html#s=hold) · [Hold after Restore](editor.html#s=hold&after=restore) · [Hold after Discard](editor.html#s=hold&after=discard) · [Block note](editor.html#s=block) |
| 6 | AI chat notices, text and image panels | [Text newer](ai.html#s=text-newer) · [Text retry](ai.html#s=text-retry) · [Text restored](ai.html#s=text-restored) · [Image newer](ai.html#s=image-newer) · [Image retry](ai.html#s=image-retry) · [Image restored](ai.html#s=image-restored) |
| 7 | Delete chat (both panels) and AI chats list | [Text delete confirm](ai.html#s=text-delete) · [Image delete confirm](ai.html#s=image-delete) · [Settings › AI chats](ai.html#s=chats) · [Delete from list](ai.html#s=chats-delete) · [Empty list](ai.html#s=chats-empty) · [Alternative panel](ai.html#s=chats-alt) |
| 8 | Start over with typed input | [Text typed](ai.html#s=text-startover-typed) · [Text empty](ai.html#s=text-empty) · [Image typed](ai.html#s=image-startover-typed) |

## 2. Directions

### 1. Drafts "Auto-saved" row
- **A (recommended): tag in the Status column.** The Auto-saved row shows the campaign name in Name (or "Untitled"), the subject in Subject (or "—"), an outlined lavender **"Auto-saved"** chip with a small cloud-check icon in **Status**, and **"Edited 5 min ago"** in **Created**. The other columns (Links, Compliance, Approval, Sent, Opens, Clicks) show "—". Actions: **Resume** (outlined) and **Discard** (red text). Why A: advisors already read the Status column to tell draft / scheduled / sent apart, so Auto-saved reads as one more state, and the time sits where dates already are.
- **B: tag under the name.** Name cell stacks the campaign name (or "Untitled"), the **Auto-saved** chip, and "Edited 5 min ago". Status and Created show "—". Actions the same.
- Both: Auto-saved rows are mixed with real drafts, ordered by **last edited** (the FTT list is sorted by `createdAt` today, so the merged list needs a last-edited sort key: `updatedAt` for campaigns, `updatedAt` for `CampaignAutosaves`). Drafts rows keep their existing icon actions (Edit, Send test, Send/schedule, Duplicate, Delete). Auto-saved rows never show them.
- Mailchimp list: same tag in its **Status** column (A) or under Title (B); the time goes in **Send time** (A). The Mailchimp filter chips (All, Queued, Draft, …) keep their counts from campaign rows only (#1155 §3); Auto-saved rows still appear under All and Draft.
- There is no separate "Drafts" tab in either list today. "Drafts" here means the drafts in the Campaigns list.

### 2. Editor save status
- **A (recommended): quiet grey text** on the left of the action bar (`DialogActions`, left group; the right group keeps Cancel / Save Draft / Send Test / Send Approval Email / Send Now). 13 px, text-secondary colour, small icon.
- **B: small pill** in the same place, with a light border and tint (green tint for Saved, amber tint for retrying).
- Why A: quietest, and it leaves the buttons as the visual focus.

### 7. AI chats list home
- **Recommended: Email Campaigns › Settings › "AI chats"**, a new accordion section after Compliance Settings and before Email Provider. It is always reachable, including for chats whose campaign was deleted or never saved. Add a **"Your AI chats"** link in the header of both AI panels (next to ×) that opens this section.
- **Alternative: a "Your AI chats" panel** inside the AI drawer (back arrow to the chat), opened from the same header link. Fewer clicks from the chat, but it's hidden until the advisor opens an AI panel.

## 3. States

| Surface | Empty | Loading | Error / offline | Success |
|---|---|---|---|---|
| Drafts list | Existing "No campaigns yet. Create your first email campaign to get started." (only when there are no campaigns and no auto-saves). With only Auto-saved rows, show those rows. | Existing centred spinner | List loads as today; auto-save rows missing if the publication fails (no error banner, list still shows campaigns) | Auto-saved rows mixed in by last edited |
| Save status | Nothing before the "meaningful content" threshold | "Saving…" while a save is in flight | "Not saved — retrying" + "Your work is kept on this device" | "Saved · 2 min ago" (server-confirmed) |
| Close | — | — | — | Saved: closes quietly + toast. Not saved: warning dialog |
| Hold prompt | — | — | — | Restore fills the held edits; Discard drops the held row |
| AI panel notices | — | — | "Not saved to your account yet. Retrying." | "Chat restored" / "A newer copy…" |
| AI chats list | "No AI chats yet. Chats from Create with AI and Create image with AI will show up here." | Small spinner in the section | "Couldn't load your AI chats. Try again." (proposed) | Rows with Delete |

## 4. Exact copy

| Where | Copy |
|---|---|
| Auto-saved tag | Auto-saved |
| Auto-saved row, no name | Untitled |
| Auto-saved row time | Edited 5 min ago (relative: "Edited just now", "Edited 32 min ago", "Edited 3 hours ago"; then the date) |
| Auto-saved row actions | Resume · Discard |
| Discard confirm | Discard this auto-saved campaign? This can't be undone. — buttons: **Cancel** / **Discard** (red) |
| Status | Saving… |
| Status | Saved · 2 min ago (relative time) |
| Status | Not saved — retrying · second line: Your work is kept on this device |
| Close toast (saved) | Kept in Drafts as Auto-saved. |
| Close warning | Your latest changes aren't saved yet. Close anyway? — buttons: **Keep editing** / **Close anyway** |
| Provider switch toast | Your unsaved campaign was kept in Drafts. |
| Restored notice | Draft restored · last edited Dec 7, 1:40 PM — dismiss × |
| Hold prompt | You have unsaved changes from Dec 7, 1:40 PM. — buttons: **Discard** (red text) / **Restore** (contained) |
| Block note | This campaign is scheduled. Changes aren't auto-saved; click Save to update it. |
| AI newer copy | A newer copy of this chat was loaded from another window. |
| AI save hint | Not saved to your account yet. Retrying. |
| AI restored | Chat restored · last edited Dec 7, 1:40 PM |
| AI panel action | Delete chat |
| Delete chat confirm | Delete this AI chat? This permanently deletes it. It can't be recovered. — buttons: **Cancel** / **Delete** (red) |
| AI panel header link | Your AI chats |
| Settings section | AI chats · N |
| Settings section intro | Your chats from Create with AI and Create image with AI are saved to your account. They're kept until you delete them, even if the campaign is deleted. |
| Chat list campaign column | campaign name · Unsaved campaign · *Campaign deleted* |
| Chat list empty | No AI chats yet. Chats from Create with AI and Create image with AI will show up here. |
| AI panel footer | Cancel · Start over · Delete chat · Send |

Notes:
- The Block note says "scheduled" as requested. For awaiting-approval, approved-draft, deferred-email-pending and Mailchimp campaigns, the wording should name that state (e.g. "This campaign is awaiting approval. Changes aren't auto-saved; click Save to update it."). Proposed, Alex to confirm.
- Both AI panels already have a local hint "Draft restored — your previous prompt and chat are still here." The new server "Chat restored" notice should replace it, not stack with it.
- Email footer text in the mock is marked PLACEHOLDER (existing wording, unchanged). No compliance copy is proposed.

## 5. Behaviour rules the UI depends on
- Auto-save never sends, schedules, uploads to Mailchimp, or changes approval/compliance fields (#1155 §4).
- Auto-saved rows are UI-only; counts and filters that feed sends or reports stay on real campaigns.
- Resume opens the same surface the work was typed in (FTT dialog, full editor, Mailchimp dialog) with the fields and the same `clientDraftKey`, and shows "Draft restored".
- Discard deletes only the `CampaignAutosaves` row (after confirm).
- Close: Cancel, Esc, backdrop, route leave. Warning only when the latest changes aren't confirmed saved. `beforeunload` uses the browser's own prompt.
- Provider switch: flush a save, then show the one-time toast in the new hub.
- Held edits (Hold): on reopen, prompt once. Restore loads the held edits into the editor (then "Draft restored"); Discard deletes the held row and shows the saved version.
- Block: auto-save off for those states; only the local copy and the close warning apply.
- AI chats: Start over appears when there is at least one message **or** typed input. Delete chat is shown when the chat has messages or typed input; it is a real delete (server row, archived copies, local cache).
- "A newer copy…" replaces the on-screen chat with the newer server copy and keeps what the advisor was typing in the input box.

## 6. Desktop vs mobile
- Desktop 1280: tables as today. On Auto-saved rows Resume/Discard sit side by side in Actions.
- Phone 390: the FTT list table is 960 px wide today and scrolls sideways. The mock shows the phone list as stacked cards (name, subject, status chip, time, actions) so Resume/Discard are reachable. If the build keeps the sideways-scrolling table on phones, make sure the Actions column is reachable; cards are preferred. The editor action bar wraps: status on its own line at the left, buttons wrap below. AI drawers are full width on phones (existing).

## 7. In scope / out of scope
**In scope (UI):** Auto-saved rows in both Campaigns lists (A or B), Resume/Discard and Discard confirm, save status in the three create surfaces, close warning and toasts, provider-switch toast, Draft restored notice, Hold prompt or Block note (per Alex), AI notices in both panels, Delete chat + confirm in both panels, advisor AI chats list, Start over with typed input.

**Out of scope:** admin "AI chats" screen (#1154 decision 5, later), support read UI (on request), social-compose image chats, any change to send/approval/compliance flows, compliance copy.

## 8. Open decisions for Alex
1. Drafts row: **A (Status column, recommended)** or B (under the name).
2. Editor save status: **A (quiet text, recommended)** or B (pill).
3. Existing scheduled / approved / awaiting-approval / Mailchimp campaigns: **Hold** or **Block** (both mocked).
4. AI chats list home: **Settings › AI chats (recommended)** or a panel from the AI drawer.
5. Block note wording for non-scheduled states (proposed in §4).

## 9. Agent-time estimate (real agent time: cloud build + pstack + FC Tester + fix loop)

From the issues (Dec 7 2026), for the combined PR after the mock pick:

| Part | Agent time |
|---|---|
| #1155 build (collection, save/writeExisting, promotion, threshold, queue, Auto-saved rows in both lists, indicator, close warning, hub switch, lifecycle, tests incl. never-sends-email matrix) | about 7–9 h |
| #1155 pstack review + one follow-up | about 1.5 h |
| #1155 FC Tester checks | about 3–3.5 h |
| #1154 share (storage, migration, version check, delete, access log, purge, its review and Tester checks, one staging deploy) | about 7–9 h |
| **Combined #1154 + #1155** | **about 18.5–23 h** |

- Block instead of Hold for §2a: **about 1 h less**.
- Drafts row A vs B, status A vs B, AI list home: no meaningful difference.
- Main port about 45 min plus Alex's merge. Not human-developer days.
