import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { articlesData } from '../data/articlesData';

const SITE_URL = 'https://www.elvooriq.com';
const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`;

const ROUTE_META = {
  '/': {
    title: 'Elvooriq | Creator Culture, Creativity & Brand Connections',
    description: 'Discover Elvooriq, a creator-focused business launched in 2026, exploring creativity, digital communities and meaningful brand relationships.',
    robots: 'index, follow'
  },
  '/company/about': {
    title: 'About ELVOORIQ | Launched in 2026 for Digital Creators',
    description: 'Learn about Elvooriq, launched in 2026 in Gurugram, India to support creators with onboarding, brand collaborations, and creator-first agreements.',
    robots: 'index, follow'
  },
  '/company/creator-stories': {
    title: 'How ELVOORIQ Works | Creator Onboarding & Collaboration Process',
    description: 'Explore how Elvooriq structures creator onboarding, brand collaboration briefs, and live support workflows.',
    robots: 'index, follow'
  },
  '/company/blog': {
    title: 'ELVOORIQ Insights | Creator Economy & Collaboration Guides',
    description: 'Practical guides from the Elvooriq Editorial Team on media kits, brand collaboration terms, and live stream workflows.',
    robots: 'index, follow'
  },
  '/company/contact': {
    title: 'Contact ELVOORIQ | Creator & Brand Inquiries',
    description: 'Contact Elvooriq at hr@elvooriq.com or +91 7665761616 for creator onboarding and brand collaboration inquiries.',
    robots: 'index, follow'
  },
  '/company/careers': {
    title: 'Careers at ELVOORIQ | Expressions of Interest',
    description: 'Explore opportunities to collaborate with or join the Elvooriq team in creator operations, brand partnerships, and engineering.',
    robots: 'index, follow'
  },
  '/company/press-kit': {
    title: 'ELVOORIQ Press & Media Information',
    description: 'Official brand overview, factual company summary, and media contact details for Elvooriq.',
    robots: 'index, follow'
  },
  '/services/creator-management': {
    title: 'Creator Management Services | ELVOORIQ',
    description: 'Structured creator onboarding, representation, and agreement coordination with 100% creator IP ownership.',
    robots: 'index, follow'
  },
  '/services/brand-partnerships': {
    title: 'Brand Collaborations & Partnerships | ELVOORIQ',
    description: 'Connecting brands and creators around clear briefs, audience alignment, and transparent deliverables.',
    robots: 'index, follow'
  },
  '/services/growth-strategy': {
    title: 'Creator Growth & Content Strategy | ELVOORIQ',
    description: 'Audience alignment, content planning, and channel discoverability guidance tailored to independent creators.',
    robots: 'index, follow'
  },
  '/services/training-mentorship': {
    title: 'Creator Training & Onboarding Guidance | ELVOORIQ',
    description: 'Practical guidance on media kits, commercial terms, and sustainable creator production workflows.',
    robots: 'index, follow'
  },
  '/services/technical-support': {
    title: 'Creator Technical & Broadcast Support | ELVOORIQ',
    description: 'Pre-stream checklists, OBS configuration guidance, and audio/lighting setup support for live creators.',
    robots: 'index, follow'
  },
  '/platform/live-streaming': {
    title: 'Live Streaming Support | ELVOORIQ Platform',
    description: 'Workflow guidance and operational support for live streaming creators across major broadcast platforms.',
    robots: 'index, follow'
  },
  '/platform/analytics': {
    title: 'Creator Analytics & Portal Insights | ELVOORIQ',
    description: 'Structured campaign and channel review workflows in development for Elvooriq creators.',
    robots: 'index, follow'
  },
  '/platform/brand-marketplace': {
    title: 'Brand Collaboration Intake | ELVOORIQ',
    description: 'Submit brand campaign briefs and discover aligned creator partnership opportunities with Elvooriq.',
    robots: 'index, follow'
  },
  '/platform/mobile-app': {
    title: 'ELVOORIQ Mobile Companion (In Development)',
    description: 'Learn about the upcoming Elvooriq mobile companion app and access our responsive web portal today.',
    robots: 'index, follow'
  },
  '/privacy-policy': {
    title: 'Privacy Policy | ELVOORIQ',
    description: 'Read how Elvooriq collects, uses, and protects creator and brand inquiry data.',
    robots: 'index, follow'
  },
  '/terms-of-service': {
    title: 'Terms of Service | ELVOORIQ',
    description: 'Terms governing use of the Elvooriq website, creator portal, and intellectual property.',
    robots: 'index, follow'
  },
  '/live': {
    title: 'ELVOORIQ LIVE | Interactive Creator Streaming & Community',
    description: "Don't just watch. Be part of it. Discover live creators, play free social mini-games, and join community challenges on Elvooriq Live.",
    robots: 'index, follow'
  },
  '/live/explore': {
    title: 'Explore Live Streams | ELVOORIQ LIVE',
    description: 'Browse currently live creators, upcoming scheduled streams, and community events on Elvooriq Live.',
    robots: 'index, follow'
  },
  '/live/games': {
    title: 'Play Zone — Free Social Mini-Games | ELVOORIQ LIVE',
    description: 'Play Quick Quiz, Word Challenge, Creator Trivia, Reaction Challenge, and Team Challenge for free with server-verified leaderboards.',
    robots: 'index, follow'
  },
  '/live/challenges': {
    title: 'Challenge Arena & Community Events | ELVOORIQ LIVE',
    description: 'Join free community and creator challenges with transparent evaluation criteria and non-cash recognition.',
    robots: 'index, follow'
  },
  '/live/leaderboards': {
    title: 'Community Leaderboards | ELVOORIQ LIVE',
    description: 'View verified daily, weekly, and all-time rankings from Elvooriq Live Play Zone sessions.',
    robots: 'index, follow'
  },
  '/live/creators': {
    title: 'Creators Directory | ELVOORIQ LIVE',
    description: 'Discover active creators hosting live streams and interactive sessions on Elvooriq Live.',
    robots: 'index, follow'
  }
};

const NOINDEX_PREFIXES = ['/login', '/register', '/admin', '/workspace-portal', '/onboard', '/creator', '/dashboard'];

function upsertMeta(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const SEOHead = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const isPrivate = NOINDEX_PREFIXES.some((prefix) => cleanPath.startsWith(prefix));
    const meta = ROUTE_META[cleanPath] || {
      title: isPrivate ? 'Portal | ELVOORIQ' : 'ELVOORIQ | Creator Management & Brand Collaborations',
      description: 'Elvooriq is a creator-focused company launched in 2026, connecting creators, digital communities, and brands.',
      robots: isPrivate ? 'noindex, nofollow' : 'index, follow'
    };

    const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', DEFAULT_IMAGE);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    // JSON-LD Structured Data (Factual Organization + WebSite + WebPage + BreadcrumbList)
    const graph = [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'ELVOORIQ',
        url: `${SITE_URL}/`,
        logo: DEFAULT_IMAGE,
        foundingDate: '2026',
        description: 'Elvooriq is a creator-focused company launched in 2026, working towards building meaningful connections between creators, digital communities, and brands.',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '50-1, Vishwakarma Nagar, Sector 10A',
          addressLocality: 'Gurugram',
          addressRegion: 'Haryana',
          postalCode: '122001',
          addressCountry: 'IN'
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'hr@elvooriq.com',
          telephone: '+91-7665761616'
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'ELVOORIQ',
        publisher: { '@id': `${SITE_URL}/#organization` }
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: meta.title,
        description: meta.description,
        isPartOf: { '@id': `${SITE_URL}/#website` }
      }
    ];

    if (!isPrivate && cleanPath !== '/') {
      const segments = cleanPath.split('/').filter(Boolean);
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          ...segments.map((seg, idx) => ({
            '@type': 'ListItem',
            position: idx + 2,
            name: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            item: `${SITE_URL}/${segments.slice(0, idx + 1).join('/')}`
          }))
        ]
      });
    }

    if (cleanPath === '/') {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is ELVOORIQ and when was it launched?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ELVOORIQ is a creator-focused talent management and digital creator services company launched in 2026.'
            }
          },
          {
            '@type': 'Question',
            name: 'Which services does ELVOORIQ currently provide?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ELVOORIQ currently provides creator onboarding, talent representation and agreement coordination, brand collaboration intake, and creator workflow guidance.'
            }
          },
          {
            '@type': 'Question',
            name: 'How can creators or brands contact ELVOORIQ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'You can reach ELVOORIQ via the contact form at elvooriq.com/company/contact, by email at hr@elvooriq.com, or at +91 7665761616.'
            }
          }
        ]
      });
    }

    if (cleanPath === '/company/blog') {
      graph.push({
        '@type': 'Blog',
        '@id': `${SITE_URL}/company/blog#blog`,
        url: `${SITE_URL}/company/blog`,
        name: 'ELVOORIQ Insights',
        publisher: { '@id': `${SITE_URL}/#organization` },
        blogPost: articlesData.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.snippet,
          datePublished: '2026-08-14',
          author: {
            '@type': 'Organization',
            name: article.author?.name || 'Elvooriq Editorial Team'
          },
          publisher: { '@id': `${SITE_URL}/#organization` },
          mainEntityOfPage: `${SITE_URL}/company/blog`
        }))
      });
    }

    let ldScript = document.getElementById('elvooriq-jsonld');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'elvooriq-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }, [pathname]);

  return null;
};

export default SEOHead;
