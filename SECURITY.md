# Security Policy & Architecture (`rxkplorers`)

Target environment: 100% static site served via GitHub Pages. All HTML, CSS, JavaScript, and JSON files in this repository are publicly readable by any visitor.

## 1. Zero Client-Side Secrets
- Never store Telegram Bot Tokens, Telegram Chat IDs, Google Sheet IDs, or private API keys in `index.html`, `js/`, `css/`, or `data/`.
- All form submissions POST only to a public Google Apps Script Web App URL (`CONFIG.LEAD_ENDPOINT`) where secrets live inside `PropertiesService.getScriptProperties()`.

## 2. DOM & XSS Protection
- Never assign dynamic values to `innerHTML`, `outerHTML`, or `insertAdjacentHTML`.
- All URL parameters (`?src=`), JSON fields (`colleges.json`, `faq.json`, `reels.json`), API outputs (`open-meteo.com`, `open.er-api.com`), and assistant chat inputs must render through `document.createElement` + `.textContent` or `js/utils/sanitize.js`.
- Validate `?src=` UTM tags against `/^[a-zA-Z0-9_-]{1,40}$/` before storing or displaying.

## 3. Content Security Policy (CSP)
`index.html` must enforce a `<meta http-equiv="Content-Security-Policy">` allowing only:
- `default-src 'self'`
- `script-src 'self' https://cdn.jsdelivr.net` (plus inline `importmap` hash/policy only if strictly needed; avoid unsafe-eval)
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `img-src 'self' data: https://i.ytimg.com`
- `connect-src 'self' https://api.open-meteo.com https://open.er-api.com https://script.google.com https://script.googleusercontent.com`
- `frame-src https://www.youtube.com https://www.youtube-nocookie.com`
- `object-src 'none'`

## 4. Lead Form Anti-Spam & Input Validation
- Enforce Indian 10-digit mobile regex `/^[6-9]\d{9}$/` for Calling and WhatsApp numbers.
- Include a hidden honeypot input (`aria-hidden="true"`, `tabindex="-1"`, CSS visually hidden); abort submission silently if non-empty.
- Enforce a 30-second cooldown between submissions.
- Always open the pre-filled `https://wa.me/...` handoff even if the background `fetch()` to `LEAD_ENDPOINT` fails or times out.

## 5. Network Resilience & Link Hardening
- Wrap all external `fetch()` calls in an `AbortController` with a 5,000ms maximum timeout and safe static fallbacks.
- Every external link using `target="_blank"` must include `rel="noopener noreferrer"`.

## 6. Optional Cloudflare Worker CSP Step (Phase 3 AI Counselor only)
- The AI counselor worker (`serverless/cloudflare-worker-ai.js`) reads `AI_API_KEY`, `AI_ENDPOINT`, `AI_MODEL`, and `ALLOWED_ORIGIN` from Worker environment variables; none of these values are stored client-side.
- While `CONFIG.ASSISTANT_ENDPOINT` is empty, the assistant runs in local keyword mode and makes no worker request, so no CSP change is needed.
- When deploying the worker, append exactly ONE origin to `connect-src` in `index.html`: the deployed worker URL itself, for example `https://rxkplorers-counselor.your-subdomain.workers.dev`.
- Never add a wildcard such as `*.workers.dev` or any other `workers.dev` subdomain; only the single deployed origin, matching `ALLOWED_ORIGIN` set on the worker.
- The worker enforces POST-only requests, a CORS origin allowlist, a 500-character message cap, a 4-turn history cap, and a per-IP burst guard; it returns sanitized plain text only.
