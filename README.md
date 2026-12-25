# AURA web

The web dashboard for AURA, a personal voice assistant. It is a thin client:
reasoning happens in `aura-backend`, and this app shows the results. Next.js,
React, JavaScript, port **3000**.

| Part | Repository |
|---|---|
| Backend | [aura-backend](https://github.com/ankitjaiswal28/aura-backend) |
| Android app | [aura](https://github.com/ankitjaiswal28/aura) |
| Web dashboard (this one) | [aura-web](https://github.com/ankitjaiswal28/aura-web) |

## What works today

The animated opening, the home scene and the backend status check. There is no
microphone or chat on the web.

## Install on a new machine

| Software | Version used here | Link |
|---|---|---|
| Git | 2.49 | <https://git-scm.com/downloads> |
| Node.js (includes npm) | 24.14 (needs 20.9 or newer) | <https://nodejs.org> |

No API keys and no database.

## Setup and run

Start `aura-backend` first (port 11023). Then:

```powershell
git clone https://github.com/ankitjaiswal28/aura-web.git
```

```powershell
cd aura-web
```

| | Windows | macOS / Linux |
|---|---|---|
| Development | `scripts\dev.bat` | `sh scripts/dev.sh` |
| Production | `scripts\prod.bat` | `sh scripts/prod.sh` |

The script installs packages and starts the server. Open
<http://localhost:3000>.

## Settings

To use a different backend address, set `NEXT_PUBLIC_API_URL` in `.env.local`
(default `http://localhost:11023`). The backend must list the web address in
`CORS_ORIGINS`.

The only API the web calls today is `GET /health`, through `lib/api.js`.

## Checks

```powershell
npm test
```

```powershell
npm run lint
```

```powershell
npm run build
```

## Sprint status

Web was part of Sprint 1. Sprint 2 (core voice loop) covered the backend and the
app, and is complete. Web work returns in Sprint 5-6. See
[SPRINT_STATUS.md](SPRINT_STATUS.md).

## Docs

`PRD.md` (scope) · `ARCHITECTURE.md` (structure) · `DESIGN.md` (theme) ·
`RELEASE_NOTES.md` (releases)
