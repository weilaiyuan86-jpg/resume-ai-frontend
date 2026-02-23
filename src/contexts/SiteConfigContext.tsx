import { useEffect, useState, type ReactNode } from 'react'
import {
  SiteConfigContext,
  type SiteConfig,
  type HeaderConfig,
  type FooterConfig,
  type HomepageConfig,
  type AtsCheckerConfig,
} from './site-config-base'

const STORAGE_KEY = 'siteConfig'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const defaultHomepage: HomepageConfig = {
  heroImage:
    'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&h=600&fit=crop',
  heroTitle: '先诊断，再优化',
  heroSubtitle:
    'AI 深度评估 28 个维度，精准定位简历问题，针对性优化提升竞争力。已帮助 3,000+ 留学生获得 Google、 Amazon、 Meta 等大厂面试。',
  ctaText: '免费诊断简历（30秒出结果）',
  features: [
    { title: '结构排版诊断', description: '识别双栏、表格等影响 ATS 解析的问题版式' },
    { title: 'ATS 匹配度评估', description: '对照目标 JD 评估通过 ATS 的概率' },
    { title: '关键词覆盖分析', description: '找出职位要求但简历中缺失的重要关键词' },
    { title: '语言表达打磨', description: '用数据化语言突出结果与影响力' },
  ],
  heroHighlight: '面试率提升 217%',
  heroStatsRow1: ['已诊断 3,000+ 份简历', '平均面试率提升 217%', '诊断准确率 94.7%'],
  heroStatsRow2: ['前 Google HR 推荐', '基于 10万+ 录取简历训练', '7 天无理由退款'],
  howItWorksTitle: '为什么你的简历没有回复？',
  howItWorksSubtitle: '90%的求职者都踩过这些雷点，我们用数据帮你精准定位。',
  howItWorksSteps: [
    {
      title: 'ATS过不去',
      description:
        '72%的简历在这一关被筛掉。关键词缺失、格式不兼容，机器人一读就直接淘汰。',
    },
    {
      title: 'HR不看',
      description:
        '平均每份简历只看几十秒。内容平铺直叙、缺少量化结果，很难在堆积如山的简历里被记住。',
    },
    {
      title: '文化不符',
      description:
        '中式简历习惯（照片、年龄、婚姻、政治面貌等）在欧美职场都是减分项，看起来不专业也不合规。',
    },
  ],
}

const defaultConfig: SiteConfig = {
  header: {
    logo: 'EvalShare',
    tagline: 'AI 简历评估诊断平台',
    navItems: [
      { name: '首页', href: '/' },
      { name: 'ATS检测', href: '/ats-checker' },
      { name: '简历编辑', href: '/resume-editor' },
      { name: '求职路线图', href: '/job-goal-planner' },
      { name: '投递追踪', href: '/job-tracker' },
      { name: '模板库', href: '/templates' },
      { name: '博客', href: '/blog' },
    ],
    tools: {
      enabled: true,
      title: '工具',
      titleEn: 'Tools',
      items: [
        {
          id: 'cold-email',
          name: '冷邮件生成',
          nameEn: 'Cold Email',
          href: '/cold-email',
          icon: 'Mail',
          description: '联系招聘方和内推人的邮件模板',
          descriptionEn: 'Email templates for recruiters and referrals',
          enabled: true,
          order: 1,
        },
        {
          id: 'job-description',
          name: 'JD 解析',
          nameEn: 'JD Parser',
          href: '/job-description',
          icon: 'FileText',
          description: '提取职位描述核心要求和关键词',
          descriptionEn: 'Extract key requirements and keywords from JD',
          enabled: true,
          order: 2,
        },
        {
          id: 'interview-prep',
          name: '面试准备',
          nameEn: 'Interview Prep',
          href: '/interview-prep',
          icon: 'Target',
          description: '高频面试题和答题技巧',
          descriptionEn: 'Common interview questions and tips',
          enabled: true,
          order: 3,
        },
        {
          id: 'visa-info',
          name: '签证指南',
          nameEn: 'Visa Guide',
          href: '/visa-info',
          icon: 'Globe',
          description: 'H1B、OPT 等签证资讯',
          descriptionEn: 'H1B, OPT and other visa information',
          enabled: true,
          order: 4,
        },
      ],
    },
  },
  headerEn: {
    logo: 'EvalShare',
    tagline: 'AI Resume Platform',
    navItems: [
      { name: 'Home', href: '/en' },
      { name: 'ATS Check', href: '/en/ats-checker' },
      { name: 'Resume Editor', href: '/en/resume-editor' },
      { name: 'Job Tracker', href: '/en/job-tracker' },
      { name: 'Pricing', href: '/en/pricing' },
      { name: 'Blog', href: '/en/blog' },
    ],
    tools: {
      enabled: true,
      title: '工具',
      titleEn: 'Tools',
      items: [
        {
          id: 'cold-email',
          name: '冷邮件生成',
          nameEn: 'Cold Email',
          href: '/en/cold-email',
          icon: 'Mail',
          description: '联系招聘方和内推人的邮件模板',
          descriptionEn: 'Email templates for recruiters and referrals',
          enabled: true,
          order: 1,
        },
        {
          id: 'job-description',
          name: 'JD 解析',
          nameEn: 'JD Parser',
          href: '/en/job-description',
          icon: 'FileText',
          description: '提取职位描述核心要求和关键词',
          descriptionEn: 'Extract key requirements from job description',
          enabled: true,
          order: 2,
        },
        {
          id: 'interview-prep',
          name: '面试准备',
          nameEn: 'Interview Prep',
          href: '/en/interview-prep',
          icon: 'Target',
          description: '高频面试题和答题技巧',
          descriptionEn: 'Interview questions and preparation tips',
          enabled: true,
          order: 3,
        },
        {
          id: 'visa-info',
          name: '签证指南',
          nameEn: 'Visa Guide',
          href: '/en/visa-info',
          icon: 'Globe',
          description: 'H1B、OPT 等签证资讯',
          descriptionEn: 'H1B, OPT visa guides and resources',
          enabled: true,
          order: 4,
        },
      ],
    },
  },
  footer: {
    columns: [
      {
        title: '支持',
        links: [
          { name: '帮助中心', href: '/help' },
          { name: '联系我们', href: '/contact' },
          { name: '礼品卡支付说明', href: '/gift-card-payment' },
        ],
      },
      {
        title: '资源',
        links: [
          { name: '职业博客', href: '/blog' },
          { name: '面试题库', href: '/interview-prep' },
          { name: '薪资指南', href: '/salary-guide' },
          { name: '签证资讯', href: '/visa-info' },
        ],
      },
      {
        title: '公司',
        links: [
          { name: '关于我们', href: '/about' },
          { name: '加入我们', href: '/careers' },
          { name: '合作伙伴', href: '/partners' },
        ],
      },
      {
        title: '法律与合规',
        links: [
          { name: '退款与取消政策', href: '/refund-policy' },
          { name: '隐私政策', href: '/privacy' },
          { name: '服务条款', href: '/terms' },
          { name: 'Cookie 政策', href: '/cookies' },
        ],
      },
    ],
    socialLinks: [
      { name: 'LinkedIn', href: '#' },
      { name: 'Twitter', href: '#' },
      { name: 'Facebook', href: '#' },
      { name: 'Instagram', href: '#' },
    ],
    copyright: `© ${new Date().getFullYear()} EvalShare. 保留所有权利。`,
    paymentBadges: [
      'Visa',
      'Mastercard',
      'American Express',
      'Bitcoin / USDT',
      'Amazon Gift Card',
      'Apple Gift Card',
    ],
    securityBadges: ['SSL Secure', 'PCI DSS Compliant'],
  },
  footerEn: {
    columns: [
      {
        title: 'Product',
        links: [
          { name: 'ATS Check', href: '/en/ats-checker' },
          { name: 'Resume Editor', href: '/en/resume-editor' },
          { name: 'Job Tracker', href: '/en/job-tracker' },
          { name: 'Pricing', href: '/en/pricing' },
        ],
      },
      {
        title: 'Company',
        links: [
          { name: 'About', href: '/en/about' },
          { name: 'Contact', href: '/en/contact' },
          { name: 'Careers', href: '/en/careers' },
          { name: 'Partners', href: '/en/partners' },
        ],
      },
      {
        title: 'Legal',
        links: [
          { name: 'Refund Policy', href: '/en/refund-policy' },
          { name: 'Privacy', href: '/en/privacy' },
          { name: 'Terms', href: '/en/terms' },
          { name: 'Cookie Policy', href: '/en/cookies' },
          { name: 'Gift Card Payment', href: '/en/gift-card-payment' },
        ],
      },
    ],
    socialLinks: [
      { name: 'LinkedIn', href: 'https://linkedin.com/company/evalshare' },
      { name: 'Twitter', href: 'https://twitter.com/evalshare' },
      { name: 'Facebook', href: 'https://facebook.com/evalshare' },
    ],
    copyright: `© ${new Date().getFullYear()} EvalShare. All rights reserved.`,
    paymentBadges: ['Visa', 'Mastercard', 'American Express', 'Bitcoin / USDT', 'Amazon Gift Card', 'Apple Gift Card'],
    securityBadges: ['SSL Secure', 'PCI DSS Compliant'],
  },
  homepage: defaultHomepage,
  atsChecker: {
    tab: {
      enableTabSwitch: true,
      defaultTab: 'upload',
      uploadTabLabel: '上传简历',
      jobsTabLabel: '选择职位',
    },
    upload: {
      maxSizeMB: 10,
      allowedTypes: ['pdf', 'doc', 'docx'],
    },
    freeTier: {
      dailyFreeLimit: 5,
      freeProblems: 2,
      freeAtsItems: 3,
      lockProblemIndex: 3,
      showPotentialEstimate: true,
    },
    scoring: {
      weightAts: 0.35,
      weightContent: 0.25,
      weightCulture: 0.15,
      weightCompetitiveness: 0.25,
      minScore: 45,
      baselineOffset: 5,
      bands: [
        { label: '优秀', min: 80, max: 100, color: 'green' },
        { label: '良好', min: 65, max: 79, color: 'emerald' },
        { label: '及格', min: 55, max: 64, color: 'amber' },
        { label: '需改进', min: 0, max: 54, color: 'red' },
      ],
    },
    tips: [
      {
        id: 'layout',
        title: '使用标准格式',
        description: '避免使用表格、图表和复杂布局，ATS 系统可能无法正确解析。',
        icon: 'layout',
        link: '/blog/1',
        enabled: true,
        order: 1,
      },
      {
        id: 'keywords',
        title: '包含关键词',
        description: '根据职位描述添加相关技能关键词，提高匹配度。',
        icon: 'target',
        link: '/blog/1',
        enabled: true,
        order: 2,
      },
      {
        id: 'font',
        title: '使用标准字体',
        description: '推荐使用 Arial、Calibri、Georgia 等标准字体。',
        icon: 'file',
        link: '/blog/1',
        enabled: true,
        order: 3,
      },
      {
        id: 'metrics',
        title: '量化成就',
        description: '用数字和百分比展示成果，让 HR 一眼看到你的价值。',
        icon: 'trend',
        link: '/blog/1',
        enabled: true,
        order: 4,
      },
    ],
    quickJobs: [
      {
        id: 'swe',
        label: 'SWE 软件工程师',
        badge: 'SWE',
        sampleDescription:
          '我们正在招聘软件工程师，负责设计与开发高可用分布式系统，参与代码评审与性能优化，要求熟悉至少一种后端语言（如 Java/Go/Python），具备云原生和微服务经验。',
      },
      {
        id: 'pm',
        label: '产品经理 PM',
        badge: 'PM',
        sampleDescription:
          '负责从 0 到 1 规划和落地产品功能，撰写 PRD 和需求文档，推动跨团队协作，跟踪上线数据并持续优化，具备良好的数据分析与沟通能力。',
      },
      {
        id: 'ds',
        label: '数据科学家 DS',
        badge: 'DS',
        sampleDescription:
          '利用统计建模与机器学习方法分析业务数据，搭建预测模型与实验框架，要求熟练使用 Python/SQL，熟悉 A/B Test 与常见算法。',
      },
      {
        id: 'consult',
        label: '管理咨询顾问',
        badge: '咨询',
        sampleDescription:
          '为客户提供战略和运营层面的咨询服务，参与访谈调研、数据分析和方案落地，要求具备优秀的逻辑分析能力和 PPT 表达能力。',
      },
    ],
  } as AtsCheckerConfig,
  features: {
    enableChatbot: true,
    enableHomepagePricing: true,
    enableHomepageTestimonials: true,
    enableHomepageHowItWorks: true,
    enableHomepageTemplates: false,
    enableAnalytics: true,
    enableAnalyticsBanner: true,
  },
  analytics: {
    gaMeasurementId: '',
    gtmId: '',
  },
  pages: {
    auth: {
      loginTitle: '欢迎回来',
      loginSubtitle: '登录您的账户，继续创建专业简历',
      loginSideTitle: '加入AI简历评估诊断平台',
      registerTitle: '免费注册账户',
      registerSubtitle: '注册后即可保存简历、使用 AI 诊断和求职工具',
      registerSideTitle: '免费开始体验AI简历评估诊断',
    },
    jobTools: {
      moreToolsTitle: '更多求职工具',
      moreToolsSubtitle: '所有未在页眉和页脚展示的工具统一收纳在这里',
      ctaTitle: '准备好以工程思维启动你的求职了吗？',
      ctaDescription:
        '启动后，AI 会把上述周计划拆分到你的仪表盘和日历（示意），并生成每日提醒。',
      ctaButtonText: '启动我的求职计划',
    },
    blogList: {
      latestTitle: '最新文章',
      loadMoreText: '加载更多文章',
      searchTitle: '搜索文章',
      searchPlaceholder: "输入关键词，如 'OPT', '简历'...",
    },
  },
  configVersion: 1,
}

const mergeWithDefaults = (parsed: SiteConfig): SiteConfig => {
  const mergedFooterColumns = (() => {
    const stored = parsed.footer?.columns
    if (!stored || !Array.isArray(stored)) return defaultConfig.footer.columns

    const hasLegacyProduct = stored.some(col => col.title === '产品')
    const hasLegacyLegal = stored.some(col => col.title === '法律')

    const baseColumns =
      hasLegacyProduct || hasLegacyLegal ? defaultConfig.footer.columns : stored

    const patchedColumns = baseColumns.map(col => {
      const links = (col.links || []).map(link => {
        const isHelpLink =
          link.name === '帮助中心' || link.name === 'Help Center'
        const isLegacyHref = link.href === '/about' || link.href === '/en/about'
        if (isHelpLink && isLegacyHref) {
          return { ...link, href: '/help' }
        }
        return link
      })
      return { ...col, links }
    })

    return patchedColumns
  })()

  const mergedHeaderEn: HeaderConfig = {
    ...(defaultConfig.headerEn as HeaderConfig),
    ...(parsed.headerEn || {}),
  }

  const mergedFooterEn: FooterConfig = {
    ...(defaultConfig.footerEn as FooterConfig),
    ...(parsed.footerEn || {}),
  }

  return {
    ...defaultConfig,
    ...parsed,
    header: {
      ...defaultConfig.header,
      ...(parsed.header || {}),
    },
    headerEn: mergedHeaderEn,
    footer: {
      ...defaultConfig.footer,
      ...(parsed.footer || {}),
      columns: mergedFooterColumns.length ? mergedFooterColumns : defaultConfig.footer.columns,
    },
    footerEn: mergedFooterEn,
    homepage: {
      ...defaultHomepage,
      ...(parsed.homepage || {}),
    },
    atsChecker: {
      ...defaultConfig.atsChecker,
      ...(parsed.atsChecker || {}),
    } as AtsCheckerConfig,
    features: {
      ...defaultConfig.features,
      ...(parsed.features || {}),
    } as NonNullable<SiteConfig['features']>,
    analytics: {
      ...defaultConfig.analytics,
      ...(parsed.analytics || {}),
    },
    pages: {
      ...defaultConfig.pages,
      ...(parsed.pages || {}),
    },
    configVersion: defaultConfig.configVersion,
  }
}

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<SiteConfig>(() => {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as SiteConfig
          if (parsed.configVersion && parsed.configVersion !== defaultConfig.configVersion) {
            throw new Error('outdated config version')
          }

          const merged = mergeWithDefaults(parsed)
          return merged
        } catch (e) {
          console.error('Failed to parse siteConfig from localStorage', e)
        }
      }
    }
    return defaultConfig
  })

  const reloadConfig = async () => {
    if (typeof window === 'undefined') return
    try {
      const resp = await fetch(`${API_BASE_URL}/config`)
      if (!resp.ok) return
      const raw = (await resp.json()) as unknown
      const wrapped = raw as {
        success?: boolean
        data?: { config?: SiteConfig | null }
        ok?: boolean
        config?: SiteConfig | null
      }
      const parsed = (wrapped.config || wrapped.data?.config) as SiteConfig | null | undefined
      if (!parsed) return
      const merged = mergeWithDefaults(parsed)
      setConfigState(merged)
    } catch (e) {
      console.error('Failed to reload siteConfig from server', e)
    }
  }

  useEffect(() => {
    let cancelled = false
    const loadFromServer = async () => {
      if (typeof window === 'undefined') return
      try {
        const resp = await fetch(`${API_BASE_URL}/config`)
        if (!resp.ok) return
        const raw = (await resp.json()) as unknown
        const wrapped = raw as {
          success?: boolean
          data?: { config?: SiteConfig | null }
          ok?: boolean
          config?: SiteConfig | null
        }
        const parsed = (wrapped.config || wrapped.data?.config) as SiteConfig | null | undefined
        if (!parsed || cancelled) return
        const merged = mergeWithDefaults(parsed)
        setConfigState(merged)
      } catch (e) {
        console.error('Failed to load siteConfig from server', e)
      }
    }
    void loadFromServer()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  }, [config])

  const setConfig = (next: SiteConfig) => {
    setConfigState(next)
  }

  const setHeader = (next: HeaderConfig) => {
    setConfigState(prev => ({ ...prev, header: next }))
  }

  const setFooter = (next: FooterConfig) => {
    setConfigState(prev => ({ ...prev, footer: next }))
  }

  const setFeatures = (next: NonNullable<SiteConfig['features']>) => {
    setConfigState(prev => ({ ...prev, features: next }))
  }

  return (
    <SiteConfigContext.Provider
      value={{ config, setConfig, setHeader, setFooter, setFeatures, reloadConfig }}
    >
      {children}
    </SiteConfigContext.Provider>
  )
}
