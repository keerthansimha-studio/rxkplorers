# Skill Index

Project: static HTML5 + ES Modules + CSS3 + Three.js site on GitHub Pages. Authority order: `CLAUDE.md` > `BUILD_PROMPT.md` > `REPORT_CARD.md` > `SECURITY.md` > compatible parts of the skills below.

## Selected (read only the listed compatible parts)

| Skill | Relevant files | Why |
| --- | --- | --- |
| `ui-ux-pro-max` | `SKILL.md` sections 1 Accessibility, 2 Touch & Interaction, 3 Performance, 5 Layout & Responsive, 7 Animation, 8 Forms & Feedback, 9 Navigation Patterns, 10 Charts & Data | Contrast, focus rings, aria labels, mobile-first breakpoints, 44px touch targets, form errors near fields, CLS and reduced-motion rules. Ignore its React/Next/Vue/Tailwind/shadcn stack sections. |
| `frontend-design` | `SKILL.md` (design thinking, composition, anti-slop guidance) | Editorial direction, typographic contrast, layout intentionality. Ignore framework code samples. |
| `design-system` | `SKILL.md` token architecture, `references/token-architecture.md`, `references/states-and-variants.md`, `references/component-specs.md`, `references/primitive-tokens.md`, `references/semantic-tokens.md` | Three-layer CSS custom property structure and interaction states for `css/tokens.css`. Ignore Tailwind integration and slide generation. |
| `ui-styling` | `references/canvas-design-system.md` (composition, typography, boundaries) | Canvas/WebGL composition and restraint around Three.js hero framing. Ignore shadcn/Tailwind references and `canvas-fonts/` (alternative fonts). |
| `banner-design` | `references/banner-sizes-and-styles.md` (sizing/layout rules) | Hero and card framing proportions. Ignore gradient, glassmorphism, neon, and AI image generation guidance. |
| `design` | `SKILL.md`, `references/design-routing.md`, `references/banner-sizes-and-styles.md` | Design routing and hero framing only. Ignore all generation pipelines. |

## SKIPPED

| Skill | Reason |
| --- | --- |
| `web-artifacts-builder` | SKIPPED — removed from `.claude/skills/`; React + TypeScript + Vite + Parcel + Tailwind + shadcn/ui conflict with static ES Modules and no build step. |
| `brand-guidelines` | SKIPPED — removed from `.claude/skills/`; Anthropic brand colors and typography conflict with the required palette and font stack. |
| `slides` | SKIPPED — removed from `.claude/skills/`; presentation copywriting only, no `SKILL.md`. |
| `brand` | SKIPPED — conflicts with `CLAUDE.md` visual rules: its `references/color-palette-management.md`, `references/update.md`, and `templates/brand-guidelines-starter.md` prescribe blue/purple/green SaaS palettes (`#2563EB`, `#8B5CF6`, `#10B981`, `#F59E0B`, `#F9FAFB`), `references/typography-specifications.md` sets `Inter` as the display/heading font instead of `Syne` (700/800) and omits the required weights, and the template recommends "subtle gradients". None of its palette, typography, or template guidance may be used. |
| `ui-ux-pro-max` (stack sections and scripts) | SKIPPED — `data` and `scripts` are broken relative pointers (`../../../src/ui-ux-pro-max/...`); React/Next/Tailwind/shadcn/MCP content conflicts with the architecture rules. |
| `design-system` (slide and Tailwind parts) | SKIPPED — slide generation, Chart.js, Tailwind theme config, and `.cjs`/`.py` tooling removed or outside scope. |
| `design` (generation parts) | SKIPPED — Gemini API logo/icon generation, CIP mockups, HTML slides, social photos, and Python scripts removed or unused. |
| `ui-styling` (Tailwind/shadcn parts) | SKIPPED — `shadcn-*.md`, `tailwind-*.md`, and Python scripts removed; `canvas-fonts/` alternative fonts unused. |

## Security note

All `.py`, `.cjs`, `.sh`, and `.tar.gz` files were removed from `.claude/skills/`. No skill scripts were executed.
