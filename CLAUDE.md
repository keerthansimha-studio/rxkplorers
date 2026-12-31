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

## 3. Visual System (Zero Exceptions)
- Approved 6-color palette ONLY: White (`#FFFFFF`), Cream (`#F6F1E7`), Black/Ink dark (`#0E0E0E`), Yellow (`#FFD400`), Muted Ink (`#4A473F`), Editorial Border (`#1C1C1C`). Never render yellow text on white or cream surfaces; pair `#FFD400` fills with `#0E0E0E` ink only (>= 4.5:1).
- Yellow is the single accent and is used selectively: primary actions, active selections, and key chart highlights only. Chrome stays quiet: cream/white surfaces, hairline borders at 6–10% ink opacity, no gradients, no glows, no colored shadows, no blobs.
- Typography (locked): `Syne` at weight 600/700 strictly for main hero and section display headings; `Inter` at 400/500 for all UI and body copy (200/300 thin body text is banned — upgraded to 400/500); `JetBrains Mono` with `tabular-nums` for figures, clocks, and fees; `Noto Sans Devanagari` for Hindi. Hierarchy comes from size and color, not from heavy weights; no italic emphasis; no negative tracking on text below 40px.
- Sentence case everywhere: ALL uppercase wide-tracked labels (the `01 // …` kicker pattern, `tracking-widest`) are banned and were replaced with sentence case. Headlines, labels, buttons, and short strings end without a period; no exclamation marks; honest `[SAMPLE DATA]` / `[ESTIMATED BENCHMARK]` markers keep their bracketed form.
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
