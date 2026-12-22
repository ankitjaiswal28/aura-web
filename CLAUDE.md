# CLAUDE.md — aura-web (AURA web dashboard)

## What this repo is
The Next.js web dashboard for AURA. It is a thin client — all reasoning
(Claude calls, MoM generation, financial aggregation) happens in the
`aura-backend` repo, not here. See `ARCHITECTURE.md` in this folder for
the full picture.

## Before doing anything else
1. Read `ARCHITECTURE.md` in this repo.
2. Read `SPRINT_STATUS.md` (same folder) to check whether Web is even
   "active" for the current sprint — several sprints (e.g. R1 Core Voice
   Loop, R2 Continuous Listening) are backend + mobile only. If Web shows
   "—" for the current sprint, do not start unrelated work here.
3. Only build what's listed under the current sprint's Web checklist items.

## Rules for this repo specifically
- Never call Claude or any third-party AI API directly from the browser —
  always go through the backend's REST endpoints.
- Never put an API key of any kind in client-side code or `.env` values
  prefixed `NEXT_PUBLIC_`.
- No notification listening, no always-on voice capture, no native device
  control — these are explicitly mobile-only and out of scope for this repo.

## After finishing a task
Update the checkbox for it in `SPRINT_STATUS.md` before ending the session.

## Companion repos
`aura-backend` (FastAPI, all business logic) and the mobile app (React
Native, voice/notifications/device control). This repo should look and
feel consistent with the mobile app's theme, but the codebases are
independent.

## Stack notes
Next.js (App Router, JavaScript — no TypeScript), React, Tailwind CSS v4.
`AGENTS.md` warns this Next.js version has breaking changes: read the
relevant guide in `node_modules/next/dist/docs/` before writing framework
code.

## Docs map
| File | Purpose |
|---|---|
| `PRD.md` | What this repo must do, scope, non-goals, acceptance criteria and open questions (read before starting a feature) |
| `ARCHITECTURE.md` | Folder structure, data flow, screen ↔ endpoint map |
| `DESIGN.md` | Theme tokens, components, motion rules — read before any UI work |
| `SPRINT_STATUS.md` | Current sprint + open checklist items (source of truth) |
| `AGENTS.md` | Next.js version warning (auto-managed by `next dev`) |

## Workflow & skills
**Process (superpowers):** `brainstorming` → `writing-plans` →
`test-driven-development` (for non-UI logic such as `lib/api.js`) →
`systematic-debugging` for any bug → `verification-before-completion`
(run `npm run build` / `npm run lint` and view the page before ticking
`SPRINT_STATUS.md`) → `requesting-code-review` at sprint end. One task per
session; plan mode for anything touching more than one file.

**Design — use for every page, component or style change:**
1. `ui-ux-pro-max` — UX decisions, layout, hierarchy, accessibility.
2. `design-system` — tokens and components per `DESIGN.md`; check for an
   existing component in `components/` before creating one.
3. `ui-styling` — implement with Tailwind v4 using the tokens defined in
   `app/globals.css`. No hardcoded hex values in components.

**Motion:** `motionsites-web-builder` — entrance, scroll and hover motion.
Keep it subtle, never on dense data tables, and honour
`prefers-reduced-motion`.

If any of these skills is not installed in Claude Code, say so and stop —
don't improvise a different look.

---

@AGENTS.md
