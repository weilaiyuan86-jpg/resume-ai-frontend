/**
 * 动态 Sitemap 生成 API
 * 自动生成包含所有页面、博客文章和岗位特定页面的 sitemap
 */

import { Router } from 'express';
import { query } from '../../database/db.js';

const router = Router();

// 网站基础配置
const SITE_URL = process.env.FRONTEND_URL || 'https://www.evalshare.com';

// 静态页面配置
const staticPages = [
  { path: '/', priority: 1.0, changefreq: 'daily' },
  { path: '/en', priority: 1.0, changefreq: 'daily' },
  { path: '/ats-checker', priority: 0.9, changefreq: 'weekly' },
  { path: '/en/ats-checker', priority: 0.9, changefreq: 'weekly' },
  { path: '/resume-editor', priority: 0.9, changefreq: 'weekly' },
  { path: '/en/resume-editor', priority: 0.9, changefreq: 'weekly' },
  { path: '/job-tracker', priority: 0.8, changefreq: 'weekly' },
  { path: '/en/job-tracker', priority: 0.8, changefreq: 'weekly' },
  { path: '/ai-interview', priority: 0.8, changefreq: 'weekly' },
  { path: '/en/ai-interview', priority: 0.8, changefreq: 'weekly' },
  { path: '/templates', priority: 0.8, changefreq: 'weekly' },
  { path: '/en/templates', priority: 0.8, changefreq: 'weekly' },
  { path: '/pricing', priority: 0.8, changefreq: 'weekly' },
  { path: '/en/pricing', priority: 0.8, changefreq: 'weekly' },
  { path: '/blog', priority: 0.8, changefreq: 'daily' },
  { path: '/en/blog', priority: 0.8, changefreq: 'daily' },
  { path: '/about', priority: 0.6, changefreq: 'monthly' },
  { path: '/en/about', priority: 0.6, changefreq: 'monthly' },
  { path: '/contact', priority: 0.6, changefreq: 'monthly' },
  { path: '/en/contact', priority: 0.6, changefreq: 'monthly' },
  { path: '/careers', priority: 0.6, changefreq: 'weekly' },
  { path: '/en/careers', priority: 0.6, changefreq: 'weekly' },
  { path: '/partners', priority: 0.6, changefreq: 'monthly' },
  { path: '/en/partners', priority: 0.6, changefreq: 'monthly' },
  { path: '/help', priority: 0.6, changefreq: 'monthly' },
  { path: '/en/help', priority: 0.6, changefreq: 'monthly' },
  { path: '/privacy', priority: 0.4, changefreq: 'yearly' },
  { path: '/en/privacy', priority: 0.4, changefreq: 'yearly' },
  { path: '/terms', priority: 0.4, changefreq: 'yearly' },
  { path: '/en/terms', priority: 0.4, changefreq: 'yearly' },
  { path: '/refund-policy', priority: 0.4, changefreq: 'yearly' },
  { path: '/en/refund-policy', priority: 0.4, changefreq: 'yearly' },
  { path: '/cookies', priority: 0.4, changefreq: 'yearly' },
  { path: '/en/cookies', priority: 0.4, changefreq: 'yearly' },
];

// 岗位特定页面
const jobRolePages = [
  { path: '/ats-checker/software-engineer', pathEn: '/en/ats-checker/software-engineer', priority: 0.85 },
  { path: '/ats-checker/product-manager', pathEn: '/en/ats-checker/product-manager', priority: 0.85 },
  { path: '/ats-checker/data-scientist', pathEn: '/en/ats-checker/data-scientist', priority: 0.85 },
  { path: '/ats-checker/ux-designer', pathEn: '/en/ats-checker/ux-designer', priority: 0.8 },
  { path: '/ats-checker/marketing-manager', pathEn: '/en/ats-checker/marketing-manager', priority: 0.8 },
  { path: '/ats-checker/financial-analyst', pathEn: '/en/ats-checker/financial-analyst', priority: 0.8 },
  { path: '/ats-checker/project-manager', pathEn: '/en/ats-checker/project-manager', priority: 0.8 },
  { path: '/ats-checker/business-analyst', pathEn: '/en/ats-checker/business-analyst', priority: 0.8 },
];

// 资源页面
const resourcePages = [
  { path: '/resources/checklist', pathEn: '/en/resources/checklist', priority: 0.7 },
  { path: '/resources/tech-keywords', pathEn: '/en/resources/tech-keywords', priority: 0.7 },
  { path: '/resources/resume-tips', pathEn: '/en/resources/resume-tips', priority: 0.7 },
];

/**
 * 获取所有博客文章
 */
async function getBlogPosts() {
  try {
    const result = await query(
      `SELECT slug, updated_at, locale FROM blog_posts 
       WHERE status = 'published' 
       ORDER BY updated_at DESC`
    );
    return result.rows;
  } catch (error) {
    console.error('获取博客文章失败:', error);
    return [];
  }
}

/**
 * 生成 XML Sitemap
 */
function generateSitemap(pages) {
  const urlEntries = pages.map((page) => {
    const lastmod = page.lastmod 
      ? new Date(page.lastmod).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];
    
    let xml = `  <url>\n`;
    xml += `    <loc>${SITE_URL}${page.path}</loc>\n`;
    xml += `    <lastmod>${lastmod}</lastmod>\n`;
    xml += `    <changefreq>${page.changefreq || 'weekly'}</changefreq>\n`;
    xml += `    <priority>${page.priority}</priority>\n`;
    
    // 添加 hreflang 替代链接
    if (page.alternates) {
      page.alternates.forEach((alt) => {
        xml += `    <xhtml:link rel="alternate" hreflang="${alt.lang}" href="${SITE_URL}${alt.path}" />\n`;
      });
    }
    
    xml += `  </url>`;
    return xml;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    urlEntries.join('\n') + '\n' +
    `</urlset>`;
}

/**
 * GET /api/sitemap.xml
 * 生成动态 sitemap
 */
router.get('/sitemap.xml', async (req, res) => {
  try {
    const allPages = [];
    
    // 添加静态页面
    staticPages.forEach((page) => {
      allPages.push({
        path: page.path,
        priority: page.priority,
        changefreq: page.changefreq,
        lastmod: new Date(),
      });
    });
    
    // 添加岗位特定页面
    jobRolePages.forEach((page) => {
      allPages.push({
        path: page.path,
        priority: page.priority,
        changefreq: 'weekly',
        lastmod: new Date(),
        alternates: [
          { lang: 'zh-CN', path: page.path },
          { lang: 'en-US', path: page.pathEn },
        ],
      });
      allPages.push({
        path: page.pathEn,
        priority: page.priority,
        changefreq: 'weekly',
        lastmod: new Date(),
        alternates: [
          { lang: 'zh-CN', path: page.path },
          { lang: 'en-US', path: page.pathEn },
        ],
      });
    });
    
    // 添加资源页面
    resourcePages.forEach((page) => {
      allPages.push({
        path: page.path,
        priority: page.priority,
        changefreq: 'monthly',
        lastmod: new Date(),
        alternates: [
          { lang: 'zh-CN', path: page.path },
          { lang: 'en-US', path: page.pathEn },
        ],
      });
      allPages.push({
        path: page.pathEn,
        priority: page.priority,
        changefreq: 'monthly',
        lastmod: new Date(),
        alternates: [
          { lang: 'zh-CN', path: page.path },
          { lang: 'en-US', path: page.pathEn },
        ],
      });
    });
    
    // 添加博客文章
    const blogPosts = await getBlogPosts();
    blogPosts.forEach((post) => {
      const isEn = post.locale === 'en';
      const path = isEn ? `/en/blog/${post.slug}` : `/blog/${post.slug}`;
      const altPath = isEn ? `/blog/${post.slug}` : `/en/blog/${post.slug}`;
      
      allPages.push({
        path,
        priority: 0.7,
        changefreq: 'monthly',
        lastmod: post.updated_at,
        alternates: [
          { lang: isEn ? 'en-US' : 'zh-CN', path },
          { lang: isEn ? 'zh-CN' : 'en-US', path: altPath },
        ],
      });
    });
    
    const sitemap = generateSitemap(allPages);
    
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 缓存1小时
    res.send(sitemap);
  } catch (error) {
    console.error('生成 sitemap 失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SITEMAP_GENERATION_FAILED',
        message: '生成 sitemap 失败',
      },
    });
  }
});

/**
 * GET /api/robots.txt
 * 生成 robots.txt
 */
router.get('/robots.txt', (req, res) => {
  const robotsTxt = `User-agent: *
Allow: /

# Sitemap
Sitemap: ${SITE_URL}/api/sitemap.xml

# Crawl-delay
Crawl-delay: 1

# Disallow admin paths
Disallow: /admin/
Disallow: /api/
Disallow: /login
Disallow: /register
Disallow: /en/login
Disallow: /en/register
Disallow: /profile
Disallow: /en/profile
Disallow: /payment/
Disallow: /en/payment/

# Disallow query parameters
Disallow: /*?*
`;

  res.setHeader('Content-Type', 'text/plain');
  res.send(robotsTxt);
});

export default router;
