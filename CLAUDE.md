# Repository Guardrails V2 (`rxkplorers` — React + Vite Edition)

Read this file completely before modifying any file or writing code.

## 1. Instruction Precedence
1. `SECURITY.md` (security, CSP, env, and data-handling rules win over everything below)
2. Locked Brand & Feature Scope (sections 2, 3, 4, and 5 of this file)
3. `REPORT_CARD.md` (verification registry; never a source of new scope)
4. `unslop` (`.claude/skills/unslop-main/skills/unslop/`, CC-BY-4.0 by Damir Sokolovsky — attribution and LICENSE stay in place) + `design-taste-frontend` (`.claude/skills/taste-skill-main/`, MIT) — compatible design guidance only; where a skill conflicts with the Locked Brand & Feature Scope, the brand scope wins. unslop's own allowance applies here: the real brand palette and type are kept, not replaced.
5. Any older skill folders under `.claude/skills/` (banner-design, brand, design, design-system, frontend-design, ui-styling, ui-ux-pro-max) are reference material only and carry no authority over this repository.

## 2. V2 Architecture & Stack Rules
- Framework: React + Vite (`vite.config.js` MUST set `base: './'` so assets resolve identically under `/rxkplorers/` and custom domains).
- Styling & UI: Tailwind CSS bound strictly to our 6-color design tokens, Shadcn UI accessible primitives, and Lucide Icons (`lucide-react`).
- PWA & Deployment: `vite-plugin-pwa` for installable mobile experience; `.github/workflows/deploy.yml` builds `dist/` via Node 20 and deploys to GitHub Pages.
- Performance & Splitting: Lazy-load heavy modules (`Three.js`, `Recharts`, `Leaflet`, `jsPDF`, `Swiper`, `ReactPlayer`, `Driver.js`) using `React.lazy` + `Suspense` and manual Rollup chunks. Never load all heavy libraries eagerly on initial mobile paint.
- Preserve Existing Assets & Data: Keep `data/*.json` (updating `colleges.json` to include Yoshkar-Ola `[SAMPLE DATA]`), `assets/og-preview.png`, `assets/icons/favicon.svg`, `assets/docs/checklist-2026.pdf`, and `serverless/` (`google-apps-script.js`, `cloudflare-worker-ai.js`) intact and excluded from public Pages serving.
- Unified Honest Layout: Do NOT add a Gen-Z vs. Parent mode toggle. The navbar `i18next` toggle is strictly for **English / Hindi** translation.

## 3a. Loopsii Design System (v3) — Active Visual Specification (Phase 0+, 2026-12-31)
- **Effective immediately, the Loopsii Design System (v3) is the active visual specification** for all new frontend work. Precedence: `SECURITY.md` > **Loopsii Master Brief (this section)** > `unslop` + `taste-skill` (which still strictly govern 4px spacing, WCAG AA contrast, zero `transition-all`, zero `360px` overflow, zero dev badges (`[SAMPLE DATA]`, `[REVIEW WIDGET SLOT]` in rendered UI), and mandatory visual verification loops).
- Loopsii **intentionally uses** rotated `Caveat` script eyebrows (20–26px, −3° to +3°), `11px` uppercase `Geist Mono` micro-labels (`0.08em`, tabular-nums), and `01–04` roadmap numerals; these override earlier U6 sentence-case/kicker rules where they conflict.
- Token source of truth: `src/styles/tokens.css` (`--paper #F4F3EF` page base — never pure white page backgrounds; `--ink #1C1C1A`; hairlines `#DBDAD2`; accents lime/coral/sky/steel/sage/sage-ink/amber/periwinkle/alert). Tailwind mappings in `src/index.css @theme`.
- Type: Schibsted Grotesk Variable (hero 400–500, −0.02em; H2 44–56px w500–600; body 15–16px w400 lh1.5), Caveat 400–700, Geist Mono 400–600, Noto Sans Devanagari 400–600 — all self-hosted via @fontsource (zero external font requests; CSP `font-src 'self'`).
- Signature chrome: `.bg-notebook-grid` (48px hairline grid + ink registration dots), `.card-paper` (12–16px radius, hairline rules, soft shadow), `.card-print-marks` (inset guides + corner crop ticks), `.script-eyebrow`, `.mono-micro`, `.bg-periwinkle-argyle`, pixel-art sprites (`image-rendering: pixelated`), ticker marquee (hover pauses, reduced-motion static).
- Phase 0 legacy note: the U6 "Midnight Aviation & Warm Paper" section below remains recorded for the preserved (currently unmounted) V2 component library and applies if those components are remounted before their Loopsii conversion lands.

## 3. Visual System — "Midnight Aviation & Warm Paper" (Zero Exceptions, U6 makeover — legacy, preserved components)
- Approved palette ONLY. Dark hero canvas: night-navy `#0B111E` + elevated slate `#131C2E`, dark hairline `rgba(255,255,255,0.12)`, hero text `#F8FAFC` (primary) / `#CBD5E1` (secondary). Daylight canvas: warm paper `#FAF8F4` page background, `#FFFFFF` elevated cards, `#F1EDE4` inset surfaces, quiet hairline divider `#E5E0D5` (1px — no heavy black 2px boxes). Light ink: `#111827` primary, `#4B5563` secondary, `#6B7280` muted labels.
- Single primary accent: `#F59E0B` (warm saffron) fills buttons paired ONLY with `#0B111E` night ink; where accent appears as text/links on light backgrounds use darkened `#B45309` (>= 4.5:1). Semantic colors strictly for charts/status/verification: `#0F766E` (teal — savings/verified) and `#B91C1C` (crimson — warnings/scam alerts). ZERO purple/cyan gradients, ZERO neon glows, ZERO radial color blobs behind cards.
- Typography (locked): `Syne` at weight 600/700 strictly for main hero and section display headings; `Inter` at 400/500 for all UI and body copy (200/300 thin body text is banned); `JetBrains Mono` with `tabular-nums` for figures, clocks, coordinates, and fees. Hierarchy comes from size and color, not from heavy weights; no italic emphasis; no negative tracking on text below 40px.
- Sentence case everywhere: ALL uppercase wide-tracked labels (`tracking-widest`), the `01 // …` decorative numbering pattern, trailing periods on headlines/buttons/labels, and exclamation marks are banned. Honest `[SAMPLE DATA]` / `[ESTIMATED BENCHMARK]` markers keep their bracketed form — but never in the hero, navbar, or top status bar.
- Language policy: English-only UI. The Hindi switcher is removed from the navbar; i18n boots locked to `en` (`en.json` stays the single structured source; `hi.json` is retained on disk but not rendered).
- Hero and top-bar copy hygiene: never display developer/debug/legal phrasing in the hero, navbar, or top status bar — banned strings include "Data source", "Open-Meteo live", "sample university data", "honest layout", "Scroll to morph", "JSON", "Phase". Fee estimates carry the calm label "2026–27 Indicative Fee Guide" inside the calculator/university surfaces. NMC verification lives in its dedicated trust section; Privacy/Terms stay in the footer + modals.
- Lucide icons only: one size (16px or 18px) and one stroke (`strokeWidth={1.5}`) across the app, in fixed-width aligned boxes, colored like their text role.
- Motion is quiet: no `animate-pulse`/`animate-ping` on static items, no `transition-all`, no `hover:scale` on cards; use explicit `transition-colors` / `transition-[transform,opacity]`, one easing curve, and respect `prefers-reduced-motion`.
- Lucide icons only: one size (16px or 18px) and one stroke (`strokeWidth={1.5}`) across the app, in fixed-width aligned boxes, colored like their text role.
- Motion is quiet: no `animate-pulse`/`animate-ping` on static items, no `transition-all`, no `hover:scale` on cards; use explicit `transition-colors` / `transition-[transform,opacity]`, one easing curve, and respect `prefers-reduced-motion`.

## 4. Security Rules (Zero Exceptions)
- NEVER commit API keys, Telegram bot tokens, Sheet IDs, Web3Forms access keys, Clerk publishable/secret keys, or Cloudinary secrets into source files. Read public client IDs from `import.meta.env.VITE_*` with clean safe fallbacks when empty.
- NEVER use `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval`, or `new Function`.
- Validate all inputs: Indian mobile regex `/^[6-9]\d{9}$/`, UTM `?src=` regex `/^[a-zA-Z0-9_-]{1,40}$/`, and dropzone uploads strictly restricted to `.pdf/.jpg/.jpeg/.png` <= 5MB.
- All third-party tracking placeholders (GA4, Microsoft Clarity, Meta Pixel, PostHog, GSC, Tawk.to, Botpress/Chatbase) MUST remain commented out or gated behind `VITE_*` env checks so zero unconfigured network errors occur.

## 5. Copy & Writing Guardrails (Anti-Slop)
- Tier A (Zero instances across both English and Hindi copy): No negative parallelism ("It's not X, it's Y"), no triple countdowns ("Not X. Not Y. Just Z."), no self-posed rhetorical questions, no false suspense ("Here's the thing"), no grandiose claims, no patronising analogies, no fabricated stats or guaranteed admissions/visas, and no formulaic openers/closers.
- Tier B: Avoid inflated buzzwords (`seamless`, `robust`, `landscape`, `ecosystem`, `elevate`, `leverage`, `unlock`, `transform`, `pivotal`, `crucial`), keep em-dashes rare, avoid heading emoji spam, and keep copy clear and verifiable.
