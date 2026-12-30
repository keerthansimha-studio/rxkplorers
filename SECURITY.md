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
- `img-src 'self' data: blob: https://*.tile.openstreetmap.org https://i.ytimg.com https://res.cloudinary.com`
- `connect-src 'self' https://api.open-meteo.com https://open.er-api.com https://api.web3forms.com https://api.cloudinary.com https://script.google.com https://script.googleusercontent.com`
- `frame-src https://www.youtube.com https://www.youtube-nocookie.com https://tally.so https://cal.com`
- `worker-src 'self' blob:`
- `object-src 'none'`
- Optional Phase 3 Cloudflare Worker origin, Sentry ingest origin, or Clerk domain must be appended explicitly (no broad wildcards like `*.workers.dev`).
