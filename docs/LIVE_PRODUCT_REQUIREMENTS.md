# ELVOORIQ LIVE — Product Requirements Document

**Product Name:** ELVOORIQ LIVE  
**Tagline:** *"DON'T JUST WATCH. BE PART OF IT."*  
**Primary Market:** India (2026 Launch)  
**Design Palette:** Ink Black (`#19171F`), Warm Ivory (`#F7F4EF`), Persimmon (`#E66B4E`), Deep Plum (`#33283F`), Soft Lavender (`#D8CDE8`), Sage (`#A7B8A1`).

## 1. Product Scope
ELVOORIQ LIVE integrates an interactive creator streaming, free-to-play social gaming, community challenge, and contracted creator compensation experience into the existing Elvooriq platform (`https://www.elvooriq.com/`).

## 2. User Roles
1. **Viewer / Community Member:** Discovers live creators, watches streams, participates in moderated real-time chat, plays free Play Zone mini-games, joins free Challenge Arena events, follows creators, and reports unsafe content.
2. **Creator (`CREATOR`):** Configures camera/microphone in Creator Studio (`/creator/studio`), schedules and broadcasts live streams, moderates stream chat, hosts community challenges, tracks real stream analytics, and manages contracted brand deliverables & invoices (`/creator/earnings`).
3. **Moderator / Operations (`EMPLOYEE`):** Reviews stream/chat reports, mutes/deletes harmful chat messages, and terminates policy-violating streams (`/admin/live`).
4. **Root Administrator (`ADMIN`):** Manages creator approvals, official challenges, non-cash reward approvals, creator service contracts, invoice approvals, payment reconciliation, audit logs, and central feature flags (with `CASH_PRIZES_ENABLED` legally locked to `false`).

## 3. Core Modules & User Journeys
- **Module 1 — Live Streaming Studio (`/creator/studio`):** Create broadcast, preview camera/mic, toggle audio/video, go live via WebRTC signaling, schedule future streams, view real-time chat & analytics.
- **Module 2 — Viewer Experience (`/live`, `/live/:streamId`):** Category discovery, real-time live theater, viewer counter, follow creator, moderated Socket.IO chat, safety reporting.
- **Module 3 — Play Zone (`/live/games`):** 5 free-to-play social mini-games (`Quick Quiz`, `Word Challenge`, `Creator Trivia`, `Reaction Challenge`, `Team Challenge`) with server-authoritative scoring, session expiry, and anti-cheat validation.
- **Module 4 — Challenge Arena (`/live/challenges`):** Free community/creator challenges with published rules, evaluation criteria, submission tracking, dispute support, and non-cash digital badges/certificates.
- **Module 5 — Creator Contractual Compensation (`/creator/earnings`):** Written service contracts, deliverable proof submission, TDS-calculated invoices, bank/provider payout tracking, and dispute logging (strictly separated from games).
- **Module 6 — Admin Control Panel (`/admin/live`):** Feature flag controls, active stream termination, report resolution, reward approval, and contract/invoice payment recording.
