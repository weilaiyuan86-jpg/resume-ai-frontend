/**
 * 订阅管理 API
 * Subscription Management API
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';
import { entitlementService } from '../../services/entitlementService.js';
import { pricingService } from '../../services/pricingService.js';

const router = Router();

/**
 * 获取用户订阅列表
 * GET /api/subscriptions
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const result = await query(
      `SELECT 
        s.*,
        pp.code as plan_code,
        pp.name as plan_name,
        pp.description as plan_description
       FROM subscriptions s
       LEFT JOIN pricing_plans pp ON s.plan_id = pp.id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC`,
      [userId]
    );
    
    res.json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        currentPeriodStart: row.current_period_start,
        currentPeriodEnd: row.current_period_end,
        trialStart: row.trial_start,
        trialEnd: row.trial_end,
        canceledAt: row.canceled_at,
      })),
    });
  } catch (error) {
    console.error('获取订阅列表失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_SUBSCRIPTIONS_ERROR',
        message: '获取订阅列表失败',
      },
    });
  }
});

/**
 * 获取当前活跃订阅
 * GET /api/subscriptions/active
 */
router.get('/active', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const result = await query(
      `SELECT 
        s.*,
        pp.code as plan_code,
        pp.name as plan_name,
        pp.description as plan_description,
        pp.price,
        pp.currency,
        pp.billing_cycle
       FROM subscriptions s
       LEFT JOIN pricing_plans pp ON s.plan_id = pp.id
       WHERE s.user_id = $1 
         AND s.status IN ('active', 'trialing')
       ORDER BY s.created_at DESC
       LIMIT 1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: null,
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('获取活跃订阅失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_ACTIVE_SUBSCRIPTION_ERROR',
        message: '获取活跃订阅失败',
      },
    });
  }
});

/**
 * 创建订阅
 * POST /api/subscriptions
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { planId, billingCycle = 'monthly', paymentMethodId } = req.body;
    
    // 1. 获取价格方案
    const plan = await pricingService.getPlanById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PLAN_NOT_FOUND',
          message: '价格方案不存在',
        },
      });
    }
    
    // 2. 检查是否已有活跃订阅
    const existingResult = await query(
      `SELECT id FROM subscriptions 
       WHERE user_id = $1 AND status IN ('active', 'trialing')`,
      [userId]
    );
    
    if (existingResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_SUBSCRIBED',
          message: '您已有活跃的订阅',
        },
      });
    }
    
    // 3. 获取或创建 Stripe 客户
    let stripeCustomerId = req.user.stripe_customer_id;
    if (!stripeCustomerId) {
      // TODO: 调用 Stripe API 创建客户
      // const customer = await stripe.customers.create({ ... });
      // stripeCustomerId = customer.id;
    }
    
    // 4. 计算订阅周期
    const now = new Date();
    const trialEnd = plan.trialDays 
      ? new Date(now.getTime() + plan.trialDays * 24 * 60 * 60 * 1000)
      : null;
    
    const currentPeriodEnd = billingCycle === 'yearly'
      ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
      : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    
    // 5. 创建订阅记录
    const subscriptionResult = await query(
      `INSERT INTO subscriptions
       (user_id, plan_id, billing_cycle, status, current_period_start, current_period_end, trial_end, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        userId,
        planId,
        billingCycle,
        trialEnd ? 'trialing' : 'active',
        now,
        currentPeriodEnd,
        trialEnd,
        JSON.stringify({ paymentMethodId }),
      ]
    );
    
    const subscription = subscriptionResult.rows[0];
    
    // 6. 更新用户权益
    await entitlementService.upgradeUserPlan(
      userId,
      plan.planType,
      currentPeriodEnd,
    );
    
    // 7. 创建订单
    const orderResult = await query(
      `INSERT INTO orders
       (order_no, user_id, user_email, plan_id, plan_code, plan_name, amount, currency, billing_cycle, status, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        `SUB_${Date.now()}`,
        userId,
        req.user.email,
        planId,
        plan.code,
        plan.name,
        billingCycle === 'yearly' ? plan.yearlyPrice || plan.price * 10 : plan.price,
        plan.currency,
        billingCycle,
        'paid',
        paymentMethodId || 'stripe',
      ]
    );
    
    res.json({
      success: true,
      data: {
        subscription,
        order: orderResult.rows[0],
      },
      message: '订阅创建成功',
    });
  } catch (error) {
    console.error('创建订阅失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CREATE_SUBSCRIPTION_ERROR',
        message: '创建订阅失败',
      },
    });
  }
});

/**
 * 取消订阅
 * POST /api/subscriptions/:id/cancel
 */
router.post('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { reason, cancelAtPeriodEnd = true } = req.body;
    
    // 1. 验证订阅归属
    const subscriptionResult = await query(
      `SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    
    if (subscriptionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SUBSCRIPTION_NOT_FOUND',
          message: '订阅不存在',
        },
      });
    }
    
    const subscription = subscriptionResult.rows[0];
    
    // 2. 更新订阅状态
    if (cancelAtPeriodEnd) {
      // 在当前周期结束时取消
      await query(
        `UPDATE subscriptions 
         SET canceled_at = NOW(),
             cancel_reason = $1,
             metadata = jsonb_set(metadata, '{cancel_at_period_end}', 'true')
         WHERE id = $2`,
        [reason, id]
      );
    } else {
      // 立即取消
      await query(
        `UPDATE subscriptions 
         SET status = 'canceled',
             canceled_at = NOW(),
             cancel_reason = $1
         WHERE id = $2`,
        [reason, id]
      );
      
      // 降级用户到免费版
      await entitlementService.downgradeToFree(userId);
    }
    
    // 3. 记录取消事件
    await query(
      `INSERT INTO subscription_events
       (subscription_id, event_type, event_data, processed)
       VALUES ($1, $2, $3, $4)`,
      [
        id,
        'subscription_canceled',
        JSON.stringify({ reason, cancelAtPeriodEnd }),
        true,
      ]
    );
    
    res.json({
      success: true,
      message: '订阅已取消',
      data: {
        canceledAt: new Date(),
        accessUntil: cancelAtPeriodEnd ? subscription.current_period_end : new Date(),
      },
    });
  } catch (error) {
    console.error('取消订阅失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CANCEL_SUBSCRIPTION_ERROR',
        message: '取消订阅失败',
      },
    });
  }
});

/**
 * 恢复订阅
 * POST /api/subscriptions/:id/reactivate
 */
router.post('/:id/reactivate', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    // 1. 验证订阅归属和状态
    const subscriptionResult = await query(
      `SELECT * FROM subscriptions 
       WHERE id = $1 AND user_id = $2 AND status = 'canceled'`,
      [id, userId]
    );
    
    if (subscriptionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SUBSCRIPTION_NOT_FOUND',
          message: '订阅不存在或不可恢复',
        },
      });
    }
    
    // 2. 恢复订阅状态
    await query(
      `UPDATE subscriptions 
       SET status = 'active',
           canceled_at = NULL,
           cancel_reason = NULL
       WHERE id = $1`,
      [id]
    );
    
    // 3. 更新用户权益
    const subscription = subscriptionResult.rows[0];
    const planResult = await query(
      `SELECT plan_type FROM pricing_plans WHERE id = $1`,
      [subscription.plan_id]
    );
    
    if (planResult.rows.length > 0) {
      await entitlementService.upgradeUserPlan(
        userId,
        planResult.rows[0].plan_type,
        subscription.current_period_end,
      );
    }
    
    // 4. 记录恢复事件
    await query(
      `INSERT INTO subscription_events
       (subscription_id, event_type, processed)
       VALUES ($1, $2, $3)`,
      [id, 'subscription_reactivated', true]
    );
    
    res.json({
      success: true,
      message: '订阅已恢复',
    });
  } catch (error) {
    console.error('恢复订阅失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'REACTIVATE_SUBSCRIPTION_ERROR',
        message: '恢复订阅失败',
      },
    });
  }
});

/**
 * 获取订阅统计
 * GET /api/subscriptions/stats
 */
router.get('/admin/stats', requireAuth, async (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权访问',
        },
      });
    }
    
    // 获取统计数据
    const statsResult = await query(`
      SELECT 
        COUNT(*) as total_subscriptions,
        COUNT(*) FILTER (WHERE status = 'active') as active_subscriptions,
        COUNT(*) FILTER (WHERE status = 'trialing') as trial_subscriptions,
        COUNT(*) FILTER (WHERE status = 'canceled') as canceled_subscriptions,
        COUNT(*) FILTER (WHERE billing_cycle = 'monthly') as monthly_subscriptions,
        COUNT(*) FILTER (WHERE billing_cycle = 'yearly') as yearly_subscriptions,
        AVG(CASE WHEN status = 'active' THEN 1 ELSE 0 END) * 100 as activation_rate
      FROM subscriptions
    `);
    
    // 获取收入统计
    const revenueResult = await query(`
      SELECT 
        SUM(amount) as total_revenue,
        SUM(amount) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as revenue_30d,
        SUM(amount) FILTER (WHERE billing_cycle = 'yearly') as yearly_revenue
      FROM orders
      WHERE plan_id IS NOT NULL
    `);
    
    // 获取流失率
    const churnResult = await query(`
      SELECT 
        COUNT(*) FILTER (WHERE canceled_at >= NOW() - INTERVAL '30 days') as churned_30d,
        COUNT(*) FILTER (WHERE status = 'active') as active_count,
        (COUNT(*) FILTER (WHERE canceled_at >= NOW() - INTERVAL '30 days') * 1.0 / 
         NULLIF(COUNT(*), 0)) * 100 as churn_rate
      FROM subscriptions
    `);
    
    res.json({
      success: true,
      data: {
        subscriptions: statsResult.rows[0],
        revenue: revenueResult.rows[0],
        churn: churnResult.rows[0],
      },
    });
  } catch (error) {
    console.error('获取订阅统计失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_SUBSCRIPTION_STATS_ERROR',
        message: '获取订阅统计失败',
      },
    });
  }
});

export default router;
