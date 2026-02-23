/**
 * 全页面 SEO 配置
 * 为每个页面定义独立的 SEO 数据
 */

export interface PageSEO {
  title: string;
  description: string;
  keywords: string;
  canonical?: string;
  ogImage?: string;
  noindex?: boolean;
}

/**
 * 中文页面 SEO 配置
 */
export const zhSEO: Record<string, PageSEO> = {
  '/': {
    title: 'EvalShare - AI 简历评估诊断平台 | 免费 ATS 检测 | 留学生求职首选',
    description: 'EvalShare 是专业的 AI 简历评估诊断平台，提供 ATS 检测、简历优化、求职追踪等功能。已帮助 3,000+ 留学生获得 Google、Amazon、Meta 等大厂面试机会。免费试用，30 秒出结果。',
    keywords: 'AI 简历评估，ATS 检测，简历优化，留学生求职，简历诊断，求职工具，简历模板，面试准备，resume checker，ATS checker',
    canonical: 'https://www.evalshare.com/',
  },
  '/ats-checker': {
    title: 'ATS 简历检测与评分报告 | EvalShare',
    description: '上传英文简历，EvalShare ATS 检测引擎从结构、关键词、匹配度等维度打分，提前发现简历被机器筛掉的原因。免费版每日可用 5 次。',
    keywords: 'ATS 检测，简历评分，关键词匹配，求职筛选，简历兼容性，ATS 通过率',
    canonical: 'https://www.evalshare.com/ats-checker',
  },
  '/resume-editor': {
    title: '在线简历编辑器与专业模板 | EvalShare',
    description: '使用专业英文简历模板与在线编辑器，结合数据化要点提示，快速写出符合美企招聘标准的简历。支持 PDF/Word 导出。',
    keywords: '简历编辑器，英文简历模板，简历优化，PDF 简历，Word 简历',
    canonical: 'https://www.evalshare.com/resume-editor',
  },
  '/job-goal-planner': {
    title: '求职路线图与职业规划工具 | EvalShare',
    description: '根据目标岗位与时间线拆解求职任务，生成可执行的求职路线图，帮助你系统推进求职进度。支持日历同步与每日提醒。',
    keywords: '求职路线图，职业规划，求职计划，求职管理',
    canonical: 'https://www.evalshare.com/job-goal-planner',
  },
  '/job-tracker': {
    title: '投递追踪与面试进度管理 | EvalShare',
    description: '记录和跟踪每一份投递的公司、职位、状态与面试反馈，避免错过重要机会。支持看板视图与数据统计。',
    keywords: '投递追踪，面试管理，求职管理，申请跟踪',
    canonical: 'https://www.evalshare.com/job-tracker',
  },
  '/templates': {
    title: '英文简历模板与行业示例 | EvalShare',
    description: '精选适配美国招聘市场的英文简历模板与不同行业示例，帮助你快速搭建专业简历框架。所有模板 ATS 友好。',
    keywords: '简历模板，英文简历，行业简历示例，ATS 模板',
    canonical: 'https://www.evalshare.com/templates',
  },
  '/blog': {
    title: '留学生求职与简历技巧博客 | EvalShare',
    description: '汇总留学生求职经验、简历优化案例、面试技巧与签证信息，系统提升求职竞争力。每周更新。',
    keywords: '求职技巧博客，简历优化案例，面试经验，签证信息',
    canonical: 'https://www.evalshare.com/blog',
  },
  '/login': {
    title: '登录 EvalShare 账户',
    description: '登录 EvalShare，继续使用 ATS 检测、简历编辑、求职路线图和投递追踪等工具。',
    keywords: 'EvalShare 登录，账户登录',
    canonical: 'https://www.evalshare.com/login',
  },
  '/register': {
    title: '注册 EvalShare 免费账户',
    description: '注册 EvalShare 免费账户，保存简历、查看 ATS 报告，并解锁更多求职工具。无需信用卡。',
    keywords: 'EvalShare 注册，免费账户，求职工具',
    canonical: 'https://www.evalshare.com/register',
  },
  '/pricing': {
    title: '定价与会员方案 | EvalShare',
    description: '查看 EvalShare 的免费版、专业版和求职加速版定价方案，按次付费，无自动续费。7 天无理由退款。',
    keywords: 'EvalShare 定价，专业版，求职加速版，会员价格',
    canonical: 'https://www.evalshare.com/pricing',
  },
  '/about': {
    title: '关于 EvalShare',
    description: '了解 EvalShare 团队与产品背景，为什么我们专注为中国留学生和求职者提供简历与求职工具。',
    keywords: '关于 EvalShare，团队介绍，产品愿景',
    canonical: 'https://www.evalshare.com/about',
  },
  '/help': {
    title: '帮助中心 | EvalShare',
    description: '浏览 EvalShare 的帮助中心，快速查找关于账户、支付、ATS 检测、隐私与数据安全等常见问题的解答。',
    keywords: '帮助中心，常见问题，客服支持，退款，隐私与数据安全',
    canonical: 'https://www.evalshare.com/help',
  },
  '/contact': {
    title: '联系 EvalShare 团队',
    description: '如需商务合作、内容合作或产品反馈，欢迎通过联系页面与 EvalShare 团队取得联系。',
    keywords: '联系 EvalShare，商务合作，产品反馈',
    canonical: 'https://www.evalshare.com/contact',
  },
  '/privacy': {
    title: '隐私政策 | EvalShare',
    description: '了解 EvalShare 如何收集、使用和保护你的个人信息，以及你的相关权利。',
    keywords: '隐私政策，数据保护，个人信息',
    canonical: 'https://www.evalshare.com/privacy',
  },
  '/terms': {
    title: '服务条款 | EvalShare',
    description: '了解使用 EvalShare 服务时适用的条款与条件，以及用户责任和权利。',
    keywords: '服务条款，使用协议',
    canonical: 'https://www.evalshare.com/terms',
  },
  '/cookies': {
    title: 'Cookie 政策 | EvalShare',
    description: '了解 EvalShare 如何使用 Cookie 和类似技术，并学习如何管理你的 Cookie 偏好。',
    keywords: 'Cookie 政策，Cookie 设置',
    canonical: 'https://www.evalshare.com/cookies',
  },
  '/ai-interview': {
    title: 'AI 模拟面试与问答训练 | EvalShare',
    description: '使用 AI 面试助手练习常见面试问题，获得实时反馈与优化建议，为正式面试做准备。',
    keywords: 'AI 面试，模拟面试，面试训练',
    canonical: 'https://www.evalshare.com/ai-interview',
  },
  '/cover-letter': {
    title: 'AI 求职信生成与润色 | EvalShare',
    description: '基于目标职位与个人经历生成英文求职信草稿，并提供润色建议，提升投递质量。',
    keywords: '求职信生成，英文求职信，AI 写作',
    canonical: 'https://www.evalshare.com/cover-letter',
  },
  '/job-description': {
    title: '职位描述解析与要点提取 | EvalShare',
    description: '粘贴职位描述，AI 帮你提取核心要求与关键词，指导简历和面试准备方向。',
    keywords: '职位描述解析，JD 分析，关键词提取',
    canonical: 'https://www.evalshare.com/job-description',
  },
  '/cold-email': {
    title: '冷邮件联系招聘方模板 | EvalShare',
    description: '使用冷邮件模板与 AI 辅助生成邮件内容，提高联系招聘方和内推人的成功率。',
    keywords: '冷邮件模板，内推邮件，求职邮件',
    canonical: 'https://www.evalshare.com/cold-email',
  },
  '/interview-prep': {
    title: '面试准备与题库 | EvalShare',
    description: '汇总高频面试问题与答题技巧，包括行为面试、技术面试、案例面试等类型，助你从容应对。',
    keywords: '面试准备，面试题库，答题技巧',
    canonical: 'https://www.evalshare.com/interview-prep',
  },
  '/salary-guide': {
    title: '薪资指南与谈判技巧 | EvalShare',
    description: '了解美国科技行业薪资水平与谈判策略，帮助你争取更好的薪酬待遇。',
    keywords: '薪资指南，薪资谈判，科技行业薪资',
    canonical: 'https://www.evalshare.com/salary-guide',
  },
  '/visa-info': {
    title: '签证资讯与 H1B 指南 | EvalShare',
    description: '汇总 H1B、OPT、CPT 等签证资讯与申请指南，帮助留学生顺利留美工作。',
    keywords: '签证资讯，H1B，OPT，CPT，留学生签证',
    canonical: 'https://www.evalshare.com/visa-info',
  },
  '/careers': {
    title: '加入我们 | EvalShare',
    description: '查看 EvalShare 的开放职位，与我们一起帮助更多留学生实现美国求职梦想。',
    keywords: 'EvalShare 招聘，加入我们',
    canonical: 'https://www.evalshare.com/careers',
  },
  '/partners': {
    title: '合作伙伴 | EvalShare',
    description: '了解 EvalShare 的合作伙伴计划，与我们一起为求职者提供更全面的服务。',
    keywords: 'EvalShare 合作伙伴',
    canonical: 'https://www.evalshare.com/partners',
  },
  '/refund-policy': {
    title: '退款与取消政策 | EvalShare',
    description: '了解 EvalShare 的退款政策与取消流程，7 天无理由退款。',
    keywords: '退款政策，取消订单',
    canonical: 'https://www.evalshare.com/refund-policy',
  },
  '/gift-card-payment': {
    title: '礼品卡支付说明 | EvalShare',
    description: '了解如何使用 Amazon、Apple 等礼品卡支付 EvalShare 服务。',
    keywords: '礼品卡支付，Amazon 礼品卡，Apple 礼品卡',
    canonical: 'https://www.evalshare.com/gift-card-payment',
  },
  '/changelog': {
    title: '更新日志 | EvalShare',
    description: '查看 EvalShare 的产品更新记录，了解最新功能与改进。',
    keywords: '更新日志，产品更新',
    canonical: 'https://www.evalshare.com/changelog',
  },
};

/**
 * 英文页面 SEO 配置
 */
export const enSEO: Record<string, PageSEO> = {
  '/en': {
    title: 'EvalShare - AI Resume Checker & ATS Scanner | Free Analysis',
    description: 'EvalShare is a professional AI resume evaluation platform providing ATS checking, resume optimization, and job tracking. Helped 3,000+ users land interviews at Google, Amazon, Meta. Free trial available.',
    keywords: 'AI resume checker，ATS scanner，resume optimizer，job search tools，resume template，interview prep',
    canonical: 'https://www.evalshare.com/en',
  },
  '/en/ats-checker': {
    title: 'ATS Resume Checker & Score Report | EvalShare',
    description: 'Upload your English resume and get instant AI-powered ATS compatibility analysis. Identify formatting issues and keyword gaps. 5 free checks daily.',
    keywords: 'ATS checker，resume score，keyword matching，job application',
    canonical: 'https://www.evalshare.com/en/ats-checker',
  },
  '/en/resume-editor': {
    title: 'Online Resume Editor & Professional Templates | EvalShare',
    description: 'Create ATS-optimized resumes with our smart editor and professional templates. Export to PDF or Word. Built for US job market.',
    keywords: 'resume editor，resume templates，ATS friendly resume',
    canonical: 'https://www.evalshare.com/en/resume-editor',
  },
  '/en/job-tracker': {
    title: 'Job Application Tracker & Interview Management | EvalShare',
    description: 'Track every job application, interview, and follow-up. Kanban board and statistics included.',
    keywords: 'job tracker，application tracker，interview management',
    canonical: 'https://www.evalshare.com/en/job-tracker',
  },
  '/en/pricing': {
    title: 'Pricing Plans | EvalShare',
    description: 'Choose from Free, Pro, and Career Boost plans. Pay-as-you-go, no auto-renewal. 7-day money-back guarantee.',
    keywords: 'EvalShare pricing，Pro plan，Career Boost',
    canonical: 'https://www.evalshare.com/en/pricing',
  },
  '/en/blog': {
    title: 'Job Search & Resume Tips Blog | EvalShare',
    description: 'Articles on US job search strategies, resume optimization, interview tips and visa information tailored for international students.',
    keywords: 'job search blog，resume tips，interview advice，visa information',
    canonical: 'https://www.evalshare.com/en/blog',
  },
  '/en/login': {
    title: 'Sign in to EvalShare',
    description: 'Sign in to EvalShare to keep using ATS checks, resume editor, job tracker and more career tools.',
    keywords: 'EvalShare login，account sign in',
    canonical: 'https://www.evalshare.com/en/login',
  },
  '/en/register': {
    title: 'Create Your Free EvalShare Account',
    description: 'Sign up for a free EvalShare account to save resumes, view ATS reports and unlock more job search tools. No credit card required.',
    keywords: 'EvalShare sign up，free account，job tools',
    canonical: 'https://www.evalshare.com/en/register',
  },
  '/en/about': {
    title: 'About EvalShare',
    description: 'Learn about EvalShare team and our mission to help international students succeed in US job market.',
    keywords: 'About EvalShare，team，mission',
    canonical: 'https://www.evalshare.com/en/about',
  },
  '/en/help': {
    title: 'Help Center | EvalShare',
    description: 'Browse EvalShare help center for answers about account，payment，ATS checking，privacy and data security.',
    keywords: 'help center，FAQ，customer support',
    canonical: 'https://www.evalshare.com/en/help',
  },
  '/en/contact': {
    title: 'Contact Us | EvalShare',
    description: 'Get in touch with EvalShare team for business partnerships，content collaboration or product feedback.',
    keywords: 'contact EvalShare，business inquiry',
    canonical: 'https://www.evalshare.com/en/contact',
  },
  '/en/privacy': {
    title: 'Privacy Policy | EvalShare',
    description: 'Learn how EvalShare collects，uses and protects your personal information.',
    keywords: 'privacy policy，data protection',
    canonical: 'https://www.evalshare.com/en/privacy',
  },
  '/en/terms': {
    title: 'Terms of Service | EvalShare',
    description: 'Review EvalShare terms of service and user responsibilities.',
    keywords: 'terms of service，user agreement',
    canonical: 'https://www.evalshare.com/en/terms',
  },
  '/en/cookies': {
    title: 'Cookie Policy | EvalShare',
    description: 'Learn how EvalShare uses cookies and similar technologies.',
    keywords: 'cookie policy，cookie settings',
    canonical: 'https://www.evalshare.com/en/cookies',
  },
  '/en/interview-prep': {
    title: 'Interview Prep & Question Bank | EvalShare',
    description: 'Practice common interview questions with AI feedback. Behavioral，technical and case interview preparation.',
    keywords: 'interview prep，interview questions，mock interview',
    canonical: 'https://www.evalshare.com/en/interview-prep',
  },
  '/en/salary-guide': {
    title: 'Salary Guide & Negotiation Tips | EvalShare',
    description: 'Understand US tech industry salary levels and negotiation strategies.',
    keywords: 'salary guide，salary negotiation，tech salary',
    canonical: 'https://www.evalshare.com/en/salary-guide',
  },
  '/en/visa-info': {
    title: 'Visa Info & H1B Guide | EvalShare',
    description: 'Resources for H1B，OPT，CPT visa applications and status maintenance.',
    keywords: 'visa info，H1B，OPT，CPT',
    canonical: 'https://www.evalshare.com/en/visa-info',
  },
  '/en/careers': {
    title: 'Careers at EvalShare',
    description: 'Join EvalShare and help more international students achieve their US career dreams.',
    keywords: 'EvalShare careers，jobs',
    canonical: 'https://www.evalshare.com/en/careers',
  },
  '/en/partners': {
    title: 'Partners | EvalShare',
    description: 'Learn about EvalShare partner program.',
    keywords: 'EvalShare partners',
    canonical: 'https://www.evalshare.com/en/partners',
  },
  '/en/refund-policy': {
    title: 'Refund & Cancel Policy | EvalShare',
    description: 'Understand EvalShare refund policy and cancellation process. 7-day no-questions-asked refund.',
    keywords: 'refund policy，cancel order',
    canonical: 'https://www.evalshare.com/en/refund-policy',
  },
  '/en/gift-card-payment': {
    title: 'Gift Card Payment | EvalShare',
    description: 'Learn how to pay with Amazon，Apple and other gift cards.',
    keywords: 'gift card payment，Amazon gift card',
    canonical: 'https://www.evalshare.com/en/gift-card-payment',
  },
  '/en/resources/checklist': {
    title: 'Pre-Submission Resume Checklist | EvalShare',
    description: 'A concise checklist to review before submitting your resume to ensure ATS compatibility and US hiring standards.',
    keywords: 'resume checklist，ATS checklist',
    canonical: 'https://www.evalshare.com/en/resources/checklist',
  },
  '/en/resources/tech-keywords': {
    title: 'Top Keywords for Tech Resumes | EvalShare',
    description: 'High-signal keywords for software，data，and product roles to optimize your resume for ATS and hiring managers.',
    keywords: 'tech resume keywords，ATS keywords',
    canonical: 'https://www.evalshare.com/en/resources/tech-keywords',
  },
};

/**
 * 根据路径获取 SEO 配置
 */
export function getPageSEO(path: string, isEnglish: boolean = false): PageSEO | null {
  const seo = isEnglish ? enSEO[path] : zhSEO[path];
  
  if (!seo && isEnglish) {
    // 英文页面 fallback 到首页
    return enSEO['/en'];
  }
  
  if (!seo) {
    // 中文页面 fallback 到首页
    return zhSEO['/'];
  }
  
  return seo;
}

/**
 * 生成结构化数据（JSON-LD）
 */
export function generateStructuredData(path: string, isEnglish: boolean = false) {
  const seo = getPageSEO(path, isEnglish);
  if (!seo) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: seo.title,
    description: seo.description,
    url: seo.canonical || `https://www.evalshare.com${path}`,
    inLanguage: isEnglish ? 'en-US' : 'zh-CN',
  };
}
