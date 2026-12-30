# V2 Master Acceptance Criteria & Agent Report Card (46-Item Registry)

Every item begins `[ ] PENDING`. Agents mark `[x]` with commit hash and file path ONLY after verifying build + tests. Never remove a requirement.

## Phase U0: Vite, React, PWA, Tailwind, Shadcn, Partytown, Sentry
- [x] `package.json` & `vite.config.js` configured with `base: './'`, manual chunk splitting, and `vite-plugin-pwa` *(`PENDING_COMMIT` — `vite.config.js`: `base: './'`, Rolldown `codeSplitting.groups` chunks pre-wired for `three`/`recharts`/`leaflet`/`jspdf`/`motion`, `vite-plugin-pwa` 2.0 with autoUpdate SW + `devOptions.enabled: false`; `package.json` scripts `dev`/`build`/`preview`; React 19.3 + Vite 8.4.)*
- [x] `.github/workflows/deploy.yml` configured to build `dist/` and deploy to GitHub Pages *(`PENDING_COMMIT` — Node 20, `npm ci && npm run build`, `actions/configure-pages@v5` + `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`, Pages permissions + concurrency; triggers on push to `main` and `workflow_dispatch`.)*
- [x] Tailwind CSS configured strictly with 6 approved hex tokens + `Syne`, `Inter`, `JetBrains Mono` *(`PENDING_COMMIT` — Tailwind v4 via `@tailwindcss/vite`; `src/index.css` `@theme` defines exactly `--color-white/cream/black/yellow/ink/editorial` and `--font-display/body/mono`; Google Fonts weights Syne 700/800, Inter 200/300/400, JetBrains Mono 300/500; repo-wide hex scan returns only the six approved values.)*
- [x] Shadcn UI accessible primitives + `lucide-react` icons installed and themed *(`PENDING_COMMIT` — `clsx` + `tailwind-merge` (`src/lib/utils.js`), `class-variance-authority`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`; `src/components/ui/` Button/Card/Badge/Dialog/Tabs/Sheet with 44px touch targets, focus outlines, Radix a11y; `lucide-react` icons in the app shell.)*
- [x] `Partytown` configured cleanly + `Sentry` env-gated init hook created (`VITE_SENTRY_DSN`) *(`PENDING_COMMIT` — custom Vite copy step ships `node_modules/@builder.io/partytown/lib` to `dist/~partytown/` (verified served 200); commented `type="text/partytown"` stub in `index.html`, zero active third-party scripts; `src/config/monitoring.js` dynamically imports `@sentry/react` only when `VITE_SENTRY_DSN` is set — dormant with empty defaults via `src/config/env.js`.)*
- [x] Existing `data/*.json`, `assets/`, and `serverless/` preserved safely (`.claude/` and `serverless/` excluded from `dist/`) *(`PENDING_COMMIT` — `data/*.json` moved to `public/data/` (colleges.json gains `yoshkar-ola-mari` at 56.6344, 47.8999), `assets/` (og-preview.png, favicon.svg, checklist PDF) to `public/assets/`, plus new `pwa-192.png`/`pwa-512.png` (CRC-verified); `robots.txt`/`sitemap.xml` moved to `public/`; `serverless/` and `.claude/` live outside `public/` so they never enter `dist/` (verified by dist scan); legacy V1 `js/`/`css/`/`index.html` retired — full history preserved in git.)*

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
| Phase U0 | COMPLETE | `PENDING_COMMIT` (report update in follow-up commit) | PASS — `npm run build` 702ms, `dist/` verified: relative `./` paths, `manifest.webmanifest` (theme #0E0E0E, 4 icon entries), `sw.js` precaching 32 entries incl. all `data/*.json`, `~partytown/` served, zero `serverless/`/`.claude/` in dist, CSP V2 baseline with zero inline scripts; local `vite preview` HTTP 200 on index/manifest/sw/colleges/PDF/PNG. Browser visual render + first Actions run remain BROWSER CHECK PENDING. | Vite 8.4.6 + React 19.3.1 + Tailwind 4.3.5 (v4 pipeline, no PostCSS) + vite-plugin-pwa 2.0 + Radix dialog/tabs + lucide-react + partytown 0.10.3 + @sentry/react 11.30.0; Vite 8 uses Rolldown so chunking uses `codeSplitting.groups` (Rollup `manualChunks` object form removed upstream); npm registry reachable (PONG 155ms). Phases U1-U5 not started. |
| Phase U1 | PENDING | - | - | Three.js + Lenis + Framer + GSAP + Lottie + CountUp + Confetti |
| Phase U2 | PENDING | - | - | Recharts + FX + jsPDF + Leaflet + Open-Meteo + Dual Clock + Fuse + Cmdk + Driver |
| Phase U3 | PENDING | - | - | Swiper + Compare Slider + React Player + Elfsight + i18next (EN/HI) |
| Phase U4 | PENDING | - | - | Web3Forms + Tally + Dropzone/Cloudinary + WA + QR + Cal.com + Chat + Clerk |
| Phase U5 | PENDING | - | - | Termly modals + NMC links + SEO/OG + 5 Analytics placeholders + Final Audit |
