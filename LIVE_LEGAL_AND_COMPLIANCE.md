# ELVOORIQ LIVE — Legal & Compliance Review (India)

## 1. Applicable Legal Framework
- **Promotion and Regulation of Online Gaming Act, 2025** & **Promotion and Regulation of Online Gaming Rules, 2026**
- Applicable Information Technology & Intermediary Guidelines
- Consumer Protection & Data Protection requirements
- Indian Income Tax (TDS) & GST invoicing rules for contracted creator services

## 2. Prohibited Monetary Mechanics (Enforced by Architecture)
ELVOORIQ LIVE **strictly prohibits and excludes**:
- Paid game entry, betting, wagering, or gambling
- Cash staking, pooled player deposits, or pay-to-play prize competitions
- Paid random prize draws, gaming wallets, or coin purchases for wagering
- Game-linked cash prizes (`CASH_PRIZES_ENABLED = false`)

## 3. Non-Bypassable Feature Flag Controls
- `CASH_PRIZES_ENABLED` defaults to `false` in PostgreSQL (`FeatureFlag` table) and in `featureFlags.service.js`.
- Even an authenticated `ADMIN` **cannot** enable `CASH_PRIZES_ENABLED` via the normal UI/API without both:
  1. Server-level environment authorization (`process.env.ALLOW_LEGAL_CASH_PRIZES === 'true'`), and
  2. A documented `legalApprovalRef` recorded in `AdminAuditLog`.

## 4. Creator Contractual Compensation (Legitimate Service Module)
- Separate from games and challenges, verified creators may enter written service contracts (`CreatorContract`) for approved sponsored livestreams and deliverables.
- Compensation is tied exclusively to deliverable review, admin approval, TDS-compliant invoicing (`CreatorInvoice`), and reconciled bank/provider payouts (`CreatorPayment`).

## 5. Age & Eligibility
- Contracted creator monetization and sensitive interactive features are restricted to verified 18+ accounts under written onboarding agreements.
