#!/usr/bin/env node
/**
 * 生成 sitemap.xml
 * 包含所有中英文页面
 */

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BASE_URL = 'https://www.evalshare.com';

// 中文页面
const zhPages = [
  '',
  '/ats-checker',
  '/resume-editor',
  '/job-goal-planner',
  '/job-tracker',
  '/templates',
  '/blog',
  '/login',
  '/register',
  '/pricing',
  '/about',
  '/help',
  '/contact',
  '/privacy',
  '/terms',
  '/cookies',
  '/ai-interview',
  '/cover-letter',
  '/job-description',
  '/cold-email',
  '/interview-prep',
  '/salary-guide',
  '/visa-info',
  '/careers',
  '/partners',
  '/refund-policy',
  '/gift-card-payment',
  '/changelog',
];

// 英文页面
const enPages = [
  '/en',
  '/en/ats-checker',
  '/en/resume-editor',
  '/en/job-goal-planner',
  '/en/job-tracker',
  '/en/templates',
  '/en/blog',
  '/en/login',
  '/en/register',
  '/en/pricing',
  '/en/about',
  '/en/help',
  '/en/contact',
  '/en/privacy',
  '/en/terms',
  '/en/cookies',
  '/en/ai-interview',
  '/en/cover-letter',
  '/en/job-description',
  '/en/cold-email',
  '/en/interview-prep',
  '/en/salary-guide',
  '/en/visa-info',
  '/en/careers',
  '/en/partners',
  '/en/refund-policy',
  '/en/gift-card-payment',
  '/en/resources/checklist',
  '/en/resources/tech-keywords',
];

// 博客文章（动态生成，这里先留空）
const blogPosts = [];

function generateSitemap() {
  const urls = [];

  // 添加中文页面
  zhPages.forEach((path) => {
    const url = path === '' ? BASE_URL : `${BASE_URL}${path}`;
    urls.push({
      loc: url,
      changefreq: path === '' ? 'daily' : path.startsWith('/blog') ? 'weekly' : 'monthly',
      priority: path === '' ? '1.0' : path.startsWith('/blog') ? '0.8' : '0.6',
    });
  });

  // 添加英文页面
  enPages.forEach((path) => {
    urls.push({
      loc: `${BASE_URL}${path}`,
      changefreq: path === '/en' ? 'daily' : path.startsWith('/en/blog') ? 'weekly' : 'monthly',
      priority: path === '/en' ? '1.0' : path.startsWith('/en/blog') ? '0.8' : '0.6',
    });
  });

  // 添加博客文章
  blogPosts.forEach((post) => {
    urls.push({
      loc: `${BASE_URL}/blog/${post.slug}`,
      changefreq: 'monthly',
      priority: '0.7',
    });
    urls.push({
      loc: `${BASE_URL}/en/blog/${post.slug}`,
      changefreq: 'monthly',
      priority: '0.7',
    });
  });

  // 生成 XML
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
`;

  urls.forEach((url) => {
    xml += `  <url>
    <loc>${url.loc}</loc>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>
`;
  });

  xml += `</urlset>
`;

  return xml;
}

// 生成 sitemap.xml
const sitemap = generateSitemap();
const outputPath = join(__dirname, '..', 'public', 'sitemap.xml');

writeFileSync(outputPath, sitemap, 'utf-8');

console.log(`✅ Sitemap generated: ${outputPath}`);
console.log(`📊 Total URLs: ${zhPages.length + enPages.length + blogPosts.length * 2}`);
