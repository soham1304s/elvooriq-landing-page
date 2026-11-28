# IMAGE_ASSET_AUDIT.md

**Audit Date:** 2026-11-28  
**Scope:** `frontend/src/assets`, `frontend/public`, and all external image URLs in `frontend/src`.

| Asset / URL | Location | Description | Classification | Action Taken |
|---|---|---|---|---|
| `src/assets/logo.png`, `public/favicon.png`, `public/logo.png` | `Header`, `FooterSection`, `IntroLoader`, `SEOHead`, Portals | Official ELVOORIQ brand logo and icon | **Genuine / Authorised** | Retained |
| `/pillars/management.png`, `streaming.png`, `education.png`, `brands.png` | `PillarsSection`, `Hero`, `HeroRightVisual`, `BrandCollabsSection`, `storiesData` | Conceptual illustrations representing service pillars | **Conceptual Visual** | Retained and reused for conceptual workflow cards |
| `/creators/hero_main_creator.jpg` | `HeroRightVisual.jsx` | Unverified portrait presented as an ELVOORIQ creator | **Unverified** | Replaced with `/pillars/management.png` (`Elvooriq Creator Collaboration Workspace`) |
| `public/creators/*` (`komal_pandey.webp`, `aashika_bhatia.webp`, `mrunal_panchal.webp`, `kritika_khurana.webp`, `sejal_kumar.webp`, `shruti_arjun_anand.webp`, `somya_gupta.webp`, etc.) | `useCreatorRoster.js` (`DEFAULT_CREATORS`) | Third-party influencer portraits without documented agreements | **Unauthorised / Unverified** | Removed all code references and deleted `frontend/public/creators/` directory |
| `public/campaigns/*` (`nike.png`, `samsung_campaign.jpg`, `sephora_campaign.jpg`, `spotify_campaign.jpg`) | `HeroRightVisual.jsx`, `BrandCollabsSection.jsx` | Third-party brand campaign graphics | **Unauthorised** | Removed all code references and deleted `frontend/public/campaigns/` directory |
| `src/assets/5.png`, `src/assets/7.png` | Previously `storiesData.js`, `HeroRightVisual.jsx` | Unverified portraits used for fabricated case studies (`Aishwarya`, `Jyoti`) | **Unverified** | Removed imports from `storiesData.js` and `HeroRightVisual.jsx` |
| `src/assets/1.png`, `2.png`, `9.png`, `10.png` | `AboutSection.jsx`, `BrandCollabsSection.jsx` | Generic workspace/lifestyle visuals (no celebrity/brand claims) | **Conceptual Visual** | Retained with neutral conceptual `alt` text (`loading="lazy"`) |
| `https://images.unsplash.com/photo-...` | `articlesData.js`, `PageStyles.css` | Generic stock editorial/background photography | **Conceptual Stock** | Retained for generic backgrounds/editorial headers without attributing to specific people or clients |
