/**
 * 中文翻译
 * EvalShare - AI 简历与求职工具平台
 */

export default {
  // 通用
  common: {
    loading: '加载中...',
    save: '保存',
    cancel: '取消',
    confirm: '确认',
    delete: '删除',
    edit: '编辑',
    create: '创建',
    submit: '提交',
    close: '关闭',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    search: '搜索',
    filter: '筛选',
    sort: '排序',
    more: '更多',
    less: '收起',
    showAll: '展开全部',
    hide: '隐藏',
    view: '查看',
    download: '下载',
    share: '分享',
    copy: '复制',
    copied: '已复制！',
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '提示',
    required: '必填',
    optional: '选填',
    free: '免费',
    pro: '专业版',
    premium: '高级版',
    learnMore: '了解更多',
    getStarted: '开始使用',
    tryFree: '免费试用',
    upgrade: '升级',
    pricing: '价格',
    features: '功能',
    testimonials: '用户评价',
    faq: '常见问题',
    contact: '联系我们',
    about: '关于我们',
    blog: '博客',
    careers: '加入我们',
    privacy: '隐私政策',
    terms: '服务条款',
  },

  // 导航
  nav: {
    home: '首页',
    atsChecker: 'ATS 检测',
    resumeEditor: '简历编辑',
    jobTracker: '投递追踪',
    jobGoalPlanner: '求职路线图',
    templates: '模板库',
    blog: '博客',
    about: '关于',
    contact: '联系',
    login: '登录',
    register: '注册',
    profile: '个人中心',
    admin: '后台管理',
    logout: '退出登录',
    aiInterview: 'AI 面试',
    coverLetter: '求职信',
    jobDescription: '职位解析',
    coldEmail: '冷邮件',
    interviewPrep: '面试准备',
    salaryGuide: '薪资指南',
    visaInfo: '签证资讯',
    partners: '合作伙伴',
    tools: '求职工具',
  },

  // 首页 Hero
  hero: {
    badge: '美国求职者首选平台',
    title: '先诊断，',
    titleHighlight: '再优化',
    subtitle: 'AI 深度评估 28 个维度，精准定位简历问题，针对性优化提升竞争力。已帮助 3,000+ 留学生获得 Google、Amazon、Meta 等大厂面试。',
    cta: '免费诊断简历（30 秒出结果）',
    viewExamples: '查看示例报告',
    highlight: '面试率提升 217%',
    statsRow1: ['3,000+ 真实用户简历', '平均面试率提升 217%', '诊断准确率 94.7%'],
    statsRow2: ['前 Google HR 推荐', '基于 10 万 + 录取简历训练', '7 天无理由退款'],
  },

  // Client Logos
  clientLogos: {
    title: '来自顶尖高校的学子信赖',
  },

  // Features
  features: {
    title: '四维简历诊断',
    subtitle: '从结构排版、关键词覆盖、语言表达、ATS 兼容性四个维度，一次性发现所有问题，并提供针对性优化方案。',
    items: {
      structure: {
        title: '结构排版诊断',
        description: '识别双栏、表格等影响 ATS 解析的问题版式',
      },
      ats: {
        title: 'ATS 匹配度评估',
        description: '对照目标 JD 评估通过 ATS 的概率',
      },
      keywords: {
        title: '关键词覆盖分析',
        description: '找出职位要求但简历中缺失的重要关键词',
      },
      language: {
        title: '语言表达打磨',
        description: '用数据化语言突出结果与影响力',
      },
    },
  },

  // How It Works
  howItWorks: {
    title: '为什么你的简历没有回复？',
    subtitle: '90% 的求职者都踩过这些雷点，我们用数据帮你精准定位。',
    steps: {
      step1: {
        title: 'ATS 过不去',
        description: '72% 的简历在这一关被筛掉。关键词缺失、格式不兼容，机器人一读就直接淘汰。',
      },
      step2: {
        title: 'HR 不看',
        description: '平均每份简历只看几十秒。内容平铺直叙、缺少量化结果，很难在堆积如山的简历里被记住。',
      },
      step3: {
        title: '文化不符',
        description: '中式简历习惯（照片、年龄、婚姻、政治面貌等）在欧美职场都是减分项，看起来不专业也不合规。',
      },
    },
  },

  // Templates
  templates: {
    title: '专业简历模板',
    subtitle: '专为美国求职市场设计的 ATS 友好模板',
    categories: {
      all: '全部模板',
      modern: '现代风格',
      classic: '经典风格',
      creative: '创意风格',
      executive: '高管风格',
    },
  },

  // Pricing
  pricing: {
    title: '选择适合你的方案',
    titleHighlight: '',
    subtitle: '从免费试用到深度诊断，选择一次性付费方案，无自动续费。',
    plans: {
      free: {
        name: '免费检查',
        description: '适合想快速了解简历问题的求职者',
        features: [
          '基础综合评分',
          'Top 3 关键问题',
          '预估通过率',
          '简化版诊断报告',
          '部分简历优化建议',
        ],
        cta: '开始免费检查',
      },
      pro: {
        name: '专业版',
        description: '适合正在积极求职的同学',
        features: [
          '完整 28 维度诊断报告',
          'AI 润色改写建议',
          '行业&岗位对标分析',
          'ATS 模拟&通过率评估',
          '竞争力评分&排名',
          '优先客服支持',
        ],
        cta: '开始专业检查',
        popular: '推荐',
      },
      premium: {
        name: '求职加速版',
        description: '适合转行或冲击高级岗位的同学',
        features: [
          '包含专业版全部功能',
          '1 对 1 简历&职业咨询 (2 次/月)',
          '内推&人脉建议',
          '面试策略&回答框架',
          '求职路线图&投递策略',
        ],
        cta: '预约职业咨询',
      },
    },
  },

  // Testimonials
  testimonials: {
    title: '用户成功案例',
    subtitle: '看看 EvalShare 如何帮助留学生拿到梦想 Offer',
    items: {
      t1: {
        content: 'EvalShare 的 ATS 检查帮我发现了简历中的关键问题。优化后，面试邀请数量提升了 5 倍！',
        author: '陈同学',
        role: 'Google 软件工程师',
      },
      t2: {
        content: 'AI 建议让我的简历从平庸变得出色。拿到了 Meta、Amazon、Microsoft 的面试！',
        author: '刘同学',
        role: 'Meta 产品经理',
      },
      t3: {
        content: '作为转行者，我一直收不到回复。EvalShare 帮我重新梳理经历，终于成功进入科技行业。',
        author: '王同学',
        role: 'Netflix 数据科学家',
      },
    },
  },

  // FAQ
  faq: {
    title: '常见问题',
    titleHighlight: '',
    subtitle: '没有找到答案？随时联系我们的支持团队。',
    items: {
      q1: {
        question: 'EvalShare 如何帮助我的求职？',
        answer: 'EvalShare 使用先进的 AI 技术分析你的经历和目标岗位，提供个性化的简历优化建议。我们的 ATS 检查确保你的简历能通过招聘系统的筛选，提高获得面试的几率。',
      },
      q2: {
        question: '免费版和专业版有什么区别？',
        answer: '免费版可以创建最多 3 份简历，使用基础模板。专业版提供无限简历、所有高级模板、AI 内容建议、ATS 优化和优先支持，帮助你获得更好的求职结果。',
      },
      q3: {
        question: '我的数据安全吗？',
        answer: '绝对安全。我们使用银行级加密保护你的个人信息。你的数据存储在安全服务器上，永远不会分享给第三方。你可以随时导出或删除你的数据。',
      },
      q4: {
        question: '如何取消订阅？',
        answer: '你可以在账户设置中随时取消订阅，无需任何理由。取消后，你仍可使用服务直到当前计费周期结束。不收取任何取消费用。',
      },
      q5: {
        question: 'EvalShare 支持哪些文件格式？',
        answer: '我们支持 PDF 和 Word (.docx) 格式导出。PDF 推荐用于在线申请，Word 可以进一步编辑。所有格式都经过 ATS 优化。',
      },
      q6: {
        question: '可以退款吗？',
        answer: '我们提供 7 天无理由退款保证。如果你对服务不满意，可以在购买后 7 天内申请全额退款。',
      },
    },
  },

  // ATS Quick Test Float
  atsFloat: {
    title: '你的简历能通过 ATS 吗？',
    subtitle: '上传简历，立即获取 AI 评分',
    dragDrop: '拖拽文件到此处或点击上传',
    formats: '支持 PDF / DOC / DOCX，最大 10MB',
    scanning: '扫描中...',
    instant: '即时',
    usersToday: '今日已有 1,200+ 用户检查',
    startCheck: '开始检查',
    collapse: '收起',
    report: {
      title: 'ATS 竞争力评分',
      quickWins: '快速优化',
      issues: {
        keywords: '关键词覆盖不足（如 Python / AWS / 系统设计）',
        verbs: '动词力度不够，建议使用"领导/实现"等强动词',
        format: '检测到 ATS 不友好格式（特殊字符、表格、多栏）',
      },
      improvement: '优化后预计提升',
      points: '分',
      fixNow: '去编辑器修改',
      close: '关闭',
    },
  },

  // Footer
  footer: {
    description: 'AI 简历评估诊断平台，专注帮助中国留学生和求职者优化赴美求职简历。基于 10 万 + 美国大厂录取简历样本，提供 28 维度精准诊断。',
    support: '支持',
    resources: '资源',
    company: '公司',
    legal: '法律与合规',
    links: {
      help: '帮助中心',
      contact: '联系我们',
      giftCard: '礼品卡支付说明',
      interviewPrep: '面试题库',
      salaryGuide: '薪资指南',
      visaInfo: '签证资讯',
      blog: '职业博客',
      about: '关于我们',
      careers: '加入我们',
      partners: '合作伙伴',
      refund: '退款与取消政策',
      privacy: '隐私政策',
      terms: '服务条款',
      cookies: 'Cookie 政策',
    },
    copyright: '© {{year}} EvalShare. 保留所有权利。',
    payment: '安全支付',
    security: 'SSL 加密 · PCI DSS 合规',
  },

  // Language Switcher
  language: {
    title: '语言',
    switchTo: '切换到{{language}}',
    chinese: '中文',
    english: 'English',
  },

  // Authentication
  auth: {
    login: {
      title: '欢迎回来',
      subtitle: '登录您的账户，继续创建专业简历',
      sideTitle: '加入 EvalShare',
      sideDescription: '3,000+ 留学生的选择',
      email: '邮箱地址',
      password: '密码',
      forgotPassword: '忘记密码？',
      noAccount: '还没有账户？',
      signUp: '立即注册',
      or: '或使用',
      google: 'Google',
      linkedin: 'LinkedIn',
    },
    register: {
      title: '免费注册账户',
      subtitle: '注册后即可保存简历、使用 AI 诊断和求职工具',
      sideTitle: '免费开始体验',
      sideDescription: '无需信用卡',
      name: '姓名',
      email: '邮箱地址',
      password: '密码',
      confirmPassword: '确认密码',
      agreeTerms: '我同意',
      terms: '服务条款',
      and: '和',
      privacy: '隐私政策',
      hasAccount: '已有账户？',
      logIn: '立即登录',
    },
    errors: {
      invalidEmail: '请输入有效的邮箱地址',
      passwordTooShort: '密码至少需要 8 个字符',
      passwordsNotMatch: '两次输入的密码不一致',
      emailExists: '该邮箱已被注册',
      invalidCredentials: '邮箱或密码错误',
    },
  },

  // ATS Checker Page
  atsChecker: {
    title: 'ATS 简历检测与评分报告',
    subtitle: '上传英文简历，获取 AI 驱动的深度分析',
    upload: {
      title: '上传简历',
      dragDrop: '拖拽简历到此处',
      or: '或',
      browse: '浏览文件',
      formats: '支持 PDF、DOC、DOCX（最大 10MB）',
      parsedSuccess: '文件解析成功',
    },
    jobDescription: {
      title: '选择职位',
      placeholder: '粘贴职位描述到这里...',
      analyze: '分析匹配度',
      sampleJobs: '示例职位',
    },
    results: {
      overall: '综合评分',
      categories: '维度分析',
      keywords: '关键词',
      matched: '已匹配',
      missing: '缺失',
      suggestions: '优化建议',
      readability: '可读性',
      grade: '年级水平',
      wordCount: '单词数',
      excellent: '优秀',
      good: '良好',
      needsImprovement: '需要改进',
      summary: '您的简历得分为 {{score}} 分',
      ready: '准备开始分析',
      uploadPrompt: '上传简历并选择职位描述（可选）开始分析',
      noMatchedKeywords: '暂无匹配关键词',
      noMissingKeywords: '暂无缺失关键词',
      analyzeAnother: '分析另一份简历',
    },
    remainingChecks: '今日剩余 {{remaining}}/{{total}} 次免费分析',
  },

  // Resume Editor
  resumeEditor: {
    title: '在线简历编辑器与专业模板',
    subtitle: '使用智能编辑器创建 ATS 优化的简历',
    sections: {
      personalInfo: '个人信息',
      summary: '个人总结',
      experience: '工作经历',
      education: '教育背景',
      skills: '技能',
      projects: '项目经历',
      certifications: '证书',
    },
    actions: {
      add: '添加模块',
      preview: '预览',
      export: '导出',
      save: '保存',
      import: '导入',
    },
    templates: {
      select: '选择模板',
      preview: '模板预览',
      apply: '应用模板',
    },
  },

  // Job Tracker
  jobTracker: {
    title: '投递追踪与面试进度管理',
    subtitle: '记录每一份申请，不错过任何机会',
    columns: {
      company: '公司',
      position: '职位',
      status: '状态',
      dateApplied: '申请日期',
      actions: '操作',
    },
    statuses: {
      applied: '已申请',
      screening: '筛选中',
      interview: '面试中',
      offer: '已获 Offer',
      rejected: '被拒',
    },
  },

  // AI Interview
  aiInterview: {
    title: 'AI 模拟面试与问答训练',
    subtitle: '练习常见面试问题，获取 AI 反馈',
    startPractice: '开始练习',
    questionTypes: {
      behavioral: '行为面试',
      technical: '技术面试',
      situational: '情境面试',
    },
    feedback: {
      content: '内容质量',
      structure: '回答结构',
      delivery: '表达技巧',
      improvement: '改进建议',
    },
  },

  // Cover Letter
  coverLetter: {
    title: 'AI 求职信生成器',
    subtitle: '数秒内生成专业求职信',
    inputs: {
      resume: '你的简历',
      jobDescription: '职位描述',
      company: '公司名称',
      tone: '语气',
    },
    tones: {
      formal: '正式',
      enthusiastic: '热情',
      professional: '专业',
    },
    generate: '生成求职信',
  },

  // Blog
  blog: {
    title: '职业博客与简历技巧',
    subtitle: '为在美国求职的留学生提供专业建议',
    categories: {
      all: '全部文章',
      resume: '简历技巧',
      interview: '面试准备',
      visa: '签证移民',
      career: '职业发展',
    },
    readMore: '阅读全文',
    share: '分享文章',
  },

  // About Page
  about: {
    title: '关于 EvalShare',
    subtitle: '助力留学生在美国求职市场取得成功',
    mission: '我们的使命',
    missionText: 'EvalShare 致力于帮助中国留学生和求职者优化赴美求职简历。我们结合 AI 技术和对美国招聘实践的深入理解，提供可操作的改进建议。',
    story: '我们的故事',
    storyText: 'EvalShare 由前 Google HR 和亲身经历求职挑战的留学生创立，已帮助超过 3,000 名学生获得顶尖科技公司的面试机会。',
    values: {
      excellence: '卓越',
      excellenceText: '我们追求产品和服务的最高质量。',
      empathy: '同理心',
      empathyText: '我们理解留学生面临的独特挑战。',
      innovation: '创新',
      innovationText: '我们持续改进 AI，更好地为你服务。',
    },
  },

  // Contact Page
  contact: {
    title: '联系我们',
    subtitle: '与我们的团队取得联系',
    form: {
      name: '您的姓名',
      email: '邮箱地址',
      subject: '主题',
      message: '留言',
      send: '发送留言',
    },
    info: {
      email: '邮箱',
      response: '我们通常在 24 小时内回复',
    },
  },

  // Profile
  profile: {
    title: '账户设置',
    tabs: {
      overview: '概览',
      resumes: '我的简历',
      applications: '申请记录',
      settings: '设置',
      billing: '账单',
    },
    info: {
      name: '姓名',
      email: '邮箱地址',
      phone: '电话号码',
      location: '所在地',
      bio: '个人简介',
    },
    actions: {
      saveChanges: '保存更改',
      changePassword: '修改密码',
      deleteAccount: '删除账户',
    },
  },

  // Admin
  admin: {
    dashboard: '仪表盘',
    users: '用户管理',
    templates: '模板管理',
    blog: '博客管理',
    payments: '支付配置',
    ai: 'AI 配置',
    appearance: '外观设置',
    pages: '页面管理',
    analytics: '数据分析',
    settings: '系统设置',
  },

  // Payment
  payment: {
    title: '安全支付',
    methods: '我们接受',
    security: '所有交易均经过加密处理',
    plans: '选择适合你的方案',
  },

  // Notifications
  notifications: {
    resumeSaved: '简历已保存',
    resumeDeleted: '简历已删除',
    profileUpdated: '个人资料已更新',
    passwordChanged: '密码已修改',
    checkEmail: '请检查你的邮箱',
    welcome: '欢迎使用 EvalShare！',
  },

  // Errors
  errors: {
    notFound: '页面未找到',
    serverError: '服务器错误，请稍后重试',
    networkError: '网络错误，请检查网络连接',
    unauthorized: '请先登录',
    forbidden: '无权访问此页面',
    validation: '请检查输入内容',
  },

  // CTA
  cta: {
    title: '准备好优化你的简历了吗？',
    subtitle: '立即开始免费诊断，30 秒获取专业评估报告',
  },

  // Recommendations
  recommendations: {
    title: '为你推荐',
    subtitle: '基于你的使用情况智能推荐',
    loadingTitle: '智能推荐',
    loadingDesc: '正在为你生成个性化推荐...',
    upgrade: '升级',
    view: '查看',
    items: {
      atsCheck: {
        title: '进行 ATS 简历检测',
        description: '了解你的简历与 ATS 系统的匹配度，找出问题并优化',
        reason: '这是提升面试率的第一步',
      },
      resumeOptimize: {
        title: '使用 AI 简历润色',
        description: '基于 STAR 法则优化简历描述，提升专业性',
        reason: 'AI 润色可提升简历质量 40%',
      },
      aiInterview: {
        title: 'AI 模拟面试练习',
        description: '与 AI 进行真实面试场景练习，获得即时反馈',
        reason: '面试练习可提升通过率 60%',
      },
    },
  },

  // Workflow
  workflow: {
    title: '求职路线图',
    subtitle: '按步骤完成求职准备，提升成功率',
    progress: '完成度',
    completed: '已完成',
    congratulations: {
      title: '恭喜完成所有准备！',
      message: '你已经完成了所有求职准备工作，现在可以自信地开始求职之旅了！祝你早日拿到心仪的 Offer！',
    },
    steps: {
      atsCheck: {
        title: 'ATS 简历检测',
        description: '检测简历与 ATS 系统的兼容性，找出问题并优化',
        estimatedTime: '5 分钟',
        benefits: ['了解简历问题', '获取优化建议', '提升 ATS 通过率'],
      },
      resumeOptimize: {
        title: '简历优化',
        description: '根据检测结果优化简历，使用 AI 润色提升专业性',
        estimatedTime: '30 分钟',
        benefits: ['STAR 法则优化', '数据化成果', '提升专业度'],
      },
      coverLetter: {
        title: '求职信生成',
        description: '生成专业求职信，提升申请成功率',
        estimatedTime: '10 分钟',
        benefits: ['针对性求职信', '突出匹配度', '增加回复率'],
      },
      jobTracker: {
        title: '投递追踪',
        description: '管理求职进度，追踪投递状态和面试安排',
        estimatedTime: '15 分钟',
        benefits: ['进度管理', '不错过机会', '数据分析'],
      },
      interviewPrep: {
        title: '面试准备',
        description: 'AI 模拟面试练习，提升面试通过率',
        estimatedTime: '20 分钟',
        benefits: ['实战练习', '即时反馈', '提升自信'],
      },
    },
    status: {
      pending: '待开始',
      inProgress: '进行中',
      completed: '已完成',
    },
    actions: {
      start: '开始',
      markComplete: '标记完成',
      goToFeature: '前往功能',
      useAgain: '再次使用',
      details: '详情',
      collapse: '收起',
      estimated: '预计',
    },
    details: {
      title: '详细说明',
    },
  },
} as const;
