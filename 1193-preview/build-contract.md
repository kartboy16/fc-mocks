# #1193 follow-up build contract: link preview errors in CreatePostFlow

**Status:** waiting on Alex's or marketing's pick. The recommendation is **A**. Not agent-ready; that label is Alex's call.
**Mocks:** https://kartboy16.github.io/fc-mocks/1193-preview/
**Issue:** https://github.com/kartboy16/content-library/issues/1193 (follow-up to PR #1212, merged to staging early Dec 10 2026). This doesn't block #1212.

## Problem
In the social post Compose step (`imports/ui/CreatePostFlow.jsx`), the link-preview effect only sets `linkPreviewError` when `isYoutubeUrl(url) || isVimeoUrl(url)`. Every other failure from `social.resolveLinkPreview` (including the new SSRF refusal "Cannot preview local or private network URLs" from #1212) just makes the loading card disappear. The advisor gets no reason and no hint that the post will go out without a card.

Also: `isYoutubeUrl()` returns false when no video id parses, so the server's "Could not parse YouTube video URL" is swallowed too. In practice only "Could not fetch Vimeo preview" ever shows today.

## Who and where
- **Who:** anyone composing a social post (advisor, or admin in Post for multiple advisors). This is a composer surface, not something clients see. It shows no FC branding, and the copy names no product or company.
- **Screens:** Compose step link-preview block (`linkPreviewBlock` → `LinkPreviewCard`); Confirm step `ConfirmTabbedPreview`. No new screens or dialogs.
- **Not touched:** infographic share (`isInfographicShare` hides the card today; keep it that way), video attachments, the AI writer panel.

## States (both options)
| State | Compose step | Confirm step |
|---|---|---|
| Success | unchanged `LinkPreviewCard` | unchanged compact card |
| Loading | unchanged skeleton + "Loading preview…" | n/a |
| Private / local URL | blocked look (grey, lock/info icon), no Try again | "No preview card. The link shows as plain text in the post." |
| Can't read (general, 404, timeout, site not found) | warning look (amber) | same note |
| Not a web page (PDF etc.) | grey info look, no Try again | same note |
| YouTube / Vimeo error | warning look, same pattern as above | same note |
| Removed by the advisor | "Preview removed. The link stays in your post as plain text. [Show preview]" | same note |

**Never blocks posting.** "Next: When to post" stays enabled in every failure state. A failure always means the same as today's ✕: post without a card.

## Option A (recommended): error inside the card frame
- `LinkPreviewCard` gets an `error` prop `{ kind, headline, detail, retryable }`. It renders in the same outlined frame and size as the success and loading cards (no layout jump): icon tile in the 120×68 thumb slot (72×48 compact/phone), headline (subtitle2, 600), detail (caption), host+path chip (mono, ellipsis), then a text-button row: **Try again** (retryable only), **Edit link**, **Remove preview**. The caption reads "You can still post. The link goes out without a preview card."
- Tones: amber (`#fff4e5`, dashed `#f3c98b`) for can't read / YouTube / Vimeo; grey (`#eceff1`) for private URL and not-a-web-page (not an error the advisor can retry).
- ✕ top-right stays (`aria-label="Remove link preview"`).
- The separate `<Alert severity="warning">` for YouTube/Vimeo is removed; those errors use the card too.

## Option B: slim warning row, card collapsed
- Keep today's `<Alert severity="warning">` under the box but use it for every failure: "**{headline}.** Your post will go out without a preview card. *Why?*" (Why? toggles the detail line). Actions on the right: **Try again** (retryable only), **Edit link**, ✕ (Remove). Private and not-a-web-page use `severity="info"`.
- No card in failure states. Smallest change, but the loading card turns into a shorter row (small layout jump), and the reason is one click away.

## Copy mapped to the server (reason strings from `server/social_media_methods.js` + `server/safe-url-fetch.js` on staging)
| Server error / reason | Headline | Detail | Try again |
|---|---|---|---|
| `invalid-url` · "Cannot preview local or private network URLs" (any `blocked-*`, incl. DNS → private) | Cannot preview local or private network URLs | This link only opens inside one network, so your clients won't be able to open it either. Check that you copied the public link. | no |
| `preview-failed` · "Could not fetch URL (4xx)" | Couldn't preview this link | The page returned an error ({status}). Check that the link is right. | no |
| `preview-failed` · "Could not fetch URL (5xx)" | Couldn't preview this link | The site had a problem ({status}). Try again in a minute. | yes |
| `preview-failed` · "Timed out reading the link" | Couldn't preview this link | The site took too long to respond. | yes |
| `preview-failed` · "Could not resolve the link host" | Couldn't preview this link | We couldn't find that website. Check the spelling of the link. | no |
| `preview-failed` · "The link is not a web page (…)" | No preview for this kind of link | It's a file ({PDF if application/pdf, else "not a web page"}), not a web page. The link itself still works in your post. | no |
| `invalid-url` · "Could not parse YouTube video URL" | Couldn't read this YouTube link | Use a link to one video, like youtube.com/watch?v=… or youtu.be/… | no |
| `preview-failed` · "Could not fetch Vimeo preview" | Couldn't preview this Vimeo video | It may be private or removed. | yes |
| anything else (`preview-failed` "Request failed", "The link redirected too many times", "Unsupported content encoding", "Could not fetch link preview", network/Meteor errors) | Couldn't preview this link | The site couldn't be read right now. | yes |

Put the mapping in one pure helper, e.g. `linkPreviewErrorCopy(err, url)` in `imports/utils/extractMessageLink.js`, matching on `err.error` + `err.reason`. The raw reason is never shown to the advisor. `not-authorized` keeps today's behaviour (silent).

## Behaviour
- Catch branch: always `setLinkPreviewError(linkPreviewErrorCopy(err, detectedUrl))`, not only for YouTube/Vimeo. Keep the error tied to `detectedUrl` so editing the link clears it (the existing effect already re-runs on `message`).
- **Try again:** bump a `linkPreviewRetry` counter that is in the effect deps; it shows the skeleton again and re-calls `social.resolveLinkPreview`.
- **Edit link:** focus the Post content `TextField` and select the first URL's range (`extractFirstUrl` match index). No new input.
- **Remove preview / ✕:** same as today (`setLinkPreviewDismissedUrl(url)`), plus a one-line "Preview removed … Show preview" undo that clears `linkPreviewDismissedUrl`. (Undo is new; drop it if you'd rather keep today's no-undo ✕.)
- **Confirm step:** when a link is in the message but there's no `activeLinkPreview`, show the grey note under the post text.
- Saved drafts (`persistSnapshot`): don't persist the error; it re-resolves on load.

## In scope
Client only: `CreatePostFlow.jsx`, `components/LinkPreviewCard.jsx` (A), `utils/extractMessageLink.js` helper, unit tests for the mapping table above (generic URLs: example.com, http://192.168.1.10/, http://localhost:3000/).

## Out of scope
- Server changes. PR #1212 kept the existing messages, and the client maps on them. (Optional, open question 3: add `details: { code }` to the Meteor.Error so the client doesn't regex on English text.)
- Changing which URLs are blocked, the 10 s timeout or the 200 KB cap.
- Bulk/other composers that don't use `CreatePostFlow`, infographic share, how each network unfurls links itself.

## Desktop vs mobile
- Desktop: card at full width under the box; actions in one row.
- Phone (390): A uses the compact 72×48 slot and hides the description line, but keeps the error detail; actions wrap. B's actions drop to a second line under the message. Touch targets are at least 30 px high; the ✕ is 30×30.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Option | Staging PR | Main (next release) | Total |
|---|---|---|---|
| **A** | 1.25–2 h | 0.25 h | **1.5–2.25 h** |
| B | 0.75–1.25 h | 0.25 h | 1–1.5 h |
| + optional server `details.code` | +0.25–0.5 h | | |

FC Tester checks on staging: success, loading, http://192.168.1.10/, http://localhost:3000/, a 404 page, a PDF link, a bad YouTube link, a private Vimeo link, Try again, Edit link, Remove + Show preview, Next still enabled, Confirm note, at 1280 and 390. The main port follows #1212 through the normal release policy.

## Open questions
1. Pick A or B. I recommend A.
2. Private URL detail line: OK to say "your clients won't be able to open it either"? It's true for localhost and 192.168.x.x, but the server also uses this reason for a non-standard port or a link with a username/password in it.
3. Add a stable `details.code` on the server error (small server touch, +0.25–0.5 h) or keep matching on the reason text?
4. Keep the new "Show preview" undo after Remove, or keep today's one-way ✕?
5. Should a private/local link get a stronger warning (it will be dead for clients), or stay a calm grey note as mocked?
