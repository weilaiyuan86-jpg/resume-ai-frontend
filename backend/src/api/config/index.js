/**
 * 站点配置 API 路由
 * Site Config API Routes
 */

import { Router } from 'express';
import { query } from '../../database/index.js';

const router = Router();

// 内存缓存（生产环境应使用 Redis）
let configCache = null;
let cacheTime = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 分钟

export function clearConfigCache() {
  configCache = null;
  cacheTime = null;
}

const defaultConfig = {
  siteName: 'EvalShare',
  siteUrl: 'https://evalshare.com',
  supportEmail: 'support@evalshare.com',
  supportPhone: '+1 (555) 123-4567',
  supportAddress: 'San Francisco, CA',
  supportPhoneEn: '+1 (555) 123-4567',
  supportAddressEn: 'San Francisco, CA',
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
  },
  footer: {
    columns: [
      {
        title: '支持',
        links: [
          { name: '帮助中心', href: '/about' },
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
    paymentBadges: ['Visa', 'Mastercard', 'American Express', 'Bitcoin / USDT', 'Amazon Gift Card', 'Apple Gift Card'],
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
  features: {
    // 聊天机器人
    enableChatbot: true,
    enableAtsFloat: true,
    atsFloatDefaultCollapsed: false,
    // 首页模块开关
    enablePainPoints: true,        // 痛点共鸣区
    enableFeaturesGrid: true,      // 功能展示网格
    enableReportDemo: true,        // 报告演示
    enableTestimonials: true,      // 评价墙
    enableProcessSteps: true,      // 流程步骤
    enableFAQ: true,               // FAQ
    enableCTA: true,               // 底部CTA
    enableHomepagePricing: true,   // 定价
    enableHomepageTestimonials: true,  // 旧版评价（兼容）
    enableHomepageHowItWorks: true,    // 旧版流程（兼容）
    enableHomepageTemplates: false,
    // 分析
    enableAnalytics: true,
    enableAnalyticsBanner: true,
  },
  configVersion: 1,
};

/**
 * 获取站点配置
 * GET /api/config
 */
router.get('/', async (req, res) => {
  try {
    if (configCache && cacheTime && Date.now() - cacheTime < CACHE_TTL) {
      return res.json({
        success: true,
        data: { config: configCache },
        cached: true,
      });
    }

    let stored = null;
    try {
      const result = await query(
        'SELECT value FROM admin_settings WHERE key = $1 LIMIT 1',
        ['site_config_public'],
      );
      stored = result.rows[0]?.value;
    } catch (dbError) {
      // 数据库不可用时，使用默认配置
      console.log('Database not available for config, using defaults');
    }

    const merged = {
      ...defaultConfig,
      ...(stored || {}),
      header: {
        ...defaultConfig.header,
        ...(stored?.header || {}),
      },
      footer: {
        ...defaultConfig.footer,
        ...(stored?.footer || {}),
      },
      homepage: {
        ...defaultConfig.homepage,
        ...(stored?.homepage || {}),
      },
      atsChecker: {
        ...defaultConfig.atsChecker,
        ...(stored?.atsChecker || {}),
      },
      features: {
        ...defaultConfig.features,
        ...(stored?.features || {}),
      },
      analytics: {
        ...defaultConfig.analytics,
        ...(stored?.analytics || {}),
      },
      pages: {
        ...defaultConfig.pages,
        ...(stored?.pages || {}),
      },
      configVersion: defaultConfig.configVersion,
    };

    configCache = merged;
    cacheTime = Date.now();

    res.json({
      success: true,
      data: { config: merged },
    });
  } catch (error) {
    console.error('Config API error:', error);
    // 返回默认配置而不是错误
    res.json({
      success: true,
      data: { config: defaultConfig },
    });
  }
});

/**
 * 更新站点配置（需要管理员权限）
 * PUT /api/config
 */
router.put('/', async (req, res) => {
  try {
    // TODO: 验证管理员权限
    // const user = req.user;
    // if (!user || !['super_admin', 'admin'].includes(user.role)) {
    //   return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: '无权访问' } });
    // }

    const newConfig = req.body;
    
    // 验证配置版本
    if (newConfig.configVersion !== defaultConfig.configVersion) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '配置版本不匹配，请刷新页面后重试',
        },
      });
    }

    // TODO: 保存到数据库
    // await db.config.update({ id: 'default' }, newConfig);

    // 更新缓存
    configCache = { ...newConfig, configVersion: newConfig.configVersion + 1 };
    cacheTime = Date.now();

    res.json({
      success: true,
      data: { config: configCache },
      message: '配置更新成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '更新配置失败',
      },
    });
  }
});

router.get('/payment-flags', async (req, res) => {
  try {
    const fallbackConfig = {
      stripe: {
        enabled: false,
        testMode: true,
        publicKey: '',
        secretKey: '',
        webhookSecret: '',
      },
      paypal: {
        enabled: false,
        sandbox: true,
        clientId: '',
        clientSecret: '',
      },
      alipay: {
        enabled: false,
        appId: '',
        privateKey: '',
        publicKey: '',
        alipayPublicKey: '',
      },
      wechatPay: {
        enabled: false,
        mchId: '',
        appId: '',
        apiKey: '',
        apiV3Key: '',
      },
    };

    const result = await query(
      'SELECT value FROM admin_settings WHERE key = $1 LIMIT 1',
      ['payment_config'],
    );

    const stored = result.rows[0]?.value || {};
    const config = {
      ...fallbackConfig,
      ...stored,
      stripe: {
        ...fallbackConfig.stripe,
        ...(stored.stripe || {}),
      },
      paypal: {
        ...fallbackConfig.paypal,
        ...(stored.paypal || {}),
      },
      alipay: {
        ...fallbackConfig.alipay,
        ...(stored.alipay || {}),
      },
      wechatPay: {
        ...fallbackConfig.wechatPay,
        ...(stored.wechatPay || {}),
      },
    };

    let activeProviderId = null;

    if (
      config.stripe.enabled &&
      config.stripe.publicKey &&
      config.stripe.secretKey
    ) {
      activeProviderId = 'stripe';
    } else if (
      config.paypal.enabled &&
      config.paypal.clientId &&
      config.paypal.clientSecret
    ) {
      activeProviderId = 'paypal';
    } else if (
      config.alipay.enabled &&
      config.alipay.appId &&
      config.alipay.privateKey
    ) {
      activeProviderId = 'alipay';
    } else if (
      config.wechatPay.enabled &&
      config.wechatPay.mchId &&
      config.wechatPay.apiKey
    ) {
      activeProviderId = 'wechatPay';
    }

    const flags = {
      activeProviderId,
      useOnZh: !!activeProviderId,
      useOnEn: !!activeProviderId,
    };

    res.json({
      success: true,
      data: flags,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取支付配置失败',
      },
    });
  }
});

/**
 * 清除配置缓存（管理员）
 * POST /api/config/clear-cache
 */
router.post('/clear-cache', async (req, res) => {
  clearConfigCache();

  res.json({
    success: true,
    message: '缓存已清除',
  });
});

export { router as configRouter };
