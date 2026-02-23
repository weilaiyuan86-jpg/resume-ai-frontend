import { Router } from 'express';
import Stripe from 'stripe';
import { requireAuth } from '../../middleware/auth.js';
import { pricingService } from '../../services/pricingService.js';
import { orderService } from '../../services/orderService.js';

const router = Router();

const stripeSecret = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeSecret
  ? new Stripe(stripeSecret, { apiVersion: '2024-06-20' })
  : null;

/**
 * GET /api/payments/plans
 * 获取当前地区的价格方案（支持公开访问）
 */
router.get('/plans', async (req, res) => {
  try {
    const region = req.query.region || 'CN';
    const locale = req.query.locale || 'zh-CN';
    
    const plans = await pricingService.getPublicPlans(region, locale);
    
    res.json({
      success: true,
      data: {
        plans,
        currency: plans[0]?.currency || 'CNY',
        region,
      }
    });
  } catch (error) {
    console.error('获取价格列表失败:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '获取价格列表失败' },
    });
  }
});

/**
 * POST /api/payments/checkout
 * 创建支付会话（对接新的订单系统）
 */
router.post('/checkout', requireAuth, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({
        success: false,
        error: { code: 'STRIPE_NOT_CONFIGURED', message: 'Stripe 未配置' },
      });
    }

    const { planCode, locale, sourcePage } = req.body || {};
    if (!planCode) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'planCode 不能为空' },
      });
    }

    // 从数据库获取价格方案
    let plan;
    try {
      plan = await pricingService.getPlanByCode(planCode);
    } catch (e) {
      return res.status(400).json({
        success: false,
        error: { code: 'PLAN_NOT_FOUND', message: '价格方案不存在' },
      });
    }

    // 检查是否有Stripe Price ID
    const priceId = plan.stripePriceId;
    if (!priceId) {
      return res.status(400).json({
        success: false,
        error: { code: 'PRICE_NOT_CONFIGURED', message: '该方案未配置Stripe价格' },
      });
    }

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const isEn = locale === 'en';
    const successPath = isEn ? '/en/payment/success' : '/payment/success';
    const cancelPath = isEn ? '/en/payment/failed' : '/payment/failed';

    // 确定支付模式
    const mode = plan.billingCycle === 'one_time' ? 'payment' : 'subscription';

    // 创建Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}${successPath}?order_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}${cancelPath}`,
      metadata: {
        userId: req.user?.userId || req.user?.id || '',
        planCode: plan.code,
        planId: String(plan.id),
        locale: locale === 'en' ? 'en' : 'zh',
        sourcePage: sourcePage || '',
      },
      customer_email: req.user?.email,
    });

    // 创建订单记录（使用新的订单系统）
    const order = await orderService.createOrder({
      userId: req.user?.userId || req.user?.id,
      userEmail: req.user?.email,
      planId: plan.id,
      planCode: plan.code,
      planName: plan.name,
      amount: plan.price,
      currency: plan.currency,
      paymentMethod: 'stripe',
      stripeSessionId: session.id,
      isSubscription: plan.billingCycle !== 'one_time',
      clientIp: req.ip,
      userAgent: req.headers['user-agent'],
      metadata: {
        locale,
        sourcePage,
      },
    });

    return res.json({
      success: true,
      checkoutUrl: session.url,
      sessionId: session.id,
      orderNo: order.orderNo,
    });
  } catch (error) {
    console.error('Create checkout session error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '创建支付会话失败' },
    });
  }
});

/**
 * GET /api/payments/check-session
 * 检查支付会话状态（支付成功页面调用）
 */
router.get('/check-session', requireAuth, async (req, res) => {
  try {
    const { session_id } = req.query;
    
    if (!session_id) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: '缺少session_id' },
      });
    }

    // 从Stripe获取session状态
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    // 查找本地订单
    let order = await orderService.getOrderByStripeSession(session_id);
    
    // 如果支付成功但订单状态还是pending，更新订单
    if (session.payment_status === 'paid' && order && order.paymentStatus === 'pending') {
      order = await orderService.markOrderPaid(order.id, {
        paymentIntentId: session.payment_intent,
      });
    }

    return res.json({
      success: true,
      data: {
        status: session.payment_status,
        order: order || null,
      },
    });
  } catch (error) {
    console.error('Check session error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '检查支付状态失败' },
    });
  }
});

export default router;
