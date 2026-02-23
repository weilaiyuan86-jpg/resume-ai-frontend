/**
 * 共享类型定义 - 前后端共用
 * Shared Types - Used by both frontend and backend
 */

// ============================================
// 用户相关类型
// ============================================
export type UserRole = 'super_admin' | 'admin' | 'viewer' | 'user';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  plan?: string;
}

export interface AuthToken {
  token: string;
  expiresAt: number;
}

// ============================================
// API 响应类型
// ============================================
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// ============================================
// ATS 检测相关类型
// ============================================
export interface AtsCheckRequest {
  resumeText: string;
  resumeFile?: File;
  jobDescription?: string;
  jobId?: string;
}

export interface KeywordMatch {
  keyword: string;
  found: boolean;
  importance: 'high' | 'medium' | 'low';
}

export interface AtsSuggestion {
  id: string;
  category: 'layout' | 'keywords' | 'content' | 'format';
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  autoFixable: boolean;
}

export interface AtsScoreBreakdown {
  ats: number;
  content: number;
  culture: number;
  competitiveness: number;
}

export interface AtsCheckResponse {
  id: string;
  overallScore: number;
  scoreLabel: string;
  scoreGain: number;
  breakdown: AtsScoreBreakdown;
  keywords: KeywordMatch[];
  suggestions: AtsSuggestion[];
  summary: string;
  createdAt: string;
}

// ============================================
// 简历相关类型
// ============================================
export interface Resume {
  id: string;
  userId: string;
  title: string;
  content: ResumeContent;
  templateId?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  summary?: string;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  projects?: Project[];
  certifications?: Certification[];
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description: string;
  achievements: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  gpa?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  url?: string;
  startDate?: string;
  endDate?: string;
  technologies: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  url?: string;
}

// ============================================
// 站点配置类型
// ============================================
export interface NavItem {
  name: string;
  href: string;
  icon?: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export interface HeaderConfig {
  logo: string;
  tagline?: string;
  navItems: NavItem[];
}

export interface FooterConfig {
  columns: FooterColumn[];
  socialLinks: NavItem[];
  copyright: string;
  paymentBadges?: string[];
  securityBadges?: string[];
}

export interface HomepageConfig {
  heroImage?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroHighlight?: string;
  heroStatsRow1?: string[];
  heroStatsRow2?: string[];
  ctaText: string;
  features: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
  howItWorksTitle?: string;
  howItWorksSubtitle?: string;
  howItWorksSteps?: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
}

export interface AtsCheckerConfig {
  tab: {
    enableTabSwitch: boolean;
    defaultTab: 'upload' | 'jobs';
    uploadTabLabel: string;
    jobsTabLabel: string;
  };
  upload: {
    maxSizeMB: number;
    allowedTypes: string[];
  };
  freeTier: {
    dailyFreeLimit: number;
    freeProblems: number;
    freeAtsItems: number;
    lockProblemIndex: number;
    showPotentialEstimate: boolean;
  };
  scoring: {
    weightAts: number;
    weightContent: number;
    weightCulture: number;
    weightCompetitiveness: number;
    minScore: number;
    baselineOffset: number;
    bands: Array<{
      label: string;
      min: number;
      max: number;
      color: string;
    }>;
  };
  tips: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    link?: string;
    enabled: boolean;
    order: number;
  }>;
  quickJobs: Array<{
    id: string;
    label: string;
    badge: string;
    sampleDescription: string;
  }>;
}

export interface SiteFeatures {
  enableChatbot: boolean;
  enableAtsFloat: boolean;
  atsFloatDefaultCollapsed: boolean;
  enableHomepagePricing: boolean;
  enableHomepageTestimonials: boolean;
  enableHomepageHowItWorks: boolean;
  enableHomepageTemplates: boolean;
  enableAnalytics: boolean;
  enableAnalyticsBanner: boolean;
}

export interface SiteConfig {
  header: HeaderConfig;
  footer: FooterConfig;
  homepage: HomepageConfig;
  atsChecker: AtsCheckerConfig;
  features: SiteFeatures;
  analytics: {
    gaMeasurementId?: string;
    gtmId?: string;
  };
  pages: {
    auth: {
      loginTitle: string;
      loginSubtitle: string;
      loginSideTitle: string;
      registerTitle: string;
      registerSubtitle: string;
      registerSideTitle: string;
    };
    jobTools: {
      moreToolsTitle: string;
      moreToolsSubtitle: string;
      ctaTitle: string;
      ctaDescription: string;
      ctaButtonText: string;
    };
    blogList: {
      latestTitle: string;
      loadMoreText: string;
      searchTitle: string;
      searchPlaceholder: string;
    };
  };
  configVersion: number;
}

export type BlogLanguage = 'zh' | 'en';

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  status: 'draft' | 'published';
  publishDate: string;
  updatedAt?: string;
  views: number;
  featured: boolean;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  coverImage?: string;
  readTimeMinutes?: number;
  language: BlogLanguage;
}

// ============================================
// 自动文章工厂相关类型
// ============================================

export type ArticleTaskStatus =
  | 'pending_outline'
  | 'outlined'
  | 'outline_confirmed'
  | 'drafted'
  | 'published';

export type ArticleTaskType = 'review' | 'comparison' | 'tutorial' | 'faq';

export interface ArticleTask {
  id: string;
  mainKeyword: string;
  language: BlogLanguage;
  type: ArticleTaskType;
  geo?: string;
  targetSlug?: string;
  priority: 'high' | 'medium' | 'low';
  status: ArticleTaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleOutlineSection {
  id: string;
  level: 'h2' | 'h3';
  heading: string;
  notes?: string;
}

export interface ArticleOutline {
  id: string;
  taskId: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  sections: ArticleOutlineSection[];
  faqs: { question: string; notes?: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ArticleDraft {
  id: string;
  taskId: string;
  outlineId?: string;
  language: BlogLanguage;
  persona?: string;
  bannedWords?: string[];
  contentRaw?: string;
  contentHumanized: string;
  metrics?: {
    bannedWordHits?: number;
    averageSentenceLength?: number;
    longSentenceRatio?: number;
  };
  status: 'draft_only' | 'ready_for_review' | 'ready_for_publish';
  createdAt: string;
  updatedAt: string;
}

// ============================================
// 模板相关类型
// ============================================
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: string;
  tags: string[];
  isAtsFriendly: boolean;
  isPremium: boolean;
  previewUrl?: string;
}

// ============================================
// 求职追踪相关类型
// ============================================
export type ApplicationStatus = 
  | 'saved'
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export interface JobApplication {
  id: string;
  userId: string;
  company: string;
  position: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  status: ApplicationStatus;
  appliedDate?: string;
  notes?: string;
  contacts?: Contact[];
  interviews?: Interview[];
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
}

export interface Interview {
  id: string;
  type: 'phone' | 'video' | 'onsite' | 'technical';
  date: string;
  duration?: number;
  interviewer?: string;
  notes?: string;
  feedback?: string;
}

// ============================================
// AI 面试相关类型
// ============================================
export interface AIInterviewSession {
  id: string;
  userId: string;
  jobTitle?: string;
  jobDescription?: string;
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  startedAt: string;
  completedAt?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'behavioral' | 'technical' | 'situational' | 'background';
  userAnswer?: string;
  aiFeedback?: {
    score: number;
    strengths: string[];
    improvements: string[];
    sampleAnswer?: string;
  };
  answeredAt?: string;
}

// ============================================
// 支付相关类型
// ============================================
export type PaymentMethod = 'stripe' | 'paypal' | 'crypto' | 'giftcard';

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  paymentMethod: PaymentMethod;
  createdAt: string;
}

// ============================================
// 错误类型
// ============================================
export const ErrorCode = {
  // 认证错误
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',

  // 请求错误
  BAD_REQUEST: 'BAD_REQUEST',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',

  // 资源错误
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',

  // 服务器错误
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',

  // 业务错误
  INSUFFICIENT_CREDITS: 'INSUFFICIENT_CREDITS',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  AI_PROCESSING_FAILED: 'AI_PROCESSING_FAILED',
} as const;

export type ErrorCodeType = typeof ErrorCode[keyof typeof ErrorCode];
