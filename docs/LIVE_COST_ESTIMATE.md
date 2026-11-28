# ELVOORIQ LIVE — Infrastructure & Operational Cost Estimate

Designed for progressive growth without over-provisioning at launch.

| Component | Launch Architecture | Estimated Monthly Cost (Early Stage) | Scaling Path |
| --- | --- | --- | --- |
| **Live Video** | Browser-native WebRTC P2P + STUN (`stun.l.google.com`) | ₹0 / $0 | Upgrade to **LiveKit Cloud** (~$0.0005/participant-min beyond free tier) via `LIVEKIT_URL` |
| **Database** | Neon Serverless PostgreSQL (`neondb`) | Free / Launch tier ($0–$19/mo) | Read replicas & connection pooling |
| **Real-Time Chat** | Existing Node.js + Socket.IO `/live` namespace | Included in backend host | Redis adapter for multi-instance horizontal scaling |
| **Frontend Hosting & CDN** | Static Vite bundle (`dist/`) on CDN | $0–$20/mo | Edge caching |
| **Monitoring & Logs** | Express `morgan`, `AdminAuditLog`, Neon metrics | Included | Managed APM / Sentry as traffic grows |
