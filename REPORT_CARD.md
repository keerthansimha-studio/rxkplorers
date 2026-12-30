# Master Acceptance Criteria & Agent Report Card

**How to use this document:**
Every criterion below starts as `[ ] PENDING` (Before Baseline). As AI agents complete Sprints 1-4, they must mark completed items `[x]` with the commit hash and file path, WITHOUT deleting or weakening any requirement. Return this file and the PR link to the Core Architect for final grading.

---

## Gate 1: Core Features Checklist (100% Required)
- [ ] **Unified Transparent Layout:** No Gen-Z/Parent mode toggle exists; all costs, rules, and campus lifestyle sections appear in one unified flow.
- [ ] **Three.js Flight Globe & Live Weather:** 3D Earth renders New Delhi -> Russian city arcs; clicking a city updates live weather (`open-meteo.com`) and local time (`liveRussia.js`).
- [ ] **Three.js Scroll Morph & Study/Med Elements:** Particles morph cleanly across scroll sections; procedural medicine/study geometry renders; `.glb` loader hook exists (`loadCustomGLB`).
- [ ] **FPS Auto-Scaler:** Low-FPS mobile detection reduces particle count/effects automatically; `prefers-reduced-motion` pauses animations.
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
- [ ] **Exact Color Palette:** Only `#FFFFFF`, `#F6F1E7`, `#0E0E0E`, `#FFD400`, `#4A473F` used. Zero yellow text placed on white/cream surfaces.
- [ ] **Font Contrast:** `Syne` (700/800) used on major headlines; `Inter` (200/300) used on body copy; `JetBrains Mono` used on live numbers/clocks.
- [ ] **Mobile Responsiveness:** Zero horizontal scroll at `360px` width (standard Indian Android viewport); tap targets >= `44px`.

---

## Gate 3: Security & Anti-Slop Audit (Zero Tolerance)
- [ ] **No Exposed Secrets:** Automated search confirms zero bot tokens, API secrets, or Sheet IDs in `index.html`, `js/`, `css/`, or `data/`.
- [ ] **Zero Unsafe `innerHTML`:** All dynamic strings (`?src=`, calculator inputs, assistant queries, API data) pass through `textContent` or `sanitize.js`.
- [ ] **Spam & Input Guards:** Phone regex `/^[6-9]\d{9}$/` enforced; hidden honeypot input active; 30s submit cooldown active.
- [ ] **CSP & Link Hardening:** `<meta http-equiv="Content-Security-Policy">` present in `index.html`; all external links include `rel="noopener noreferrer"`.
- [ ] **API Timeout Fallbacks:** Currency and weather calls abort after 5s and fall back cleanly without console crashes.
- [ ] **Anti-Slop Compliance:** Zero Tier A violations (`CLAUDE.md`) in UI headings, FAQ answers, or Scam Detector copy.

---

## Sprint Progress Log (Filled by Agent)

| Sprint | Status | Commit Hash | Files Added/Modified | Known Issues / Placeholders Left |
| :--- | :--- | :--- | :--- | :--- |
| Sprint 1: Core + Three.js | PENDING | - | - | - |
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
