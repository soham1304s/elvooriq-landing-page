# ELVOORIQ LIVE — Technical Architecture

## 1. Existing Stack Integration
- **Frontend:** React 19 + Vite 8 + React Router 7 + Framer Motion + Lucide Icons + `socket.io-client` + native WebRTC (`RTCPeerConnection`, `navigator.mediaDevices`).
- **Backend:** Node.js + Express 5 + Socket.IO 4.8 + Prisma 5.22 + JWT (`jsonwebtoken`) + `helmet` + `cors`.
- **Database:** PostgreSQL (Neon serverless PostgreSQL in `.env` with `DIRECT_URL`).

## 2. Streaming & Real-Time Architecture
- **WebRTC Live Broadcast:** Browser-native `RTCPeerConnection` between Creator Studio (`/creator/studio`) and Viewer Theater (`/live/:streamId`), coordinated via Socket.IO `/live` namespace signaling (`webrtc-host-ready`, `webrtc-viewer-join`, `webrtc-offer`, `webrtc-answer`, `webrtc-ice-candidate`) using STUN (`stun:stun.l.google.com:19302`).
- **Managed Streaming Upgrade Path:** `POST /api/live/streams/:id/token` issues server-side HMAC-SHA256 signed room tokens and supports seamless upgrade to LiveKit (`process.env.LIVEKIT_URL`) as concurrent audience scales beyond peer-to-peer WebRTC limits.
- **Real-Time Chat & Moderation:** Socket.IO `/live` namespace persists all chat messages in `ChatMessage`, enforces 1.2s per-user rate limits, checks `ChatModeration` timeouts/mutes, and broadcasts `moderate-message` deletions in real time.

## 3. Server-Authoritative Play Zone
- `POST /api/live/games/:slug/start` generates a cryptographic `serverToken`, stores ground-truth answers/word targets server-side in `GameSession.questionsPayload`, and sets a 5-minute `expiresAt`.
- `POST /api/live/games/:slug/submit` verifies `serverToken`, checks expiry and human-reaction bounds (`90ms–5000ms`), computes scores server-side, and records verified `GameScore` rows.
