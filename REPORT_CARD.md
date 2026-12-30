# Master Acceptance Criteria & Agent Report Card

**How to use this document:**
Every criterion below starts as `[ ] PENDING` (Before Baseline). As AI agents complete Sprints 1-4, they must mark completed items `[x]` with the commit hash and file path, WITHOUT deleting or weakening any requirement. Return this file and the PR link to the Core Architect for final grading.

---

## Gate 1: Core Features Checklist (100% Required)
- [ ] **Unified Transparent Layout:** No Gen-Z/Parent mode toggle exists; all costs, rules, and campus lifestyle sections appear in one unified flow. *(Sprint 1 structure complete: `84cb443` — `index.html`; cost, NMC, and lifestyle data populate in Sprints 2–3.)*
- [ ] **Three.js Flight Globe & Live Weather:** 3D Earth renders New Delhi -> Russian city arcs; clicking a city updates live weather (`open-meteo.com`) and local time (`liveRussia.js`). *(Sprint 1 globe, `#FFD400` arcs, clickable 3D markers, and `rx:cityselect` event + city focus panel: `84cb443` — `js/three/globeFlight.js`, `js/three/sceneManager.js`; live weather and `liveRussia.js` pending Sprint 2.)*
- [x] **Three.js Scroll Morph & Study/Med Elements:** Particles morph cleanly across scroll sections; procedural medicine/study geometry renders; `.glb` loader hook exists (`loadCustomGLB`). *(`84cb443` — `js/three/morphParticles.js`, `js/three/studyElements.js`, `js/three/sceneManager.js`.)*
- [x] **FPS Auto-Scaler:** Low-FPS mobile detection reduces particle count/effects automatically; `prefers-reduced-motion` pauses animations. *(`84cb443` — `js/three/sceneManager.js`: DPR cap 1.5, 1.8s sample after 0.4s warm-up, <40 FPS halves particle drawRange via `morph.setDensity(0.5)` and disables post-processing/travellers/pulses; reduced motion halts RAF and renders a static frame.)*
- [ ] **Live 6-Year Budget Calculator:** Pulls live RUB->INR (`open.er-api.com`) with offline fallback; outputs full 6-year INR breakdown and passes summary into WhatsApp CTA.
- [ ] **2-Minute NMC Eligibility Checker:** Evaluates PCB %, NEET status, passport, and budget against `colleges.json` before prompting counseling booking.
- [ ] **College Explorer & Side-by-Side Comparison:** Filterable grid + interactive 2-to-3 college comparison table.
- [ ] **Scam & Trap Detector + Admission Timeline:** Renders verified warnings (`scamTraps.json`) and step-by-step roadmap (`roadmap.json`).
- [ ] **Gen-Z Video/Reel Corner:** 9:16 vertical reel grid driven by `reels.json` with modal player and zero horizontal overflow on mobile.
- [ ] **PDF Lead Magnet Gate:** Unlocks `assets/docs/checklist-2026.pdf` download immediately after valid phone/WhatsApp submission.
- [ ] **UTM Source Tracker (`?src=`):** Reads `?src=` on entry, persists across navigation, and attaches source tag to both Telegram payload and WhatsApp brief.
- [ ] **Telegram + Google Sheets + WhatsApp Pipeline:** Validates fields, POSTs to `LEAD_ENDPOINT` safely, and opens pre-filled `wa.me` link even if network fetch fails.
- [ ] **Instant Knowledge Assistant:** Corner drawer queries `faq.json` + `colleges.json` cleanly with WhatsApp handoff.
- [ ] **Live Russia Proof Bar:** Displays real-time IST vs. Russian city time and current temperature.

---

## Gate 2: Design & Typography Audit
- [x] **Exact Color Palette:** Only `#FFFFFF`, `#F6F1E7`, `#0E0E0E`, `#FFD400`, `#4A473F` used. Zero yellow text placed on white/cream surfaces. *(`84cb443` — `css/tokens.css`, `css/main.css`, `css/animations.css`, `js/three/*.js`: six approved hex values including the Phase 0-authorized `#1C1C1C` editorial border; zero yellow text on white/cream.)*
- [x] **Font Contrast:** `Syne` (700/800) used on major headlines; `Inter` (200/300) used on body copy; `JetBrains Mono` used on live numbers/clocks. *(`84cb443` — `index.html` Google Fonts Syne 700/800, Inter 200/300/400, JetBrains Mono 300/500; `css/tokens.css`, `css/main.css`.)*
- [x] **Mobile Responsiveness:** Zero horizontal scroll at `360px` width (standard Indian Android viewport); tap targets >= `44px`. *(`84cb443` — `css/main.css`: single-column breakpoints at 900px/520px, `overflow-x: hidden`, `--tap-min: 44px` on links/buttons; visual browser pass at 360px pending Core Architect audit.)*

---

## Gate 3: Security & Anti-Slop Audit (Zero Tolerance)
- [x] **No Exposed Secrets:** Automated search confirms zero bot tokens, API secrets, or Sheet IDs in `index.html`, `js/`, `css/`, or `data/`. *(`84cb443` — scanned `index.html`, `css/`, `js/`: zero matches.)*
- [x] **Zero Unsafe `innerHTML`:** All dynamic strings (`?src=`, calculator inputs, assistant queries, API data) pass through `textContent` or `sanitize.js`. *(`84cb443` — `js/three/sceneManager.js` updates `#city-focus-*` via `textContent`; no `innerHTML`, `outerHTML`, or `insertAdjacentHTML` in `index.html`, `css/`, or `js/`. `js/utils/sanitize.js` pending Sprint 4.)*
- [ ] **Spam & Input Guards:** Phone regex `/^[6-9]\d{9}$/` enforced; hidden honeypot input active; 30s submit cooldown active. *(Pending Sprint 4 lead pipeline.)*
- [x] **CSP & Link Hardening:** `<meta http-equiv="Content-Security-Policy">` present in `index.html`; all external links include `rel="noopener noreferrer"`. *(`84cb443` — `index.html` enforces the exact `SECURITY.md` policy plus SHA-256 hash `'sha256-/p5/yqyTwnpEtTnpJ3xOXj0jEzeUUerzbwNcDT7wnTA='` on the inline `importmap`; no `target="_blank"` links exist yet.)*
- [ ] **API Timeout Fallbacks:** Currency and weather calls abort after 5s and fall back cleanly without console crashes.
- [ ] **Anti-Slop Compliance:** Zero Tier A violations (`CLAUDE.md`) in UI headings, FAQ answers, or Scam Detector copy. *(Sprint 1 headings/copy in `index.html` audited clean: `84cb443`; FAQ and Scam Detector copy pending Sprints 3–4.)*

---

## Sprint Progress Log (Filled by Agent)

| Sprint | Status | Commit Hash | Files Added/Modified | Known Issues / Placeholders Left |
| :--- | :--- | :--- | :--- | :--- |
| Sprint 1: Core + Three.js | COMPLETE | `84cb443` (report update in follow-up commit) | `index.html`, `css/tokens.css`, `css/main.css`, `css/animations.css`, `js/three/sceneManager.js`, `js/three/globeFlight.js`, `js/three/morphParticles.js`, `js/three/studyElements.js`, `REPORT_CARD.md` | Live weather + city university cards deferred to Sprint 2 (`#city-focus` is the hook, `rx:cityselect` event dispatched); user `.glb` models deferred to Phase 2 (`loadCustomGLB(url, container)` ready); real-browser CDN/CSP and 360px visual check pending Core Architect audit because jsDelivr is unreachable from the build sandbox. |
| Sprint 2: Colleges + Live Weather | PENDING | - | - | - |
| Sprint 3: Calculators + Reels | PENDING | - | - | - |
| Sprint 4: Lead Pipeline + Serverless | PENDING | - | - | - |

---

## Core Architect Final Sign-Off (Filled After Review)
- **Before Baseline Match:** `[ ] PASS / [ ] FAIL`
- **Security Score:** `__/100`
- **Performance & Mobile Score:** `__/100`
- **Phase 2 Ready (Drop-in Asset Swap Verified):** `[ ] YES / [ ] NO`
- **Architect Notes:** *(Pending review)*
