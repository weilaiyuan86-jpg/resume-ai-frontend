/**
 * EvalShare 应用根组件
 * EvalShare Root Application Component
 */

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
// 使用原生 DOM 操作更新 meta 标签
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PageLoading } from '@/components/ui/loading';
import AIChatbot from '@/components/AIChatbot';
import { AnalyticsProvider } from '@/components/AnalyticsProvider';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { OnboardingTour } from '@/components/OnboardingTour';
import { SiteConfigProvider } from '@/contexts/SiteConfigContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { useAuth } from '@/contexts/auth-core';
import { useSiteConfig } from '@/hooks/useSiteConfig';

// 首页直接加载（避免白屏）
import Home from '@/pages/Home';
import HomeEn from '@/pages/HomeEn';

// 其他页面懒加载（按功能分组）
// 核心功能（中文）
const ATSChecker = lazy(() => import('@/pages/ATSChecker'));
const ResumeEditor = lazy(() => import('@/pages/ResumeEditor'));
const JobTracker = lazy(() => import('@/pages/JobTracker'));
const JobGoalPlanner = lazy(() => import('@/pages/JobGoalPlanner'));

// 核心功能（英文）
const ATSCheckerEn = lazy(() => import('@/pages/ATSCheckerEn'));
const ATSCheckerRole = lazy(() => import('@/pages/ATSCheckerRole'));
const ResumeEditorEn = lazy(() => import('@/pages/ResumeEditorEn'));
const JobTrackerEn = lazy(() => import('@/pages/JobTrackerEn'));
const JobGoalPlannerEn = lazy(() => import('@/pages/JobGoalPlannerEn'));

// AI 工具
const AIInterview = lazy(() => import('@/pages/AIInterview'));
const AIInterviewEn = lazy(() => import('@/pages/AIInterviewEn'));
const InterviewHistory = lazy(() => import('@/pages/InterviewHistory'));
const InterviewHistoryEn = lazy(() => import('@/pages/InterviewHistoryEn'));
const CoverLetter = lazy(() => import('@/pages/CoverLetter'));
const CoverLetterEn = lazy(() => import('@/pages/CoverLetterEn'));
const JobDescription = lazy(() => import('@/pages/JobDescription'));
const JobDescriptionEn = lazy(() => import('@/pages/JobDescriptionEn'));
const ColdEmail = lazy(() => import('@/pages/ColdEmail'));
const ColdEmailEn = lazy(() => import('@/pages/ColdEmailEn'));

// 内容页面
const Blog = lazy(() => import('@/pages/Blog'));
const BlogEn = lazy(() => import('@/pages/BlogEn'));
const BlogPostDetail = lazy(() => import('@/pages/BlogPostDetail'));
const BlogPostDetailEn = lazy(() => import('@/pages/BlogPostDetailEn'));
const TemplatesPage = lazy(() => import('@/pages/Templates'));
const TemplatesEnPage = lazy(() => import('@/pages/TemplatesEn'));

// 亚马逊联盟产品页面
const AmazonInterviewWebcam = lazy(() => import('@/pages/AmazonInterviewWebcam'));
const AmazonJobGifts = lazy(() => import('@/pages/AmazonJobGifts'));

// 用户认证
const Login = lazy(() => import('@/pages/Login'));
const LoginEn = lazy(() => import('@/pages/LoginEn'));
const AdminLogin = lazy(() => import('@/pages/AdminLogin'));
const Register = lazy(() => import('@/pages/Register'));
const RegisterEn = lazy(() => import('@/pages/RegisterEn'));
const Profile = lazy(() => import('@/pages/Profile'));
const ProfileEn = lazy(() => import('@/pages/ProfileEn'));
const Admin = lazy(() => import('@/pages/AdminNew'));
const AIAdmin = lazy(() => import('@/pages/AIAdmin'));
const KeywordSettings = lazy(() => import('@/pages/admin/KeywordSettings'));
const OrderManagement = lazy(() => import('@/pages/admin/OrderManagement'));
const ContentQualityManagement = lazy(() => import('@/pages/admin/ContentQualityManagement'));
const SubscriptionsPage = lazy(() => import('@/pages/admin/SubscriptionsPage'));
const CouponsPage = lazy(() => import('@/pages/admin/CouponsPage'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ForgotPasswordEn = lazy(() => import('@/pages/ForgotPasswordEn'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const ResetPasswordEn = lazy(() => import('@/pages/ResetPasswordEn'));
const PaymentSuccess = lazy(() => import('@/pages/PaymentSuccess'));
const PaymentSuccessEn = lazy(() => import('@/pages/PaymentSuccessEn'));
const PaymentFailed = lazy(() => import('@/pages/PaymentFailed'));
const PaymentFailedEn = lazy(() => import('@/pages/PaymentFailedEn'));

// 静态页面（中文）
const About = lazy(() => import('@/pages/About'));
const Help = lazy(() => import('@/pages/Help'));
const Contact = lazy(() => import('@/pages/Contact'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Cookies = lazy(() => import('@/pages/Cookies'));
const InterviewPrep = lazy(() => import('@/pages/InterviewPrep'));
const InterviewPrepEn = lazy(() => import('@/pages/InterviewPrepEn'));
const SalaryGuide = lazy(() => import('@/pages/SalaryGuide'));
const SalaryGuideEn = lazy(() => import('@/pages/SalaryGuideEn'));
const VisaInfo = lazy(() => import('@/pages/VisaInfo'));
const VisaInfoEn = lazy(() => import('@/pages/VisaInfoEn'));
const Careers = lazy(() => import('@/pages/Careers'));
const Partners = lazy(() => import('@/pages/Partners'));
const RefundPolicy = lazy(() => import('@/pages/RefundPolicy'));
const GiftCardPayment = lazy(() => import('@/pages/GiftCardPayment'));
const Pricing = lazy(() => import('@/pages/Pricing'));
const Changelog = lazy(() => import('@/pages/Changelog'));

// 静态页面（英文）
const AboutEn = lazy(() => import('@/pages/AboutEn'));
const HelpEn = lazy(() => import('@/pages/HelpEn'));
const ContactEn = lazy(() => import('@/pages/ContactEn'));
const CareersEn = lazy(() => import('@/pages/CareersEn'));
const PartnersEn = lazy(() => import('@/pages/PartnersEn'));
const RefundPolicyEn = lazy(() => import('@/pages/RefundPolicyEn'));
const PrivacyEn = lazy(() => import('@/pages/PrivacyEn'));
const TermsEn = lazy(() => import('@/pages/TermsEn'));
const CookiesEn = lazy(() => import('@/pages/CookiesEn'));
const GiftCardPaymentEn = lazy(() => import('@/pages/GiftCardPaymentEn'));
const PricingEn = lazy(() => import('@/pages/PricingEn'));
const ResourcesChecklistEn = lazy(() => import('@/pages/ResourcesChecklistEn'));
const ResourcesTechKeywordsEn = lazy(() => import('@/pages/ResourcesTechKeywordsEn'));

// ============ SEO 配置 ============

interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
}

const defaultSeo: SeoConfig = {
  title: 'EvalShare - AI 简历评估诊断平台',
  description: 'EvalShare 专注帮助中国留学生和求职者优化赴美求职简历，提供 ATS 检测、简历编辑和求职工具。',
  keywords: 'EvalShare, 简历评估，求职工具',
};

const seoRoutes: Record<string, SeoConfig> = {
  '/': {
    title: 'AI 简历评估与求职工具平台 | EvalShare',
    description: 'EvalShare 提供 ATS 简历评估、简历编辑、求职路线图等工具，帮助中国留学生和求职者快速发现简历问题、优化求职策略，提升面试率。',
    keywords: 'AI 简历评估，ATS 检测，简历优化，求职工具',
  },
  '/ats-checker': {
    title: 'ATS 简历检测与评分报告 | EvalShare',
    description: '上传英文简历，EvalShare ATS 检测引擎从结构、关键词、匹配度等维度打分，提前发现简历被机器筛掉的原因。',
    keywords: 'ATS 检测，简历评分，关键词匹配，求职筛选',
  },
  '/resume-editor': {
    title: '在线简历编辑器与专业模板 | EvalShare',
    description: '使用专业英文简历模板与在线编辑器，结合数据化要点提示，快速写出符合美企招聘标准的简历。',
    keywords: '简历编辑器，英文简历模板，简历优化',
  },
  '/job-goal-planner': {
    title: '求职路线图与职业规划工具 | EvalShare',
    description: '根据目标岗位与时间线拆解求职任务，生成可执行的求职路线图，帮助你系统推进求职进度。',
    keywords: '求职路线图，职业规划，求职计划',
  },
  '/job-tracker': {
    title: '投递追踪与面试进度管理 | EvalShare',
    description: '记录和跟踪每一份投递的公司、职位、状态与面试反馈，避免错过重要机会。',
    keywords: '投递追踪，面试管理，求职管理',
  },
  '/templates': {
    title: '英文简历模板与行业示例 | EvalShare',
    description: '精选适配美国招聘市场的英文简历模板与不同行业示例，帮助你快速搭建专业简历框架。',
    keywords: '简历模板，英文简历，行业简历示例',
  },
  '/blog': {
    title: '留学生求职与简历技巧博客 | EvalShare',
    description: '汇总留学生求职经验、简历优化案例、面试技巧与签证信息，系统提升求职竞争力。',
    keywords: '求职技巧博客，简历优化案例，面试经验，签证信息',
  },
  '/en/blog': {
    title: 'Job Search & Resume Tips Blog | EvalShare',
    description:
      'Articles on US job search strategies, resume optimization, interview tips and visa information tailored for international students and professionals.',
    keywords: 'job search blog, resume tips, interview advice, visa information',
  },
  '/en/resources/checklist': {
    title: 'Pre-Submission Resume Checklist | EvalShare',
    description:
      'A concise checklist to review before submitting your resume so it is ATS-friendly and aligned with US hiring expectations.',
    keywords: 'resume checklist, ATS checklist, US resume review',
  },
  '/en/resources/tech-keywords': {
    title: 'Top Keywords for Tech Resumes | EvalShare',
    description:
      'High-signal keywords for software, data, and product roles so your resume speaks the language of US hiring managers and ATS systems.',
    keywords: 'tech resume keywords, software engineer resume, ATS keywords',
  },
  // 亚马逊联盟产品页面 SEO
  '/amazon/interview-webcam': {
    title: 'Best Interview Webcam 2026: Top 6 Professional Webcams Reviewed | EvalShare',
    description:
      'Find the best webcam for job interviews in 2026. Expert reviews of Logitech Brio, Razer Kiyo Pro, Elgato Facecam & more. Make the perfect first impression in your video interviews.',
    keywords: 'best interview webcam 2026, professional webcam for interviews, zoom interview camera, remote work webcam, HD webcam for job interviews',
  },
  '/amazon/professional-gifts-new-job': {
    title: 'Professional Gifts for New Job: 25 Best Ideas 2026 | EvalShare',
    description:
      'Find the perfect professional gift for new job celebrations. From Rocketbook smart notebooks to Ember mugs, discover thoughtful presents that make a lasting impression.',
    keywords: 'professional gifts for new job, new job gift ideas, congratulations on new job gifts, career change gifts, first day at work gifts',
  },
  '/login': {
    title: '登录 EvalShare 账户',
    description: '登录 EvalShare，继续使用 ATS 检测、简历编辑、求职路线图和投递追踪等工具。',
    keywords: 'EvalShare 登录，账户登录',
  },
  '/en/login': {
    title: 'Sign in to EvalShare',
    description:
      'Sign in to EvalShare to keep using ATS checks, resume editor, job tracker and more career tools.',
    keywords: 'EvalShare login, account sign in',
  },
  '/register': {
    title: '注册 EvalShare 免费账户',
    description: '注册 EvalShare 免费账户，保存简历、查看 ATS 报告，并解锁更多求职工具。',
    keywords: 'EvalShare 注册，免费账户，求职工具',
  },
  '/en/register': {
    title: 'Create Your Free EvalShare Account',
    description:
      'Sign up for a free EvalShare account to save resumes, view ATS reports and unlock more job search tools.',
    keywords: 'EvalShare sign up, free account, job tools',
  },
  '/about': {
    title: '关于 EvalShare',
    description: '了解 EvalShare 团队与产品背景，为什么我们专注为中国留学生和求职者提供简历与求职工具。',
    keywords: '关于 EvalShare, 团队介绍，产品愿景',
  },
  '/help': {
    title: '帮助中心 | EvalShare',
    description: '浏览 EvalShare 的帮助中心，快速查找关于账户、支付、ATS 检测、隐私与数据安全等常见问题的解答。',
    keywords: '帮助中心，常见问题，客服支持，退款，隐私与数据安全',
  },
  '/contact': {
    title: '联系 EvalShare 团队',
    description: '如需商务合作、内容合作或产品反馈，欢迎通过联系页面与 EvalShare 团队取得联系。',
    keywords: '联系 EvalShare, 商务合作，产品反馈',
  },
  '/privacy': {
    title: '隐私政策 | EvalShare',
    description: '了解 EvalShare 如何收集、使用和保护你的个人信息，以及你的相关权利。',
    keywords: '隐私政策，数据保护，个人信息',
  },
  '/terms': {
    title: '服务条款 | EvalShare',
    description: '了解使用 EvalShare 服务时适用的条款与条件，以及用户责任和权利。',
    keywords: '服务条款，使用协议',
  },
  '/cookies': {
    title: 'Cookie 政策 | EvalShare',
    description: '了解 EvalShare 如何使用 Cookie 和类似技术，并学习如何管理你的 Cookie 偏好。',
    keywords: 'Cookie 政策，Cookie 设置',
  },
  '/ai-interview': {
    title: 'AI 模拟面试与问答训练 | EvalShare',
    description: '使用 AI 面试助手练习常见面试问题，获得实时反馈与优化建议，为正式面试做准备。',
    keywords: 'AI 面试，模拟面试，面试训练',
  },
  '/ai-interview/history': {
    title: 'AI 面试历史与进步追踪 | EvalShare',
    description: '查看你的 AI 面试练习记录、分数趋势和类别分析，追踪求职进步轨迹。',
    keywords: '面试历史，进步追踪，面试统计',
  },
  '/cover-letter': {
    title: 'AI 求职信生成与润色 | EvalShare',
    description: '基于目标职位与个人经历生成英文求职信草稿，并提供润色建议，提升投递质量。',
    keywords: '求职信生成，英文求职信，AI 写作',
  },
  '/job-description': {
    title: '职位描述解析与要点提取 | EvalShare',
    description: '粘贴职位描述，AI 帮你提取核心要求与关键词，指导简历和面试准备方向。',
    keywords: '职位描述解析，JD 分析，关键词提取',
  },
  '/cold-email': {
    title: '冷邮件联系招聘方模板 | EvalShare',
    description: '使用冷邮件模板与 AI 辅助生成邮件内容，提高联系招聘方和内推人的成功率。',
    keywords: '冷邮件模板，内推邮件，求职邮件',
  },
  '/pricing': {
    title: '定价与会员方案 | EvalShare',
    description:
      '查看 EvalShare 的免费版、专业版和求职加速版定价方案，按次付费，无自动续费。',
    keywords: 'EvalShare 定价，专业版，求职加速版',
  },
  '/profile': {
    title: '个人中心 | EvalShare',
    description: '在个人中心查看和管理你的账户信息、会员状态、简历与使用记录。',
    keywords: '个人中心，账户信息，会员状态，简历管理',
  },
  '/en/profile': {
    title: 'Account & Membership Center | EvalShare',
    description:
      'Manage your account details, membership status, resumes and activity in one place.',
    keywords: 'EvalShare account, membership, resume management',
  },
};

// ============ 组件 ============

/**
 * 路由加载状态包装器
 */
function RouteWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

/**
 * Chatbot wrapper - shows on all pages except admin
 */
function ChatbotWrapper() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const { config } = useSiteConfig();

  if (isAdminPage || config.features === undefined || !config.features.enableChatbot) {
    return null;
  }
  return <AIChatbot />;
}

/**
 * SEO 管理器 - 更新页面 title 和 meta 标签
 */
function SeoManager() {
  const location = useLocation();
  const { config } = useSiteConfig();

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const path = location.pathname;

    // 获取对应路径的 SEO 配置
    const getMeta = (): SeoConfig => {
      // 精确匹配
      if (seoRoutes[path]) {
        return seoRoutes[path];
      }

      // 前缀匹配（如 /blog/123 匹配 /blog）
      const prefixMatch = Object.keys(seoRoutes).find(
        (key) => key !== '/' && path.startsWith(key)
      );
      if (prefixMatch) {
        return seoRoutes[prefixMatch];
      }

      // 默认
      return defaultSeo;
    };

    const meta = getMeta();

    const siteName = (config.siteName && config.siteName.trim()) || 'EvalShare';
    const siteUrl =
      (config.siteUrl && config.siteUrl.replace(/\/+$/, '')) || 'https://evalshare.com';
    const title = meta.title.replace(/EvalShare/g, siteName);

    // 更新标题
    document.title = title;

    // 更新或创建 meta 标签
    const ensureMeta = (name: string, content: string): HTMLMetaElement => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content;
      return tag;
    };

    ensureMeta('description', meta.description.slice(0, 160));
    ensureMeta('keywords', meta.keywords.replace(/EvalShare/g, siteName));

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${siteUrl}${path === '/' ? '' : path}`;
  }, [location.pathname, config.siteName, config.siteUrl]);

  return null;
}

/**
 * 后台管理路由守卫
 */
function AdminRoute({ children }: { children?: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, canAccessAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoading />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!canAccessAdmin) {
    return (
      <RouteWrapper>
        <div className="min-h-screen bg-brand-gray-3/50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-card p-8 max-w-md w-full text-center">
            <h1 className="text-2xl font-semibold text-brand-black mb-3">
              暂无后台访问权限
            </h1>
            <p className="text-sm text-brand-gray-2 mb-6">
              你已成功登录账号，但当前角色没有访问后台管理的权限。如需开通，请联系站点管理员。
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => navigate('/', { replace: true })}
                className="inline-flex h-10 items-center justify-center rounded-full bg-brand-orange px-6 text-sm font-medium text-white hover:bg-brand-orange/90"
              >
                返回首页
              </button>
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="inline-flex h-10 items-center justify-center rounded-full border border-brand-gray-3 px-6 text-sm font-medium text-brand-gray-1 hover:bg-brand-gray-3/40"
              >
                查看当前账号
              </button>
            </div>
          </div>
        </div>
      </RouteWrapper>
    );
  }

  return (
    <RouteWrapper>
      {children || <Admin key={location.key} />}
    </RouteWrapper>
  );
}

/**
 * 应用根组件
 */
function App() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('appearanceConfig');
    if (!stored) return;

    let config: {
      primaryColor?: string;
      fontFamily?: string;
      borderRadius?: string;
      darkMode?: boolean;
    };

    try {
      config = JSON.parse(stored);
    } catch {
      return;
    }

    const root = document.documentElement;
    const primary = config.primaryColor || '#FF6B35';
    const hsl = hexToHsl(primary);

    root.style.setProperty('--primary-color', primary);
    root.style.setProperty('--primary', hsl);
    root.style.setProperty('--ring', hsl);
    root.style.setProperty('--accent', hsl);

    if (config.fontFamily) {
      document.body.style.fontFamily = config.fontFamily;
    }

    const radius = mapBorderRadius(config.borderRadius);
    root.style.setProperty('--radius', radius);

    if (config.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  return (
    <AuthProvider>
      <SiteConfigProvider>
        <Router>
          <SeoManager />
          <Routes>
            {/* 中文首页 - 直接加载 */}
            <Route path="/" element={<Home />} />
            <Route path="/zh" element={<Home />} />
            
            {/* 英文首页 - 直接加载 */}
            <Route path="/en" element={<HomeEn />} />
            
            {/* 英文核心功能 - 懒加载 */}
            <Route
              path="/en/ats-checker"
              element={
                <RouteWrapper>
                  <ATSCheckerEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/resume-editor"
              element={
                <RouteWrapper>
                  <ResumeEditorEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/job-tracker"
              element={
                <RouteWrapper>
                  <JobTrackerEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/job-goal-planner"
              element={
                <RouteWrapper>
                  <JobGoalPlannerEn />
                </RouteWrapper>
              }
            />
            
            {/* 英文静态页面 - 懒加载 */}
            <Route
              path="/en/about"
              element={
                <RouteWrapper>
                  <AboutEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/contact"
              element={
                <RouteWrapper>
                  <ContactEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/help"
              element={
                <RouteWrapper>
                  <HelpEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/careers"
              element={
                <RouteWrapper>
                  <CareersEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/partners"
              element={
                <RouteWrapper>
                  <PartnersEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/refund-policy"
              element={
                <RouteWrapper>
                  <RefundPolicyEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/privacy"
              element={
                <RouteWrapper>
                  <PrivacyEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/terms"
              element={
                <RouteWrapper>
                  <TermsEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/cookies"
              element={
                <RouteWrapper>
                  <CookiesEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/gift-card-payment"
              element={
                <RouteWrapper>
                  <GiftCardPaymentEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/pricing"
              element={
                <RouteWrapper>
                  <PricingEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/resources/checklist"
              element={
                <RouteWrapper>
                  <ResourcesChecklistEn />
                </RouteWrapper>
              }
            />
            <Route
              path="/en/resources/tech-keywords"
              element={
                <RouteWrapper>
                  <ResourcesTechKeywordsEn />
                </RouteWrapper>
              }
            />

            {/* 核心功能页面 */}
            <Route path="/ats-checker" element={<RouteWrapper><ATSChecker /></RouteWrapper>} />
            <Route path="/ats-checker/:role" element={<RouteWrapper><ATSCheckerRole /></RouteWrapper>} />
            <Route path="/en/ats-checker/:role" element={<RouteWrapper><ATSCheckerRole /></RouteWrapper>} />
            <Route path="/resume-editor" element={<RouteWrapper><ResumeEditor /></RouteWrapper>} />
            <Route path="/job-tracker" element={<RouteWrapper><JobTracker /></RouteWrapper>} />
            <Route path="/job-goal-planner" element={<RouteWrapper><JobGoalPlanner /></RouteWrapper>} />

            {/* AI 工具 */}
            <Route path="/ai-interview" element={<RouteWrapper><AIInterview /></RouteWrapper>} />
            <Route path="/en/ai-interview" element={<RouteWrapper><AIInterviewEn /></RouteWrapper>} />
            <Route path="/ai-interview/history" element={<RouteWrapper><InterviewHistory /></RouteWrapper>} />
            <Route path="/en/ai-interview/history" element={<RouteWrapper><InterviewHistoryEn /></RouteWrapper>} />
            <Route path="/cover-letter" element={<RouteWrapper><CoverLetter /></RouteWrapper>} />
            <Route path="/en/cover-letter" element={<RouteWrapper><CoverLetterEn /></RouteWrapper>} />
            <Route path="/job-description" element={<RouteWrapper><JobDescription /></RouteWrapper>} />
            <Route path="/en/job-description" element={<RouteWrapper><JobDescriptionEn /></RouteWrapper>} />
            <Route path="/cold-email" element={<RouteWrapper><ColdEmail /></RouteWrapper>} />
            <Route path="/en/cold-email" element={<RouteWrapper><ColdEmailEn /></RouteWrapper>} />

            {/* 内容页面 */}
            <Route path="/blog" element={<RouteWrapper><Blog /></RouteWrapper>} />
            <Route path="/blog/:slug" element={<RouteWrapper><BlogPostDetail /></RouteWrapper>} />
            <Route path="/en/blog" element={<RouteWrapper><BlogEn /></RouteWrapper>} />
            <Route path="/en/blog/:slug" element={<RouteWrapper><BlogPostDetailEn /></RouteWrapper>} />
            <Route path="/templates" element={<RouteWrapper><TemplatesPage /></RouteWrapper>} />
            <Route path="/en/templates" element={<RouteWrapper><TemplatesEnPage /></RouteWrapper>} />

            {/* 用户认证 */}
            <Route path="/login" element={<RouteWrapper><Login /></RouteWrapper>} />
            <Route path="/en/login" element={<RouteWrapper><LoginEn /></RouteWrapper>} />
            <Route path="/admin/login" element={<RouteWrapper><AdminLogin /></RouteWrapper>} />
            <Route path="/register" element={<RouteWrapper><Register /></RouteWrapper>} />
            <Route path="/en/register" element={<RouteWrapper><RegisterEn /></RouteWrapper>} />
            <Route path="/profile" element={<RouteWrapper><Profile /></RouteWrapper>} />
            <Route path="/en/profile" element={<RouteWrapper><ProfileEn /></RouteWrapper>} />
            <Route path="/forgot-password" element={<RouteWrapper><ForgotPassword /></RouteWrapper>} />
            <Route path="/en/forgot-password" element={<RouteWrapper><ForgotPasswordEn /></RouteWrapper>} />
            <Route path="/reset-password/:token" element={<RouteWrapper><ResetPassword /></RouteWrapper>} />
            <Route path="/en/reset-password/:token" element={<RouteWrapper><ResetPasswordEn /></RouteWrapper>} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* 支付回调 */}
            <Route path="/payment/success" element={<RouteWrapper><PaymentSuccess /></RouteWrapper>} />
            <Route path="/en/payment/success" element={<RouteWrapper><PaymentSuccessEn /></RouteWrapper>} />
            <Route path="/payment/failed" element={<RouteWrapper><PaymentFailed /></RouteWrapper>} />
            <Route path="/en/payment/failed" element={<RouteWrapper><PaymentFailedEn /></RouteWrapper>} />

            {/* 管理后台 */}
            <Route path="/admin" element={<AdminRoute />} />
            <Route path="/admin/ai" element={<AdminRoute><AIAdmin /></AdminRoute>} />
            <Route
              path="/admin/keywords/settings"
              element={
                <AdminRoute>
                  <KeywordSettings />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <AdminRoute>
                  <OrderManagement />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/content-quality"
              element={
                <AdminRoute>
                  <ContentQualityManagement />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/subscriptions"
              element={
                <AdminRoute>
                  <SubscriptionsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/coupons"
              element={
                <AdminRoute>
                  <CouponsPage />
                </AdminRoute>
              }
            />

            {/* 静态页面 */}
            <Route path="/about" element={<RouteWrapper><About /></RouteWrapper>} />
            <Route path="/help" element={<RouteWrapper><Help /></RouteWrapper>} />
            <Route path="/contact" element={<RouteWrapper><Contact /></RouteWrapper>} />
            <Route path="/privacy" element={<RouteWrapper><Privacy /></RouteWrapper>} />
            <Route path="/terms" element={<RouteWrapper><Terms /></RouteWrapper>} />
            <Route path="/cookies" element={<RouteWrapper><Cookies /></RouteWrapper>} />
            <Route path="/refund-policy" element={<RouteWrapper><RefundPolicy /></RouteWrapper>} />
            <Route path="/gift-card-payment" element={<RouteWrapper><GiftCardPayment /></RouteWrapper>} />
            <Route path="/interview-prep" element={<RouteWrapper><InterviewPrep /></RouteWrapper>} />
            <Route path="/salary-guide" element={<RouteWrapper><SalaryGuide /></RouteWrapper>} />
            <Route path="/visa-info" element={<RouteWrapper><VisaInfo /></RouteWrapper>} />
            <Route path="/en/interview-prep" element={<RouteWrapper><InterviewPrepEn /></RouteWrapper>} />
            <Route path="/en/salary-guide" element={<RouteWrapper><SalaryGuideEn /></RouteWrapper>} />
            <Route path="/en/visa-info" element={<RouteWrapper><VisaInfoEn /></RouteWrapper>} />
            <Route path="/careers" element={<RouteWrapper><Careers /></RouteWrapper>} />
            <Route path="/partners" element={<RouteWrapper><Partners /></RouteWrapper>} />
            <Route path="/pricing" element={<RouteWrapper><Pricing /></RouteWrapper>} />
            <Route path="/changelog" element={<RouteWrapper><Changelog /></RouteWrapper>} />

            {/* 重定向旧路由 */}
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/index" element={<Navigate to="/" replace />} />

            {/* 亚马逊联盟产品页面 */}
            <Route
              path="/amazon/interview-webcam"
              element={
                <RouteWrapper>
                  <AmazonInterviewWebcam />
                </RouteWrapper>
              }
            />
            <Route
              path="/amazon/professional-gifts-new-job"
              element={
                <RouteWrapper>
                  <AmazonJobGifts />
                </RouteWrapper>
              }
            />

            {/* 404 重定向到首页 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <OnboardingTour />
          <PWAInstallPrompt />
          <ChatbotWrapper />
          <AnalyticsProvider />
        </Router>
      </SiteConfigProvider>
    </AuthProvider>
  );
}

function hexToHsl(hex: string): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return '27 100% 50%';
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  const hh = Math.round(h);
  const ss = Math.round(s * 100);
  const ll = Math.round(l * 100);
  return `${hh} ${ss}% ${ll}%`;
}

function mapBorderRadius(value: string | undefined): string {
  switch (value) {
    case 'rounded-none':
      return '0rem';
    case 'rounded-sm':
      return '0.125rem';
    case 'rounded-md':
      return '0.375rem';
    case 'rounded-lg':
      return '0.5rem';
    case 'rounded-xl':
    default:
      return '0.75rem';
  }
}

export default App;
