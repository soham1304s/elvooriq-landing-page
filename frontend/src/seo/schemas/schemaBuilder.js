import { SITE_CONFIG } from '../config/siteConfig';

export function buildStructuredData({ cleanPath, meta, isPrivate, activeArticle }) {
  const { siteUrl, defaultImage, brandName, foundedYear, location, contact, socialProfiles } = SITE_CONFIG;
  const canonicalUrl = `${siteUrl}${cleanPath === '/' ? '/' : cleanPath}`;

  const orgSchema = {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: brandName,
    url: `${siteUrl}/`,
    logo: defaultImage,
    foundingDate: foundedYear,
    description:
      'Elvooriq is a creator-focused company launched in 2026 in Gurugram, India, building meaningful connections between creators, digital communities, and brands.',
    address: {
      '@type': 'PostalAddress',
      ...location
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: contact.email,
      telephone: contact.phone
    },
    ...(socialProfiles.length > 0 ? { sameAs: socialProfiles } : {})
  };

  const graph = [
    orgSchema,
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: brandName,
      publisher: { '@id': `${siteUrl}/#organization` }
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${siteUrl}/#website` }
    }
  ];

  if (!isPrivate && cleanPath !== '/') {
    const segments = cleanPath.split('/').filter(Boolean);
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        ...segments.map((seg, idx) => ({
          '@type': 'ListItem',
          position: idx + 2,
          name: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          item: `${siteUrl}/${segments.slice(0, idx + 1).join('/')}`
        }))
      ]
    });
  }

  if (meta.serviceName) {
    graph.push({
      '@type': 'Service',
      name: meta.serviceName,
      description: meta.description,
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
      url: canonicalUrl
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
            text: 'ELVOORIQ is a creator-focused talent management and digital creator services company launched in 2026 in Gurugram, India.'
          }
        },
        {
          '@type': 'Question',
          name: 'Which services does ELVOORIQ currently provide?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ELVOORIQ provides creator onboarding, talent representation and agreement coordination, brand collaboration intake, live streaming support, and ELVOORIQ LIVE interactive community experiences.'
          }
        },
        {
          '@type': 'Question',
          name: 'How can creators or brands contact ELVOORIQ?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'You can reach ELVOORIQ via elvooriq.com/company/contact, by email at hr@elvooriq.com, or at +91 7665761616.'
          }
        }
      ]
    });
  }

  if (cleanPath === '/company/blog') {
    graph.push({
      '@type': 'Blog',
      '@id': `${siteUrl}/company/blog#blog`,
      url: `${siteUrl}/company/blog`,
      name: 'ELVOORIQ Insights',
      publisher: { '@id': `${siteUrl}/#organization` }
    });
  }

  if (activeArticle) {
    graph.push({
      '@type': 'Article',
      headline: activeArticle.title,
      description: activeArticle.snippet,
      image: activeArticle.image || defaultImage,
      datePublished: activeArticle.date,
      author: {
        '@type': 'Organization',
        name: activeArticle.author?.name || 'Elvooriq Editorial Team'
      },
      publisher: { '@id': `${siteUrl}/#organization` },
      mainEntityOfPage: canonicalUrl
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}
