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
Near-black HUD background, violet→blue gradient accent, glassmorphic panels.

## Colour tokens (fixed)
| Token | Value | Use |
|---|---|---|
| `bg` | `#0B0F1E` | Page / screen background |
| `panel` | `rgba(30,25,55,0.55)` | Glass panels / cards |
| `edge` | `rgba(139,92,246,0.28)` | Default border |
| `edge-strong` | `rgba(56,189,248,0.5)` | Hover / focus / active border |
| `ink` | `#EAF4FF` | Primary text |
| `dim` | `#94A3B8` | Secondary text, labels |
| `violet` → `blue` | `#8B5CF6` → `#38BDF8` | Gradient accent (`linear-gradient(90deg,#8B5CF6,#38BDF8)`) |
| `violet-soft` / `blue-soft` | `rgba(139,92,246,.14)` / `rgba(56,189,248,.14)` | Tinted fills, selected rows |
| `coral` | `#ff8a80` | Errors, destructive, payment/credential warnings |
| `green` | `#6EE7B7` | Success, healthy status |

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
  --color-bg: #0B0F1E;
  --color-panel: rgba(30, 25, 55, 0.55);
  --color-edge: rgba(139, 92, 246, 0.28);
  --color-edge-strong: rgba(56, 189, 248, 0.5);
  --color-ink: #EAF4FF;
  --color-dim: #94A3B8;
  --color-violet: #8B5CF6;
  --color-blue: #38BDF8;
  --color-coral: #ff8a80;
  --color-good: #6EE7B7;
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

## Definition of done for a UI change
- `npm run lint` and `npm run build` pass.
- Checked at phone and laptop widths, with the keyboard only, and with reduced motion on.
- No hardcoded colours or fonts; every state (loading, empty, error) exists.
- Reviewed with `/web-design-guidelines` and the findings fixed or noted.
- Irreversible actions go through a confirmation dialog.
