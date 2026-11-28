# ELVOORIQ LIVE — Security Report

## 1. Authentication & Authorization
- All creator, contract, payment, challenge-creation, and admin endpoints require valid JWT (`Authorization: Bearer <token>`) verified via `getSecret('JWT_SECRET')`.
- Role-based access control (`middlewares/rbac.js`) restricts `/api/live/admin/*` to `ADMIN` (with moderation-only routes scoped to `ADMIN` / `EMPLOYEE`), preventing moderators from creating contracts or recording financial payouts.
- Stream room tokens (`POST /api/live/streams/:id/token`) are signed server-side using HMAC-SHA256; streaming secrets are never exposed to the browser.

## 2. Anti-Cheat & Abuse Prevention
- **Play Zone:** Ground-truth quiz answers and word targets stay on the server (`GameSession.questionsPayload`). Sessions expire after 5 minutes (`expiresAt`), are rate-limited to 10 starts per 5 minutes per user, and `Reaction Challenge` rejects inhuman timings (`<90ms` or `>5000ms`).
- **Live Chat:** Socket.IO `/live` enforces a 1.2s per-user rate limit, checks `ChatModeration` timeouts/mutes in PostgreSQL, and supports real-time moderator message deletion.
- **Financial Integrity:** `CreatorPayment` uses a Prisma `$transaction` and `@unique(invoiceId)` + `@unique(referenceId)` constraints to prevent duplicate payouts. Sensitive admin actions write to `AdminAuditLog`.
