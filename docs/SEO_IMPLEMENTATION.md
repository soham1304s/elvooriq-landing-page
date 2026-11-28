# ELVOORIQ.COM — SEO, AEO & GEO Implementation Guide

## 1. Metadata Architecture
Route-level metadata is managed dynamically by [SEOHead.jsx](file:///c:/Users/Utsab%20Sinha/Downloads/elvooriq-landing-page-main/elvooriq-landing-page-main/frontend/src/components/SEOHead.jsx) and backed by static defaults in [index.html](file:///c:/Users/Utsab%20Sinha/Downloads/elvooriq-landing-page-main/elvooriq-landing-page-main/frontend/index.html):
- Unique `<title>` and `<meta name="description">` for all 18 public routes.
- Self-referencing `<link rel="canonical" href="https://www.elvooriq.com/..." />` with trailing-slash normalization.
- `noindex, nofollow` applied automatically to `/login*`, `/register`, `/admin*`, `/workspace-portal`, and `/onboard/*`.
- Open Graph (`og:title`, `og:description`, `og:url`, `og:image`, `og:site_name`) and Twitter Card tags.

## 2. Sitemap & Robots
- **Sitemap:** [sitemap.xml](file:///c:/Users/Utsab%20Sinha/Downloads/elvooriq-landing-page-main/elvooriq-landing-page-main/frontend/public/sitemap.xml) lists the 18 canonical public URLs only (excludes auth, admin, onboarding, and legacy routes).
- **Robots:** [robots.txt](file:///c:/Users/Utsab%20Sinha/Downloads/elvooriq-landing-page-main/elvooriq-landing-page-main/frontend/public/robots.txt) allows crawling of public pages and assets while disallowing `/admin*`, `/workspace-portal`, `/onboard/`, and `/api/`.

## 3. Structured Data (JSON-LD)
`SEOHead.jsx` injects factual Schema.org JSON-LD (`@graph`):
- `Organization`: `ELVOORIQ`, `foundingDate: "2026"`, Gurugram, Haryana, India address, `hr@elvooriq.com`, `+91-7665761616`. No invented `sameAs`, `aggregateRating`, or employee counts.
- `WebSite` & `WebPage` per route.
- `BreadcrumbList` on all public subpages.
- `FAQPage` on `/` matching visible Q&A content in `FAQSection.jsx`.

## 4. Owner Setup Checklist (Search Console, Analytics & Verification)
Because tracking IDs and verification tokens cannot be invented, the owner should configure:
1. **Google Search Console:** Verify `https://www.elvooriq.com/` via DNS TXT record and submit `https://www.elvooriq.com/sitemap.xml`.
2. **Bing Webmaster Tools:** Import from GSC or verify via DNS and submit `sitemap.xml`.
3. **Google Analytics 4 / Microsoft Clarity:** Once a measurement ID is created, add it via environment variable (`VITE_GA_MEASUREMENT_ID`) with consent-aware loading.
4. **Canonical Host Redirect:** In Vercel project settings, set `https://www.elvooriq.com` as the primary domain so `elvooriq.com` 301-redirects to `www.elvooriq.com`.
