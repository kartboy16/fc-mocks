# Build contract: #1355 Subscription form live preview (final, A only)

Issue: https://github.com/kartboy16/content-library/issues/1355
Mock hub: https://kartboy16.github.io/fc-mocks/subscription-form-preview/
Chosen mock, A: https://kartboy16.github.io/fc-mocks/subscription-form-preview/a-side-by-side.html

Status: Alex chose Direction A (side-by-side live preview) on Dec 29, 2026. Not agent-ready (Alex adds that label).

## Decision
- **Direction A:** widen the Create / Edit Subscription Form dialog. Settings stay on the left, and a sticky live preview on the right updates as the advisor edits. Phones get Settings / Preview tabs.
- B (preview below the settings) and C (preview drawer) were not chosen. Their mocks remain for reference only.

## The ask
Alex: "For the Subscription form, can you provide a preview of the form depending on the option selected? Mock it."

## Problem in one sentence
In Create / Edit Subscription Form, advisors change the look and wording of their sign-up form without seeing what visitors will see until they save, copy the embed code or open the hosted link.

## What exists today (read from `kartboy16/content-library` main, a24d2a2)
- Screen: Email Campaigns → **Subscription Forms** (`imports/ui/EmailCampaigns/SESForms.jsx`), dialog **Create Subscription Form** / **Edit Subscription Form** (MUI Dialog, `maxWidth="md"`, full screen on phones under 600px).
- **Step 1 · How will you use this form?** three radio cards from `imports/api/helpers/ses_form_usage.js`:
  - **Embed on my website** (Paste our code), default
  - **Share a sign-up page** (We host the page)
  - **Connect my own form** (Your site sends sign-ups), rendered by `imports/ui/EmailCampaigns/SESFormApiSection.jsx`
- **Step 2 · Basics:** Form Name, Target List (required), Attach tag, Create tag.
- **Embed, Step 3 · Look and code:** Embed style (Styled (uses the colours below) / Unstyled (plain HTML, your site styles it)), Button Text, Button Color, Theme Preset (Light / Dark / Minimal).
- **Sign-up page, Step 3 · Your sign-up page:** Button Text, Button Color, Theme Preset, logo upload (with a small logo "Preview"), Page Heading, Page Blurb, Page Background Color, Redirect on success, Custom form hostname.
- **Consent, interests and notifications** (embed and sign-up page): Consent wording, Interest values → tags, notification emails, Success Message, switches for double opt-in, reCAPTCHA, Cloudflare Turnstile, fail open, and (edit only) Form active.
- **Connect my own form:** Your form's URL, Form name, Target list, Attach tag (optional), Allowed websites, Notify me at, Success message, More options (Consent wording, Form is on), Developer details (spam-trap field name, Turnstile, fail open, sample HTML). No look settings; double opt-in is always on.
- The only preview today is the small uploaded-logo thumbnail. Fields are fixed for new forms: Email (required), First Name, Last Name.
- Visitor rendering: `server/api/ses-form-markup.js` (`buildFormEmbedFragment`, `buildUnstyledFormEmbedFragment`, `buildHostedFormPage`, `buildHostedFormNotFoundPage`) and `server/api/ses-form-hosted.js` (`GET /f/:formId`). Confirmation page: `server/api/ses-confirm.js`. Confirmation email: `buildDoubleOptInEmailHtml` in `imports/api/helpers/ses_public_subscribe.js`.

## Screens (A)
1. **Subscription Forms list**: unchanged. Create Form and Edit open the dialog.
2. **Create / Edit Subscription Form, desktop**: dialog up to about 1240px wide. Left column: today's settings in today's order. Right column: **Preview** panel, sticky while the left column scrolls.
3. **Preview panel**: title **Preview**, "Updates as you edit", **Desktop / Mobile** switch, state chips (**Form**, **After subscribing**, **Error**, and when double opt-in applies **Confirmation email**, **Confirmed page**), a browser frame with the page address, and short notes under the frame.
4. **Phone (under 600px)**: dialog is full screen as today, with **Settings** and **Preview** tabs under the title. The preview opens in Mobile size.

## Option → preview mapping
| Setting (real label) | Applies to | Preview result |
|---|---|---|
| How will you use this form? → Embed on my website | embed | Form inside a sample advisor Website page (yourfirmname.example.com), in a sidebar slot. |
| → Share a sign-up page | hosted | Full sign-up page: page background, logo, heading, blurb, form centred (max 440px), as `buildHostedFormPage`. |
| → Connect my own form | api | Dashed "Example only · your Website styles this form" card on a sample Website page. Only Consent wording and Success message come from the dialog. Note explains the look is the advisor's own. |
| Embed style → Styled | embed | Styled form using Theme Preset and Button Color. |
| Embed style → Unstyled | embed | Plain HTML, browser-default inputs and button, no colours (Button Text still used). Note says the Website's own styles decide the final look. |
| Button Text | embed, hosted | Submit button label (default "Subscribe"). |
| Button Color | embed styled, hosted | Submit button background. |
| Theme Preset → Light / Dark / Minimal | embed styled, hosted | Form background, text, borders and inputs from `PRESET_THEMES`. Minimal is transparent with light borders. |
| Logo | hosted | Logo above the heading (max 200×80). |
| Page Heading | hosted | Heading; falls back to Form Name, then "Subscribe". |
| Page Blurb | hosted | Text under the heading; hidden when empty. |
| Page Background Color | hosted | Page background behind the form. |
| Redirect on success | hosted | After subscribing, note: visitor is redirected after 1.5 seconds to that address. |
| Custom form hostname | hosted | Address bar of the preview frame. Empty: "Sign-up page link (shown after saving)" plus a note. |
| Consent wording | all | Consent checkbox text, with `{firmName}` filled with the advisor's firm name (existing rule). |
| Interest values → tags | embed, hosted | Adds an "Interest" dropdown ("Select an interest") when at least one row has a value and a tag, matching what is saved. |
| Success Message | all | Message shown in **After subscribing** (default "Thank you for subscribing!"). |
| Require double opt-in | embed, hosted | Adds the Confirmation email and Confirmed page chips; note after subscribing says the visitor must confirm by email. Always on for own form. |
| Enable reCAPTCHA bot protection | embed, hosted | Small note under the form (reCAPTCHA is invisible). |
| Enable Cloudflare Turnstile / Cloudflare Turnstile bot check | embed, hosted, api | Bot-check widget placeholder above the button. |
| Form active / Form is on (edit only) | all | Off: sign-up page shows "Form not available" / "This subscription form is inactive or does not exist."; embed and own form show "This form is not currently active" on submit. |
| Target List, Attach tag, notification emails, Allowed websites, fail open, spam-trap field | all | Not visible to visitors; no preview change. Target List still blocks saving when empty. |

## States
- **New form (unsaved):** preview from the default values; own form shows "Save the form to get its URL."
- **Form:** normal visitor view.
- **After subscribing:** success message under the button, form reset, as the real embed script does.
- **Error:** existing visitor messages, shown by trying the preview: "Email is required", "Invalid email address", "You must agree to the terms to subscribe". The Error chip shows the consent message.
- **Confirmation email:** existing double opt-in email ("Confirm Your Subscription"), with generic sender and address.
- **Confirmed page:** existing "Subscription Confirmed!" page.
- **Inactive (edit, form off):** see mapping.
- **No target list:** existing save error at the top of the dialog and under Target List; preview unaffected.
- **Loading:** if the preview markup comes from the server, keep the previous preview visible while updated markup loads, with a short loading placeholder when there is no preview yet. If rendering fails, show a short error with a retry action; the advisor can still edit and save.

## Copy
- New UI copy: **Preview**, "Updates as you edit", **Desktop**, **Mobile**, **Form**, **After subscribing**, **Error**, **Confirmation email**, **Confirmed page**, **Settings** / **Preview** tabs (phone), "Try it: fill in the preview and press its button to see what a visitor sees."
- Existing app copy reused as-is: visitor errors, success default, "Form not available", "This subscription form is inactive or does not exist.", "This form is not currently active", confirmation email and confirmed page.
- Compliance: the consent wording is the advisor's existing CASL consent line (default "I agree to receive emails from {firmName}. You can unsubscribe at any time."). The preview shows it exactly as saved. No new compliance or legal text is introduced.

## Behaviour notes
- The preview is drawn in the browser from the dialog's current (unsaved) values. It never submits to the server and never creates contacts.
- Best fidelity: render the preview with the same markup the server produces. Proposal: a method or endpoint that returns the embed/hosted HTML for draft settings (reusing `ses-form-markup.js`), shown in a sandboxed iframe, so the preview cannot drift from the real form. A client-side copy of the markup is acceptable only if kept in one shared module.
- White-label: the preview shows only the advisor's branding and domain. No FC branding or links.

- Implementation: add the preview to the existing dialog in `imports/ui/EmailCampaigns/SESForms.jsx`, including the own-form type rendered by `imports/ui/EmailCampaigns/SESFormApiSection.jsx`.
- Use generic names only in mocks, sample copy and test fixtures ("Your Firm Name", "Jane Advisor", "yourfirmname.example.com"). Use "Website" and "news page" wording.
- Staging only: deploy and test on staging. No production deploy.

## In scope
- Preview in Create and Edit Subscription Form for all three usage types.
- Live updates for every visible setting listed in the mapping.
- Desktop / Mobile switch, state chips, phone tabs.

## Out of scope
- Directions B and C (not chosen).
- Production deployment.
- Editing form fields (fields stay fixed).
- Changing the visitor-facing form design or copy.
- Sending test emails or test sign-ups.
- Preview thumbnails in the forms list.

## Desktop vs mobile
- Desktop: settings and preview side by side.
- Tablet (600–980px): preview stacks under the settings.
- Phone (under 600px): full-screen dialog with Settings / Preview tabs.

## Tests (FC Tester)
- Each usage type shows the right preview; switching type updates it.
- Every mapped setting changes the preview without saving.
- Try the preview: missing email, bad email, unticked consent, success.
- Double opt-in on/off toggles the confirmation chips.
- Inactive form in Edit.
- Phone width: tabs / scrolling work, no horizontal overflow.
- Preview contains no FC branding or links.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Direction | Build | FC Tester + fixes | Total |
|---|---|---|---|
| **A side-by-side (final)** | 3–4.25 h | 1.25–1.75 h | **4.25–6 h** |

Staging only; no production deploy.

## Email option (standing rule, Dec 12)
An email option does not make sense instead of the preview: the point is seeing the form while editing. Alongside, it adds little, because advisors can already open the sign-up page link or their Website. Not proposed.

## Remaining defaults (not decided by Alex)
1. Preview follows unsaved changes live (no "refresh" button).
2. Preview is drawn from the same server markup as the real form, in a sandboxed iframe.
3. Desktop / Mobile switch and the state chips are included.
4. Own form (API): show an "Example only" form, since the advisor's Website controls the look.
5. Phone: Settings / Preview tabs.
