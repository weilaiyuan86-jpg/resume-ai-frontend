import { lazy, Suspense, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useInViewport } from '@/hooks/useInViewport';
import { PageSkeleton } from '@/components/PageSkeleton';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { RealtimeSocialProof } from '@/components/RealtimeSocialProof';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SEO_DATA, STRUCTURED_DATA, BREADCRUMB_DATA } from '@/constants/homepageData';

// 首屏直接加载
import Hero from '@/sections/Hero';
import PainPoints from '@/sections/PainPoints';
import FeaturesGrid from '@/sections/FeaturesGrid';

// 非首屏懒加载
const ReportDemo = lazy(() => import('@/sections/ReportDemo'));
const TestimonialsWall = lazy(() => import('@/sections/TestimonialsWall'));
// ProcessSteps removed - content merged into FeaturesGrid
const FAQAccordion = lazy(() => import('@/sections/FAQAccordion'));
const CTA = lazy(() => import('@/sections/CTA'));
const Pricing = lazy(() => import('@/sections/Pricing'));

// 基于视口懒加载的 Section
function ViewportSection({
  children,
  placeholder = <PageSkeleton />
}: {
  children: React.ReactNode;
  placeholder?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useInViewport(ref as React.RefObject<Element>, { rootMargin: '200px', triggerOnce: true });

  return (
    <div ref={ref}>
      {isVisible ? (
        <Suspense fallback={placeholder}>
          {children}
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
}

export default function Home() {
  const { config } = useSiteConfig();
  const features = config.features;

  // 从配置读取各模块开关（默认开启）
  const sectionConfig = useMemo(() => ({
    showPainPoints: config.homepage?.showPainPoints ?? false, // 默认关闭，内容已合并到FeaturesGrid
    showFeaturesGrid: config.homepage?.showFeaturesGrid ?? true,
    showReportDemo: config.homepage?.showReportDemo ?? true,
    showTestimonials: features?.enableHomepageTestimonials ?? true,
    // showProcessSteps removed - content merged into FeaturesGrid
    showPricing: features?.enableHomepagePricing ?? true,
    showFAQ: config.homepage?.showFAQ ?? true,
    showCTA: config.homepage?.showCTA ?? true,
  }), [config.homepage, features]);

  const { showPainPoints, showFeaturesGrid, showReportDemo, showTestimonials,
          showPricing, showFAQ, showCTA } = sectionConfig;

  // SEO 结构化数据（从常量导入）
  const structuredData = STRUCTURED_DATA;

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        {/* 基础 Meta */}
        <title>{SEO_DATA.title}</title>
        <meta name="description" content={SEO_DATA.description} />
        <meta name="keywords" content={SEO_DATA.keywords} />
        <meta name="author" content="EvalShare" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        
        {/* Canonical */}
        <link rel="canonical" href="https://www.evalshare.com/" />

        {/* Hreflang Tags */}
        <link rel="alternate" hrefLang="zh-CN" href="https://www.evalshare.com/" />
        <link rel="alternate" hrefLang="en-US" href="https://www.evalshare.com/en" />
        <link rel="alternate" hrefLang="x-default" href="https://www.evalshare.com/" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/" />
        <meta property="og:site_name" content="EvalShare" />
        <meta property="og:title" content={SEO_DATA.title} />
        <meta property="og:description" content={SEO_DATA.description} />
        <meta property="og:image" content={SEO_DATA.ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="zh_CN" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@evalshare" />
        <meta name="twitter:title" content={SEO_DATA.title} />
        <meta name="twitter:description" content={SEO_DATA.description} />
        <meta name="twitter:image" content={SEO_DATA.twitterImage} />
        
        {/* 移动优化 */}
        <meta name="theme-color" content="#FF6B35" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        
        {/* 安全 */}
        <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" />
        
        {/* 结构化数据 */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
        
        {/* 面包屑结构化数据 */}
        <script type="application/ld+json">
          {JSON.stringify(BREADCRUMB_DATA)}
        </script>
      </Helmet>

      <Navbar showLanguageSwitcher={true} />
      
      <main>
        {/* 首屏 Hero - 始终显示 */}
        <Hero />
        
        {/* 痛点共鸣 */}
        {showPainPoints && <PainPoints />}
        
        {/* 功能展示 */}
        {showFeaturesGrid && <FeaturesGrid />}



        {/* 报告演示 */}
        {showReportDemo && (
          <ViewportSection>
            <ReportDemo />
          </ViewportSection>
        )}
        
        {/* 评价墙 */}
        {showTestimonials && (
          <ViewportSection>
            <TestimonialsWall />
          </ViewportSection>
        )}
        
        {/* 定价 */}
        {showPricing && (
          <ViewportSection>
            <Pricing />
          </ViewportSection>
        )}
        
        {/* FAQ */}
        {showFAQ && (
          <ViewportSection>
            <FAQAccordion />
          </ViewportSection>
        )}
        
        {/* CTA */}
        {showCTA && (
          <ViewportSection>
            <CTA />
          </ViewportSection>
        )}
      </main>

      {/* 实时社会证明 */}
      <RealtimeSocialProof />

      <Footer />
    </div>
  );
}
