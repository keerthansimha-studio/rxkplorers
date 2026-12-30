# Repository Guardrails V2 (`rxkplorers` — React + Vite Edition)

Read this file completely before modifying any file or writing code.

## 1. Instruction Precedence
1. `CLAUDE.md` (V2 — overrides everything else, including older `.claude/skills/` notes)
2. `SECURITY.md`
3. `REPORT_CARD.md`
4. Compatible UI/UX and accessibility guidance in `.claude/skills/`

## 2. V2 Architecture & Stack Rules
- Framework: React + Vite (`vite.config.js` MUST set `base: './'` so assets resolve identically under `/rxkplorers/` and custom domains).
- Styling & UI: Tailwind CSS bound strictly to our 6-color design tokens, Shadcn UI accessible primitives, and Lucide Icons (`lucide-react`).
- PWA & Deployment: `vite-plugin-pwa` for installable mobile experience; `.github/workflows/deploy.yml` builds `dist/` via Node 20 and deploys to GitHub Pages.
- Performance & Splitting: Lazy-load heavy modules (`Three.js`, `Recharts`, `Leaflet`, `jsPDF`, `Swiper`, `ReactPlayer`, `Driver.js`) using `React.lazy` + `Suspense` and manual Rollup chunks. Never load all heavy libraries eagerly on initial mobile paint.
- Preserve Existing Assets & Data: Keep `data/*.json` (updating `colleges.json` to include Yoshkar-Ola `[SAMPLE DATA]`), `assets/og-preview.png`, `assets/icons/favicon.svg`, `assets/docs/checklist-2026.pdf`, and `serverless/` (`google-apps-script.js`, `cloudflare-worker-ai.js`) intact and excluded from public Pages serving.
- Unified Honest Layout: Do NOT add a Gen-Z vs. Parent mode toggle. The navbar `i18next` toggle is strictly for **English / Hindi** translation.

## 3. Visual System (Zero Exceptions)
- Approved 6-color palette ONLY: White (`#FFFFFF`), Cream (`#F6F1E7`), Black (`#0E0E0E`), Yellow (`#FFD400`), Muted Ink (`#4A473F`), Editorial Border (`#1C1C1C`). Never render yellow text on white or cream surfaces; pair `#FFD400` fills with `#0E0E0E` ink only.
- Typography: `Syne` (700, 800) for display headings, `Inter` (200, 300, 400) for thin contrasting body copy, and `JetBrains Mono` (300, 500) for live clocks, currency, temperatures, and stats.

## 4. Security Rules (Zero Exceptions)
- NEVER commit API keys, Telegram bot tokens, Sheet IDs, Web3Forms access keys, Clerk publishable/secret keys, or Cloudinary secrets into source files. Read public client IDs from `import.meta.env.VITE_*` with clean safe fallbacks when empty.
- NEVER use `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval`, or `new Function`.
- Validate all inputs: Indian mobile regex `/^[6-9]\d{9}$/`, UTM `?src=` regex `/^[a-zA-Z0-9_-]{1,40}$/`, and dropzone uploads strictly restricted to `.pdf/.jpg/.jpeg/.png` <= 5MB.
- All third-party tracking placeholders (GA4, Microsoft Clarity, Meta Pixel, PostHog, GSC, Tawk.to, Botpress/Chatbase) MUST remain commented out or gated behind `VITE_*` env checks so zero unconfigured network errors occur.

## 5. Copy & Writing Guardrails (Anti-Slop)
- Tier A (Zero instances across both English and Hindi copy): No negative parallelism ("It's not X, it's Y"), no triple countdowns ("Not X. Not Y. Just Z."), no self-posed rhetorical questions, no false suspense ("Here's the thing"), no grandiose claims, no patronising analogies, no fabricated stats or guaranteed admissions/visas, and no formulaic openers/closers.
- Tier B: Avoid inflated buzzwords (`seamless`, `robust`, `landscape`, `ecosystem`, `elevate`, `leverage`, `unlock`, `transform`, `pivotal`, `crucial`), keep em-dashes rare, avoid heading emoji spam, and keep copy clear and verifiable.
