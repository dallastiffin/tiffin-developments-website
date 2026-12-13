# Tiffin Developments — tiffindevelopments.com

Static site for contractors in Ontario: home page plus four service pages. No build step
needed to deploy — push to `main` and GitHub Pages publishes to https://www.tiffindevelopments.com
within a minute or two.

## Pages (Nov 29, 2026 restructure)
- Services, in nav order: Tap Badge (`/tap-badge/`, replaced the old GBP & Reviews page Dec 11, 2026), `ad-campaigns`,
  `lead-generation-funnels` (includes Missed-Call Text-Back), `email-campaigns`.
- All pages use `assets/main.css`. Since Dec 11, 2026 the whole site shares the Tap Badge look: hi-vis yellow
  heroes, navy panels, Archivo headings, Onest body. The old teal logo files are kept as `assets/*-teal.png`. Below 980px the nav collapses into a
  "Menu" dropdown (`<details class="mnav">`). `assets/site.css` is still used by privacy.html.
- `contractor-leads/` — exclusive contractor leads offer ($599/month) with intro video.
- `tap-badge/` — Tap Badge (review badges, $297/month for up to 5 badges). Self-contained page: its styles and
  script are inline. The sign-up form posts to the Lead Router under its own site key `tap-badge` (own sheet,
  alerts to manager@ and dallas@tiffindevelopments.com); `?src=door` or
  `?src=fb` on the URL is recorded with the lead. Set `PAY_LINKS` (monthly, annual) in the page script to Stripe Payment
  Links to show a pay button after sign-up. Badges themselves are managed at `/t/dashboard` (td-tap-tracker Worker).
- `tap-badge/terms/` — plain-language Tap Badge terms (tapbadge.ca/terms/). Linked from the sign-up form, the footer and
  the Stripe checkout tick box. The money-back deadline (7 days) and shipping promise (1 business day) live here.
- `tap-badge/welcome/` — where Stripe sends a new Tap Badge client after payment. One step per
  screen (welcome, badge names, shipping address, optional Google profile link, Google access, add-us-yourself fallback, customer list, done);
  nothing scrolls. The landing-page form only asks business, name, phone, email and plan, then opens Stripe; it saves
  those answers in the browser (`tb-signup`) so the welcome screens know who it is, and the welcome screens email the
  set-up details through the Lead Router (source "Tap Badge set-up details"). The Lead Router script words the two
  Tap Badge alert subjects differently: "STARTED SIGN UP, NOT PAID YET" and "SET-UP DETAILS". Settings at the bottom of the file: `MANAGER_EMAIL`, `UPLOAD_LINK`. Not indexed.
- `tap-badge/door/` — Dallas's own door-visit and after-sign-up checklists. Not indexed, not linked.
- `wrangler.jsonc` + `src/router.js` — the Cloudflare Worker setup. The router sends tiffindevelopments.com
  requests straight to the static files. On **tapbadge.ca** it serves `tap-badge/` at the root
  (`/`, `/welcome/`, `/door/`), fixes the canonical tag, and redirects anything else to the main site.
  Edit the Tap Badge pages once in `tap-badge/` and both domains update. tapbadge.ca is the official
  (canonical) address; the copy at tiffindevelopments.com/tap-badge/ stays live but is left out of the sitemap. `.assetsignore` keeps these
  setup files from being published.
- `heat-pump-rebates/…` — rebate preview pages for individual HVAC contractors.

## Redirects
GitHub Pages can't send server 301s, so old URLs are tiny pages with an instant meta refresh,
a JavaScript redirect and a canonical tag pointing at the new page (noindex).
- `services/facebook-ads/`, `services/google-ads/` → `services/ad-campaigns/`
- `services/chatbot-ai-text-back/`, `services/ai-chatbots/`, `services/ai-phone-receptionist/`,
  `services/instant-lead-follow-up/`, `ai-automation/ai-receptionist/`, `ai-automation/ai-website-chat/`,
  `ai-automation/instant-lead-follow-up/` → `services/lead-generation-funnels/`
- `services/review-automation/`, `ai-automation/review-automation/` → `tap-badge/`
- `services/ai-automation/`, `services/workflow-automation/`, `ai-automation/`,
  `ai-automation/workflow-automation/` → home page
- `realtors/` and all its pages (retired realtor sub-site) → home page

## Leads
The "Book my free call" form (name, business, phone, email, city, service, message)
posts to the portfolio **Lead Router** Apps Script with site key `tiffin-developments`.
Each lead is added to the **Tiffin Developments - Website Leads** Google Sheet
(in the Tiffin Developments Google Drive) and emailed to dallas@tiffindevelopments.com.
Change the alert address in the Lead Router's Config tab — no code change needed.

The `Register lead sheet` workflow (Actions tab) creates/links that sheet; it is safe to re-run.

`Code.gs` is the retired email-only script from the old landing page. Its sheet,
"Tiffin Developments Lead Form", keeps the older submissions.
