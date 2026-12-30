# Skill Index

Project: static HTML5 + ES Modules + CSS3 + Three.js site on GitHub Pages. Authority order: `CLAUDE.md` > `BUILD_PROMPT.md` > `REPORT_CARD.md` > compatible parts of the skills below.

## Selected (read only the listed compatible parts)

| Skill | Relevant files | Why |
| --- | --- | --- |
| `ui-ux-pro-max` | `SKILL.md` sections 1 Accessibility, 2 Touch & Interaction, 3 Performance, 5 Layout & Responsive, 7 Animation, 8 Forms & Feedback, 9 Navigation Patterns, 10 Charts & Data | Contrast, focus rings, aria labels, mobile-first breakpoints, 44px touch targets, form errors near fields, CLS and reduced-motion rules. Ignore its React/Next/Vue/Tailwind/shadcn stack sections. |
| `frontend-design` | `SKILL.md` (design thinking,composition, anti-slop guidance) | Editorial direction, typographic contrast, layout intentionality. Ignore framework code samples. |
| `design-system` | `SKILL.md` token architecture, `references/token-architecture.md`, `references/states-and-variants.md`, `references/component-specs.md` | Three-layer CSS custom property structure and interaction states for `css/tokens.css`. Ignore Tailwind integration and slide generation. |
| `ui-styling` | `references/canvas-design-system.md` (composition, typography, boundaries), `canvas-fonts/` (reference only) | Canvas/3D visual composition and restraint around WebGL hero framing. Ignore Tailwind and shadcn references and all Python scripts. |
| `brand` | `SKILL.md`, `references/voice-framework.md`, `references/messaging-framework.md`, `references/consistency-checklist.md` | Plain, consistent parent and student copy across fees, NMC rules, and campus sections. Ignore Node scripts and brand palette replacements. |
| `banner-design` | `references/banner-sizes-and-styles.md` (sizing/layout rules) | Hero and card framing proportions. Ignore gradient, glassmorphism, neon, and AI image generation guidance. |
| `design` | `SKILL.md` (design routing only) | Routing reference to the compatible files above. Ignore all generation pipelines. |

## SKIPPED

| Skill | Reason |
| --- | --- |
| `web-artifacts-builder` | SKIPPED — React + TypeScript + Vite + Parcel + Tailwind + shadcn/ui; incompatible with static ES Modules and no build step. |
| `brand-guidelines` | SKIPPED — Anthropic brand colors and typography conflict with the required White/Cream/Black/Yellow palette and Syne/Inter/JetBrains Mono stack. |
| `ui-ux-pro-max` (stack sections and scripts) | SKIPPED — `data` and `scripts` are broken relative pointers (`../../../src/ui-ux-pro-max/...`); React/Next/Tailwind/shadcn/MCP content conflicts with the architecture rules. |
| `design-system` (slide and Tailwind parts) | SKIPPED — slide generation, Chart.js, Tailwind theme config, and `.cjs`/`.py` tooling are outside scope. |
| `design` (generation parts) | SKIPPED — Gemini API logo/icon generation, CIP mockups, HTML slides, social photos, and Python scripts. |
| `ui-styling` (Tailwind/shadcn parts) | SKIPPED — `shadcn-*.md`, `tailwind-*.md`, and Python scripts recommend banned frameworks. |
| `slides` | SKIPPED — presentation copywriting only; no matching `SKILL.md` in the folder. |
| `brand`, `banner-design` (scripts and templates) | SKIPPED — Node scripts and starter templates are not executed or used. |

## Security note

No skill scripts were executed. All executable scripts remain under `.claude/skills/` for architect review; see the Phase 0 Readiness Report for the complete list.
