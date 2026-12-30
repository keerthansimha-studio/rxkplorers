# Repository Guardrails for AI Coding Agents

Read this file before generating or editing any code in this repository.

## 1. Architecture & Scope Rules
- Target host: GitHub Pages (100% static frontend: HTML5, ES Modules, CSS3). No Node.js build step required to run; pin Three.js and GSAP via explicit ES importmap versions from jsDelivr.
- Honest unified layout: Do NOT add a "Gen-Z Mode / Parent Mode" toggle. Present transparent cost data, NMC rules, and campus lifestyle in one cohesive experience.
- Asset independence: All Phase 1 3D geometry, charts, and placeholders must work out of the box without waiting for user-supplied videos, photos, or .glb files. Keep all editable content cleanly separated inside `/data/*.json`.

## 2. Visual System (Strict Enforcement)
- Colors ONLY from `css/tokens.css`: White (`#FFFFFF`), Cream (`#F6F1E7`), Black (`#0E0E0E`), Yellow (`#FFD400`), Muted Ink (`#4A473F`). Never put yellow text on white or cream backgrounds; reserve yellow for dark backgrounds or fills behind black text.
- Typography: `Syne` (700, 800) for display titles paired with `Inter` (200, 300) for thin contrasting body copy, plus `JetBrains Mono` (300, 500) for numbers, clocks, and live data.

## 3. Security Rules (Zero Exceptions)
- NEVER place Telegram tokens, API keys, or private credentials in client-side JS or JSON.
- NEVER inject dynamic strings, `?src=` UTM tags, JSON text, or API data using `innerHTML` or `outerHTML`. Always use `document.createElement` + `textContent`.
- Validate phone/WhatsApp inputs against `/^[6-9]\d{9}$/`, include a hidden honeypot field, and always execute the WhatsApp redirect even if the background fetch times out.
- Use `rel="noopener noreferrer"` on all external links and wrap every `fetch()` in a 5-second timeout with graceful fallback values.

## 4. Copy & Writing Guardrails (Anti-Slop)
- Tier A (Zero instances in UI copy or docs): No negative parallelism ("It's not X, it's Y"), no triple countdowns ("Not X. Not Y. Just Z."), no self-posed rhetorical questions, no false suspense ("Here's the thing"), no grandiose claims, no patronising analogies ("Think of it like..."), no fabricated stats or percentages, no formulaic openers/closers ("In today's world", "Ultimately").
- Tier B (Keep clean and human): Avoid inflated words (`seamless`, `robust`, `landscape`, `ecosystem`, `elevate`, `leverage`, `unlock`, `transform`, `pivotal`, `crucial`), keep em-dashes rare, avoid emoji spam at the end of headings, and write direct, concrete copy that two students or parents would find clear.
