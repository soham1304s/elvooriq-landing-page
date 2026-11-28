import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG, NOINDEX_PREFIXES } from '../seo/config/siteConfig';
import { PAGE_METADATA } from '../seo/data/pageMetadata';
import { buildStructuredData } from '../seo/schemas/schemaBuilder';
import { initAnalytics, trackSeoEvent } from '../seo/utils/analytics';
import { articlesData } from '../data/articlesData';

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const SEOHead = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    initAnalytics();

    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const isPrivate = NOINDEX_PREFIXES.some((prefix) => cleanPath.startsWith(prefix));

    // Support individual article metadata when ?article=id is active on /company/blog
    let activeArticle = null;
    if (cleanPath === '/company/blog' && search) {
      const params = new URLSearchParams(search);
      const articleId = params.get('article');
      if (articleId) {
        activeArticle = articlesData.find((a) => String(a.id) === articleId || a.slug === articleId) || null;
      }
    }

    const baseMeta = PAGE_METADATA[cleanPath] || {
      title: isPrivate ? 'Portal | ELVOORIQ' : 'ELVOORIQ | Creator Management & Brand Collaborations',
      description: 'Elvooriq is a creator-focused company launched in 2026, connecting creators, digital communities, and brands.',
      robots: isPrivate ? 'noindex, nofollow' : 'index, follow'
    };

    const meta = activeArticle
      ? {
          title: `${activeArticle.title} | ELVOORIQ Insights`,
          description: activeArticle.snippet,
          robots: 'index, follow'
        }
      : baseMeta;

    const canonicalUrl = `${SITE_CONFIG.siteUrl}${cleanPath === '/' ? '/' : cleanPath}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', activeArticle?.image || SITE_CONFIG.defaultImage);
    upsertMeta('property', 'og:locale', SITE_CONFIG.locale);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', activeArticle?.image || SITE_CONFIG.defaultImage);

    if (SITE_CONFIG.analytics.gscVerification) {
      upsertMeta('name', 'google-site-verification', SITE_CONFIG.analytics.gscVerification);
    }
    if (SITE_CONFIG.analytics.bingVerification) {
      upsertMeta('name', 'msvalidate.01', SITE_CONFIG.analytics.bingVerification);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const jsonLd = buildStructuredData({ cleanPath, meta, isPrivate, activeArticle });
    let ldScript = document.getElementById('elvooriq-jsonld');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'elvooriq-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(jsonLd);

    if (!isPrivate) {
      trackSeoEvent('page_view', { page_path: cleanPath, page_title: meta.title });
    }
  }, [pathname, search]);

  return null;
};

export default SEOHead;
