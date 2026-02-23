/**
 * 系统配置管理 API
 * System Configuration Management
 */

import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import { query } from '../../database/index.js';
import { clearConfigCache } from '../config/index.js';

const router = Router();

async function getSetting(key, fallback) {
  try {
    const result = await query('SELECT value FROM admin_settings WHERE key = $1 LIMIT 1', [key]);
    if (result.rows[0] && result.rows[0].value) {
      return result.rows[0].value;
    }
  } catch (error) {
    console.error('Get setting error:', error);
  }
  return fallback;
}

async function saveSetting(key, category, value, userId) {
  await query(
    `INSERT INTO admin_settings (key, category, value, updated_by)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (key) DO UPDATE SET category = EXCLUDED.category, value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
    [key, category, value, userId || null]
  );
}

/**
 * 获取系统配置
 * GET /api/admin/config
 */
router.get('/', requireAuth, requireAdmin, (req, res) => {
  // 返回可配置的系统设置（不包含敏感信息如密钥）
  res.json({
    success: true,
    data: {
      // OAuth 配置状态（是否已配置，但不返回具体值）
      oauth: {
        google: {
          enabled: !!process.env.GOOGLE_CLIENT_ID,
          configured: !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET,
        },
        linkedin: {
          enabled: !!process.env.LINKEDIN_CLIENT_ID,
          configured: !!process.env.LINKEDIN_CLIENT_ID && !!process.env.LINKEDIN_CLIENT_SECRET,
        },
      },
      // 支付配置状态
      payments: {
        stripe: {
          enabled: !!process.env.STRIPE_SECRET_KEY,
          testMode: !process.env.STRIPE_SECRET_KEY?.startsWith('sk_live'),
        },
        paypal: {
          enabled: !!process.env.PAYPAL_CLIENT_ID,
        },
        alipay: {
          enabled: !!process.env.ALIPAY_APP_ID,
        },
        wechat: {
          enabled: !!process.env.WECHAT_PAY_MCH_ID,
        },
      },
      // 邮件配置状态
      email: {
        provider: process.env.EMAIL_PROVIDER || 'sendgrid',
        enabled: !!process.env.SENDGRID_API_KEY,
        from: process.env.EMAIL_FROM,
      },
      // AI 配置
      ai: {
        provider: process.env.AI_PROVIDER || 'openai',
        enabled: !!process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_MODEL || 'gpt-4',
      },
      // 站点配置
      site: {
        name: process.env.SITE_NAME || 'EvalShare',
        url: process.env.FRONTEND_URL,
        supportEmail: process.env.SUPPORT_EMAIL,
      },
    },
  });
});

/**
 * 更新 OAuth 配置
 * POST /api/admin/config/oauth
 */
router.post('/oauth', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { provider, clientId, clientSecret, enabled } = req.body;

    if (!provider || !clientId) {
      return res.status(400).json({
        success: false,
        message: 'Provider and clientId are required',
      });
    }

    if (!['google', 'linkedin'].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider. Must be google or linkedin',
      });
    }

    // 保存到数据库
    const configKey = `oauth_${provider}`;
    const configValue = {
      clientId,
      clientSecret,
      enabled: enabled !== false, // 默认启用
    };

    await saveSetting(configKey, 'oauth', JSON.stringify(configValue), req.user?.id);

    // 同时更新环境变量（运行时）
    process.env[`${provider.toUpperCase()}_CLIENT_ID`] = clientId;
    if (clientSecret) {
      process.env[`${provider.toUpperCase()}_CLIENT_SECRET`] = clientSecret;
    }

    res.json({
      success: true,
      message: `${provider} OAuth configuration updated`,
      data: {
        provider,
        clientId: clientId.substring(0, 8) + '...',
        configured: true,
        enabled: enabled !== false,
      },
    });
  } catch (error) {
    console.error('Update OAuth config error:', error);
    res.status(500).json({
      success: false,
      message: '更新 OAuth 配置失败',
    });
  }
});

/**
 * 获取安全告警配置
 * GET /api/admin/config/security-alerts
 */
router.get('/security-alerts', requireAuth, requireAdmin, async (req, res) => {
  try {
    const defaultConfig = {
      adminRatioWarning: 20,
      aiErrorRateWarning: 5,
      loginFailureRateWarning: 15,
      loginFailureMinTotal: 20,
      loginSingleIpFailureWarning: 10,
      emailAlertsEnabled: false,
      emailRecipients: [],
    };

    const value = await getSetting('security_alerts', null);
    let config = defaultConfig;

    if (value) {
      try {
        const parsed = typeof value === 'string' ? JSON.parse(value) : value;
        config = {
          ...defaultConfig,
          ...(parsed && typeof parsed === 'object' ? parsed : {}),
        };
      } catch (error) {
        console.error('Parse security alerts config error:', error);
      }
    }

    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get security alerts config error:', error);
    res.status(500).json({
      success: false,
      message: '获取安全告警配置失败',
    });
  }
});

/**
 * 更新安全告警配置
 * POST /api/admin/config/security-alerts
 */
router.post('/security-alerts', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      adminRatioWarning,
      aiErrorRateWarning,
      loginFailureRateWarning,
      loginFailureMinTotal,
      loginSingleIpFailureWarning,
      emailAlertsEnabled,
      emailRecipients,
    } = req.body || {};

    const defaultConfig = {
      adminRatioWarning: 20,
      aiErrorRateWarning: 5,
      loginFailureRateWarning: 15,
      loginFailureMinTotal: 20,
      loginSingleIpFailureWarning: 10,
      emailAlertsEnabled: false,
      emailRecipients: [],
    };

    const normalizedRecipients =
      Array.isArray(emailRecipients)
        ? emailRecipients
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter((item) => item)
        : [];

    const config = {
      ...defaultConfig,
      ...(typeof adminRatioWarning === 'number' ? { adminRatioWarning } : {}),
      ...(typeof aiErrorRateWarning === 'number' ? { aiErrorRateWarning } : {}),
      ...(typeof loginFailureRateWarning === 'number'
        ? { loginFailureRateWarning }
        : {}),
      ...(typeof loginFailureMinTotal === 'number'
        ? { loginFailureMinTotal }
        : {}),
      ...(typeof loginSingleIpFailureWarning === 'number'
        ? { loginSingleIpFailureWarning }
        : {}),
      emailAlertsEnabled: !!emailAlertsEnabled,
      emailRecipients: normalizedRecipients,
    };

    await saveSetting(
      'security_alerts',
      'security',
      JSON.stringify(config),
      req.user?.id
    );

    await clearConfigCache();

    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Save security alerts config error:', error);
    res.status(500).json({
      success: false,
      message: '保存安全告警配置失败',
    });
  }
});

/**
 * 获取 OAuth 配置详情
 * GET /api/admin/config/oauth/:provider
 */
router.get('/oauth/:provider', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { provider } = req.params;
    
    if (!['google', 'linkedin'].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider',
      });
    }

    const configKey = `oauth_${provider}`;
    const config = await getSetting(configKey, null);

    let configured = false;
    let enabled = false;
    let clientId = '';

    if (config) {
      try {
        const parsed = typeof config === 'string' ? JSON.parse(config) : config;
        configured = !!parsed.clientId;
        enabled = parsed.enabled !== false;
        clientId = parsed.clientId || '';
      } catch {
        // 解析失败
      }
    }

    // 如果没有数据库配置，检查环境变量
    if (!configured) {
      configured = !!process.env[`${provider.toUpperCase()}_CLIENT_ID`];
      enabled = configured;
      clientId = process.env[`${provider.toUpperCase()}_CLIENT_ID`] || '';
    }

    res.json({
      success: true,
      data: {
        provider,
        configured,
        enabled,
        clientId: clientId.substring(0, 8) + '...', // 只显示前 8 位
      },
    });
  } catch (error) {
    console.error('Get OAuth config error:', error);
    res.status(500).json({
      success: false,
      message: '获取 OAuth 配置失败',
    });
  }
});

/**
 * 更新支付配置
 * POST /api/admin/config/payments
 */
router.post('/payments', requireAuth, requireAdmin, (req, res) => {
  const { provider, config } = req.body;
  
  if (!provider || !config) {
    return res.status(400).json({
      success: false,
      message: 'Provider and config are required',
    });
  }
  
  res.json({
    success: true,
    message: `${provider} payment configuration updated`,
    data: { provider },
  });
});

/**
 * 更新站点配置
 * POST /api/admin/config/site
 */
router.post('/site', requireAuth, requireAdmin, (req, res) => {
  const { name, supportEmail } = req.body;
  
  res.json({
    success: true,
    message: 'Site configuration updated',
    data: { name, supportEmail },
  });
});

router.get('/site', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      siteName: process.env.SITE_NAME || 'EvalShare',
      siteUrl: process.env.FRONTEND_URL || '',
      supportEmail: process.env.SUPPORT_EMAIL || '',
      logo: '',
      favicon: '',
      icp: '',
      copyright: '',
    };
    const config = await getSetting('site_config', fallback);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get site config error:', error);
    res.status(500).json({
      success: false,
      message: '获取站点配置失败',
    });
  }
});

router.put('/site', requireAuth, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    await saveSetting('site_config', 'site', data, req.user?.id);
    await saveSetting('site_config_public', 'site_public', data, req.user?.id);
    clearConfigCache();
    res.json({
      success: true,
      data,
      message: '网站配置已保存',
    });
  } catch (error) {
    console.error('Save site config error:', error);
    res.status(500).json({
      success: false,
      message: '保存站点配置失败',
    });
  }
});

router.get('/features', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      smtpHost: '',
      smtpPort: 587,
      smtpUser: '',
      smtpPass: '',
      smtpSecure: true,
      maxFileSize: 10,
      allowedFileTypes: ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx'],
      enableRegistration: true,
      requireEmailVerification: false,
      maxLoginAttempts: 5,
      sessionTimeout: 60,
      siteTitle: '',
      siteDescription: '',
      enableSitemap: true,
      enableRobots: true,
    };
    const config = await getSetting('system_settings', fallback);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get system settings error:', error);
    res.status(500).json({
      success: false,
      message: '获取系统设置失败',
    });
  }
});

router.put('/features', requireAuth, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    await saveSetting('system_settings', 'system', data, req.user?.id);
    res.json({
      success: true,
      data,
      message: '系统设置已保存',
    });
  } catch (error) {
    console.error('Save system settings error:', error);
    res.status(500).json({
      success: false,
      message: '保存系统设置失败',
    });
  }
});

router.get('/appearance', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      primaryColor: '#FF6B35',
      fontFamily: 'Inter',
      borderRadius: 'rounded-lg',
      darkMode: false,
      sidebarCompact: false,
      enableAnimations: true,
    };
    const config = await getSetting('appearance', fallback);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get appearance config error:', error);
    res.status(500).json({
      success: false,
      message: '获取外观配置失败',
    });
  }
});

router.put('/appearance', requireAuth, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    await saveSetting('appearance', 'appearance', data, req.user?.id);
    res.json({
      success: true,
      data,
      message: '外观配置已保存',
    });
  } catch (error) {
    console.error('Save appearance config error:', error);
    res.status(500).json({
      success: false,
      message: '保存外观配置失败',
    });
  }
});

router.get('/payments', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      stripe: { enabled: false, testMode: true, publicKey: '', secretKey: '', webhookSecret: '' },
      paypal: { enabled: false, sandbox: true, clientId: '', clientSecret: '' },
      sellix: { enabled: false, apiKey: '' },
      sell: { enabled: false, apiKey: '', apiSecret: '', productId: 0 },
      alipay: { enabled: false, appId: '', privateKey: '', publicKey: '', alipayPublicKey: '' },
      wechatPay: { enabled: false, mchId: '', appId: '', apiKey: '', apiV3Key: '' },
      giftCard: { enabled: true, prefix: 'GIFT', defaultAmount: 50, defaultCurrency: 'USD', defaultExpiryDays: 365 },
    };
    const config = await getSetting('payment_config', fallback);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get payment config error:', error);
    res.status(500).json({
      success: false,
      message: '获取支付配置失败',
    });
  }
});

router.put('/payments', requireAuth, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    await saveSetting('payment_config', 'payments', data, req.user?.id);
    res.json({
      success: true,
      data,
      message: '支付配置已保存',
    });
  } catch (error) {
    console.error('Save payment config error:', error);
    res.status(500).json({
      success: false,
      message: '保存支付配置失败',
    });
  }
});

router.get('/ai', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      provider: 'openai',
      model: 'gpt-4o-mini',
      apiKey: '',
      temperature: 0.7,
      maxTokens: 2000,
      enableImageGeneration: false,
      defaultImageStyle: 'professional',
    };
    const config = await getSetting('ai_admin_config', fallback);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get AI config error:', error);
    res.status(500).json({
      success: false,
      message: '获取 AI 配置失败',
    });
  }
});

router.put('/ai', requireAuth, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    await saveSetting('ai_admin_config', 'ai', data, req.user?.id);
    res.json({
      success: true,
      data,
      message: 'AI 配置已保存',
    });
  } catch (error) {
    console.error('Save AI config error:', error);
    res.status(500).json({
      success: false,
      message: '保存 AI 配置失败',
    });
  }
});

router.get('/system-meta', requireAuth, requireAdmin, async (req, res) => {
  try {
    const fallback = {
      version: 'v2.0.0',
      frontendStack: 'React 18 + TypeScript + Vite',
      backendStack: 'Node.js 20 + Express + PostgreSQL',
      nodeVersion: process.version || 'unknown',
      database: 'PostgreSQL 16',
      lastUpdated: new Date().toISOString(),
      changelog: [],
    };

    const stored = await getSetting('system_meta', null);
    let meta = fallback;

    if (stored) {
      try {
        const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
        meta = {
          ...fallback,
          ...parsed,
          changelog: Array.isArray(parsed.changelog) ? parsed.changelog : [],
        };
      } catch (e) {
        console.error('Parse system meta error:', e);
      }
    }

    res.json({
      success: true,
      data: meta,
    });
  } catch (error) {
    console.error('Get system meta error:', error);
    res.status(500).json({
      success: false,
      message: '获取系统元信息失败',
    });
  }
});

router.put('/system-meta', requireAuth, requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const fallback = {
      version: 'v2.0.0',
      frontendStack: 'React 18 + TypeScript + Vite',
      backendStack: 'Node.js 20 + Express + PostgreSQL',
      nodeVersion: process.version || 'unknown',
      database: 'PostgreSQL 16',
      lastUpdated: new Date().toISOString(),
      changelog: [],
    };

    const data = {
      ...fallback,
      ...body,
      lastUpdated: new Date().toISOString(),
      changelog: Array.isArray(body.changelog) ? body.changelog : [],
    };

    await saveSetting('system_meta', 'system', data, req.user?.id);

    res.json({
      success: true,
      data,
      message: '系统元信息已保存',
    });
  } catch (error) {
    console.error('Save system meta error:', error);
    res.status(500).json({
      success: false,
      message: '保存系统元信息失败',
    });
  }
});

/**
 * 获取环境变量配置指南
 * GET /api/admin/config/guide
 */
router.get('/guide', requireAuth, requireAdmin, (req, res) => {
  res.json({
    success: true,
    data: {
      description: 'Configure the following environment variables in your .env file or deployment platform',
      required: [
        { key: 'JWT_SECRET', description: 'Secret key for JWT token signing', example: 'your-super-secret-jwt-key' },
        { key: 'FRONTEND_URL', description: 'Frontend application URL', example: 'https://evalshare.com' },
      ],
      oauth: [
        { key: 'GOOGLE_CLIENT_ID', description: 'Google OAuth Client ID', example: '123456789-abc.apps.googleusercontent.com' },
        { key: 'GOOGLE_CLIENT_SECRET', description: 'Google OAuth Client Secret', example: 'GOCSPX-xxxxxxxx' },
        { key: 'LINKEDIN_CLIENT_ID', description: 'LinkedIn OAuth Client ID', example: '86xxxxxxxx' },
        { key: 'LINKEDIN_CLIENT_SECRET', description: 'LinkedIn OAuth Client Secret', example: 'xxxxxxxx' },
      ],
      payments: [
        { key: 'STRIPE_SECRET_KEY', description: 'Stripe Secret Key', example: 'sk_test_xxx or sk_live_xxx' },
        { key: 'STRIPE_WEBHOOK_SECRET', description: 'Stripe Webhook Secret', example: 'whsec_xxx' },
        { key: 'PAYPAL_CLIENT_ID', description: 'PayPal Client ID', example: 'Axxxxxx' },
        { key: 'PAYPAL_CLIENT_SECRET', description: 'PayPal Client Secret', example: 'Exxxxxx' },
        { key: 'SELLIX_API_KEY', description: 'Sellix.io API Key', example: 'your-sellix-api-key' },
        { key: 'SELL_API_KEY', description: 'Sell.app API Key', example: 'your-sell-api-key' },
        { key: 'SELL_API_SECRET', description: 'Sell.app API Secret', example: 'your-sell-api-secret' },
      ],
      email: [
        { key: 'SENDGRID_API_KEY', description: 'SendGrid API Key', example: 'SG.xxx' },
        { key: 'EMAIL_FROM', description: 'Default sender email', example: 'noreply@evalshare.com' },
      ],
      ai: [
        { key: 'OPENAI_API_KEY', description: 'OpenAI API Key', example: 'sk-xxx' },
        { key: 'OPENAI_MODEL', description: 'OpenAI Model', example: 'gpt-4 or gpt-3.5-turbo' },
      ],
    },
  });
});

export default router;
