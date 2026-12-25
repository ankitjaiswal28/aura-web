# DESIGN.md — aura-web (AURA web dashboard)

This file holds only the **fixed brand tokens** and the **required skill
workflow**. Layout, hierarchy, components and motion decisions come from the
skills below, not from rules written here. Visual reference:
`aura_web_app_v3.html` (in the AURA docs folder). AURA web and AURA mobile
share these tokens so they feel like one product.

## Skill workflow (required for any UI work)
| Step | Skill | What it does for this project |
|---|---|---|
| 1 | `ui-ux-pro-max` | Decide structure, hierarchy, flows, states and accessibility. Give a short plan **before** writing code. |
| 2 | `design-system` | Check `components/` and the tokens below first; extend what exists; document any new component or token here. |
| 3 | `ui-styling` | Implement with Tailwind v4 using the tokens below. No hardcoded hex, px or font values. |
| 4 | `motionsites-web-builder` | Only when motion is needed. Never on dense data tables; honour `prefers-reduced-motion`. |

Precedence: the brand tokens in this file and the safety rules in `CLAUDE.md`
are fixed. The skills decide everything else. If a skill's suggestion conflicts
with a token or a safety rule, the token or rule wins — say so. If a skill is
not installed in Claude Code, stop and say so; don't improvise another look.

## Brand look (fixed)
Dark grey HUD background, Google-inspired colours (blue leads), glassmorphic panels.
Changed from violet and blue on 2026-12-25 at the owner's request.

## Colour tokens (fixed)
| Token | Value | Use |
|---|---|---|
| `bg` | `#121212` | Page / screen background |
| `panel` | `rgba(48,49,52,0.55)` | Glass panels / cards |
| `edge` | `rgba(138,180,248,0.28)` | Default border |
| `edge-strong` | `rgba(66,133,244,0.6)` | Hover / focus / active border |
| `ink` | `#FFFFFF` | Primary text |
| `dim` | `#9AA0A6` | Secondary text, labels |
| `blue` | `#4285F4` | Main accent |
| `sky` | `#8AB4F8` | Supporting accent |
| `yellow` | `#FBBC05` | Energy: centre spark, shockwave, a power line |
| `red` | `#EA4335` | A power line. Decoration only |
| `coral` | `#ff8a80` | Errors, destructive, payment/credential warnings |
| `green` (`good`) | `#34A853` | Success, healthy status, a power line |

Brand rules: gradient text only on large display text, never body; status is
never conveyed by colour alone; body text keeps 4.5:1 contrast on `bg`; dark
theme only for now.

## Typography (fixed)
Body: system sans. Data, labels, numbers, timestamps: monospace. Exact stacks
are in the wiring section below. Type scale, spacing and radius are decided by
`ui-ux-pro-max` / `design-system` and then recorded here.

## Tailwind v4 wiring (`app/globals.css`)
```css
@import "tailwindcss";

@theme {
  --color-bg: #121212;
  --color-panel: rgba(48, 49, 52, 0.55);
  --color-edge: rgba(138, 180, 248, 0.28);
  --color-edge-strong: rgba(66, 133, 244, 0.6);
  --color-ink: #FFFFFF;
  --color-dim: #9AA0A6;
  --color-sky: #8AB4F8;
  --color-blue: #4285F4;
  --color-red: #EA4335;
  --color-coral: #ff8a80;
  --color-good: #34A853;
  --color-yellow: #FBBC05;
  --font-mono: "SF Mono", "Cascadia Code", Consolas, monospace;
  --font-sans: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

body { background: var(--color-bg); color: var(--color-ink); }
```
Use `bg-bg`, `text-ink`, `text-dim`, `border-edge`, etc. This block is wired in
`app/globals.css`, along with `color-scheme: dark`. `themeColor` in
`app/layout.js` repeats the `bg` value because a meta tag cannot read a CSS
variable.

## Type scale
| Utility | Value | Use |
|---|---|---|
| `text-display` | `clamp(2.5rem, 1.5rem + 5vw, 3.5rem)` | Large display headings (gradient allowed) |

Other text uses the Tailwind defaults.

## Components
| Component | Use |
|---|---|
| Home overlay (`app/page.js`) | Greeting and short date over a large monospace clock, top centre, no panel; status icon top right (green dot in a green ring online, struck-through ring otherwise, named "AURA online/offline"). |
| `components/AuraBoot.js` | Full-screen canvas opening on the home screen: power lines, core, neural model (no panels or graphs; the compass and the status line fade out after the opening, leaving the scene behind the home screen, where upright lines, a breathing yellow core, ripples and sparks are added and break around anything marked `data-clear`, with small blinking yellow and blue dots all over). Takes the backend `status`. Plays on page load with no controls; if the browser blocks sound, the first click or key restarts it with sound. Still frame with reduced motion. |

## Definition of done for a UI change
- `npm run lint` and `npm run build` pass.
- Checked at phone and laptop widths, with the keyboard only, and with reduced motion on.
- No hardcoded colours or fonts; every state (loading, empty, error) exists.
- Reviewed with `/web-design-guidelines` and the findings fixed or noted.
- Irreversible actions go through a confirmation dialog.
