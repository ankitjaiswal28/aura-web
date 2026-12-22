# PRD — aura-web

**Status:** Draft v0.1 · 2026-12-22
**Source:** condensed from this repo's `ARCHITECTURE.md`, `CLAUDE.md`, `SPRINT_STATUS.md` and the product requirements Ankit has stated. The BRD (`aura_brd_development_plan.docx`) is the formal reference and wins if they differ.

## 1. Purpose
The AURA web dashboard: dense, always-open visibility into and management of everything AURA holds (inbox, recordings, calendar, tasks, finances, documents, settings). It is a thin client on `aura-backend`; it never reasons, never calls Claude and never holds API keys.

## 2. Users
Ankit only, on a desktop browser. No sign-up, no other roles.

## 3. Goals
1. Show the current state of tasks, mail and messages, meetings, calendar, money and documents on one screen.
2. Let the user manage that data (add or change tasks, confirm pending calendar saves, revoke linked accounts, change settings).
3. Feel like the same product as the mobile app (shared design tokens).

## 4. Non-goals
- No notification listening, no always-on voice capture, no device control. Those are mobile-only.
- No client-side AI calls and no secrets in browser code. Nothing sensitive in `NEXT_PUBLIC_` variables.
- No business logic that belongs in the backend.
- Push-to-talk chat is optional and later; never continuous listening.

## 5. Functional requirements

| ID | Requirement | Release |
|---|---|---|
| W-1 | Home page shows backend status from `GET /health` (connected / unreachable, with Retry) | R0 |
| W-2 | `lib/api.js`: single fetch wrapper for every backend call, base URL from `NEXT_PUBLIC_API_URL`, with timeout and error handling | R0 |
| W-3 | Overview: counts and summary of mail, messages, tasks, EMIs | R3 |
| W-4 | Tasks: list, add, edit, complete, ETA, suggestions | R3 |
| W-5 | Calendar and reminders, including the pending-confirmation queue | R3–R4 (TBC) |
| W-6 | Inbox: merged email and notification log | R4 |
| W-7 | Recordings: MoM list and detail | R5 |
| W-8 | Financial: multi-account overview, EMI and mandate schedule, EPFO, bills and premiums | R8 |
| W-9 | Documents: S3-backed vault view (DigiLocker and manual uploads); sensitive IDs never rendered or cached beyond the request | R8 |
| W-10 | Settings: notification toggles, voice config, connected accounts (link, revoke) | R3+ (TBC) |
| W-11 | Any mutating action that is irreversible shows a confirmation step and relies on the backend's confirmation gate | with each screen |

## 6. Non-functional requirements
- **Design:** follow `DESIGN.md` (tokens, required skill workflow, definition of done). Tokens and `CLAUDE.md` safety rules win over any skill.
- **Accessibility and UX:** dark `color-scheme`, `theme-color`, `aria-live` on status text, visible focus, `100dvh` not `100vh`, no hard-coded font sizes that break on small screens, respects reduced motion.
- **Stack:** Next.js (App Router, JavaScript, not TypeScript), Tailwind v4, plain `fetch`. No state library at this scale.
- **Security:** no API keys, tokens or personal data in client code or URLs.
- **Quality gate:** `npm run lint` and `npm run build` pass; a `/web-design-guidelines` review is clean before a release is tagged.

## 7. Release scope for this repo
Active in R0, R3, R4, R5, R8 and R9 only (see the sprint map in `SPRINT_STATUS.md`). Do nothing here in sprints where the map shows "—".

## 8. Acceptance — Sprint 1 (R0 Foundation)
- [x] Next.js shell exists (JavaScript).
- [x] Home page health check wired to the backend.
- [ ] `localhost:3000` shows "Backend connected ✓" from the new `aura-web` folder (not yet re-verified after the move).
- [ ] Known review findings fixed: dark `color-scheme` and `theme-color`, `aria-live` on status, Retry button, `100dvh`, fluid heading size, fetch timeout, tokens instead of hard-coded hex, defined font variables.

## 9. Open questions
1. Is a sign-in needed on the web at all, or is it local-network only?
2. Should web ever offer push-to-talk chat, and in which release?
3. Which of Settings' toggles are required in R3 versus later?
