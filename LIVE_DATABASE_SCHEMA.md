# ELVOORIQ LIVE — Database Schema

Defined in `backend/prisma/schema.prisma` and synchronized to PostgreSQL via `npx prisma db push`.

## Core Entities Added (v11.0)
| Model | Purpose | Key Constraints & Indexes |
| --- | --- | --- |
| `FeatureFlag` | Central compliance & capability flags | `@unique(key)` |
| `LiveSession` (extended) | Stream lifecycle (`preparing`, `live`, `ended`), `roomCode`, `viewerCount`, `peakViewers` | `@unique(roomCode)` |
| `StreamViewerSession` | Tracks viewer join/leave & watch duration | `@@index([sessionId])`, `@@index([userId])` |
| `ChatMessage` | Persisted live stream chat & announcements | `@@index([sessionId, createdAt])` |
| `ChatModeration` | Mutes, timeouts, bans per stream or global | `@@index([sessionId, targetUserId])` |
| `UserBlock` | User-level blocking | `@@unique([blockerId, blockedId])` |
| `Notification` | Live alerts & system updates | `@@index([userId, isRead])` |
| `Game` | 5 free Play Zone mini-games | `@unique(slug)` |
| `GameSession` | Server-authoritative game sessions & expiry | `@unique(serverToken)`, `@@index([gameId, userId])` |
| `GameScore` | Verified game scores & team aggregation | `@unique(gameSessionId)`, `@@index([gameId, score])` |
| `Challenge` | Challenge Arena events & published criteria | `@unique(slug)`, `@@index([status, category])` |
| `ChallengeParticipant` | Free challenge participation | `@@unique([challengeId, userId])` |
| `ChallengeSubmission` | User entries, scores, evaluation & disputes | `@@index([challengeId, userId])` |
| `ChallengeResult` | Published challenge rankings | `@@unique([challengeId, userId])` |
| `Achievement` / `UserAchievement` | Digital badges & milestones | `@unique(slug)`, `@@unique([userId, achievementId])` |
| `Reward` / `RewardApproval` | Non-cash reward definitions & admin approvals | `isCash Boolean @default(false)` |
| `CreatorContract` | Written creator service agreements | `@@index([creatorId, status])` |
| `CreatorDeliverable` | Deliverable proof linked to contracts | FK `contractId` |
| `CreatorInvoice` | Tax/TDS-calculated creator invoices | `@unique(invoiceNumber)`, `@@index([creatorId, status])` |
| `CreatorPayment` | Transaction-safe payout records (prevents duplicates) | `@unique(invoiceId)`, `@unique(referenceId)` |
| `Report` | Stream, chat, user & submission safety reports | `@@index([status, targetType])` |
| `AdminAuditLog` | Immutable trail of sensitive admin actions | `@@index([actorId, createdAt])` |
