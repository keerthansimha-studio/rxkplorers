# Security Policy V2 (`rxkplorers` — React + Vite Architecture)

Target environment: Static Vite production bundle (`dist/`) deployed via GitHub Actions to GitHub Pages. All shipped JS/CSS/JSON is publicly readable.

## 1. Secrets & Env Discipline
- Zero private secrets in client code (`src/`, `public/`, `index.html`).
- Public integration keys (`VITE_WEB3FORMS_KEY`, `VITE_CLOUDINARY_CLOUD`, `VITE_CLOUDINARY_PRESET`, `VITE_LEAD_ENDPOINT`, `VITE_ASSISTANT_ENDPOINT`, `VITE_SENTRY_DSN`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CAL_LINK`) live strictly in `import.meta.env` / `src/config/env.ts` with empty defaults in git.
- Never place Telegram Bot Tokens, Chat IDs, Google Sheet IDs, or AI API Keys in the frontend; keep them inside `serverless/`.

## 2. XSS & DOM Safety
- Forbidden APIs: `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`.
- Sanitize `jsPDF` text inputs (strip non-printable/control chars, max 80 chars for student name) and validate URL query params (`?src=`, `?c=`, etc.) with strict regexes/allowlists.
- All external links with `target="_blank"` require `rel="noopener noreferrer"`.

## 3. Document Upload Security (`React-Dropzone` + `Cloudinary`)
- NEET Scorecards & 12th Marksheets contain student PII.
- Enforce strict client-side `accept` allowlist (`application/pdf`, `image/jpeg`, `image/png`) and `maxSize: 5 * 1024 * 1024` (5 MB).
- Require explicit consent checkbox acknowledgment before uploading and display a clear data-handling notice.
- If `VITE_CLOUDINARY_CLOUD` or `VITE_CLOUDINARY_PRESET` is unconfigured, show a safe local verification summary without attempting an unconfigured network upload.

## 4. Form & Pipeline Hardening
- Enforce `/^[6-9]\d{9}$/` for Calling & WhatsApp numbers, hidden honeypot input, and 30-second submit cooldown.
- Wrap all `fetch()` calls (`open-meteo.com`, `open.er-api.com`, `api.web3forms.com`, Google Apps Script, Cloudflare Worker) in 5,000ms–8,000ms `AbortController` timeouts with graceful fallbacks.

## 5. Content Security Policy (V2 Baseline)
Update `index.html` CSP cleanly as layers are added:
- `default-src 'self'`
- `script-src 'self'` (Partytown inline/worker paths must be documented and hashed or served from `./~partytown/` without `'unsafe-eval'`)
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://i.ytimg.com https://res.cloudinary.com` (the `*.basemaps.cartocdn.com` wildcard covers the English-language CARTO Voyager basemap used by the Russia map (subdomains a-d); `tile.openstreetmap.org` stays as a documented fallback host)
- `connect-src 'self' https://api.open-meteo.com https://open.er-api.com https://api.web3forms.com https://api.cloudinary.com https://script.google.com https://script.googleusercontent.com`
- `frame-src https://www.youtube.com https://www.youtube-nocookie.com https://tally.so https://cal.com`
- `worker-src 'self' blob:`
- `object-src 'none'`
- Optional Phase 3 Cloudflare Worker origin, Sentry ingest origin, or Clerk domain must be appended explicitly (no broad wildcards like `*.workers.dev`).


## Phase 2B activation notes (V2 U4 dormant embeds)

These integrations ship as dormant, env-gated slots in Phase U4. Each one
requires the CSP additions below BEFORE its key/ID is ever committed or set
at build time. Until then they render placeholder panels and load nothing.

| Integration | Env var | Required CSP additions at activation |
| --- | --- | --- |
| Clerk student portal | `VITE_CLERK_PUBLISHABLE_KEY` | `script-src https://clerk.accounts.dev https://*.clerk.accounts.dev` (match the instance domain); `frame-src` the same origin; `connect-src` the instance API origin |
| Tawk.to chat | `VITE_TAWK_PROPERTY_ID` | `script-src https://embed.tawk.to`; `frame-src https://embed.tawk.to`; `connect-src wss://*.tawk.to` |
| Botpress / Chatbase bot | `VITE_CHATBOT_EMBED_URL` | `script-src` + `frame-src` + `connect-src` limited to the exact configured host (validate it is https and a single known origin) |
| Tally.so quiz | `VITE_TALLY_FORM_ID` | Already covered: `frame-src https://tally.so` is in the V2 baseline |
| Cal.com booking | `VITE_CAL_LINK` | Already covered: `frame-src https://cal.com` is in the V2 baseline |
| Google Search Console | `REPLACE_WITH_GSC_TOKEN` meta | None (meta tag only, no network); add the meta line from the commented block in `index.html` |
| Google Analytics 4 | `G-XXXXXXXXXX` gtag id | `script-src https://www.googletagmanager.com https://www.google-analytics.com`; `connect-src https://www.google-analytics.com https://*.google-analytics.com`; with Partytown the gtag script runs in the worker, so also serve `./~partytown/` (already copied) |
| Microsoft Clarity | `CLARITY_PROJECT_ID` | `script-src https://www.clarity.ms`; `connect-src https://*.clarity.ms https://www.clarity.ms` |
| Meta Pixel | `META_PIXEL_ID` | `script-src https://connect.facebook.net`; `img-src https://www.facebook.com https://connect.facebook.net`; `connect-src https://connect.facebook.net` |
| PostHog | `PHC_PROJECT_KEY` | `script-src https://t.posthog.com`; `connect-src https://t.posthog.com` |
| Web3Forms leads | `VITE_WEB3FORMS_KEY` | Already covered: `connect-src https://api.web3forms.com` is in the V2 baseline |
| Cloudinary uploads | `VITE_CLOUDINARY_CLOUD` + `VITE_CLOUDINARY_PRESET` | Already covered: `connect-src https://api.cloudinary.com` and `img-src https://res.cloudinary.com` are in the V2 baseline |

Rules that stay in force for all of them:
- Zero unconfigured network requests: an empty env value must never produce a
  script tag, iframe, or fetch attempt.
- The Clerk module is dynamically imported only when the key matches
  `pk_(test|live)_...`; an empty or malformed key keeps the dormant preview.
- Tawk/Botpress placeholders are comments and env reads only; no loader code
  ships until their CSP rows above are applied.
