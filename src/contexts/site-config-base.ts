import { createContext } from 'react'

export type NavItem = {
  id?: string
  name: string
  href: string
  enabled?: boolean
  order?: number
  highlight?: boolean
}

export type ToolItem = {
  id?: string
  name: string
  nameEn?: string
  href: string
  icon?: string
  description?: string
  descriptionEn?: string
  enabled?: boolean
  order?: number
}

export type ToolsDropdownConfig = {
  enabled: boolean
  title: string
  titleEn: string
  items: ToolItem[]
}
export type FooterLink = {
  id?: string
  name: string
  href: string
  enabled?: boolean
  order?: number
}
export type FooterColumn = {
  id?: string
  title: string
  links: FooterLink[]
  enabled?: boolean
  order?: number
}
export type SocialLink = { name: string; href: string }

export interface HeaderConfig {
  logo: string
  tagline?: string
  navItems: NavItem[]
  tools?: ToolsDropdownConfig
  layoutStyle?: 'horizontal' | 'centered' | 'split'
  ctaStyle?: 'solid' | 'outline' | 'ghost'
  showLoginButton?: boolean
}

export interface FooterConfig {
  columns: FooterColumn[]
  socialLinks: SocialLink[]
  copyright: string
  paymentBadges?: string[]
  securityBadges?: string[]
}

export interface HomepageFeature {
  title: string
  description: string
}

export interface HowItWorksStepConfig {
  title: string
  description: string
}

export interface HomepageConfig {
  heroImage: string
  heroTitle: string
  heroSubtitle: string
  ctaText: string
  features: HomepageFeature[]
  heroHighlight?: string
  heroStatsRow1?: string[]
  heroStatsRow2?: string[]
  howItWorksTitle?: string
  howItWorksSubtitle?: string
  howItWorksSteps?: HowItWorksStepConfig[]
  // 首页模块显示开关（可选，默认在前端按 true 处理）
  showPainPoints?: boolean
  showFeaturesGrid?: boolean
  showReportDemo?: boolean
  showProcessSteps?: boolean
  showFAQ?: boolean
  showCTA?: boolean
}

export type AtsTabValue = 'upload' | 'jobs'

export interface AtsTabConfig {
  enableTabSwitch: boolean
  defaultTab: AtsTabValue
  uploadTabLabel: string
  jobsTabLabel: string
}

export interface AtsUploadConfig {
  maxSizeMB: number
  allowedTypes: string[]
}

export interface AtsFreeTierConfig {
  dailyFreeLimit: number
  freeProblems: number
  freeAtsItems: number
  lockProblemIndex: number
  showPotentialEstimate: boolean
}

export interface AtsScoringGradeBand {
  label: string
  min: number
  max: number
  color: string
}

export interface AtsScoringConfig {
  weightAts: number
  weightContent: number
  weightCulture: number
  weightCompetitiveness: number
  minScore: number
  baselineOffset: number
  bands: AtsScoringGradeBand[]
}

export interface AtsTipsCardConfig {
  id: string
  title: string
  description: string
  icon: 'layout' | 'target' | 'file' | 'trend'
  link: string
  enabled: boolean
  order: number
}

export interface AtsJobTemplateConfig {
  id: string
  label: string
  badge: string
  sampleDescription: string
}

export interface AtsCheckerConfig {
  tab: AtsTabConfig
  upload: AtsUploadConfig
  freeTier: AtsFreeTierConfig
  scoring: AtsScoringConfig
  tips: AtsTipsCardConfig[]
  quickJobs: AtsJobTemplateConfig[]
}

export interface AuthPageConfig {
  loginTitle: string
  loginSubtitle: string
  loginSideTitle: string
  loginTitleEn?: string
  loginSubtitleEn?: string
  loginSideTitleEn?: string
  registerTitle: string
  registerSubtitle: string
  registerSideTitle: string
  registerTitleEn?: string
  registerSubtitleEn?: string
  registerSideTitleEn?: string
}

export interface JobToolsPageConfig {
  moreToolsTitle: string
  moreToolsSubtitle: string
  ctaTitle: string
  ctaDescription: string
  ctaButtonText: string
}

export interface BlogListPageConfig {
  latestTitle: string
  loadMoreText: string
  searchTitle: string
  searchPlaceholder: string
}

export interface SiteConfig {
  siteName?: string
  siteUrl?: string
  supportEmail?: string
  supportPhone?: string
  supportAddress?: string
  supportPhoneEn?: string
  supportAddressEn?: string
  header: HeaderConfig
  footer: FooterConfig
  headerEn?: HeaderConfig
  footerEn?: FooterConfig
  homepage?: HomepageConfig
  atsChecker?: AtsCheckerConfig
  pages?: {
    auth?: AuthPageConfig
    jobTools?: JobToolsPageConfig
    blogList?: BlogListPageConfig
  }
  features?: {
    enableChatbot: boolean
    enableHomepagePricing: boolean
    enableHomepageTestimonials: boolean
    enableHomepageHowItWorks: boolean
    enableHomepageTemplates: boolean
    enableAnalytics: boolean
    enableAnalyticsBanner: boolean
  }
  analytics?: {
    gaMeasurementId?: string
    gtmId?: string
  }
  configVersion?: number
}

export interface SiteConfigContextType {
  config: SiteConfig
  setConfig: (next: SiteConfig) => void
  setHeader: (next: HeaderConfig) => void
  setFooter: (next: FooterConfig) => void
  setFeatures: (next: NonNullable<SiteConfig['features']>) => void
  reloadConfig: () => Promise<void>
}

export const SiteConfigContext = createContext<SiteConfigContextType | undefined>(undefined)
