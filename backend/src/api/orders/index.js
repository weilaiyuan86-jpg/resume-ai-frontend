/**
 * 订单管理API
 */
import express from 'express';
import { orderService } from '../../services/orderService.js';
import { pricingService } from '../../services/pricingService.js';
import { userService } from '../../services/userService.js';
import { requireAuth } from '../../middleware/auth.js';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// 需要登录的路由
router.use(requireAuth);

/**
 * GET /api/orders
 * 获取当前用户的订单列表
 */
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const result = await orderService.getUserOrders(req.user.id, page, limit);
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取订单列表失败',
    });
  }
});

/**
 * GET /api/orders/:id
 * 获取订单详情
 */
router.get('/:id', async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const order = await orderService.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
      });
    }
    
    // 检查权限（只能看自己的订单，除非是管理员）
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '无权访问此订单',
      });
    }
    
    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取订单详情失败',
    });
  }
});

/**
 * POST /api/orders
 * 创建订单
 */
router.post('/', async (req, res) => {
  try {
    const { planCode, successUrl, cancelUrl } = req.body;
    
    if (!planCode) {
      return res.status(400).json({
        success: false,
        message: '缺少价格方案代码',
      });
    }
    
    // 获取价格方案
    const plan = await pricingService.getPlanByCode(planCode);
    
    if (!plan.stripePriceId) {
      return res.status(400).json({
        success: false,
        message: '该方案暂不支持在线购买',
      });
    }
    
    // 创建Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: plan.billingCycle === 'one_time' ? 'payment' : 'subscription',
      success_url: successUrl || `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/payment/cancel`,
      metadata: {
        userId: req.user.id.toString(),
        planCode: plan.code,
        planId: plan.id.toString(),
      },
      customer_email: req.user.email,
    });
    
    // 创建订单记录
    const order = await orderService.createOrder({
      userId: req.user.id,
      userEmail: req.user.email,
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
    });
    
    res.status(201).json({
      success: true,
      data: {
        order,
        checkoutUrl: session.url,
      },
      message: '订单创建成功',
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '创建订单失败',
    });
  }
});

/**
 * GET /api/orders/check-session/:sessionId
 * 检查支付会话状态
 */
router.get('/check-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // 获取Stripe session
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    // 查找本地订单
    let order = await orderService.getOrderByStripeSession(sessionId);
    
    // 如果支付成功但订单状态还是pending，更新订单
    if (session.payment_status === 'paid' && order && order.paymentStatus === 'pending') {
      order = await orderService.markOrderPaid(order.id, {
        paymentIntentId: session.payment_intent,
      });
      
      // 更新用户会员等级
      const plan = await pricingService.getPlanByCode(order.planCode);
      await userService.updateUserPlan(order.userId, plan.planType);
    }
    
    res.json({
      success: true,
      data: {
        status: session.payment_status,
        order,
      },
    });
  } catch (error) {
    console.error('检查支付状态失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '检查支付状态失败',
    });
  }
});

export default router;
