# Master Build Brief: MBBS Russia Consultancy Platform

Read `CLAUDE.md`, `REPORT_CARD.md`, and `SECURITY.md` first. Build this project in 4 sequential commits/PRs, checking off items in `REPORT_CARD.md` after each milestone. Do not use any build tools (no Webpack/Vite required); write clean vanilla ES6 Modules with an `<script type="importmap">` pointing to `three@0.170.0` and `gsap@3.12.5` on `cdn.jsdelivr.net`.

## Sprint 1: Foundation, Design Tokens, Security & Three.js Core
1. Build `index.html` with strict Content Security Policy meta tag, Google Fonts (`Syne:wght@700;800`, `Inter:wght@200;300;400`, `JetBrains+Mono:wght@300;500`), semantic landmark sections, and skip-to-content accessibility.
2. Build `css/tokens.css`, `css/main.css`, and `css/animations.css` using ONLY the White/Yellow/Cream/Black palette.
3. Build `js/three/sceneManager.js`, `globeFlight.js`, `morphParticles.js`, and `studyElements.js`:
   - Opening particle formation: DNA/medical cross that morphs on scroll into a 3D Earth with glowing `#FFD400` flight arcs from New Delhi (28.61, 77.20) to Moscow, Kazan, and Volgograd, plus subtle floating study/book wireframe geometry.
   - Include clickable 3D city markers that scroll/open the selected city's live weather and university cards.
   - Include a modular `loadCustomGLB(url, container)` helper ready for Phase 2 models.
   - Auto-scaler: cap `devicePixelRatio` at 1.5, measure FPS on load, reduce particles by 50% and disable post-processing if FPS < 40, and halt loops if `prefers-reduced-motion` is enabled.

## Sprint 2: Live Feeds, College Explorer & Comparison Engine
1. Create `data/colleges.json` with 4 clearly marked `[SAMPLE DATA]` Russian medical universities (fields: id, name, city, lat, lon, annualTuitionRub, hostelRub, yearlyFoodInr, medium, nmcStatus, avgWinterC, highlights, imagePlaceholder).
2. Build `js/modules/liveRussia.js`: displays live IST time vs. Moscow/city time and pulls live temperature from `https://api.open-meteo.com/v1/forecast` (fallback to `avgWinterC` from JSON if offline).
3. Build `js/modules/colleges.js`:
   - Filterable Bento Grid (filter by max budget, city, or winter temp).
   - Side-by-Side Comparison tray allowing users to select 2 or 3 colleges and inspect 6-year cost, climate, Indian mess, and NMC status in a clean table.

## Sprint 3: Calculators, Eligibility, Trust & Gen-Z Video Corner
1. Build `js/modules/budgetCalc.js`: fetches live `RUB -> INR` from `https://open.er-api.com/v6/latest/RUB` (fallback rate `1.05` clearly labeled as cached estimate if offline). Calculates 6-year total cost (tuition + hostel + food + visa/flight estimate) and generates a summary string ready to pass into the WhatsApp CTA.
2. Build `js/modules/eligibility.js`: 4-step interactive checker (12th PCB %, NEET status, passport status, target 6-year budget). Outputs exact NMC rule eligibility and matching colleges from `colleges.json`, then prompts the user to book counseling.
3. Build the Scam & Trap Detector section from `data/scamTraps.json` (bilingual medium traps, hidden second-year hostel hikes, fake government scholarship claims) and the 5-step Admission Timeline from `data/roadmap.json`.
4. Build the Gen-Z Video Corner from `data/reels.json` using 9:16 vertical cards with clean poster frames, category tags (Dorm Tour, Snow Check, Indian Mess, Classes), and modal preview ready for MP4 or YouTube Shorts embeds.

## Sprint 4: Lead Pipeline, Knowledge Assistant & Serverless Script
1. Build `js/utils/sanitize.js` and `js/modules/leadPipeline.js`:
   - Capture `?src=` query param on page load and persist in `sessionStorage`.
   - Unified Lead Form + Sticky Trigger + PDF Checklist Gate ("2026 Russia MBBS Reality & Document Checklist" unlocks an instant download button for `assets/docs/checklist-2026.pdf` after valid submission).
   - Collect: Full Name, Calling Number, WhatsApp Number (with "Same as calling" checkbox), State/City, NEET Status, Preferred College, and hidden honeypot input.
   - On submit: validate fields, POST JSON (including `utmSource` and calculator summary if used) with a 5-second timeout to `CONFIG.LEAD_ENDPOINT`, then redirect/open `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=...` with a clean pre-filled brief.
2. Build `js/modules/assistant.js`: slide-out chat widget answering student queries client-side by scoring keywords against `data/faq.json` and `data/colleges.json`, with a direct "Talk on WhatsApp" handoff button and an optional config slot for a Cloudflare Worker endpoint later.
3. Write `serverless/google-apps-script.js` containing `doPost(e)` logic that reads `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `SHEET_ID` from `PropertiesService.getScriptProperties()`, appends a row to Google Sheets, and dispatches a formatted message to Telegram.
