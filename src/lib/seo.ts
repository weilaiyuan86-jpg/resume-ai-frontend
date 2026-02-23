/**
 * SEO Helper Utilities
 * Provides hreflang and other SEO tag generation
 */

export interface HreflangTag {
  hrefLang: string;
  href: string;
}

export interface SEOConfig {
  canonical: string;
  hreflangs: HreflangTag[];
}

/**
 * Base URL for the website
 */
const BASE_URL = 'https://www.evalshare.com';

/**
 * Generate hreflang tags for a page
 * @param path - Page path (e.g., '/ats-checker', '/pricing')
 * @returns SEOConfig with canonical and hreflang tags
 */
export function generateHreflangTags(path: string): SEOConfig {
  // Remove leading slash and /en/ prefix for base path
  const basePath = path.replace(/^\/en\//, '/').replace(/^\/$/, '');
  
  const canonical = path.startsWith('/en') 
    ? `${BASE_URL}/en${basePath === '/' ? '' : basePath}`
    : `${BASE_URL}${basePath}`;

  const zhPath = basePath;
  const enPath = `/en${basePath === '/' ? '' : basePath}`;

  return {
    canonical,
    hreflangs: [
      { hrefLang: 'zh-CN', href: `${BASE_URL}${zhPath}` },
      { hrefLang: 'en-US', href: `${BASE_URL}${enPath}` },
      { hrefLang: 'x-default', href: path.startsWith('/en') ? `${BASE_URL}${enPath}` : `${BASE_URL}${zhPath}` },
    ],
  };
}

/**
 * Generate Helmet link elements for hreflang tags
 * @param path - Current page path
 * @returns Array of link element props
 */
export function generateHreflangLinks(path: string) {
  const { hreflangs } = generateHreflangTags(path);
  
  return hreflangs.map(({ hrefLang, href }) => ({
    rel: 'alternate',
    hrefLang,
    href,
  }));
}

/**
 * Common page paths for SEO
 */
export const SEO_PAGES = {
  home: '/',
  homeEn: '/en',
  atsChecker: '/ats-checker',
  atsCheckerEn: '/en/ats-checker',
  resumeEditor: '/resume-editor',
  resumeEditorEn: '/en/resume-editor',
  jobTracker: '/job-tracker',
  jobTrackerEn: '/en/job-tracker',
  aiInterview: '/ai-interview',
  aiInterviewEn: '/en/ai-interview',
  templates: '/templates',
  templatesEn: '/en/templates',
  pricing: '/pricing',
  pricingEn: '/en/pricing',
  blog: '/blog',
  blogEn: '/en/blog',
  about: '/about',
  aboutEn: '/en/about',
  contact: '/contact',
  contactEn: '/en/contact',
  help: '/help',
  helpEn: '/en/help',
  privacy: '/privacy',
  privacyEn: '/en/privacy',
  terms: '/terms',
  termsEn: '/en/terms',
} as const;
