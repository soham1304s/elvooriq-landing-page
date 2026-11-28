# ELVOORIQ LIVE — API Documentation

Base Prefix: `/api/live`

## Public & Discovery
- `GET /api/live/config` — Returns active feature flags and India compliance metadata.
- `GET /api/live/discover?category=&q=` — Returns live streams, upcoming scheduled streams, past streams, creators, and featured challenges from PostgreSQL.
- `GET /api/live/creators` — Returns active creator directory.
- `GET /api/live/streams/:id` — Returns stream metadata, creator profile, follow status, and non-deleted chat messages.

## Viewer & Safety
- `POST /api/live/streams/:id/join` — Records `StreamViewerSession` and updates real `viewerCount`.
- `POST /api/live/streams/:id/leave` — Closes `StreamViewerSession` and updates `viewerCount`.
- `POST /api/live/creators/:creatorId/follow` *(Auth)* — Toggles `CreatorFollow`.
- `POST /api/live/report` — Submits safety `Report` (`STREAM`, `CHAT_MESSAGE`, `USER`, `SUBMISSION`).
- `POST /api/live/block` *(Auth)* — Blocks a user via `UserBlock`.

## Creator Streaming Studio
- `GET /api/live/my-streams` *(Auth)* — Returns creator's streams, scheduled broadcasts, and real analytics.
- `POST /api/live/streams` *(CREATOR/ADMIN/EMPLOYEE + `LIVE_STREAMING_ENABLED`)* — Creates a new stream session.
- `POST /api/live/schedule` *(CREATOR/ADMIN/EMPLOYEE + `LIVE_STREAMING_ENABLED`)* — Schedules a future broadcast.
- `POST /api/live/streams/:id/token` *(Auth)* — Generates server-signed WebRTC/LiveKit room token.
- `POST /api/live/streams/:id/start` *(Host/ADMIN)* — Transitions stream to `live` and notifies followers.
- `POST /api/live/streams/:id/end` *(Host/ADMIN)* — Ends stream and closes active viewer sessions.

## Play Zone (Free-to-Play)
- `GET /api/live/games` *(`FREE_GAMES_ENABLED`)* — Lists active free games and user personal bests.
- `POST /api/live/games/:slug/start` *(Auth + `FREE_GAMES_ENABLED`)* — Starts rate-limited, expiring server-authoritative `GameSession`.
- `POST /api/live/games/:slug/submit` *(Auth + `FREE_GAMES_ENABLED`)* — Server-side validation and scoring.
- `GET /api/live/leaderboards?period=&gameSlug=` — Real database rankings & team totals.

## Challenge Arena
- `GET /api/live/challenges` — Lists challenges with filters.
- `POST /api/live/challenges` *(ADMIN/CREATOR)* — Creates challenge (blocks cash prizes if `CASH_PRIZES_ENABLED=false`).
- `POST /api/live/challenges/:id/join` *(Auth)* — Free participation.
- `POST /api/live/challenges/:id/submit` *(Auth)* — Submits entry.
- `POST /api/live/challenges/submissions/:submissionId/evaluate` *(ADMIN)* — Evaluates entry & logs audit.
- `POST /api/live/challenges/:id/publish` *(ADMIN)* — Publishes rankings & queues non-cash reward approvals.

## Creator Contractual Compensation & Admin
- `GET /api/live/contracts/my` *(CREATOR/ADMIN)* — Creator contracts, invoices, payments.
- `POST /api/live/contracts/:id/accept` *(CREATOR)* — Accepts contract.
- `POST /api/live/contracts/:id/deliverables` *(CREATOR)* — Submits deliverable proof.
- `GET /api/live/admin/overview` *(ADMIN/EMPLOYEE)* — Admin overview (flags, streams, reports, rewards, contracts, invoices, audit logs).
- `POST /api/live/admin/contracts` *(ADMIN)* — Issues creator contract.
- `POST /api/live/admin/contracts/:id/approve` *(ADMIN)* — Approves contract & generates TDS-calculated `CreatorInvoice`.
- `POST /api/live/admin/invoices/:invoiceId/pay` *(ADMIN)* — Records payout with duplicate-payment protection.
- `PATCH /api/live/admin/flags/:key` *(ADMIN)* — Updates feature flag (`CASH_PRIZES_ENABLED` legally locked).
