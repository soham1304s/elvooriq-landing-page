import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PAGE_METADATA } from '../src/seo/data/pageMetadata.js';
import { KEYWORD_MAPPING } from '../src/seo/config/keywordMapping.js';
import { NOINDEX_PREFIXES, SITE_CONFIG } from '../src/seo/config/siteConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let errors = [];

// 1. Validate unique titles & descriptions in PAGE_METADATA
const titles = new Map();
const descriptions = new Map();

for (const [route, meta] of Object.entries(PAGE_METADATA)) {
  if (!meta.title || meta.title.trim().length < 10) {
    errors.push(`Missing or too short title for route: ${route}`);
  }
  if (!meta.description || meta.description.trim().length < 30) {
    errors.push(`Missing or too short description for route: ${route}`);
  }
  if (titles.has(meta.title)) {
    errors.push(`Duplicate title "${meta.title}" on ${route} and ${titles.get(meta.title)}`);
  }
  titles.set(meta.title, route);

  if (descriptions.has(meta.description)) {
    errors.push(`Duplicate description on ${route} and ${descriptions.get(meta.description)}`);
  }
  descriptions.set(meta.description, route);

  if (NOINDEX_PREFIXES.some((p) => route.startsWith(p))) {
    errors.push(`Private route accidentally listed in public PAGE_METADATA: ${route}`);
  }
}

// 2. Validate keyword cannibalization
const primaryKws = new Set();
const mappedRoutes = new Set();
for (const item of KEYWORD_MAPPING) {
  const kw = item.primaryKeyword.toLowerCase();
  if (primaryKws.has(kw)) {
    errors.push(`Duplicate primary keyword (cannibalization risk): ${item.primaryKeyword}`);
  }
  primaryKws.add(kw);

  if (mappedRoutes.has(item.route)) {
    errors.push(`Duplicate route in KEYWORD_MAPPING: ${item.route}`);
  }
  mappedRoutes.add(item.route);
}

// 3. Validate sitemap.xml
const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const locMatches = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

if (locMatches.length === 0) {
  errors.push('sitemap.xml contains zero <loc> entries');
}

for (const url of locMatches) {
  if (!url.startsWith(SITE_CONFIG.siteUrl)) {
    errors.push(`Sitemap URL does not match canonical host ${SITE_CONFIG.siteUrl}: ${url}`);
  }
  const routePath = url.replace(SITE_CONFIG.siteUrl, '') || '/';
  if (NOINDEX_PREFIXES.some((p) => routePath.startsWith(p))) {
    errors.push(`Private noindex route found in sitemap.xml: ${routePath}`);
  }
  if (!PAGE_METADATA[routePath]) {
    errors.push(`Sitemap URL missing from PAGE_METADATA: ${routePath}`);
  }
}

// 4. Validate robots.txt
const robotsPath = path.join(rootDir, 'public', 'robots.txt');
const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
if (!robotsTxt.includes('Sitemap: https://www.elvooriq.com/sitemap.xml')) {
  errors.push('robots.txt missing canonical Sitemap directive');
}
for (const requiredDisallow of ['/admin', '/dashboard', '/creator/', '/api/']) {
  if (!robotsTxt.includes(`Disallow: ${requiredDisallow}`)) {
    errors.push(`robots.txt missing Disallow: ${requiredDisallow}`);
  }
}

// 5. Validate index.html
const htmlPath = path.join(rootDir, 'index.html');
const indexHtml = fs.readFileSync(htmlPath, 'utf8');
for (const check of ['lang="en-IN"', 'rel="canonical"', 'name="description"', 'preconnect']) {
  if (!indexHtml.includes(check)) {
    errors.push(`index.html missing required SEO/perf element: ${check}`);
  }
}

if (errors.length > 0) {
  console.error('❌ SEO Validation Failed:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(`✅ SEO Validation Passed: ${Object.keys(PAGE_METADATA).length} routes, ${locMatches.length} sitemap URLs, ${KEYWORD_MAPPING.length} keyword clusters, 0 cannibalization conflicts.`);
