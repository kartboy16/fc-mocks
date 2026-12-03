# #1120 Build contract — Review step tab bar should scroll, not overflow

**Issue:** [kartboy16/content-library#1120](https://github.com/kartboy16/content-library/issues/1120)
**Recommended direction:** A (capped tab bar, edge fade, no arrow buttons)
**Status:** for review. **Not agent-ready.** Soft Dev hold until Alex picks.
**Risk:** low — CSS / MUI Tabs containment only. No change to send logic, review planning, or selection.
**Mocks:** https://kartboy16.github.io/fc-mocks/1120/
**Research:** read-only clone of `kartboy16/content-library` at `origin/main` `9efd373` in `/tmp/content-library-1120`. Never git-wrote in `/workspace/content-library`.

## 1. Problem

On the Review step of **Send to multiple advisors**, the per-advisor tab bar (one tab per selected advisor, first name, MUI default capitals) grows with the number of advisors. With many selected it runs past the dialog edge, later tabs can’t be reached, and the Preview / Advisor email / Compliance cards can be cut off.

Expected: the tab bar stops at the dialog’s maximum content width and scrolls sideways. The dialog itself does not get a horizontal scrollbar. Footer buttons (Back, Send to advisors) stay visible. The active tab scrolls into view. Touch and trackpad swipe work on iPad and phone. With 3 or fewer advisors the bar looks the same as today.

## 2. Research

File: `imports/features/send-to-multiple-advisors/ui/SendToMultipleAdvisorsModal.jsx`

| Item | Location | Today |
|---|---|---|
| Dialog shell | 1380 | `fullWidth maxWidth="lg"`; `fullScreen` under 640px. Footer in `DialogActions` at 1427–1457 (`Back`, `Send to advisors` / `Schedule for advisors`). |
| `ReviewStep` | 966–987 | Local `tab` state. Tab label is `(p.name \|\| '').split(' ')[0] \|\| p.name` (first name only). MUI `Tab` default is `text-transform: uppercase`. |
| Tabs | **984** | Already `<Tabs variant="scrollable" scrollButtons="auto" sx={{ mb: 1 }}>`. |
| Parent | 983–984 | Left card: `<Box sx={{ border, borderRadius: 2, p: 1.5 }}>` inside `<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' }, gap: 2 }}>`. **No `minWidth: 0`, no `overflow`, no `maxWidth`.** |

MUI scrollable Tabs only clip and scroll when their parent has a bounded width. CSS grid items default to `min-width: auto`, so the tab labels set the column’s minimum width, the grid grows, and the dialog overflows. `variant="scrollable"` and `scrollButtons="auto"` never get a chance to kick in. This is a containment bug, not a missing Tabs variant.

`scrollButtons="auto"` is already what direction B shows, once the parent is constrained. MUI hides those buttons on mobile unless `allowScrollButtonsMobile` is set — worth adding in B, because the report came from iPad Safari.

## 3. States

- **3 or fewer advisors:** tabs fit. No fade (A), no arrow buttons (B). Looks like today.
- **Many advisors (30+, up to the existing 200 send cap):** tab bar width equals the left Review card, which stays inside the dialog. Horizontal scroll only on the tab strip. Preview / Advisor email / Compliance cards and the “Who gets what” column keep their normal width. No horizontal scrollbar on the dialog. Footer stays visible.
- **Active tab:** clicking a tab, changing it with Left / Right / Home / End, or landing on Review with a selected tab, scrolls that tab into view.
- **Overflow affordance:** A shows a soft fade on the left and/or right when more tabs exist in that direction. B shows arrow buttons at each end; they disable at the ends and hide when every tab fits.
- **Pointer / keyboard:** trackpad and touch swipe work in both directions (native overflow-x). Keyboard is the existing MUI Tabs behaviour (Left, Right, Home, End).
- **Scrollbar:** hidden by default (A and B). The fade or the arrows are the hint. A thin scrollbar is a one-line alternate if Alex prefers it.
- **Narrow / phone (`fullScreen` under 640px):** the Review grid already stacks to one column. The same cap-and-scroll rules apply at 390.

## 4. In scope

- Constrain the Review tab strip (and its grid cell) so it cannot exceed the dialog content width: `minWidth: 0` on the grid and the left card, plus `maxWidth: '100%'` / `overflow: 'hidden'` as needed so MUI scrollable Tabs actually scroll.
- Prevent a horizontal scrollbar on the dialog. Keep footer buttons visible.
- Scroll the active tab into view (MUI scrollable Tabs already do this once contained; verify, and call `scrollIntoView` if not).
- Direction A: `scrollButtons={false}`, hidden (or thin) scrollbar, CSS edge fades driven by scroll position.
- Direction B: keep `scrollButtons="auto"`, add `allowScrollButtonsMobile`, no fade required.
- Tests: 3 advisors (no chrome change), 30+ advisors (no overflow, swipe, keyboard, active tab in view), phone 390 / iPad width, footer visible. Fixture names only.
- Update or add a unit / component assertion if one already covers `ReviewStep`; don’t invent a large new suite.

## 5. Out of scope

- Changing who is selected, the send plan, extras, or the “Who gets what” table.
- Renaming tabs, dropping uppercase, or adding last names / avatars to the tab label.
- A new “Advisor N of M” jumper, search-in-tabs, or a compact select for the 200-advisor cap. Horizontal scroll of first-name tabs is enough unless Alex asks otherwise.
- Sticky tab bar (today it scrolls away with `DialogContent`; leave it).
- Step 1 paging (#1090), category filters, or other Review-step copy.
- Send logic, scheduling, or API changes.

## 6. Proposed change (after the pick)

**Shared, either direction** — on the left Review card (line 983) and, if needed, the grid (line 982):

```jsx
<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' }, gap: 2, minWidth: 0 }}>
  <Box sx={{ border: `1px solid ${BORDER}`, borderRadius: 2, p: 1.5, minWidth: 0, overflow: 'hidden' }}>
```

**A (recommended):**

```jsx
<Tabs value={...} onChange={...} variant="scrollable" scrollButtons={false} sx={{ mb: 1, maxWidth: '100%' }}>
```

Plus a short wrapper for the left/right fade (CSS mask or `::before` / `::after` toggled from the tab scroller’s `scrollLeft`). Hide the scrollbar (`scrollbarWidth: 'none'`).

**B:**

```jsx
<Tabs value={...} onChange={...} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile sx={{ mb: 1, maxWidth: '100%' }}>
```

If the dialog itself still overflows, add `overflowX: 'hidden'` on `DialogContent` only after confirming the tab strip is the sole cause — don’t clip other Review content.

## 7. Questions for Alex (with defaults)

1. **A (fade, no arrows) or B (arrow buttons)?** Default: **A**. Swipe is what iPad users will do, and a fade hints at more tabs without stealing width. B is the smaller code change, because `scrollButtons="auto"` is already on the component.
2. **Hidden or thin scrollbar?** Default: **hidden**. The fade (A) or arrows (B) are the affordance.
3. **On B, show arrows on phone / iPad too (`allowScrollButtonsMobile`)?** Default: **yes**, if B is picked. The bug was reported on iPad Safari.
4. **Keep first-name, uppercase labels?** Default: **yes**. No label change in this fix.
5. **Add a jumper once 200 advisors are selected?** Default: **no**, not in this change. Horizontal scroll is enough.

## 8. Estimate (real agent time)

Includes cloud agent build, FC Tester, and a fix loop. Not human days. Minutes, not a multi-hour feature.

| Work | A (fade) | B (arrows) |
|---|---|---|
| Contain the tab parent + confirm scroll / scroll-into-view / no dialog overflow | 20–30 min | 15–25 min |
| Fade CSS + scroll listener (A) or `allowScrollButtonsMobile` (B) | 15–25 min | 5–10 min |
| FC Tester (3 vs 30+, keyboard, swipe, 390, footer, generic names) | 20–30 min | 20–30 min |
| Fix loop | 10–20 min | 10–20 min |
| **Total** | **65–105 minutes** | **50–85 minutes** |

The shared containment fix is the actual bug. A is a little more CSS. B may be a one-line follow-up after `minWidth: 0`. Neither should need a long build once the direction is picked.
