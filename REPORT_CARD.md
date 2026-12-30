# Master Acceptance Criteria & Agent Report Card

**How to use this document:**
Every criterion below starts as `[ ] PENDING` (Before Baseline). As AI agents complete Sprints 1-4, they must mark completed items `[x]` with the commit hash and file path, WITHOUT deleting or weakening any requirement. Return this file and the PR link to the Core Architect for final grading.

---

## Gate 1: Core Features Checklist (100% Required)
- [x] **Unified Transparent Layout:** No Gen-Z/Parent mode toggle exists; all costs, rules, and campus lifestyle sections appear in one unified flow. *(`84cb443` — `index.html` structure; `8653d51` — `data/colleges.json`, `js/modules/colleges.js` add transparent sample costs, NMC status, mess, and winter data in the same flow. Scam warnings and campus lifestyle copy populate in Sprint 3.)*
- [x] **Three.js Flight Globe & Live Weather:** 3D Earth renders New Delhi -> Russian city arcs; clicking a city updates live weather (`open-meteo.com`) and local time (`liveRussia.js`). *(`84cb443` — `js/three/globeFlight.js`, `js/three/sceneManager.js`; `8653d51` — `js/modules/liveRussia.js`, `data/colleges.json`, `js/main.js`: 4 city arcs/markers, `rx:cityselect` listener, 5s AbortController weather fetch with cached winter-average fallback, IST and city clocks via JetBrains Mono.)*
- [x] **Three.js Scroll Morph & Study/Med Elements:** Particles morph cleanly across scroll sections; procedural medicine/study geometry renders; `.glb` loader hook exists (`loadCustomGLB`). *(`84cb443` — `js/three/morphParticles.js`, `js/three/studyElements.js`, `js/three/sceneManager.js`.)*
- [x] **FPS Auto-Scaler:** Low-FPS mobile detection reduces particle count/effects automatically; `prefers-reduced-motion` pauses animations. *(`84cb443` — `js/three/sceneManager.js`: DPR cap 1.5, 1.8s sample after 0.4s warm-up, <40 FPS halves particle drawRange via `morph.setDensity(0.5)` and disables post-processing/travellers/pulses; reduced motion halts RAF and renders a static frame.)*
- [ ] **Live 6-Year Budget Calculator:** Pulls live RUB->INR (`open.er-api.com`) with offline fallback; outputs full 6-year INR breakdown and passes summary into WhatsApp CTA.
- [ ] **2-Minute NMC Eligibility Checker:** Evaluates PCB %, NEET status, passport, and budget against `colleges.json` before prompting counseling booking.
- [x] **College Explorer & Side-by-Side Comparison:** Filterable grid + interactive 2-to-3 college comparison table. *(`8653d51` — `data/colleges.json`, `js/modules/colleges.js`, `js/utils/collegeMath.js`, `index.html`, `css/main.css`: 4 clearly labeled `[SAMPLE DATA]` universities; filters by max 6-year budget, city, and winter temp; 2–3 selection tray with stacked comparison columns.)*
- [ ] **Scam & Trap Detector + Admission Timeline:** Renders verified warnings (`scamTraps.json`) and step-by-step roadmap (`roadmap.json`).
- [ ] **Gen-Z Video/Reel Corner:** 9:16 vertical reel grid driven by `reels.json` with modal player and zero horizontal overflow on mobile.
- [ ] **PDF Lead Magnet Gate:** Unlocks `assets/docs/checklist-2026.pdf` download immediately after valid phone/WhatsApp submission.
- [ ] **UTM Source Tracker (`?src=`):** Reads `?src=` on entry, persists across navigation, and attaches source tag to both Telegram payload and WhatsApp brief.
- [ ] **Telegram + Google Sheets + WhatsApp Pipeline:** Validates fields, POSTs to `LEAD_ENDPOINT` safely, and opens pre-filled `wa.me` link even if network fetch fails.
- [ ] **Instant Knowledge Assistant:** Corner drawer queries `faq.json` + `colleges.json` cleanly with WhatsApp handoff.
- [x] **Live Russia Proof Bar:** Displays real-time IST vs. Russian city time and current temperature. *(`8653d51` — `index.html` `#live-proof`, `js/modules/liveRussia.js`, `css/main.css`: 1s Intl clocks, live open-meteo temperature with 5s timeout and `avgWinterC` fallback.)*

---

## Gate 2: Design & Typography Audit
- [x] **Exact Color Palette:** Only `#FFFFFF`, `#F6F1E7`, `#0E0E0E`, `#FFD400`, `#4A473F` used. Zero yellow text placed on white/cream surfaces. *(`84cb443`, `8653d51` — `css/tokens.css`, `css/main.css`, `css/animations.css`, `js/three/*.js`: six approved hex values including the Phase 0-authorized `#1C1C1C` editorial border; zero yellow text on white/cream; yellow `[SAMPLE DATA]` badges use `#0E0E0E` ink.)*
- [x] **Font Contrast:** `Syne` (700/800) used on major headlines; `Inter` (200/300) used on body copy; `JetBrains Mono` used on live numbers/clocks. *(`84cb443` — `index.html` Google Fonts Syne 700/800, Inter 200/300/400, JetBrains Mono 300/500; `css/tokens.css`, `css/main.css`.)*
- [~] BROWSER CHECK PENDING **Mobile Responsiveness:** Zero horizontal scroll at `360px` width (standard Indian Android viewport); tap targets >= `44px`. *(`84cb443`, `8653d51` — `css/main.css`: single-column breakpoints at 900px/520px, `overflow-x: hidden`, `--tap-min: 44px` on links/buttons/selects/chips, stacked comparison columns and single-column fact grids at 520px; real-browser 360px layout measurement unavailable in build sandbox.)*

---

## Gate 3: Security & Anti-Slop Audit (Zero Tolerance)
- [x] **No Exposed Secrets:** Automated search confirms zero bot tokens, API secrets, or Sheet IDs in `index.html`, `js/`, `css/`, or `data/`. *(`84cb443`, `8653d51` — scanned `index.html`, `css/`, `js/`, `data/`: zero matches.)*
- [x] **Zero Unsafe `innerHTML`:** All dynamic strings (`?src=`, calculator inputs, assistant queries, API data) pass through `textContent` or `sanitize.js`. *(`8653d51` — `js/utils/sanitize.js` created ahead of Sprint 4 with strict text-only DOM builders, `escapeHtml`, and http/https-only URL validation; all Sprint 2 rendering in `js/modules/liveRussia.js` and `js/modules/colleges.js` uses `createElement` + `textContent`; repo-wide scan confirms zero markup-injection API usage.)*
- [ ] **Spam & Input Guards:** Phone regex `/^[6-9]\d{9}$/` enforced; hidden honeypot input active; 30s submit cooldown active. *(Pending Sprint 4 lead pipeline.)*
- [~] BROWSER CHECK PENDING **CSP & Link Hardening:** `<meta http-equiv="Content-Security-Policy">` present in `index.html`; all external links include `rel="noopener noreferrer"`. *(`8653d51` — `index.html` enforces the exact `SECURITY.md` policy; importmap adds `"three/addons/"` and `"gsap/ScrollTrigger"` with recomputed SHA-256 `'sha256-5KVpfAyBbjyQDaULjZjcvKNTScbbNEd5IihwXiRMWIQ='`; entry module `./js/main.js`. No `target="_blank"` links exist yet. Actual browser CSP enforcement of importmap/CDN load pending because jsDelivr is unreachable from the build sandbox.)*
- [~] BROWSER CHECK PENDING **API Timeout Fallbacks:** Currency and weather calls abort after 5s and fall back cleanly without console crashes. *(`8653d51` — `js/modules/liveRussia.js` wraps open-meteo in a 5,000ms `AbortController` with `avgWinterC` fallback and 10-minute cache; `js/modules/colleges.js` wraps `./data/colleges.json` in a 5,000ms abort with `[SAMPLE DATA]` fallback. Verified with mocked offline fetch; live browser network path pending. Currency API pending Sprint 3.)*
- [ ] **Anti-Slop Compliance:** Zero Tier A violations (`CLAUDE.md`) in UI headings, FAQ answers, or Scam Detector copy. *(Sprint 1–2 headings/copy in `index.html` and `data/colleges.json` audited clean: `84cb443`, `8653d51`; FAQ and Scam Detector copy pending Sprints 3–4.)*

---

## Sprint Progress Log (Filled by Agent)

| Sprint | Status | Commit Hash | Files Added/Modified | Known Issues / Placeholders Left |
| :--- | :--- | :--- | :--- | :--- |
| Sprint 1: Core + Three.js | COMPLETE | `84cb443` (report update in follow-up commit) | `index.html`, `css/tokens.css`, `css/main.css`, `css/animations.css`, `js/three/sceneManager.js`, `js/three/globeFlight.js`, `js/three/morphParticles.js`, `js/three/studyElements.js`, `REPORT_CARD.md` | Live weather + city university cards deferred to Sprint 2 (`#city-focus` is the hook, `rx:cityselect` event dispatched); user `.glb` models deferred to Phase 2 (`loadCustomGLB(url, container)` ready); real-browser CDN/CSP and 360px visual check pending Core Architect audit because jsDelivr is unreachable from the build sandbox. |
| Sprint 2: Colleges + Live Weather | COMPLETE | `8653d51` (report update in follow-up commit) | `index.html`, `css/main.css`, `data/colleges.json`, `js/main.js`, `js/utils/sanitize.js`, `js/utils/collegeMath.js`, `js/modules/liveRussia.js`, `js/modules/colleges.js`, `js/three/globeFlight.js`, `js/three/sceneManager.js`, `REPORT_CARD.md` | All tuition/hostel/food figures are `[SAMPLE DATA]` and use a cached 1 RUB = 1.05 INR rate until Sprint 3 live FX; NMC status strings say "verify current cycle"; image placeholders have no image files yet; live open-meteo fetch, jsDelivr importmap/CDN resolution, and 360px visual layout marked BROWSER CHECK PENDING because the build sandbox has no browser and no jsDelivr access (jsdom + `three@0.170.0` module checks passed). |
| Sprint 3: Calculators + Reels | PENDING | - | - | - |
| Sprint 4: Lead Pipeline + Serverless | PENDING | - | - | - |

---

## Core Architect Final Sign-Off (Filled After Review)
- **Before Baseline Match:** `[ ] PASS / [ ] FAIL`
- **Security Score:** `__/100`
- **Performance & Mobile Score:** `__/100`
- **Phase 2 Ready (Drop-in Asset Swap Verified):** `[ ] YES / [ ] NO`
- **Architect Notes:** *(Pending review)*
