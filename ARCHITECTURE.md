# AURA Web — Architecture

## Overview
The web app is a thin, read/manage-oriented dashboard on top of the AURA backend. It shares the same backend and database as the mobile app but does **not** handle voice capture, notification listening, or device control — those require native mobile capabilities. Web's job is dense, always-open visibility and management.

```
┌────────────────────┐
│     AURA Web       │
│     (Next.js)         │
├────────────────────┤
│  app/ (routes/pages)  │
│  components/          │
│  lib/api.js  ───────┼──► AURA Backend (FastAPI, port 11023 in dev)
└────────────────────┘
```

## Why Next.js, and why it's a "client" not a "brain"
All reasoning (Claude calls, intent classification, MoM generation, financial aggregation) happens in the backend. The web app only ever: (1) calls a backend REST endpoint, (2) renders the result, (3) sends user actions (confirmations, form submissions) back to the backend. This keeps business logic in exactly one place, so mobile and web never drift out of sync with each other.

## Folder Structure
```
aura-web/
├── app/
│   ├── page.js              # Overview / dashboard home
│   ├── layout.js             # Root layout, theme
│   ├── inbox/                # Unified inbox view
│   ├── recordings/           # MoM list + detail
│   ├── calendar/             # Calendar & reminders
│   ├── tasks/                # Task management
│   ├── financial/            # Multi-account overview, EPFO, bills
│   ├── documents/            # Document vault (S3-backed)
│   └── settings/             # Notification toggles, voice, connected accounts
├── lib/
│   └── api.js                 # Central fetch wrapper — every backend call goes through here
├── components/                # Shared UI (gauge cards, list rows, toggles, tables)
└── .env.local                 # NEXT_PUBLIC_API_URL points at the backend
```

## Data Flow
1. Page loads → calls the relevant backend endpoint (e.g., `GET /tasks`, `GET /financial/overview`)
2. Backend returns already-processed data (Claude reasoning, if any, already happened server-side)
3. Page renders it — no client-side AI calls, no API keys ever present in browser code
4. User actions that mutate state (add task, confirm a pending calendar save, revoke a linked account) → `POST`/`PATCH` back to the backend, which re-validates and applies the confirmation-gate rule for anything irreversible

## What Web Deliberately Does NOT Do
- No notification listening (browser sandboxing makes this unreliable; this is mobile-only, per the BRD)
- No always-on voice capture (web can support push-to-talk chat, but not the continuous-listening service)
- No native device control (calls, TV, deep links) — those are mobile-only capabilities

## Screens (maps 1:1 to backend endpoints)
| Screen | Backend dependency |
|---|---|
| Overview | Aggregated summary endpoint (mail/messages/tasks/EMI counts) |
| Inbox | Merged email + notification-log endpoint |
| Recordings | MoM CRUD endpoints |
| Calendar | Calendar MCP-backed endpoint + pending-confirmation queue |
| Tasks | Task CRUD + suggestion endpoint |
| Financial | Account Aggregator + EPFO summary endpoints |
| Documents | S3-backed document vault endpoints (DigiLocker + manual uploads) |
| Settings | Notification toggles, voice config, connected-account management |

## Theming
Design tokens (near-black HUD background, violet-to-blue gradient accent, glassmorphic panels) are shared conceptually with the mobile app so both surfaces feel like one product, even though they're separate codebases.

## Tech Stack
Next.js (App Router) · React · Tailwind CSS · plain `fetch` against the FastAPI backend (no separate state-management library needed at this scale)
