const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const SITE_CONFIG = {
  brandName: 'ELVOORIQ',
  legalName: 'Elvooriq',
  tagline: 'Creator Management, Brand Collaborations & ELVOORIQ LIVE',
  siteUrl: 'https://www.elvooriq.com',
  defaultImage: 'https://www.elvooriq.com/favicon.png',
  foundedYear: '2026',
  language: 'en-IN',
  locale: 'en_IN',
  location: {
    streetAddress: '50-1, Vishwakarma Nagar, Sector 10A',
    addressLocality: 'Gurugram',
    addressRegion: 'Haryana',
    postalCode: '122001',
    addressCountry: 'IN'
  },
  contact: {
    email: 'hr@elvooriq.com',
    phone: '+91-7665761616',
    whatsappUrl: 'https://wa.me/917665761616'
  },
  // Environment-driven analytics & search verification (never fabricated)
  analytics: {
    ga4Id: env.VITE_GA4_ID || '',
    gtmId: env.VITE_GTM_ID || '',
    gscVerification: env.VITE_GSC_VERIFICATION || '',
    bingVerification: env.VITE_BING_VERIFICATION || ''
  },
  socialProfiles: [
    // Add verified official profile URLs via env or owner confirmation
    env.VITE_SOCIAL_INSTAGRAM || '',
    env.VITE_SOCIAL_YOUTUBE || '',
    env.VITE_SOCIAL_LINKEDIN || ''
  ].filter(Boolean)
};

export const NOINDEX_PREFIXES = [
  '/login',
  '/register',
  '/admin',
  '/workspace-portal',
  '/onboard',
  '/creator/',
  '/dashboard'
];
