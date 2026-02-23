/**
 * SEO 组件
 * 统一管理 Hreflang 标签和其他 SEO 相关标签
 */

import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

// 预定义的语言替代映射
const hreflangMapping: Record<string, { zh: string; en: string }> = {
  '/': { zh: '/', en: '/en' },
  '/ats-checker': { zh: '/ats-checker', en: '/en/ats-checker' },
  '/resume-editor': { zh: '/resume-editor', en: '/en/resume-editor' },
  '/job-tracker': { zh: '/job-tracker', en: '/en/job-tracker' },
  '/ai-interview': { zh: '/ai-interview', en: '/en/ai-interview' },
  '/templates': { zh: '/templates', en: '/en/templates' },
  '/pricing': { zh: '/pricing', en: '/en/pricing' },
  '/blog': { zh: '/blog', en: '/en/blog' },
  '/about': { zh: '/about', en: '/en/about' },
  '/contact': { zh: '/contact', en: '/en/contact' },
  '/careers': { zh: '/careers', en: '/en/careers' },
  '/partners': { zh: '/partners', en: '/en/partners' },
  '/help': { zh: '/help', en: '/en/help' },
  '/privacy': { zh: '/privacy', en: '/en/privacy' },
  '/terms': { zh: '/terms', en: '/en/terms' },
  '/refund-policy': { zh: '/refund-policy', en: '/en/refund-policy' },
  '/cookies': { zh: '/cookies', en: '/en/cookies' },
};

// 获取当前路径的语言替代版本
const getAlternates = (pathname: string, baseUrl: string) => {
  // 移除语言前缀
  const normalizedPath = pathname.replace(/^\/en/, '') || '/';
  
  // 检查是否是动态路由
  const dynamicPatterns = [
    { pattern: /^\/blog\/.+/, type: 'blog' },
    { pattern: /^\/ats-checker\/.+/, type: 'role' },
    { pattern: /^\/resources\/.+/, type: 'resource' },
  ];
  
  const isDynamic = dynamicPatterns.some(({ pattern }) => pattern.test(normalizedPath));
  
  if (isDynamic) {
    // 动态路由：根据当前路径生成替代链接
    const zhPath = normalizedPath;
    const enPath = `/en${normalizedPath}`;
    
    return [
      { lang: 'zh-CN', url: `${baseUrl}${zhPath}` },
      { lang: 'en-US', url: `${baseUrl}${enPath}` },
      { lang: 'x-default', url: `${baseUrl}${enPath}` },
    ];
  }
  
  // 静态路由
  const mapping = hreflangMapping[normalizedPath];
  if (!mapping) return null;
  
  return [
    { lang: 'zh-CN', url: `${baseUrl}${mapping.zh}` },
    { lang: 'en-US', url: `${baseUrl}${mapping.en}` },
    { lang: 'x-default', url: `${baseUrl}${mapping.en}` },
  ];
};

export function SEO({
  title,
  description,
  keywords,
  canonical,
  ogImage = 'https://www.evalshare.com/og-image.jpg',
  ogType = 'website',
  twitterCard = 'summary_large_image',
  noIndex = false,
  structuredData,
}: SEOProps) {
  const location = useLocation();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://www.evalshare.com';
  const currentUrl = `${baseUrl}${location.pathname}`;
  const canonicalUrl = canonical || currentUrl;
  
  // 获取语言替代链接
  const alternates = getAlternates(location.pathname, baseUrl);
  
  return (
    <Helmet>
      {/* 基础 Meta */}
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      
      {/* Canonical */}
      <link rel="canonical" href={canonicalUrl} />
      
      {/* Hreflang */}
      {alternates?.map((alt) => (
        <link
          key={alt.lang}
          rel="alternate"
          hrefLang={alt.lang}
          href={alt.url}
        />
      ))}
      
      {/* Robots */}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={currentUrl} />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={ogImage} />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:site" content="@evalshare" />
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImage} />
      
      {/* 结构化数据 */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}

// 预定义的页面 SEO 配置
export const pageSEO = {
  home: {
    zh: {
      title: 'EvalShare - AI 简历与求职工具平台 | ATS 检测 · 简历优化',
      description: 'EvalShare 提供 ATS 检测、AI 简历优化、面试准备等一体化求职工具，帮助你用更专业的方式展示经历，提升面试和录用机会。',
      keywords: 'AI 简历, ATS 检测, 简历优化, 求职工具, 简历模板, 面试准备',
    },
    en: {
      title: 'EvalShare - AI Resume & Job Search Tools | ATS Check · Resume Builder',
      description: 'EvalShare provides ATS resume checking, AI resume optimization, and interview preparation tools to help you land your dream job.',
      keywords: 'AI resume, ATS checker, resume builder, job search tools, resume templates',
    },
  },
  atsChecker: {
    zh: {
      title: '免费 ATS 简历检测 | 优化简历通过 Applicant Tracking System | EvalShare',
      description: '免费 ATS 简历检测工具，检查你的简历是否能通过招聘系统筛选。获取即时反馈和优化建议，提升面试机会。',
      keywords: 'ATS 检测, 简历检测, Applicant Tracking System, 简历优化, ATS 简历',
    },
    en: {
      title: 'Free ATS Resume Checker | Optimize for Applicant Tracking Systems | EvalShare',
      description: 'Free ATS resume checker to scan your resume for compatibility with Applicant Tracking Systems. Get instant feedback and improve your interview chances.',
      keywords: 'ATS checker, resume scanner, Applicant Tracking System, resume optimization',
    },
  },
  resumeEditor: {
    zh: {
      title: 'AI 简历编辑器 | 专业简历模板与智能优化 | EvalShare',
      description: '使用 AI 简历编辑器创建专业简历。提供 ATS 友好模板、智能内容建议和一键优化功能。',
      keywords: '简历编辑器, 简历模板, AI 简历, 专业简历, 简历制作',
    },
    en: {
      title: 'AI Resume Builder | Professional Templates & Smart Optimization | EvalShare',
      description: 'Create professional resumes with our AI resume builder. ATS-friendly templates, smart content suggestions, and one-click optimization.',
      keywords: 'resume builder, resume templates, AI resume, professional resume',
    },
  },
  pricing: {
    zh: {
      title: '定价方案 | EvalShare 会员计划',
      description: '选择适合你的 EvalShare 会员计划。免费开始，按需升级。无隐藏费用，随时取消。',
      keywords: '定价, 会员, 价格, 简历工具定价',
    },
    en: {
      title: 'Pricing Plans | EvalShare Membership',
      description: 'Choose the EvalShare plan that fits your needs. Start for free, upgrade when ready. No hidden fees, cancel anytime.',
      keywords: 'pricing, membership, plans, resume tools pricing',
    },
  },
};

export default SEO;
