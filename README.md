# AURA Web

The web dashboard for AURA, a personal AI assistant. It is a thin client: all
reasoning happens in `aura-backend`, and this app shows the results.

## Run it

Needs Node.js 20.9 or newer, and `aura-backend` running on port 11023.

| | Windows | macOS / Linux |
|---|---|---|
| Development | `scripts\dev.bat` | `sh scripts/dev.sh` |
| Production | `scripts\prod.bat` | `sh scripts/prod.sh` |

Then open <http://localhost:3000>.

To use a different backend address, set `NEXT_PUBLIC_API_URL` in `.env.local`.

## Check it

```
npm run lint
npm run build
node --test lib/api.test.js
```

## Docs

- `PRD.md`: scope and requirements
- `ARCHITECTURE.md`: structure and data flow
- `DESIGN.md`: theme and components
- `SPRINT_STATUS.md`: current sprint and open items
- `RELEASE_NOTES.md`: what each release includes
