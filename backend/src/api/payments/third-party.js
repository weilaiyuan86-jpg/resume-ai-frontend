/**
 * 第三方支付接口路由
 * Third-party Payment Gateway Routes
 * 支持 Sellix.io, Sell.app, PayPal, 礼品卡
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';
import { createSellixOrder, verifySellixPayment, handleSellixWebhook } from '../../services/payments/sellix.js';
import { createSellOrder, verifySellPayment, handleSellWebhook } from '../../services/payments/sell.js';
import { createPayPalOrder, capturePayPalOrder, verifyPayPalPayment, handlePayPalWebhook } from '../../services/payments/paypal.js';
import { verifyGiftCard, useGiftCard, createGiftCard } from '../../services/payments/gift-card.js';
import { orderService } from '../../services/orderService.js';

const router = Router();

/**
 * 创建 Sellix 订单
 * POST /api/payments/sellix/create
 */
router.post('/sellix/create', requireAuth, async (req, res) => {
  try {
    const { planCode, returnUrl, cancelUrl } = req.body;
    const userId = req.user.userId;

    // 获取用户邮箱
    const userResult = await query(
      'SELECT email FROM app_users WHERE id = $1',
      [userId]
    );
    const customerEmail = userResult.rows[0]?.email;

    if (!customerEmail) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '用户邮箱不存在',
        },
      });
    }

    // 获取价格方案
    const planResult = await query(
      'SELECT * FROM pricing_plans WHERE code = $1 AND is_active = true',
      [planCode]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PLAN_NOT_FOUND',
          message: '价格方案不存在',
        },
      });
    }

    const plan = planResult.rows[0];

    // 创建 Sellix 订单
    const result = await createSellixOrder({
      title: `EvalShare ${plan.name}`,
      price: plan.price,
      currency: plan.currency,
      customerEmail,
      planCode,
      returnUrl: returnUrl || `${process.env.FRONTEND_URL}/payment/success`,
      cancelUrl: cancelUrl || `${process.env.FRONTEND_URL}/payment/failed`,
    });

    if (result.success) {
      // 创建订单记录
      const order = await orderService.createOrder({
        userId,
        planId: plan.id,
        planCode: plan.code,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency,
        paymentMethod: 'sellix',
        sellixInvoiceId: result.data.invoiceId,
      });

      return res.json({
        success: true,
        data: {
          checkoutUrl: result.data.checkoutUrl,
          orderId: order.id,
        },
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Create Sellix order error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建订单失败',
      },
    });
  }
});

/**
 * 验证 Sellix 支付
 * GET /api/payments/sellix/verify/:invoiceId
 */
router.get('/sellix/verify/:invoiceId', async (req, res) => {
  try {
    const { invoiceId } = req.params;

    const result = await verifySellixPayment(invoiceId);

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Verify Sellix payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '验证失败',
      },
    });
  }
});

/**
 * Sellix Webhook
 * POST /api/payments/webhook/sellix
 */
router.post('/webhook/sellix', async (req, res) => {
  try {
    const signatureHeader = req.headers['x-sellix-signature'];
    const signature = typeof signatureHeader === 'string' ? signatureHeader : '';
    const payload = req.body;

    const result = await handleSellixWebhook(payload, signature);

    if (result.success) {
      return res.json(result);
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Sellix webhook error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '处理失败',
      },
    });
  }
});

/**
 * 创建 Sell 订单
 * POST /api/payments/sell/create
 */
router.post('/sell/create', requireAuth, async (req, res) => {
  try {
    const { productId, planCode } = req.body;
    const userId = req.user.userId;

    // 获取用户信息
    const userResult = await query(
      'SELECT email, name FROM app_users WHERE id = $1',
      [userId]
    );
    const user = userResult.rows[0];

    if (!user?.email) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '用户邮箱不存在',
        },
      });
    }

    // 创建 Sell 订单
    const result = await createSellOrder({
      productId,
      customerEmail: user.email,
      customerName: user.name,
      planCode,
    });

    if (result.success) {
      // 创建订单记录
      const order = await orderService.createOrder({
        userId,
        planCode,
        paymentMethod: 'sell',
        sellInvoiceId: result.data.invoiceId,
      });

      return res.json({
        success: true,
        data: {
          checkoutUrl: result.data.checkoutUrl,
          orderId: order.id,
        },
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Create Sell order error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建订单失败',
      },
    });
  }
});

/**
 * 验证 Sell 支付
 * GET /api/payments/sell/verify/:invoiceId
 */
router.get('/sell/verify/:invoiceId', async (req, res) => {
  try {
    const { invoiceId } = req.params;

    const result = await verifySellPayment(parseInt(invoiceId));

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Verify Sell payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '验证失败',
      },
    });
  }
});

/**
 * Sell Webhook
 * POST /api/payments/webhook/sell
 */
router.post('/webhook/sell', async (req, res) => {
  try {
    const signature = req.headers['x-sell-signature'];
    const payload = req.body;

    const result = await handleSellWebhook(payload, signature);

    if (result.success) {
      return res.json(result);
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Sell webhook error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '处理失败',
      },
    });
  }
});

/**
 * 创建 PayPal 订单
 * POST /api/payments/paypal/create
 */
router.post('/paypal/create', requireAuth, async (req, res) => {
  try {
    const { planCode, returnUrl, cancelUrl } = req.body;
    const userId = req.user.userId;

    // 获取用户邮箱
    const userResult = await query(
      'SELECT email FROM app_users WHERE id = $1',
      [userId]
    );
    const customerEmail = userResult.rows[0]?.email;

    if (!customerEmail) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '用户邮箱不存在',
        },
      });
    }

    // 获取价格方案
    const planResult = await query(
      'SELECT * FROM pricing_plans WHERE code = $1 AND is_active = true',
      [planCode]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PLAN_NOT_FOUND',
          message: '价格方案不存在',
        },
      });
    }

    const plan = planResult.rows[0];

    // 创建 PayPal 订单
    const result = await createPayPalOrder({
      amount: plan.price,
      currency: plan.currency,
      description: `EvalShare ${plan.name}`,
      returnUrl: returnUrl || `${process.env.FRONTEND_URL}/payment/success`,
      cancelUrl: cancelUrl || `${process.env.FRONTEND_URL}/payment/failed`,
    });

    if (result.success) {
      // 创建订单记录
      const order = await orderService.createOrder({
        userId,
        planId: plan.id,
        planCode: plan.code,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency,
        paymentMethod: 'paypal',
        paypalOrderId: result.data.orderId,
      });

      return res.json({
        success: true,
        data: {
          approveUrl: result.data.approveUrl,
          orderId: order.id,
        },
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Create PayPal order error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建订单失败',
      },
    });
  }
});

/**
 * 捕获 PayPal 支付
 * POST /api/payments/paypal/capture/:orderId
 */
router.post('/paypal/capture/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const result = await capturePayPalOrder(orderId);

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Capture PayPal order error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '捕获支付失败',
      },
    });
  }
});

/**
 * 验证 PayPal 支付
 * GET /api/payments/paypal/verify/:orderId
 */
router.get('/paypal/verify/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const result = await verifyPayPalPayment(orderId);

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Verify PayPal payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '验证失败',
      },
    });
  }
});

/**
 * PayPal Webhook
 * POST /api/payments/webhook/paypal
 */
router.post('/webhook/paypal', async (req, res) => {
  try {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID || '';
    const payload = req.body;

    const result = await handlePayPalWebhook(payload, webhookId);

    if (result.success) {
      return res.json(result);
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('PayPal webhook error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '处理失败',
      },
    });
  }
});

/**
 * 验证礼品卡
 * POST /api/payments/gift-card/verify
 */
router.post('/gift-card/verify', async (req, res) => {
  try {
    const { code } = req.body;

    const result = await verifyGiftCard(code);

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Verify gift card error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '验证失败',
      },
    });
  }
});

/**
 * 使用礼品卡支付
 * POST /api/payments/gift-card/use
 */
router.post('/gift-card/use', requireAuth, async (req, res) => {
  try {
    const { code, orderId } = req.body;
    const userId = req.user.userId;

    const result = await useGiftCard(code, userId, orderId);

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Use gift card error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '使用失败',
      },
    });
  }
});

/**
 * 创建礼品卡（管理员）
 * POST /api/payments/gift-card/create
 */
router.post('/gift-card/create', requireAuth, async (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权限创建礼品卡',
        },
      });
    }

    const { amount, currency, expiresAt, count = 1 } = req.body;

    let result;
    if (count > 1) {
      result = await createGiftCards(count, { amount, currency, expiresAt });
    } else {
      result = await createGiftCard({ amount, currency, expiresAt });
    }

    if (result.success) {
      return res.json({
        success: true,
        data: result.data,
      });
    }

    return res.status(400).json(result);
  } catch (error) {
    console.error('Create gift card error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建失败',
      },
    });
  }
});

export default router;
