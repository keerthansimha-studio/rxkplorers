# V2 Master Acceptance Criteria & Agent Report Card (46-Item Registry)

Every item begins `[ ] PENDING`. Agents mark `[x]` with commit hash and file path ONLY after verifying build + tests. Never remove a requirement.

## Phase U0: Vite, React, PWA, Tailwind, Shadcn, Partytown, Sentry
- [x] `package.json` & `vite.config.js` configured with `base: './'`, manual chunk splitting, and `vite-plugin-pwa` *(`845746d` — `vite.config.js`: `base: './'`, Rolldown `codeSplitting.groups` chunks pre-wired for `three`/`recharts`/`leaflet`/`jspdf`/`motion`, `vite-plugin-pwa` 2.0 with autoUpdate SW + `devOptions.enabled: false`; `package.json` scripts `dev`/`build`/`preview`; React 19.3 + Vite 8.4.)*
- [x] `.github/workflows/deploy.yml` configured to build `dist/` and deploy to GitHub Pages *(`845746d` — Node 20, `npm ci && npm run build`, `actions/configure-pages@v5` + `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`, Pages permissions + concurrency; triggers on push to `main` and `workflow_dispatch`.)*
- [x] Tailwind CSS configured strictly with 6 approved hex tokens + `Syne`, `Inter`, `JetBrains Mono` *(`845746d` — Tailwind v4 via `@tailwindcss/vite`; `src/index.css` `@theme` defines exactly `--color-white/cream/black/yellow/ink/editorial` and `--font-display/body/mono`; Google Fonts weights Syne 700/800, Inter 200/300/400, JetBrains Mono 300/500; repo-wide hex scan returns only the six approved values.)*
- [x] Shadcn UI accessible primitives + `lucide-react` icons installed and themed *(`845746d` — `clsx` + `tailwind-merge` (`src/lib/utils.js`), `class-variance-authority`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`; `src/components/ui/` Button/Card/Badge/Dialog/Tabs/Sheet with 44px touch targets, focus outlines, Radix a11y; `lucide-react` icons in the app shell.)*
- [x] `Partytown` configured cleanly + `Sentry` env-gated init hook created (`VITE_SENTRY_DSN`) *(`845746d` — custom Vite copy step ships `node_modules/@builder.io/partytown/lib` to `dist/~partytown/` (verified served 200); commented `type="text/partytown"` stub in `index.html`, zero active third-party scripts; `src/config/monitoring.js` dynamically imports `@sentry/react` only when `VITE_SENTRY_DSN` is set — dormant with empty defaults via `src/config/env.js`.)*
- [x] Existing `data/*.json`, `assets/`, and `serverless/` preserved safely (`.claude/` and `serverless/` excluded from `dist/`) *(`845746d` — `data/*.json` moved to `public/data/` (colleges.json gains `yoshkar-ola-mari` at 56.6344, 47.8999), `assets/` (og-preview.png, favicon.svg, checklist PDF) to `public/assets/`, plus new `pwa-192.png`/`pwa-512.png` (CRC-verified); `robots.txt`/`sitemap.xml` moved to `public/`; `serverless/` and `.claude/` live outside `public/` so they never enter `dist/` (verified by dist scan); legacy V1 `js/`/`css/`/`index.html` retired — full history preserved in git.)*

## Phase U1: Layer 1 Core UI, 3D & Motion
- [ ] Mobile-optimized `Three.js` Hero (DNA/Globe/Flight/Solar Terminator + `<40 FPS` auto-scaler + `prefers-reduced-motion`)
- [ ] `Lenis` smooth scrolling integrated without breaking sticky sections or modals
- [ ] `Framer Motion` + `GSAP` (`ScrollTrigger`) scroll reveals implemented cleanly
- [ ] `LottieFiles` lightweight vector icon animations (bundled local JSON, zero broken external links)
- [ ] `React CountUp` animated stats + `Canvas Confetti` triggered on eligibility pass & PDF release
- [ ] Core existing sections migrated: Hero, Live Bar, Scam Detector, Admission Roadmap, Readiness Tracker, Living/Winter Simulator

## Phase U2: Layer 2 Calculators, Maps, Live Data, Search & Tour
- [ ] 6-Year Cost Comparison Calculator (India Private vs. Russia Govt) with `Recharts` bar graphs
- [ ] `Exchangerate-API` live RUB->INR fetch (5s timeout + `1.05` fallback) + shareable URL quote params + copy/WhatsApp quote
- [ ] `jsPDF` personalized branded Fee Estimate PDF generator (Student Name + Selected University)
- [ ] `Leaflet.js` (OpenStreetMap) interactive map covering **Yoshkar-Ola**, Moscow, Kazan, St. Petersburg with flight times from New Delhi, university counts, `Open-Meteo` live weather, and centralized indoor heating note
- [ ] New Delhi (IST) vs. Moscow (MSK) live `Dual Clock` header widget
- [ ] `Fuse.js` + `Cmdk` (`Ctrl+K`) instant NMC-approved university search modal
- [ ] `Driver.js` 3-step interactive "How to Use This Site" parent tour

## Phase U3: Layer 3 Media Galleries, Reviews & Multi-Language
- [ ] `Swiper.js` touch-friendly campus, hostel, and Indian mess photo sliders
- [ ] `react-compare-slider` visual India Private vs. Russia Govt comparison slider
- [ ] `react-player` lazy-loaded student campus vlog player + Reel modal
- [ ] `Elfsight` / `SociableKIT` Google & YouTube review widget container (dormant placeholder)
- [ ] `i18next` English / Hindi (`en` / `hi`) navbar toggle covering all core sections & calculators

## Phase U4: Layer 4 Lead Capture, Document Upload, Chat & Portal
- [ ] `Web3Forms` wired to main Contact Form & `'Download 2026 MBBS Russia Parent Guide PDF'` popup (plus existing optional Telegram/Apps Script endpoint, `?src=` UTM, honeypot, 30s cooldown)
- [ ] `Tally.so` eligibility quiz embed container (+ existing 4-step NMC eligibility checker)
- [ ] `react-dropzone` NEET Scorecard & 12th Marksheet evaluation box wired to `Cloudinary` / Web3Forms hook with `.pdf/.jpg/.png` + 5MB guards & PII consent checkbox
- [ ] Floating `WhatsApp Click-to-Chat` button + desktop `qrcode.react` QR handoff + `Cal.com` counseling booking modal/button
- [ ] Commented/env-gated placeholders for `Tawk.to` + `Botpress / Chatbase` (+ existing hybrid FAQ/Cloudflare AI assistant preserved)
- [ ] `Clerk` env-gated placeholder integration hooks for future Student Document-Checklist Portal

## Phase U5: Layer 5 Legal, SEO, Analytics & Final Audit
- [ ] Footer with `Termly`-style Privacy Policy modal, Terms of Service modal, and direct `rel="noopener noreferrer"` NMC verification links (`https://www.nmc.org.in/`)
- [ ] OpenGraph/Twitter meta tags (`og-preview.png`, `favicon.svg`), `robots.txt`, `sitemap.xml`, JSON-LD (`EducationalOrganization` + `FAQPage`)
- [ ] Clearly commented placeholders in `index.html` for `GA4`, `Microsoft Clarity`, `Meta Pixel`, `PostHog`, and `Google Search Console`
- [ ] Security & Quality Gate: Zero `dangerouslySetInnerHTML`/`innerHTML`, zero exposed secrets, zero Tier A/B anti-slop violations (EN & HI), zero horizontal overflow at `360px`, production `npm run build` chunk audit passed

## Phase Progress Log
| Phase | Status | Commit Hash | Build Check | Summary / Notes |
| :--- | :--- | :--- | :--- | :--- |
| Phase U0 | COMPLETE | `845746d` (report update in follow-up commit) | PASS — `npm run build` 702ms, `dist/` verified: relative `./` paths, `manifest.webmanifest` (theme #0E0E0E, 4 icon entries), `sw.js` precaching 32 entries incl. all `data/*.json`, `~partytown/` served, zero `serverless/`/`.claude/` in dist, CSP V2 baseline with zero inline scripts; local `vite preview` HTTP 200 on index/manifest/sw/colleges/PDF/PNG. Browser visual render + first Actions run remain BROWSER CHECK PENDING. | Vite 8.4.6 + React 19.3.1 + Tailwind 4.3.5 (v4 pipeline, no PostCSS) + vite-plugin-pwa 2.0 + Radix dialog/tabs + lucide-react + partytown 0.10.3 + @sentry/react 11.30.0; Vite 8 uses Rolldown so chunking uses `codeSplitting.groups` (Rollup `manualChunks` object form removed upstream); npm registry reachable (PONG 155ms). Phases U1-U5 not started. |
| Phase U1 | COMPLETE | this branch feat/v2-u1-layer1-core | PASS — `npm run build` ~1.1s, 10 chunks: three 485.4 kB/gzip 121.4 kB + esm (gsap deps) 462.9/154.5 + lottie 180.2/51.1 + index entry 306.8/97.5 + gsap 113.3/44.3 + lenis 24.5/6.9 + HeroCanvas (lazy) 15.3/6.3 + framer 8.8/3.3; three+HeroCanvas+gsap+lenis+framer+lottie all split out of entry; PWA precache 39 entries; vite preview 200s on index/JSON/PDF; jsdom integration harness 24/24 (proof bar clocks+live temp, scam traps from JSON, roadmap steps, readiness localStorage, winter stop auto-sync from live weather, eligibility pass + budget matches incl. Yoshkar-Ola + PDF anchor). WebGL fallback verified (jsdom = no WebGL → fallback panel + status). Scan: #hex=6 exactly, 0x palette clean (0x6D2B79F5 = PRNG constant, not color), innerHTML-family=0, eval=0, secrets=0, VITE_ defaults empty, Tier B=0, no heading emoji, src em-dashes=0, dist clean of serverless/.claude. | three 0.170.0 + lenis 1.3.32 + framer-motion 15.0.4 + gsap 3.15.1 (ScrollTrigger in gsap chunk) + lottie-react 3.1.2 (LottieLight engine, dev-only WCAG warn satisfied by custom pause control) + react-countup 6.5.3 (facts only: 6/5/100%) + canvas-confetti 1.9.4 (4-color palette, reduced-motion guarded); Lottie JSONs hand-authored locally (medical-pulse, verified-shield); Yoshkar-Ola added as 5th flight destination; deploy.yml node 22 matches Vite engines. Phases U2-U5 not started. |
| Phase U2 | COMPLETE | this branch feat/v2-u2-layer2-tools | PASS — `npm run build` ~1.7s, entry 328.9 kB/gzip 103.7 eager-loads only framer/gsap/lenis/lottie/runtime; on-demand chunks: recharts (CostChart) 429.5/120.6, jspdf 398.1/129.1 (+html2canvas 198.5/46.3, DOMPurify 32.1/12.8, CJS helper 160.4/52.4 — all behind PDF click), leaflet 148.2/43.0 (+leaflet css chunk), cmdk+fuse (CommandPalette) 99.9/33.7, driver.js 46.2/14.9 (+css); jsdom integration 3 runs green (LIVE rate 25/25, offline 22/22, hostile params 23/23): FX live 1.08 vs CACHED 1.05 fallback, quote params ?c=&h=&hc=&f=&t= applied+invalid rejected+script payload never rendered, copy/WhatsApp share, jsPDF real %PDF- file with student name slug, fuse 'yoshkar'->Mari State, cmdk open/close + quick actions, IST/MSK hh:mm:ss regex, Leaflet 7 panes in jsdom + palette circleMarkers + DOM popups. Scan: #hex=6 exactly, innerHTML-family=0, eval=0, secrets=0, Tier B=0, VITE_ defaults empty, dist clean. | recharts 3.11.3 + jspdf 4.2.1 (dynamic import on click) + leaflet 1.9.4 (CSS from npm, circleMarker not PNG markers) + fuse.js 7.5.0 + cmdk 1.1.1 (inside Radix Dialog primitive) + driver.js 1.14.0 (palette override CSS, Lenis scrollTo coordination); lucide-react covers all icons (no extra package); er-api + open-meteo on 5s AbortController; V1 budgetCalc quote semantics preserved exactly (hc/f/t INR bounds, collegeId allowlist); Dual Clock already in U1 proof bar (JetBrains Mono). Phases U3-U5 not started. |
| Phase U3 | PENDING | - | - | Swiper + Compare Slider + React Player + Elfsight + i18next (EN/HI) |
| Phase U4 | PENDING | - | - | Web3Forms + Tally + Dropzone/Cloudinary + WA + QR + Cal.com + Chat + Clerk |
| Phase U5 | PENDING | - | - | Termly modals + NMC links + SEO/OG + 5 Analytics placeholders + Final Audit |
