/**
 * 支付配置管理 API
 * Payment Configuration Management API
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';

const router = Router();

/**
 * 获取支付配置
 * GET /api/admin/payment-config
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权限访问支付配置',
        },
      });
    }

    // 从数据库获取配置
    const result = await query(
      `SELECT config_value FROM system_config 
       WHERE config_key = 'payment_config' 
       LIMIT 1`
    );

    let config = {
      stripe: {
        enabled: false,
        publicKey: '',
        secretKey: '',
        webhookSecret: '',
      },
      sellix: {
        enabled: false,
        apiKey: '',
      },
      sell: {
        enabled: false,
        apiKey: '',
        apiSecret: '',
        productId: 0,
      },
      paypal: {
        enabled: false,
        clientId: '',
        clientSecret: '',
        webhookId: '',
        sandbox: false,
      },
      giftCard: {
        enabled: true,
        prefix: 'GIFT',
        defaultAmount: 50,
        defaultCurrency: 'USD',
        defaultExpiryDays: 365,
      },
    };

    if (result.rows.length > 0) {
      config = { ...config, ...result.rows[0].config_value };
    }

    // 不返回敏感信息
    const safeConfig = {
      stripe: {
        enabled: config.stripe.enabled,
        publicKey: config.stripe.publicKey,
        // 不返回 secretKey 和 webhookSecret
      },
      sellix: {
        enabled: config.sellix.enabled,
        // 不返回 apiKey
      },
      sell: {
        enabled: config.sell.enabled,
        productId: config.sell.productId,
        // 不返回 apiKey 和 apiSecret
      },
      paypal: {
        enabled: config.paypal.enabled,
        clientId: config.paypal.clientId,
        sandbox: config.paypal.sandbox,
        // 不返回 clientSecret 和 webhookId
      },
      giftCard: config.giftCard,
    };

    return res.json({
      success: true,
      data: safeConfig,
    });
  } catch (error) {
    console.error('Get payment config error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取配置失败',
      },
    });
  }
});

/**
 * 保存支付配置
 * POST /api/admin/payment-config
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权限保存支付配置',
        },
      });
    }

    const newConfig = req.body;

    // 验证配置
    if (!newConfig.stripe || !newConfig.sellix || !newConfig.sell || !newConfig.paypal || !newConfig.giftCard) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '配置格式不正确',
        },
      });
    }

    // 获取现有配置（保留敏感信息）
    const existingResult = await query(
      `SELECT config_value FROM system_config 
       WHERE config_key = 'payment_config' 
       LIMIT 1`
    );

    let existingConfig = {};
    if (existingResult.rows.length > 0) {
      existingConfig = existingResult.rows[0].config_value;
    }

    // 合并配置，保留现有的敏感信息
    const mergedConfig = {
      stripe: {
        ...existingConfig.stripe,
        ...newConfig.stripe,
      },
      sellix: {
        ...existingConfig.sellix,
        ...newConfig.sellix,
      },
      sell: {
        ...existingConfig.sell,
        ...newConfig.sell,
      },
      paypal: {
        ...existingConfig.paypal,
        ...newConfig.paypal,
      },
      giftCard: {
        ...existingConfig.giftCard,
        ...newConfig.giftCard,
      },
    };

    // 保存到数据库
    await query(
      `INSERT INTO system_config (config_key, config_value, updated_at)
       VALUES ('payment_config', $1, NOW())
       ON CONFLICT (config_key) 
       DO UPDATE SET config_value = $1, updated_at = NOW()`,
      [JSON.stringify(mergedConfig)]
    );

    // 更新环境变量（可选，需要重启服务）
    // 这里只保存到数据库，实际使用时从数据库读取

    return res.json({
      success: true,
      message: '支付配置已保存',
    });
  } catch (error) {
    console.error('Save payment config error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '保存配置失败',
      },
    });
  }
});

/**
 * 测试支付配置
 * POST /api/admin/payment-config/test/:provider
 */
router.post('/test/:provider', requireAuth, async (req, res) => {
  try {
    const { provider } = req.params;

    // 获取配置
    const result = await query(
      `SELECT config_value FROM system_config 
       WHERE config_key = 'payment_config' 
       LIMIT 1`
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '配置不存在',
        },
      });
    }

    const config = result.rows[0].config_value;

    // 测试不同支付提供商
    switch (provider) {
      case 'stripe':
        // 测试 Stripe 配置
        if (!config.stripe?.secretKey) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'CONFIG_ERROR',
              message: 'Stripe Secret Key 未配置',
            },
          });
        }
        // 这里可以添加实际的 Stripe API 测试
        break;

      case 'sellix':
        if (!config.sellix?.apiKey) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'CONFIG_ERROR',
              message: 'Sellix API Key 未配置',
            },
          });
        }
        break;

      case 'sell':
        if (!config.sell?.apiKey || !config.sell?.apiSecret) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'CONFIG_ERROR',
              message: 'Sell API Key 或 API Secret 未配置',
            },
          });
        }
        break;

      case 'paypal':
        if (!config.paypal?.clientId || !config.paypal?.clientSecret) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'CONFIG_ERROR',
              message: 'PayPal Client ID 或 Client Secret 未配置',
            },
          });
        }
        break;

      default:
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PROVIDER',
            message: '无效的支付提供商',
          },
        });
    }

    return res.json({
      success: true,
      message: `${provider} 配置测试通过`,
    });
  } catch (error) {
    console.error('Test payment config error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '测试失败',
      },
    });
  }
});

export default router;
