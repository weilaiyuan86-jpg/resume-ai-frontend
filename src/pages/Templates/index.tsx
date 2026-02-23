import { useState, useRef, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useTemplateFilters } from './hooks/useTemplateFilters';
import { useTemplateAnimations } from './hooks/useTemplateAnimations';
import type { Template } from './types/template';

// Components
import {
  TemplateCard,
  FilterBar,
  TemplatePreviewDialog,
  EmptyState,
  WhyChooseSection,
  ATSSection,
  GuideSection,
  StyleGuideSection,
  IndustrySection,
  FAQSection,
  TestimonialsSection,
  CTASection,
  StatsSection,
} from './components';

// Data
import {
  templatesData,
  industryFilters,
  styleFilters,
  atsSystems,
  avoidFormats,
  whyChooseData,
  usageSteps,
  styleIntroData,
  industryRecommendations,
  faqData,
  testimonials,
} from './data';

// SEO 结构化数据
function generateStructuredData(isEnglish: boolean) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: isEnglish
          ? 'Free Resume Templates | ATS-Optimized Professional Templates'
          : '免费简历模板下载 | ATS优化专业模板',
        description: isEnglish
          ? 'Download free ATS-optimized professional resume templates covering tech, finance, marketing, and more. 5 styles: Modern, Classic, Minimal, Creative, Elegant.'
          : '免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。提供现代、经典、极简、创意、优雅5种风格。',
        url: 'https://evalshare.com/templates',
        provider: {
          '@type': 'Organization',
          name: 'EvalShare',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqData.map((faq) => ({
          '@type': 'Question',
          name: isEnglish ? faq.questionEn : faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: isEnglish ? faq.answerEn : faq.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: isEnglish ? 'Home' : '首页',
            item: 'https://evalshare.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: isEnglish ? 'Resume Templates' : '简历模板',
            item: 'https://evalshare.com/templates',
          },
        ],
      },
    ],
  };
}

export default function TemplatesPage() {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';

  // Refs for animations
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const whyChooseRef = useRef<HTMLDivElement>(null);
  const atsRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const stylesRef = useRef<HTMLDivElement>(null);
  const industryRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const testimonialRef = useRef<HTMLDivElement>(null);

  // Template filters
  const { filters, setIndustry, setStyle, setQuery, resetFilters, filteredTemplates, resultCount } =
    useTemplateFilters({
      templates: templatesData,
    });

  // Preview state
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [usedTemplates, setUsedTemplates] = useState<string[]>([]);

  // Animations
  useTemplateAnimations({
    headerRef,
    gridRef,
    whyChooseRef,
    atsRef,
    guideRef,
    stylesRef,
    industryRef,
    faqRef,
    testimonialRef,
  });

  // Handle template usage
  const handleUseTemplate = useCallback(
    (templateId: string) => {
      setUsedTemplates((prev) => [...prev, templateId]);
      // Close preview dialog if open
      setPreviewTemplate(null);
      // Navigate to resume editor with template
      window.location.href = `/resume-editor?template=${templateId}`;
    },
    []
  );

  // Scroll to top
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Memoized structured data
  const structuredData = useMemo(() => generateStructuredData(isEnglish), [isEnglish]);

  // Check if any filters are active
  const hasActiveFilters =
    filters.industry !== 'all' || filters.style !== 'all' || filters.query !== '';

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Helmet */}
      <Helmet>
        <title>
          {isEnglish
            ? 'Free Resume Templates | ATS-Optimized Professional Templates - EvalShare'
            : '免费简历模板下载 | ATS优化专业模板 - EvalShare'}
        </title>
        <meta
          name="description"
          content={
            isEnglish
              ? 'Download free ATS-optimized professional resume templates. 5 styles for tech, finance, marketing. Boost your interview chances.'
              : '免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。提供现代、经典、极简、创意、优雅5种风格，助你轻松通过ATS筛选。'
          }
        />
        <meta
          name="keywords"
          content="简历模板, ATS优化, 免费下载, 专业简历, 求职模板, 英文简历, 技术简历, resume templates, ATS optimized"
        />

        {/* Open Graph */}
        <meta
          property="og:title"
          content={
            isEnglish
              ? 'Free Resume Templates | ATS-Optimized - EvalShare'
              : '免费简历模板下载 | ATS优化 - EvalShare'
          }
        />
        <meta
          property="og:description"
          content={
            isEnglish
              ? 'Download free ATS-optimized resume templates for US job market'
              : '免费下载ATS优化的专业简历模板，专为美国求职市场设计'
          }
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://evalshare.com/templates" />
        <meta property="og:image" content="https://evalshare.com/og-templates.jpg" />
        <meta property="og:site_name" content="EvalShare" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content={
            isEnglish
              ? 'Free Resume Templates | ATS-Optimized - EvalShare'
              : '免费简历模板下载 | ATS优化 - EvalShare'
          }
        />
        <meta
          name="twitter:description"
          content={
            isEnglish
              ? 'Download free ATS-optimized resume templates'
              : '免费下载ATS优化的专业简历模板'
          }
        />
        <meta name="twitter:image" content="https://evalshare.com/og-templates.jpg" />

        {/* Canonical */}
        <link rel="canonical" href="https://evalshare.com/templates" />

        {/* Structured Data */}
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Navbar />

      <main className="pt-24 pb-16">
        {/* Breadcrumb Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="flex items-center gap-1">
                  <Home className="w-4 h-4" />
                  {isEnglish ? 'Home' : '首页'}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {isEnglish ? 'Resume Templates' : '简历模板'}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Header Section */}
        <div ref={headerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            {isEnglish ? 'Professional Resume Templates' : '专业简历模板库'}
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            {isEnglish
              ? '20+ ATS-friendly templates for the US job market. Covering tech, finance, marketing, education, and more.'
              : '20+ 套ATS友好模板，专为美国求职市场设计。涵盖技术、金融、营销、教育等多个行业。'}
          </p>
        </div>

        {/* Filters Section */}
        <FilterBar
          industryFilters={industryFilters}
          styleFilters={styleFilters}
          selectedIndustry={filters.industry}
          selectedStyle={filters.style}
          searchQuery={filters.query}
          isEnglish={isEnglish}
          onIndustryChange={setIndustry}
          onStyleChange={setStyle}
          onSearchChange={setQuery}
          onReset={resetFilters}
          showReset={hasActiveFilters}
        />

        {/* Results Count */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-muted-foreground">
            {isEnglish ? 'Found ' : '找到 '}
            <span className="font-semibold text-foreground">{resultCount}</span>
            {isEnglish ? ' templates' : ' 个模板'}
          </p>
        </div>

        {/* Templates Grid */}
        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          aria-label={isEnglish ? 'Resume template list' : '简历模板列表'}
        >
          {filteredTemplates.length > 0 ? (
            <div
              ref={gridRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isUsed={usedTemplates.includes(template.id)}
                  industryFilters={industryFilters}
                  isEnglish={isEnglish}
                  onPreview={setPreviewTemplate}
                  onUse={handleUseTemplate}
                />
              ))}
            </div>
          ) : (
            <EmptyState isEnglish={isEnglish} onReset={resetFilters} />
          )}
        </section>

        {/* Stats Section */}
        <StatsSection isEnglish={isEnglish} />

        {/* Why Choose Section */}
        <div ref={whyChooseRef}>
          <WhyChooseSection data={whyChooseData} isEnglish={isEnglish} />
        </div>

        {/* ATS Section */}
        <div ref={atsRef}>
          <ATSSection
            atsSystems={atsSystems}
            avoidFormats={avoidFormats}
            isEnglish={isEnglish}
          />
        </div>

        {/* Guide Section */}
        <div ref={guideRef}>
          <GuideSection steps={usageSteps} isEnglish={isEnglish} />
        </div>

        {/* Style Guide Section */}
        <div ref={stylesRef}>
          <StyleGuideSection styles={styleIntroData} isEnglish={isEnglish} />
        </div>

        {/* Industry Section */}
        <div ref={industryRef}>
          <IndustrySection recommendations={industryRecommendations} isEnglish={isEnglish} />
        </div>

        {/* FAQ Section */}
        <div ref={faqRef}>
          <FAQSection faqs={faqData} isEnglish={isEnglish} />
        </div>

        {/* Testimonials Section */}
        <div ref={testimonialRef}>
          <TestimonialsSection testimonials={testimonials} isEnglish={isEnglish} />
        </div>

        {/* CTA Section */}
        <CTASection isEnglish={isEnglish} onBrowseAll={scrollToTop} />
      </main>

      {/* Preview Dialog */}
      <TemplatePreviewDialog
        template={previewTemplate}
        isUsed={previewTemplate ? usedTemplates.includes(previewTemplate.id) : false}
        industryFilters={industryFilters}
        isEnglish={isEnglish}
        onClose={() => setPreviewTemplate(null)}
        onUse={handleUseTemplate}
      />

      <Footer />
    </div>
  );
}
