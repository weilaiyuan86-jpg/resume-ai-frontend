import { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Search, Eye, Check, Sparkles, Filter,
  Shield, Palette, FileCheck, ArrowRight,
  Zap, Users, Star, ChevronRight,
  Home, Briefcase, GraduationCap, TrendingUp,
  Layers, Target, Download, MousePointer,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

gsap.registerPlugin(ScrollTrigger);

// API Template type from backend
interface APITemplate {
  id: string;
  slug: string;
  name_zh: string;
  name_en: string;
  description_zh: string;
  description_en: string;
  thumbnail: string;
  preview_images: string[];
  template_url: string;
  category: string;
  tags: string[];
  ats_score: number;
  ats_notes: string;
  color_scheme: string;
  font_family: string;
  layout_type: string;
  download_count: number;
  use_count: number;
  status: 'active' | 'inactive';
  is_featured: boolean;
  is_premium: boolean;
  created_at: string;
}

// Industry filters
const industryFilters = [
  { id: 'all', name: '全部' },
  { id: 'tech', name: '技术岗' },
  { id: 'business', name: '商业岗' },
  { id: 'creative', name: '创意岗' },
  { id: 'simple', name: '通用' },
  { id: 'entry', name: '应届生' },
  { id: 'career-change', name: '转行者' },
];

// Style filters
const styleFilters = [
  { id: 'all', name: '全部风格' },
  { id: 'modern', name: '现代' },
  { id: 'classic', name: '经典' },
  { id: 'minimal', name: '极简' },
  { id: 'creative', name: '创意' },
  { id: 'elegant', name: '优雅' },
];

// Get ATS score color
const getATSColor = (score: number) => {
  if (score >= 95) return 'bg-green-500';
  if (score >= 90) return 'bg-blue-500';
  if (score >= 85) return 'bg-yellow-500';
  return 'bg-orange-500';
};

// Get ATS score text color
const getATSTextColor = (score: number) => {
  if (score >= 95) return 'text-green-600';
  if (score >= 90) return 'text-blue-600';
  if (score >= 85) return 'text-yellow-600';
  return 'text-orange-600';
};

// ====== Content Data for New Sections ======

// 为什么选择我们的模板
const whyChooseData = [
  {
    icon: Shield,
    title: 'ATS深度优化',
    description: '所有模板经过ATS系统严格测试，确保98%以上的通过率，让你的简历顺利到达HR手中',
    stat: '98%',
    statLabel: '平均ATS通过率',
  },
  {
    icon: Palette,
    title: '专业设计团队',
    description: '由资深HR和UI设计师联合打造，平衡美观与功能性，展现最佳职业形象',
    stat: '50+',
    statLabel: '专业设计师',
  },
  {
    icon: Layers,
    title: '多种风格覆盖',
    description: '现代、经典、极简、创意、优雅5大风格，适配技术、金融、营销等不同行业需求',
    stat: '80+',
    statLabel: '精美模板',
  },
];

// ATS兼容性列表
const atsSystems = [
  'Workday', 'Greenhouse', 'Lever', 'iCIMS', 'Taleo', 
  'SmartRecruiters', 'JazzHR', 'BambooHR', 'ADP', 'Jobvite'
];

// 避免格式问题
const avoidFormats = [
  { icon: '×', text: '不要使用表格布局，ATS难以解析' },
  { icon: '×', text: '避免使用图片展示关键信息' },
  { icon: '×', text: '不要使用复杂的分栏设计' },
  { icon: '×', text: '避免使用特殊字体和符号' },
  { icon: '×', text: '不要使用页眉页脚放置联系信息' },
];

// 模板使用指南步骤
const usageSteps = [
  {
    step: 1,
    title: '选择模板',
    description: '根据行业和职位选择最适合的模板风格',
    icon: MousePointer,
  },
  {
    step: 2,
    title: '填写信息',
    description: '按照提示填写个人信息、工作经历和技能',
    icon: FileCheck,
  },
  {
    step: 3,
    title: 'AI优化',
    description: '使用AI智能优化内容，提升ATS匹配度',
    icon: Zap,
  },
  {
    step: 4,
    title: '导出PDF',
    description: '下载PDF格式的简历，直接投递申请',
    icon: Download,
  },
];

// 5种模板风格
const styleIntroData = [
  {
    id: 'modern',
    name: '现代风格',
    description: '简洁明快的现代设计，强调技能和经验',
    suitable: '技术岗、产品经理、设计岗',
    features: ['清晰的版块划分', '技能可视化展示', '现代字体组合'],
  },
  {
    id: 'classic',
    name: '经典风格',
    description: '传统正式的设计风格，稳重专业',
    suitable: '金融、法律、咨询、高管职位',
    features: ['传统时间线布局', '强调工作经历', '保守配色方案'],
  },
  {
    id: 'minimal',
    name: '极简风格',
    description: '留白充足，突出重点，一目了然',
    suitable: '创意行业、初创公司、自由职业',
    features: ['大量留白', '精炼内容展示', '优雅排版'],
  },
  {
    id: 'creative',
    name: '创意风格',
    description: '独特的设计元素，展现个人特色',
    suitable: '设计师、市场营销、广告、媒体',
    features: ['个性化配色', '图标和图形元素', '创新布局'],
  },
  {
    id: 'elegant',
    name: '优雅风格',
    description: '精致考究，展现高端职业形象',
    suitable: '高管、咨询、奢侈品、教育',
    features: ['精致细节', '高级配色', '优雅字体'],
  },
];

// 6个行业的模板推荐
const industryRecommendations = [
  {
    industry: '技术岗',
    icon: Briefcase,
    description: '突出技术栈、项目经验和GitHub贡献',
    recommendedStyle: '现代、极简',
    keyPoints: ['技能矩阵展示', '项目成果量化', '开源贡献突出'],
  },
  {
    industry: '金融岗',
    icon: TrendingUp,
    description: '强调专业资质、分析能力和成就',
    recommendedStyle: '经典、优雅',
    keyPoints: ['CFA/CPA证书展示', '业绩数据量化', '风险控制经验'],
  },
  {
    industry: '营销岗',
    icon: Target,
    description: '展示创意能力、数据思维和营销成果',
    recommendedStyle: '创意、现代',
    keyPoints: ['ROI数据展示', '成功案例突出', '跨平台经验'],
  },
  {
    industry: '应届生',
    icon: GraduationCap,
    description: '突出教育背景、实习经历和潜力',
    recommendedStyle: '现代、极简',
    keyPoints: ['教育背景优先', '实习项目详细', '技能快速掌握'],
  },
  {
    industry: '转行者',
    icon: ArrowRight,
    description: '强调可迁移技能、学习能力和新领域准备',
    recommendedStyle: '功能型、现代',
    keyPoints: ['技能重组展示', '培训证书突出', '相关项目补充'],
  },
  {
    industry: '教育岗',
    icon: Users,
    description: '展示学术成就、教学经验和研究成果',
    recommendedStyle: '经典、优雅',
    keyPoints: ['学术发表列表', '教学评价展示', '研究项目详细'],
  },
];

// FAQ数据
const faqData = [
  {
    question: '这些简历模板是免费的吗？',
    answer: '是的，所有基础模板完全免费使用。你可以免费选择、编辑和下载PDF格式的简历。我们也提供高级功能如AI智能优化、深度ATS检测等增值服务。',
  },
  {
    question: '模板可以自定义修改吗？',
    answer: '当然可以！所有模板都支持自定义修改，包括字体、颜色、版块顺序等。你可以在编辑器中调整任何元素，打造独一无二的个人简历。',
  },
  {
    question: 'ATS分数是如何计算的？',
    answer: 'ATS分数基于多个维度计算：关键词匹配度（40%）、格式兼容性（30%）、内容完整性（20%）和可读性（10%）。我们的AI会分析你的简历并给出优化建议。',
  },
  {
    question: '这些模板适用于哪些国家/地区？',
    answer: '我们的模板主要针对美国求职市场优化，同时也适用于加拿大、英国、澳大利亚等英语国家。模板格式符合国际通用标准，ATS兼容性经过严格测试。',
  },
  {
    question: '没有工作经验可以使用吗？',
    answer: '当然可以！我们有专门针对应届生和零经验求职者的模板。这些模板会突出你的教育背景、项目经历、技能证书和潜力，帮助你获得面试机会。',
  },
  {
    question: '如何确保简历通过ATS筛选？',
    answer: '首先选择我们的ATS优化模板，然后使用内置的ATS检测工具检查。确保使用标准字体、避免表格和图片、包含职位描述中的关键词，并使用我们的AI优化功能提升匹配度。',
  },
];

// 用户评价
const testimonials = [
  {
    name: '张明',
    role: '软件工程师',
    company: 'Google',
    content: '使用了Modern Tech Pro模板，ATS分数从65提升到95，两周内收到了5个面试邀请！',
    rating: 5,
  },
  {
    name: 'Lisa Chen',
    role: '产品经理',
    company: 'Meta',
    content: '模板设计非常专业，AI优化功能帮我发现了很多之前忽略的关键词，强烈推荐！',
    rating: 5,
  },
  {
    name: '王浩',
    role: '金融分析师',
    company: 'Goldman Sachs',
    content: '经典风格模板很适合金融行业，格式规范，HR反馈说我的简历看起来很专业。',
    rating: 5,
  },
  {
    name: 'Emily Zhang',
    role: '应届毕业生',
    company: 'Amazon',
    content: '作为应届生，Entry Level模板帮我很好地展示了项目经历，成功拿到了大厂offer！',
    rating: 5,
  },
];

// Template preview component
const TemplatePreview = ({ template, atsScore }: { template: APITemplate; atsScore: number }) => {
  return (
    <div className="w-full h-full bg-white p-4 flex flex-col">
      {/* Resume Header */}
      <div className="border-b-2 border-gray-800 pb-3 mb-3">
        <div className="h-4 bg-gray-800 rounded w-1/3 mb-2"></div>
        <div className="flex gap-2">
          <div className="h-2 bg-gray-400 rounded w-20"></div>
          <div className="h-2 bg-gray-400 rounded w-20"></div>
          <div className="h-2 bg-gray-400 rounded w-20"></div>
        </div>
      </div>
      
      {/* Summary */}
      <div className="mb-3">
        <div className="h-2 bg-gray-800 rounded w-16 mb-2"></div>
        <div className="space-y-1">
          <div className="h-1.5 bg-gray-300 rounded w-full"></div>
          <div className="h-1.5 bg-gray-300 rounded w-4/5"></div>
        </div>
      </div>
      
      {/* Experience */}
      <div className="mb-3">
        <div className="h-2 bg-gray-800 rounded w-20 mb-2"></div>
        <div className="mb-2">
          <div className="flex justify-between mb-1">
            <div className="h-2 bg-gray-600 rounded w-24"></div>
            <div className="h-2 bg-gray-400 rounded w-16"></div>
          </div>
          <div className="h-1.5 bg-gray-300 rounded w-20 mb-1"></div>
          <div className="space-y-1">
            <div className="h-1 bg-gray-200 rounded w-full"></div>
            <div className="h-1 bg-gray-200 rounded w-11/12"></div>
          </div>
        </div>
      </div>
      
      {/* Skills */}
      <div>
        <div className="h-2 bg-gray-800 rounded w-14 mb-2"></div>
        <div className="flex flex-wrap gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-4 bg-gray-200 rounded-full w-14"></div>
          ))}
        </div>
      </div>
      
      {/* ATS Score Badge */}
      <div className="absolute top-2 right-2">
        <Badge className={`${getATSColor(atsScore)} text-white text-xs font-bold`}>
          ATS {atsScore}
        </Badge>
      </div>
      
      {/* New/Popular badges */}
      {(template.is_featured || template.is_premium) && (
        <div className="absolute top-2 left-2 flex gap-1">
          {template.is_featured && (
            <Badge className="bg-blue-500 text-white text-xs">推荐</Badge>
          )}
          {template.is_premium && (
            <Badge className="bg-orange-500 text-white text-xs">高级</Badge>
          )}
        </div>
      )}
    </div>
  );
};

// SEO 结构化数据
const getStructuredData = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: '免费简历模板下载 | ATS优化专业模板',
      description: '免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。提供现代、经典、极简、创意、优雅5种风格，助你轻松通过ATS筛选。',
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
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: '首页',
          item: 'https://evalshare.com',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '简历模板',
          item: 'https://evalshare.com/templates',
        },
      ],
    },
  ],
});

// Fetch templates from API
const fetchTemplates = async (): Promise<APITemplate[]> => {
  const response = await fetch('/api/content/templates?status=active&limit=100');
  if (!response.ok) {
    throw new Error('Failed to fetch templates');
  }
  const data = await response.json();
  return data.templates || [];
};

export default function TemplatesPage() {
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<APITemplate | null>(null);
  const [usedTemplates, setUsedTemplates] = useState<string[]>([]);
  const navigate = useNavigate();
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const whyChooseRef = useRef<HTMLDivElement>(null);
  const atsRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const stylesRef = useRef<HTMLDivElement>(null);
  const industryRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const testimonialRef = useRef<HTMLDivElement>(null);

  // Fetch templates from API
  const { data: templates = [], isLoading, error } = useQuery({
    queryKey: ['templates'],
    queryFn: fetchTemplates,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Show error toast if API fails
  useEffect(() => {
    if (error) {
      toast.error('加载模板失败，请稍后重试');
    }
  }, [error]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header animation
      gsap.fromTo(
        headerRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Template grid animation
      gsap.fromTo(
        gridRef.current?.querySelectorAll('.template-card') || [],
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Why Choose section animation
      gsap.fromTo(
        whyChooseRef.current?.querySelectorAll('.why-choose-card') || [],
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: whyChooseRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // ATS section animation
      gsap.fromTo(
        atsRef.current?.querySelectorAll('.ats-item') || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: atsRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Guide section animation
      gsap.fromTo(
        guideRef.current?.querySelectorAll('.guide-step') || [],
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.15,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: guideRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Styles section animation
      gsap.fromTo(
        stylesRef.current?.querySelectorAll('.style-card') || [],
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: stylesRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Industry section animation
      gsap.fromTo(
        industryRef.current?.querySelectorAll('.industry-card') || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: industryRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // FAQ section animation
      gsap.fromTo(
        faqRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: faqRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Testimonials section animation
      gsap.fromTo(
        testimonialRef.current?.querySelectorAll('.testimonial-card') || [],
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: testimonialRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    return () => ctx.revert();
  }, [templates]);

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const matchesIndustry = selectedIndustry === 'all' || template.category === selectedIndustry;
    const matchesSearch = 
      template.name_zh.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description_zh.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description_en.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesSearch;
  });

  const handleUseTemplate = (templateId: string) => {
    setUsedTemplates((prev) => [...prev, templateId]);
    navigate(`/resume-editor?template=${templateId}`);
  };

  const handleDownloadTemplate = async (template: APITemplate) => {
    if (!template.template_url) {
      toast.error('该模板暂无文件可下载');
      return;
    }
    // Increment download count
    try {
      await fetch(`/api/content/templates/${template.slug}`, { method: 'GET' });
    } catch {
      // Silent fail for analytics
    }
    // Open download
    window.open(template.template_url, '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Helmet */}
      <Helmet>
        <title>免费简历模板下载 | ATS优化专业模板 - EvalShare</title>
        <meta 
          name="description" 
          content="免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。提供现代、经典、极简、创意、优雅5种风格，助你轻松通过ATS筛选，获得理想工作机会。" 
        />
        <meta name="keywords" content="简历模板, ATS优化, 免费下载, 专业简历, 求职模板, 英文简历, 技术简历, 金融简历" />
        
        {/* Open Graph */}
        <meta property="og:title" content="免费简历模板下载 | ATS优化专业模板 - EvalShare" />
        <meta property="og:description" content="免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。助你轻松通过ATS筛选。" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://evalshare.com/templates" />
        <meta property="og:image" content="https://evalshare.com/og-templates.jpg" />
        <meta property="og:site_name" content="EvalShare" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="免费简历模板下载 | ATS优化专业模板 - EvalShare" />
        <meta name="twitter:description" content="免费下载ATS优化的专业简历模板，涵盖技术、金融、营销等多个行业。" />
        <meta name="twitter:image" content="https://evalshare.com/og-templates.jpg" />
        
        {/* Canonical */}
        <link rel="canonical" href="https://evalshare.com/templates" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(getStructuredData())}
        </script>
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
                  首页
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>简历模板</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Header Section */}
        <div ref={headerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            专业简历模板库
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            {isLoading ? '正在加载模板...' : `${templates.length}+ 套ATS友好模板，专为美国求职市场设计。涵盖技术、金融、营销、教育等多个行业。`}
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-xl mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="搜索模板..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 bg-card border-input"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Filters Section */}
        <div className="border-y border-border bg-card/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {/* Industry Filters */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-muted-foreground mr-2" />
              {industryFilters.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setSelectedIndustry(filter.id)}
                  disabled={isLoading}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    selectedIndustry === filter.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {filter.name}
                </button>
              ))}
            </div>
            
            {/* Style Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground mr-2">风格:</span>
              {styleFilters.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setSelectedStyle(filter.id)}
                  disabled={isLoading}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all duration-200 ${
                    selectedStyle === filter.id
                      ? 'bg-primary/10 text-primary border border-primary'
                      : 'text-muted-foreground hover:bg-muted'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {filter.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-muted-foreground">
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                加载中...
              </span>
            ) : (
              <>
                找到 <span className="font-semibold text-foreground">{filteredTemplates.length}</span> 个模板
              </>
            )}
          </p>
        </div>

        {/* Templates Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="简历模板列表">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : (
            <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTemplates.map((template) => (
                <article
                  key={template.id}
                  className="template-card bg-card rounded-xl border shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Preview Area */}
                  <div 
                    className="relative h-72 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden cursor-pointer"
                    onClick={() => setPreviewTemplate(template)}
                  >
                    {template.thumbnail ? (
                      <img 
                        src={template.thumbnail} 
                        alt={template.name_zh}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-4">
                        <TemplatePreview template={template} atsScore={template.ats_score} />
                      </div>
                    )}
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        variant="secondary"
                        className="gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        预览
                      </Button>
                    </div>
                  </div>

                  {/* Info Section */}
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground mb-1">{template.name_zh}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {template.description_zh}
                    </p>
                    
                    {/* ATS Score Bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">ATS</span>
                        <span className={`text-xs font-semibold ${getATSTextColor(template.ats_score)}`}>
                          {template.ats_score}
                        </span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getATSColor(template.ats_score)} transition-all duration-500`}
                          style={{ width: `${template.ats_score}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {(template.tags || []).slice(0, 3).map((tag) => (
                        <span 
                          key={tag} 
                          className="text-xs px-2 py-0.5 bg-muted text-muted-foreground rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    {/* Industry Badge & Actions */}
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {industryFilters.find(i => i.id === template.category)?.name || '技术岗'}
                      </Badge>
                      
                      <div className="flex gap-2">
                        {template.template_url && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadTemplate(template)}
                            className="gap-1"
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          onClick={() => handleUseTemplate(template.id)}
                          disabled={usedTemplates.includes(template.id)}
                          className={`gap-1 ${
                            usedTemplates.includes(template.id)
                              ? 'bg-green-500 hover:bg-green-500'
                              : 'bg-primary hover:bg-primary/90'
                          }`}
                        >
                          {usedTemplates.includes(template.id) ? (
                            <>
                              <Check className="w-3 h-3" />
                              已使用
                            </>
                          ) : (
                            '使用'
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          
          {/* Empty State */}
          {!isLoading && filteredTemplates.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">未找到模板</h3>
              <p className="text-muted-foreground">尝试调整筛选条件或搜索关键词</p>
            </div>
          )}
        </section>

        {/* Stats Section */}
        <section className="border-t border-border mt-16" aria-label="统计数据">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <p className="text-3xl md:text-4xl font-bold text-primary">98%</p>
                <p className="text-sm text-muted-foreground mt-1">平均 ATS 通过率</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-primary">{isLoading ? '...' : templates.length + '+'}</p>
                <p className="text-sm text-muted-foreground mt-1">专业模板</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-primary">6</p>
                <p className="text-sm text-muted-foreground mt-1">行业覆盖</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-primary">24/7</p>
                <p className="text-sm text-muted-foreground mt-1">AI 优化支持</p>
              </div>
            </div>
          </div>
        </section>

        {/* ====== 新内容模块 ====== */}

        {/* 1. 为什么选择我们的模板 */}
        <section ref={whyChooseRef} className="border-t border-border bg-gradient-to-b from-background to-muted/20" aria-labelledby="why-choose-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 id="why-choose-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                为什么选择我们的模板
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                专业团队打造的ATS优化简历模板，帮助你轻松通过筛选，获得更多面试机会
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {whyChooseData.map((item, index) => (
                <div key={index} className="why-choose-card bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-primary">{item.stat}</span>
                        <span className="text-sm text-muted-foreground">{item.statLabel}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. ATS兼容性展示 */}
        <section ref={atsRef} className="border-t border-border" aria-labelledby="ats-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 id="ats-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  ATS系统全兼容
                </h2>
                <p className="text-muted-foreground mb-6">
                  我们的模板经过主流ATS系统测试，确保你的简历能够正确解析，不会因为格式问题被系统拒绝。
                </p>
                <ul className="space-y-3">
                  {avoidFormats.map((item, index) => (
                    <li key={index} className="ats-item flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center text-xs font-bold">
                        {item.icon}
                      </span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-card rounded-xl border p-6">
                <h3 className="font-semibold text-foreground mb-4 text-center">已测试兼容的ATS系统</h3>
                <div className="grid grid-cols-3 gap-3">
                  {atsSystems.map((system) => (
                    <div 
                      key={system} 
                      className="ats-item bg-muted rounded-lg py-2 px-3 text-center text-sm font-medium text-foreground"
                    >
                      {system}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground text-center mt-4">
                  以及更多企业自研ATS系统
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 模板使用指南 */}
        <section ref={guideRef} className="border-t border-border bg-muted/30" aria-labelledby="guide-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 id="guide-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                简单4步，打造专业简历
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                无需设计经验，跟随我们的引导，几分钟内就能创建一份ATS友好的专业简历
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {usageSteps.map((step) => (
                <div key={step.step} className="guide-step relative">
                  <div className="bg-card rounded-xl p-6 border text-center h-full">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <step.icon className="w-7 h-7 text-primary" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mx-auto mb-3 -mt-10 border-4 border-background">
                      {step.step}
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                  {step.step < 4 && (
                    <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                      <ChevronRight className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. 5种模板风格介绍 */}
        <section ref={stylesRef} className="border-t border-border" aria-labelledby="styles-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 id="styles-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                5种专业风格，适配不同行业
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                根据你的目标行业和职位级别，选择最适合的简历风格
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {styleIntroData.map((style) => (
                <div 
                  key={style.id} 
                  className={`style-card bg-card rounded-xl p-6 border hover:shadow-md transition-shadow cursor-pointer ${
                    selectedStyle === style.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedStyle(style.id)}
                >
                  <h3 className="font-semibold text-foreground mb-2">{style.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{style.description}</p>
                  <div className="mb-4">
                    <span className="text-xs text-muted-foreground">适合：</span>
                    <span className="text-sm text-foreground">{style.suitable}</span>
                  </div>
                  <ul className="space-y-1">
                    {style.features.map((feature, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                        <Sparkles className="w-3 h-3 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. 行业模板推荐 */}
        <section ref={industryRef} className="border-t border-border bg-muted/30" aria-labelledby="industry-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 id="industry-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                按行业选择模板
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                不同行业有不同的简历偏好，选择针对性优化的模板
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {industryRecommendations.map((item) => (
                <div key={item.industry} className="industry-card bg-card rounded-xl p-6 border hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">{item.industry}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                  <div className="mb-4">
                    <span className="text-xs text-muted-foreground">推荐风格：</span>
                    <span className="text-sm text-primary">{item.recommendedStyle}</span>
                  </div>
                  <ul className="space-y-1">
                    {item.keyPoints.map((point, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-3 h-3 text-green-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FAQ */}
        <section ref={faqRef} className="border-t border-border" aria-labelledby="faq-title">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h2 id="faq-title" className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
              常见问题
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {faqData.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent>
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* 7. 用户评价 */}
        <section ref={testimonialRef} className="border-t border-border bg-muted/30" aria-labelledby="testimonials-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h2 id="testimonials-title" className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
              用户好评
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonials.map((testimonial, index) => (
                <div 
                  key={index} 
                  className="testimonial-card bg-card rounded-xl p-6 border"
                >
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{testimonial.content}</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {testimonial.name[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role} · {testimonial.company}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              准备好创建你的专业简历了吗？
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              选择一个模板开始，几分钟内就能拥有一份ATS友好的专业简历
            </p>
            <Button 
              size="lg" 
              className="gap-2"
              onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Zap className="w-5 h-5" />
              浏览全部模板
            </Button>
          </div>
        </section>
      </main>

      <Footer />

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name_zh}</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-6">
              {/* Preview Image */}
              <div className="aspect-[3/4] max-h-[500px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden">
                {previewTemplate.thumbnail ? (
                  <img 
                    src={previewTemplate.thumbnail} 
                    alt={previewTemplate.name_zh}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full p-8">
                    <TemplatePreview template={previewTemplate} atsScore={previewTemplate.ats_score} />
                  </div>
                )}
              </div>
              
              {/* Template Info */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-1">模板介绍</h4>
                  <p className="text-sm text-muted-foreground">{previewTemplate.description_zh}</p>
                </div>
                
                <div className="flex flex-wrap gap-4">
                  <div>
                    <span className="text-xs text-muted-foreground">ATS评分</span>
                    <p className={`font-semibold ${getATSTextColor(previewTemplate.ats_score)}`}>
                      {previewTemplate.ats_score}/100
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">分类</span>
                    <p className="font-semibold">{previewTemplate.category}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">配色</span>
                    <p className="font-semibold">{previewTemplate.color_scheme || '默认'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">布局</span>
                    <p className="font-semibold">{previewTemplate.layout_type || '单栏'}</p>
                  </div>
                </div>

                {previewTemplate.ats_notes && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="font-medium text-amber-800 mb-1">ATS优化建议</h4>
                    <p className="text-sm text-amber-700">{previewTemplate.ats_notes}</p>
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  {previewTemplate.template_url && (
                    <Button 
                      variant="outline" 
                      className="gap-2"
                      onClick={() => handleDownloadTemplate(previewTemplate)}
                    >
                      <Download className="w-4 h-4" />
                      下载模板
                    </Button>
                  )}
                  <Button 
                    className="gap-2 flex-1"
                    onClick={() => {
                      handleUseTemplate(previewTemplate.id);
                      setPreviewTemplate(null);
                    }}
                  >
                    <Zap className="w-4 h-4" />
                    使用此模板
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
