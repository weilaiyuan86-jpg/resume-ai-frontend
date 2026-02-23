/**
 * 会员权益系统常量定义
 * 支持中英文两套独立配置
 * 
 * 功能分类：
 * - 自研功能：平台已实现的功能
 * - 第三方对接：需对接外部平台的功能（标记 external: true）
 */

// ==================== 中文权益配置 ====================

// 权益定义 - 中文
export const ENTITLEMENT_DEFINITIONS_ZH = {
  // ========== 自研功能 - 简历工具 ==========
  
  // ATS检测
  ats_check: {
    key: 'ats_check',
    name: 'ATS简历检测',
    description: 'AI深度分析简历与岗位匹配度，识别关键词缺口，优化通过率',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  // AI润色
  ai_polish: {
    key: 'ai_polish',
    name: 'AI智能润色',
    description: '基于STAR法则优化简历描述，提升专业性和影响力',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  // AI简历生成
  ai_generation: {
    key: 'ai_generation',
    name: 'AI简历生成',
    description: '从零生成完整简历，支持多岗位智能适配',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  // 简历存储
  resume_storage: {
    key: 'resume_storage',
    name: '简历存储',
    description: '云端保存简历版本，支持历史版本管理',
    unit: '份',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  // 简历导出
  resume_export: {
    key: 'resume_export',
    name: '简历导出',
    description: '导出PDF/Word格式简历，支持ATS友好格式',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  // 模板使用
  template_access: {
    key: 'template_access',
    name: '高级模板',
    description: '使用专业设计简历模板，覆盖15+行业',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  // 关键词分析
  keyword_analysis: {
    key: 'keyword_analysis',
    name: '关键词分析',
    description: '深度分析岗位JD关键词，提供匹配度报告',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  // ========== 自研功能 - 面试工具 ==========
  
  // AI模拟面试
  ai_interview: {
    key: 'ai_interview',
    name: 'AI模拟面试',
    description: '基于目标岗位的智能面试练习，含常见问题库',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'interview',
    external: false,
  },
  
  // 面试表现分析
  interview_analysis: {
    key: 'interview_analysis',
    name: '面试表现分析',
    description: 'AI分析面试回答质量，提供改进建议',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'interview',
    external: false,
  },
  
  // ========== 自研功能 - 求职管理 ==========
  
  // 求职追踪
  job_tracking: {
    key: 'job_tracking',
    name: '求职追踪',
    description: '管理求职进度，追踪投递状态和面试安排',
    unit: '个',
    resetPeriod: 'never',
    category: 'job_search',
    external: false,
  },
  
  // 求职信生成
  cover_letter: {
    key: 'cover_letter',
    name: '求职信生成',
    description: 'AI生成针对性求职信(Cover Letter)',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'job_search',
    external: false,
  },
  
  // 薪资洞察
  salary_insights: {
    key: 'salary_insights',
    name: '薪资洞察',
    description: '查看岗位薪资数据和市场趋势分析',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'job_search',
    external: false,
  },
  
  // ========== 第三方对接功能（暂不可用）==========
  
  // 职业咨询 - 需对接第三方
  career_consulting: {
    key: 'career_consulting',
    name: '职业咨询',
    description: '1对1职业咨询服务，专业顾问指导（即将上线，需第三方对接）',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  // 人工简历精修 - 需对接第三方
  resume_review_human: {
    key: 'resume_review_human',
    name: '人工简历精修',
    description: '专家深度修改简历（即将上线，需第三方对接）',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  // 真人模拟面试 - 需对接第三方
  mock_interview_live: {
    key: 'mock_interview_live',
    name: '真人模拟面试',
    description: '与行业专家1v1模拟面试（即将上线，需第三方对接）',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  // 1对1求职教练 - 需对接第三方
  career_coach: {
    key: 'career_coach',
    name: '1对1求职教练',
    description: '专属求职教练全程指导（即将上线，需第三方对接）',
    unit: '次',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  // 岗位内推 - 需对接第三方
  job_referral: {
    key: 'job_referral',
    name: '岗位内推',
    description: '优先匹配内推机会（即将上线，需第三方对接）',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'external',
    external: true,
    comingSoon: true,
  },
};

// 各套餐权益配置 - 中文（基于竞品分析优化）
export const PLAN_ENTITLEMENTS_ZH = {
  free: {
    // === 简历工具 ===
    ats_check: { limit: 5, period: 'monthly' },        // 提升至5次，比竞品更慷慨
    ai_polish: { limit: 3, period: 'monthly' },        // 3次体验AI能力
    ai_generation: { limit: 1, period: 'monthly' },    // 1次完整生成体验
    resume_storage: { limit: 3, period: 'never' },     // 3份基础存储
    resume_export: { limit: 1, period: 'monthly' },    // 1次导出带水印
    template_access: { limit: 5, period: 'never' },    // 5个基础模板
    keyword_analysis: { limit: 3, period: 'monthly' }, // 3次关键词分析
    
    // === 面试工具 ===
    ai_interview: { limit: 1, period: 'monthly' },     // 1次AI面试体验
    interview_analysis: { limit: 0, period: 'monthly' }, // 分析需付费
    
    // === 求职管理 ===
    job_tracking: { limit: 3, period: 'never' },       // 3个职位追踪
    cover_letter: { limit: 0, period: 'monthly' },     // 求职信需付费
    salary_insights: { limit: 1, period: 'monthly' },  // 1次薪资查询
    
    // === 第三方功能（暂不可用）===
    career_consulting: { limit: 0, period: 'monthly' },
    resume_review_human: { limit: 0, period: 'monthly' },
    mock_interview_live: { limit: 0, period: 'monthly' },
    career_coach: { limit: 0, period: 'monthly' },
    job_referral: { limit: 0, period: 'never' },
  },
  
  pro: {
    // === 简历工具 ===
    ats_check: { limit: -1, period: 'monthly' },       // 无限ATS检测
    ai_polish: { limit: -1, period: 'monthly' },       // 无限AI润色
    ai_generation: { limit: 10, period: 'monthly' },   // 10次生成
    resume_storage: { limit: 20, period: 'never' },    // 20份存储
    resume_export: { limit: -1, period: 'monthly' },   // 无限导出无水印
    template_access: { limit: -1, period: 'never' },   // 全部模板
    keyword_analysis: { limit: -1, period: 'never' },  // 无限关键词分析
    
    // === 面试工具 ===
    ai_interview: { limit: 10, period: 'monthly' },    // 10次AI面试
    interview_analysis: { limit: 5, period: 'monthly' }, // 5次分析
    
    // === 求职管理 ===
    job_tracking: { limit: 20, period: 'never' },      // 20个职位追踪
    cover_letter: { limit: 5, period: 'monthly' },     // 5次求职信
    salary_insights: { limit: 10, period: 'monthly' }, // 10次薪资洞察
    
    // === 第三方功能（暂不可用）===
    career_consulting: { limit: 0, period: 'monthly' },
    resume_review_human: { limit: 0, period: 'monthly' },
    mock_interview_live: { limit: 0, period: 'monthly' },
    career_coach: { limit: 0, period: 'monthly' },
    job_referral: { limit: 0, period: 'never' },
  },
  
  career: {
    // === 简历工具 ===
    ats_check: { limit: -1, period: 'monthly' },       // 无限
    ai_polish: { limit: -1, period: 'monthly' },       // 无限
    ai_generation: { limit: -1, period: 'monthly' },   // 无限
    resume_storage: { limit: -1, period: 'never' },    // 无限
    resume_export: { limit: -1, period: 'monthly' },   // 无限
    template_access: { limit: -1, period: 'never' },   // 无限
    keyword_analysis: { limit: -1, period: 'never' },  // 无限
    
    // === 面试工具 ===
    ai_interview: { limit: -1, period: 'monthly' },    // 无限
    interview_analysis: { limit: -1, period: 'monthly' }, // 无限
    
    // === 求职管理 ===
    job_tracking: { limit: -1, period: 'never' },      // 无限
    cover_letter: { limit: -1, period: 'monthly' },    // 无限
    salary_insights: { limit: -1, period: 'monthly' }, // 无限
    
    // === 第三方功能（暂不可用，标记为即将上线）===
    career_consulting: { limit: 1, period: 'monthly', note: '第三方对接中' },
    resume_review_human: { limit: 1, period: 'monthly', note: '第三方对接中' },
    mock_interview_live: { limit: 1, period: 'quarterly', note: '第三方对接中' },
    career_coach: { limit: 1, period: 'quarterly', note: '第三方对接中' },
    job_referral: { limit: -1, period: 'never', note: '第三方对接中' },
  },
};

// ==================== 英文权益配置 ====================

// 权益定义 - 英文
export const ENTITLEMENT_DEFINITIONS_EN = {
  // ========== Self-hosted Features - Resume Tools ==========
  
  ats_check: {
    key: 'ats_check',
    name: 'ATS Resume Check',
    description: 'AI-powered resume analysis against job descriptions with keyword matching',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  ai_polish: {
    key: 'ai_polish',
    name: 'AI Resume Polish',
    description: 'Optimize resume content using STAR method for maximum impact',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  ai_generation: {
    key: 'ai_generation',
    name: 'AI Resume Generator',
    description: 'Generate complete resume from scratch with AI assistance',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  resume_storage: {
    key: 'resume_storage',
    name: 'Resume Storage',
    description: 'Cloud storage for resume versions with history management',
    unit: 'resumes',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  resume_export: {
    key: 'resume_export',
    name: 'Resume Export',
    description: 'Export to PDF/Word with ATS-friendly formatting',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  template_access: {
    key: 'template_access',
    name: 'Premium Templates',
    description: 'Access all professional resume templates covering 15+ industries',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  keyword_analysis: {
    key: 'keyword_analysis',
    name: 'Keyword Analysis',
    description: 'Deep analysis of job description keywords with match score',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'resume',
    external: false,
  },
  
  linkedin_optimizer: {
    key: 'linkedin_optimizer',
    name: 'LinkedIn Optimizer',
    description: 'Optimize LinkedIn profile for recruiter visibility',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'resume',
    external: false,
  },
  
  // ========== Self-hosted Features - Interview Tools ==========
  
  ai_interview: {
    key: 'ai_interview',
    name: 'AI Mock Interview',
    description: 'AI-powered interview practice tailored to your target role',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'interview',
    external: false,
  },
  
  interview_analysis: {
    key: 'interview_analysis',
    name: 'Interview Analysis',
    description: 'AI analysis of interview responses with improvement tips',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'interview',
    external: false,
  },
  
  // ========== Self-hosted Features - Job Search ==========
  
  job_tracking: {
    key: 'job_tracking',
    name: 'Job Application Tracker',
    description: 'Manage applications and track interview progress',
    unit: 'count',
    resetPeriod: 'never',
    category: 'job_search',
    external: false,
  },
  
  cover_letter: {
    key: 'cover_letter',
    name: 'Cover Letter Generator',
    description: 'AI-generated tailored cover letters for each application',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'job_search',
    external: false,
  },
  
  salary_insights: {
    key: 'salary_insights',
    name: 'Salary Insights',
    description: 'Access salary data and market trends for your target roles',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'job_search',
    external: false,
  },
  
  // ========== External Services (Coming Soon) ==========
  
  career_consulting: {
    key: 'career_consulting',
    name: 'Career Consulting',
    description: '1-on-1 career consulting with professional advisors (Coming Soon - External)',
    unit: 'sessions',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  resume_review_human: {
    key: 'resume_review_human',
    name: 'Expert Resume Review',
    description: 'In-depth resume review by industry experts (Coming Soon - External)',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  mock_interview_live: {
    key: 'mock_interview_live',
    name: 'Live Mock Interview',
    description: 'Practice with industry experts in real-time (Coming Soon - External)',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  career_coach: {
    key: 'career_coach',
    name: '1-on-1 Career Coach',
    description: 'Dedicated career coach for personalized guidance (Coming Soon - External)',
    unit: 'times',
    resetPeriod: 'monthly',
    category: 'external',
    external: true,
    comingSoon: true,
  },
  
  job_referral: {
    key: 'job_referral',
    name: 'Job Referral Network',
    description: 'Priority access to referral opportunities (Coming Soon - External)',
    unit: 'boolean',
    resetPeriod: 'never',
    category: 'external',
    external: true,
    comingSoon: true,
  },
};

// 各套餐权益配置 - 英文（基于竞品分析，比中文更慷慨）
export const PLAN_ENTITLEMENTS_EN = {
  free: {
    // === Resume Tools ===
    ats_check: { limit: 10, period: 'monthly' },       // More generous for competitive EN market
    ai_polish: { limit: 5, period: 'monthly' },
    ai_generation: { limit: 3, period: 'monthly' },
    resume_storage: { limit: 5, period: 'never' },
    resume_export: { limit: 3, period: 'monthly' },    // Export without watermark
    template_access: { limit: 10, period: 'never' },
    keyword_analysis: { limit: 5, period: 'monthly' },
    linkedin_optimizer: { limit: 1, period: 'monthly' }, // EN market specific
    
    // === Interview Tools ===
    ai_interview: { limit: 2, period: 'monthly' },
    interview_analysis: { limit: 1, period: 'monthly' },
    
    // === Job Search ===
    job_tracking: { limit: 5, period: 'never' },
    cover_letter: { limit: 1, period: 'monthly' },
    salary_insights: { limit: 3, period: 'monthly' },
    
    // === External Services ===
    career_consulting: { limit: 0, period: 'monthly' },
    resume_review_human: { limit: 0, period: 'monthly' },
    mock_interview_live: { limit: 0, period: 'monthly' },
    career_coach: { limit: 0, period: 'monthly' },
    job_referral: { limit: 0, period: 'never' },
  },
  
  pro: {
    // === Resume Tools ===
    ats_check: { limit: -1, period: 'monthly' },
    ai_polish: { limit: -1, period: 'monthly' },
    ai_generation: { limit: 20, period: 'monthly' },   // More than CN version
    resume_storage: { limit: -1, period: 'never' },
    resume_export: { limit: -1, period: 'monthly' },
    template_access: { limit: -1, period: 'never' },
    keyword_analysis: { limit: -1, period: 'never' },
    linkedin_optimizer: { limit: 5, period: 'monthly' }, // EN market specific
    
    // === Interview Tools ===
    ai_interview: { limit: 20, period: 'monthly' },    // More than CN version
    interview_analysis: { limit: 10, period: 'monthly' },
    
    // === Job Search ===
    job_tracking: { limit: 50, period: 'never' },      // More than CN version
    cover_letter: { limit: 10, period: 'monthly' },
    salary_insights: { limit: -1, period: 'monthly' },
    
    // === External Services ===
    career_consulting: { limit: 0, period: 'monthly' },
    resume_review_human: { limit: 0, period: 'monthly' },
    mock_interview_live: { limit: 0, period: 'monthly' },
    career_coach: { limit: 0, period: 'monthly' },
    job_referral: { limit: 0, period: 'never' },
  },
  
  career: {
    // === Resume Tools ===
    ats_check: { limit: -1, period: 'monthly' },
    ai_polish: { limit: -1, period: 'monthly' },
    ai_generation: { limit: -1, period: 'monthly' },
    resume_storage: { limit: -1, period: 'never' },
    resume_export: { limit: -1, period: 'monthly' },
    template_access: { limit: -1, period: 'never' },
    keyword_analysis: { limit: -1, period: 'never' },
    linkedin_optimizer: { limit: -1, period: 'monthly' },
    
    // === Interview Tools ===
    ai_interview: { limit: -1, period: 'monthly' },
    interview_analysis: { limit: -1, period: 'monthly' },
    
    // === Job Search ===
    job_tracking: { limit: -1, period: 'never' },
    cover_letter: { limit: -1, period: 'monthly' },
    salary_insights: { limit: -1, period: 'monthly' },
    
    // === External Services (Coming Soon) ===
    career_consulting: { limit: 2, period: 'monthly', note: 'External partner integration pending' },
    resume_review_human: { limit: 2, period: 'monthly', note: 'External partner integration pending' },
    mock_interview_live: { limit: 1, period: 'monthly', note: 'External partner integration pending' },
    career_coach: { limit: 1, period: 'monthly', note: 'External partner integration pending' },
    job_referral: { limit: -1, period: 'never', note: 'External partner integration pending' },
  },
};

// ==================== 通用配置 ====================

// 套餐标签 - 多语言
export const PLAN_LABELS = {
  zh: {
    free: '免费版',
    pro: '专业版',
    career: '求职加速版',
  },
  en: {
    free: 'Free',
    pro: 'Pro',
    career: 'Career Accelerator',
  },
};

// 套餐定价（显示用）
export const PLAN_PRICING = {
  zh: {
    free: { monthly: 0, yearly: 0, yearlyDiscount: 0 },
    pro: { monthly: 29, yearly: 199, yearlyDiscount: 43, unit: 'CNY' },
    career: { monthly: 99, yearly: 699, yearlyDiscount: 41, unit: 'CNY' },
  },
  en: {
    free: { monthly: 0, yearly: 0, yearlyDiscount: 0 },
    pro: { monthly: 9.9, yearly: 79, yearlyDiscount: 33, unit: 'USD' },
    career: { monthly: 29, yearly: 249, yearlyDiscount: 28, unit: 'USD' },
  },
};

// 订单状态
export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};

export const ORDER_STATUS_LABELS = {
  zh: {
    pending: '待支付',
    paid: '已支付',
    failed: '支付失败',
    refunded: '已退款',
    cancelled: '已取消',
  },
  en: {
    pending: 'Pending',
    paid: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded',
    cancelled: 'Cancelled',
  },
};

// 支付方法
export const PAYMENT_METHODS = {
  STRIPE: 'stripe',
  PAYPAL: 'paypal',
  ALIPAY: 'alipay',
  WECHAT: 'wechat',
};

// ==================== 获取配置函数 ====================

/**
 * 根据语言获取权益定义
 * @param {string} lang - 语言代码 'zh' 或 'en'
 * @returns {Object} 权益定义
 */
export function getEntitlementDefinitions(lang = 'zh') {
  return lang === 'en' ? ENTITLEMENT_DEFINITIONS_EN : ENTITLEMENT_DEFINITIONS_ZH;
}

/**
 * 根据语言获取套餐权益配置
 * @param {string} lang - 语言代码 'zh' 或 'en'
 * @returns {Object} 套餐权益配置
 */
export function getPlanEntitlements(lang = 'zh') {
  return lang === 'en' ? PLAN_ENTITLEMENTS_EN : PLAN_ENTITLEMENTS_ZH;
}

/**
 * 获取完整配置（用于后台管理）
 * @returns {Object} 包含中英文的完整配置
 */
export function getFullEntitlementConfig() {
  return {
    zh: {
      definitions: ENTITLEMENT_DEFINITIONS_ZH,
      plans: PLAN_ENTITLEMENTS_ZH,
      pricing: PLAN_PRICING.zh,
    },
    en: {
      definitions: ENTITLEMENT_DEFINITIONS_EN,
      plans: PLAN_ENTITLEMENTS_EN,
      pricing: PLAN_PRICING.en,
    },
  };
}

/**
 * 获取自研功能列表（排除第三方对接功能）
 * @param {string} lang - 语言代码
 * @returns {Object} 自研功能定义
 */
export function getSelfHostedEntitlements(lang = 'zh') {
  const definitions = getEntitlementDefinitions(lang);
  return Object.fromEntries(
    Object.entries(definitions).filter(([_, def]) => !def.external)
  );
}

/**
 * 获取第三方对接功能列表
 * @param {string} lang - 语言代码
 * @returns {Object} 第三方功能定义
 */
export function getExternalEntitlements(lang = 'zh') {
  const definitions = getEntitlementDefinitions(lang);
  return Object.fromEntries(
    Object.entries(definitions).filter(([_, def]) => def.external)
  );
}

// 为了向后兼容，保留原有导出
export const ENTITLEMENT_DEFINITIONS = ENTITLEMENT_DEFINITIONS_ZH;
export const PLAN_ENTITLEMENTS = PLAN_ENTITLEMENTS_ZH;
