# #1064 Highlight Profile on Profile-menu pages: build contract

**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks a direction.
**Risk:** `risk:low`. Isolated left-nav selected-state in `imports/ui/ContentLibrary.jsx`. Does not touch `imports/ui/EmailCampaigns/**`, auth, Stripe charges, or email sending. The Billing change is only the URL → `activeSection` mapping for `/content-library/billing`, not billing features. About a few dozen lines. Staging track, then the daily low-risk batch to main after FC Tester PASS.
**Mocks:** [hub](./) · [A Profile selected (recommended)](a-profile.html) · [B Profile selected, plus a mark in the open menu](b-menu-mark.html)
**Research base:** `kartboy16/content-library`, read-only. **Prod / main** is what Alex hit (production, iPad Safari) and what the mocks follow. Main HEAD at research: `0d6a681` (1 Dec 2026). Staging HEAD: `30847e9` (1 Dec 2026). Staging has drifted (see §7); implement the mapping on whatever is current when the build starts.

## 1. What exists today (research facts)

Line numbers below are **main** unless noted as staging.

| Topic | Fact | Where (main) |
|---|---|---|
| URL → `activeSection` sync | On pathname change, maps `/content-library/website` → `website`; `/content-library/settings` **or** `/content-library/billing` → `settings`; `/content-library/social-media` → `social-media`; `/content-library/email-campaigns` or `/go/email-campaign` → `email-campaigns`; `/content-library/calendar` → `calendar`; exact `/content-library` → `home`. **No `else`.** Unmatched paths leave the previous `activeSection`. | `imports/ui/ContentLibrary.jsx` 417–433 |
| Why Billing highlights Settings | The sync above treats billing as settings. A refresh or deep link to `/content-library/billing` therefore selects Settings & Branding. | same, 422–423; `goToBilling` 3137–3139 does not call `setActiveSection` (the effect does it) |
| Why other Profile routes keep the last item | View Profile, Help, Notifications, and every `/content-library/admin/*` path (and child pages) are unmatched, so `activeSection` stays at whatever rail item was last selected (Alex’s repro: Email Campaigns stayed on after View User List). | 417–433 |
| Profile control | `railProfile` is an `IconButton` + 48px initials Avatar + “Profile” label. `background` is hardcoded `'transparent'`. Hover uses `#e3f0fd`. There is no `activeSection === 'profile'` branch, so Profile **never** looks selected, even on `/content-library/profile`. | 3641–3686 (transparent at 3659) |
| Other rail selected style | `#e3f0fd` row background, `borderLeft: '3px solid #1976d2'` (else transparent 3px), icon chip `#bbdefb` with `borderRadius: 2` and `p: 1`, label `fontWeight` 600 vs 400, color `#1976d2`. | e.g. Content 3820–3826; Settings 3861–3873 (`Settings\u00a0&` / `Branding` on two lines) |
| Rail labels (prod) | **Content**, **Website**, **Social Media**, **Email Campaigns**, **Calendar**, **Settings & Branding**, then **Profile**. No Approvals item on main. | 3826–3873, 3683–3684 |
| Phone vs iPad vs desktop | `isPhone = useMediaQuery(theme.breakpoints.down('sm'))` (MUI `sm` = 600px). iPad 820 is **not** phone: the 90px permanent left rail stays. Phone (`<600`, mock 390): top AppBar (hamburger, logo, header avatar), temporary 90px Drawer. `isShortRail` is `max-height:600px`; when short, Profile is inside the scrolling list, otherwise pinned at the bottom (`pinRailProfile`). | 375–377, 3731–3768, 3887–3889 |
| Phone header avatar | 36px initials Avatar, `aria-label="Open profile menu"`, no selected style. | 3751–3759 |
| Profile menu | Anchored to the Profile button. User block, then **View Profile**, **Branding & settings**, **Billing & plan**, optional **ADMIN** or **SUPPORT** section, **Help & Support**, **Sign Out**. No current-item style today. | 3893–4160 area; labels at 3942, 3952, 3962, 4132, Sign Out later; ADMIN items 3975–4120+ |
| ADMIN destinations | View Analytics `/admin/analytics`; CS advisor metrics `/admin/cs-metrics`; User Approvals `/admin/approvals`; Admin Management `/admin/management`; View User List `/admin/users`; Manage Advisor Posts `/admin/advisor-posts`; Website setup `WEBSITE_SETUP_PATH` (`/content-library/admin/website-setup`); AFA WordPress migration `/admin/afa-wordpress-migration`; Manage Categories `/admin/categories`; Manage Advisor Categories `/admin/advisor-categories`; Carousel Manager `/admin/carousels`; Manage Infographics `/admin/infographics`; Media Library `/admin/media-library`; Create New Post `/admin/html-posts/new`. | menu items in the same Menu |
| SUPPORT destinations | From `SUPPORT_MENU_ITEMS` in `imports/ui/admin/websiteSetupView.js`: **Website setup** at `/content-library/admin/website-setup` only. Shown when `websiteSetupSection === 'support'` (support role, not admin). | staging/main `websiteSetupView.js` export `SUPPORT_MENU_ITEMS`; menu wiring on staging 4245–4262 (main equivalent nearby) |
| Child admin routes (same rule) | `/admin/users/new`, `/admin/users/:userId`, `/admin/users/:userId/setup`, `/admin/html-posts/edit/:postId`, `/admin/website-setup/:requestId`, `/admin/website-setup/new`, and any other `/content-library/admin/*`. | issue + existing Routes in `ContentLibrary.jsx` |
| Notifications | Live route `/content-library/notifications` with leftover `goToNotifications` (3096-area / 3185 staging). Not in the menu. Same last-item bug. Should highlight Profile. | `goToNotifications`; `<Route path="/content-library/notifications">` |
| Settings overlap | **Branding & settings** in the menu and **Settings & Branding** on the rail are the same route, `/content-library/settings`. Today the Settings rail item correctly highlights. Keep that. | sync 422; rail click sets `settings` and pushes `/content-library/settings`; `goToBrandingSettings` pushes the same path |
| Tests | No existing unit test for this URL sync or for `railProfile`. FC Tester plus a small mapping test if cheap. | — |

### Staging drift (do not blindly copy main line numbers)

On staging `30847e9` the same file has already moved:

- Sync is 438–455 and **does not** map billing → settings. There is **no** Billing & plan item and **no** `goToBilling` in the Profile menu. The `/content-library/billing` route still exists (around 4495).
- `isPhone` is `down('md')` (900px), so an 820 iPad would get the phone header + drawer. `isShortRail` is `max-height:880px`.
- An **Approvals** rail item was added (`content-approvals`, 3993–3999) and is **not** in the URL sync, so a refresh on `/content-library/content-approvals` would keep the last item. Out of scope here; flag only.
- `railProfile` is 3780–3826 (still `background: 'transparent'` at 3798). Phone header avatar is 3890–3898.

Build against current staging. Keep highlighting Profile on `/content-library/billing` if that route is still served, even if the menu item has been removed.

## 2. Directions

| | A. Profile selected (recommended) | B. Profile selected, plus a mark in the open menu |
|---|---|---|
| Rail / drawer | Profile uses the same selected treatment as other rail items on every Profile-menu route except Settings. | Same as A |
| Phone header | Selected Profile routes: `#e3f0fd` chip on the header button and a 2px `#1976d2` ring on the 36px avatar; `aria-current="page"`. | Same as A |
| Open Profile menu | Unchanged (no current-item style). | The current destination row is highlighted (`#e3f0fd`, font-weight 600, `aria-current="page"`). Child admin pages mark their parent item (Edit user → View User List). On Settings, the menu marks **Branding & settings**; the rail still selects Settings & Branding, not Profile. Sign Out is never marked. |
| Settings / Home / other rail routes | Unchanged. | Unchanged. |

**Recommendation: A.** It fixes the bug Alex hit with the smallest change: a route-based `activeSection` of `profile` plus the existing rail selected styles applied to `railProfile` and the phone header avatar. B is a nice orientation aid on admin pages, where the rail only says “Profile,” but it is extra UI in a menu that is already long. Ship B only if Alex wants the menu mark.

## 3. Behaviour (both directions, unless noted)

### 3.1 Route → `activeSection` mapping

Extend the existing pathname effect. Order matters: check Settings **before** a generic Profile-menu bucket, and do not let billing fall into settings.

- `/content-library/website` → `website` (unchanged)
- `/content-library/settings` → `settings` (unchanged; **do not** include billing here)
- `/content-library/social-media` → `social-media` (unchanged)
- `/content-library/email-campaigns` or `/content-library/go/email-campaign` → `email-campaigns` (unchanged)
- `/content-library/calendar` → `calendar` (unchanged)
- exact `/content-library` or `/content-library/` → `home` (unchanged)
- **New `profile` bucket:** `/content-library/profile`, `/content-library/billing`, `/content-library/help`, `/content-library/notifications`, and any path that includes `/content-library/admin/` (covers every ADMIN and SUPPORT destination and their child pages)
- If staging (or a later change) still has a first-class **Approvals** rail item, leave its mapping out of this issue unless Alex asks. Do not accidentally put `/content-library/admin/approvals` (User Approvals, a Profile-menu page) in a rail “Approvals” bucket; that path must stay `profile`.

A refresh or deep link must end up in the same section as a click (AC-3). Prefer the URL effect as the source of truth; do not rely on `setActiveSection` only in click handlers.

### 3.2 Profile selected style (desktop, iPad, phone drawer)

Apply the existing rail treatment to the whole Profile control (avatar button + “Profile” label), not only the `IconButton` hover circle:

- Row: `background: '#e3f0fd'`, `borderLeft: '3px solid #1976d2'` (keep a transparent 3px left border when unselected so the row does not shift).
- Avatar chip: `#bbdefb` background, `borderRadius` 8px, padding like the other icon chips.
- Label “Profile”: `fontWeight` 600 when selected, 500 when not (today’s unselected weight).
- Unselected stays as today, including hover `#e3f0fd` on the button.
- The Profile button gets `aria-current="page"` when selected, and the attribute is removed when not.

### 3.3 Phone header

On `isPhone`, when `activeSection === 'profile'`, the header avatar button uses an `#e3f0fd` background and a 2px `#1976d2` ring on the 36px avatar, plus `aria-current="page"`. The open drawer matches §3.2. Other header/drawer items are not selected. Keep the existing hamburger + temporary drawer; do not add a bottom tab bar.

### 3.4 Settings and other rail routes

- `/content-library/settings` highlights **Settings & Branding** only, whether opened from the rail or from **Branding & settings** in the menu.
- Home, Website, Social Media, Email Campaigns, and Calendar are unchanged: each highlights only itself.
- Do not change menu contents, who can see ADMIN / SUPPORT, or any page body, billing, or settings feature (NG-1, NG-2).

### 3.5 Direction B only

When the Profile menu is open and `activeSection` (or the current path) matches a menu row, mark that row as in the table in §2. Matching is by route, including the Settings menu row on `/content-library/settings`. No mark on today/unmatched, and no mark on Sign Out.

### 3.6 Out of scope

- Menu contents, destinations, and ADMIN / SUPPORT visibility (NG-1).
- Page bodies, admin permissions, billing or settings features (NG-2).
- Anything under `imports/ui/EmailCampaigns/**` (NG-3).
- Changing `isPhone` / `isShortRail` breakpoints, rail item order, or adding Approvals URL sync (staging-only rail item).
- Highlighting Profile on `/content-library/settings`.

### 3.7 Accessibility

- Selected Profile button (rail, drawer, and phone header): `aria-current="page"`.
- Keep existing `aria-label="Open profile menu"`.
- B: `aria-current="page"` on the current menu row.
- Do not leave two `aria-current="page"` rail items at once.

## 4. Files to touch

- `imports/ui/ContentLibrary.jsx` only: the URL sync effect, `railProfile` selected styles, the phone header avatar selected styles, and (B only) current-row styles on the Profile `Menu`.
- Optional, if cheap: a focused unit or component test of the pathname → section mapping (settings vs billing vs `admin/*` vs home). Not required if FC Tester covers the checklist.
- Do not edit `imports/ui/EmailCampaigns/**`.

## 5. Test checklist (FC Tester)

After the staging merge, wait at least 6 minutes, confirm the live bundle matches the merge commit, then hard-refresh. Run each of the following on **desktop (1280), iPad (820, left rail on prod breakpoints), and phone (390, header + open drawer)**.

1. From Email Campaigns, open **View User List**. Profile is selected; Email Campaigns is not. Refresh and a direct open of `/content-library/admin/users` still show Profile selected.
2. Repeat for **View Profile**, **Billing & plan**, **Help & Support**, at least one other admin page (e.g. View Analytics or Website setup), and a child page (Edit user or `/admin/users/:userId`).
3. Open **Settings & Branding** from the rail and from **Branding & settings** in the Profile menu. Settings stays selected; Profile does not.
4. Open Content, Website, Social Media, Email Campaigns, and Calendar from the rail. Each highlights only itself.
5. Phone: on a Profile-menu route, the header avatar shows the selected ring/chip; opening the drawer shows Profile selected and no other item selected. On Settings, the header avatar is not selected and Settings is selected in the drawer.
6. Deep link `/content-library/billing` (and refresh). Profile is selected, not Settings.
7. If reachable, `/content-library/notifications` highlights Profile.
8. Support-role account: SUPPORT → Website setup highlights Profile.
9. Direction B only: open the Profile menu on View User List, Billing, Help, a child admin page, and Settings, and confirm the correct row is marked (parent item for child pages; Branding & settings on Settings).
10. Keyboard / AT: the selected Profile button exposes `aria-current="page"`. No other rail item does.

No live email, social, or WordPress publish is required.

## 6. Estimates (agent time only: cloud build + FC Tester + fix loop)

- **A:** 4–6.5 h (build 2–3, FC Tester 1.5–2.5 across routes and three viewports, fix loop 0.5–1)
- **B:** 5–8 h (A plus menu current-item styles and the extra menu checks)

Do not put estimates on the mock pages themselves.

## 7. Open questions for Alex

1. Confirm the Settings overlap: keep **Settings & Branding** selected on `/content-library/settings` (recommended, and what the rail already does). Profile is selected on every other Profile-menu route, including Billing.
2. Direction A or B? Recommended **A**. B only if the menu should also show which destination you are on.
3. Phone header: is the mocked blue ring plus `#e3f0fd` chip on the 36px avatar acceptable, or should the header avatar stay visually plain and only the open drawer show Profile selected?
4. Staging already differs from prod (Billing menu item removed, billing no longer mapped to settings, `isPhone` moved from `down('sm')` to `down('md')`, Approvals added to the rail without a URL sync). The mocks follow prod. No product decision needed unless you want the build to also fix the Approvals rail sync or to revisit the iPad breakpoint — both are out of scope here.

## 8. Risk

`risk:low` under the release policy: small, isolated UI selected-state in `ContentLibrary.jsx`, well under ~300 lines, not an auth, Stripe, email-sending, publishing, white-label, API, or Email Campaigns path. Software developer squash-merges to staging, FC Tester gates, then the weekday 1 PM PT low-risk batch to main. Do not label `agent-ready` until Alex picks.
