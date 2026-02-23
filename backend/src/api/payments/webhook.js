/**
 * Stripe Webhook 处理器
 * 处理支付相关事件
 */
import express from 'express';
import Stripe from 'stripe';
import { orderService } from '../../services/orderService.js';
import { pricingService } from '../../services/pricingService.js';
import { userService } from '../../services/userService.js';
import { query } from '../../database/db.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * POST /api/webhooks/stripe
 * Stripe Webhook 处理 - 带签名验证
 */
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;
  
  try {
    if (!sig || !endpointSecret) {
      console.error('Stripe webhook missing signature or endpoint secret', {
        ip: req.ip,
      });
      return res.status(400).send('Webhook signature verification failed');
    }
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed', {
      error: err instanceof Error ? err.message : String(err),
      ip: req.ip,
    });
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  console.log('Received Stripe event:', event.type);
  
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        await handleCheckoutCompleted(session);
        break;
      }
      
      case 'invoice.paid': {
        const invoice = event.data.object;
        await handleInvoicePaid(invoice);
        break;
      }
      
      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        await handleInvoiceFailed(invoice);
        break;
      }
      
      case 'customer.subscription.created': {
        const subscription = event.data.object;
        await handleSubscriptionCreated(subscription);
        break;
      }
      
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        await handleSubscriptionUpdated(subscription);
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        await handleSubscriptionDeleted(subscription);
        break;
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    // 返回200防止Stripe重试，但记录错误
    res.json({ received: true, error: error.message });
  }
});

/**
 * 处理支付成功
 */
async function handleCheckoutCompleted(session) {
  const { userId, planCode, planId } = session.metadata;
  
  if (!userId || !planCode) {
    console.error('Missing metadata in session:', session.id);
    throw new Error('Missing metadata in session');
  }
  
  console.log(`Processing payment for user ${userId}, plan: ${planCode}`);
  
  // 查找订单
  let order = await orderService.getOrderByStripeSession(session.id);
  
  // 如果订单不存在（可能直接通过Stripe创建），创建新订单
  if (!order) {
    // 获取价格方案
    let plan;
    try {
      plan = await pricingService.getPlanByCode(planCode);
    } catch (e) {
      console.error('Plan not found:', planCode);
      throw new Error(`Plan not found: ${planCode}`);
    }
    
    // 获取用户信息
    const userResult = await query(
      'SELECT id, email FROM users WHERE id = $1',
      [parseInt(userId)]
    );
    
    if (userResult.rows.length === 0) {
      throw new Error(`User not found: ${userId}`);
    }
    
    const user = userResult.rows[0];
    
    order = await orderService.createOrder({
      userId: user.id,
      userEmail: user.email,
      planId: plan.id,
      planCode: plan.code,
      planName: plan.name,
      amount: session.amount_total / 100,
      currency: session.currency.toUpperCase(),
      paymentMethod: 'stripe',
      stripeSessionId: session.id,
      isSubscription: session.mode === 'subscription',
    });
  }
  
  // 更新订单状态为已支付
  if (order.paymentStatus === 'pending') {
    await orderService.markOrderPaid(order.id, {
      paymentIntentId: session.payment_intent,
    });
    
    // 获取价格方案信息
    const plan = await pricingService.getPlanByCode(planCode);
    
    // 计算过期时间（如果是订阅）
    let expiresAt = null;
    if (session.mode === 'subscription' && session.subscription) {
      const subscription = await stripe.subscriptions.retrieve(session.subscription);
      expiresAt = new Date(subscription.current_period_end * 1000);
    }
    
    // 更新用户会员等级
    await userService.updateUserPlan(parseInt(userId), plan.planType, expiresAt);
    
    console.log(`Payment completed for user ${userId}, upgraded to ${plan.planType}`);
  }
}

/**
 * 处理订阅续费成功
 */
async function handleInvoicePaid(invoice) {
  if (!invoice.subscription) return; // 不是订阅的invoice
  
  const subscriptionId = invoice.subscription;
  
  console.log(`Processing subscription renewal: ${subscriptionId}`);
  
  // 更新订阅记录
  await query(
    `UPDATE subscriptions 
     SET current_period_start = $1,
         current_period_end = $2,
         status = 'active',
         updated_at = NOW()
     WHERE stripe_subscription_id = $3`,
    [
      new Date(invoice.period_start * 1000),
      new Date(invoice.period_end * 1000),
      subscriptionId,
    ]
  );
  
  // 获取用户并更新过期时间
  const userResult = await query(
    `SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1`,
    [subscriptionId]
  );
  
  if (userResult.rows.length > 0) {
    const userId = userResult.rows[0].user_id;
    const newExpiresAt = new Date(invoice.period_end * 1000);
    
    await query(
      `UPDATE user_entitlements 
       SET plan_expires_at = $1, updated_at = NOW()
       WHERE user_id = $2`,
      [newExpiresAt, userId]
    );
  }
  
  console.log(`Subscription renewed: ${subscriptionId}`);
}

/**
 * 处理订阅续费失败
 */
async function handleInvoiceFailed(invoice) {
  if (!invoice.subscription) return;
  
  const subscriptionId = invoice.subscription;
  
  console.log(`Processing subscription payment failure: ${subscriptionId}`);
  
  // 更新订阅状态
  await query(
    `UPDATE subscriptions 
     SET status = 'past_due',
         updated_at = NOW()
     WHERE stripe_subscription_id = $1`,
    [subscriptionId]
  );
  
  // 发送提醒邮件（可以集成邮件服务）
  const userResult = await query(
    `SELECT u.email 
     FROM subscriptions s
     JOIN users u ON s.user_id = u.id
     WHERE s.stripe_subscription_id = $1`,
    [subscriptionId]
  );
  
  if (userResult.rows.length > 0) {
    console.log(`Payment failed for user: ${userResult.rows[0].email}`);
    // TODO: 发送支付失败提醒邮件
  }
}

/**
 * 处理订阅创建
 */
async function handleSubscriptionCreated(subscription) {
  console.log(`Subscription created: ${subscription.id}`);
  
  // 查找对应的用户
  const customerId = subscription.customer;
  
  // 从metadata中获取用户信息
  const userId = subscription.metadata?.userId;
  const planCode = subscription.metadata?.planCode;
  
  if (!userId || !planCode) {
    console.log('No userId or planCode in subscription metadata');
    return;
  }
  
  // 创建订阅记录
  const plan = await pricingService.getPlanByCode(planCode);
  
  await query(
    `INSERT INTO subscriptions 
     (user_id, stripe_subscription_id, plan_id, status, current_period_start, current_period_end)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (stripe_subscription_id) DO UPDATE SET
       status = $4,
       current_period_start = $5,
       current_period_end = $6,
       updated_at = NOW()`,
    [
      parseInt(userId),
      subscription.id,
      plan.id,
      subscription.status,
      new Date(subscription.current_period_start * 1000),
      new Date(subscription.current_period_end * 1000),
    ]
  );
}

/**
 * 处理订阅更新
 */
async function handleSubscriptionUpdated(subscription) {
  console.log(`Subscription updated: ${subscription.id}`);
  
  await query(
    `UPDATE subscriptions 
     SET status = $1,
         current_period_start = $2,
         current_period_end = $3,
         cancel_at_period_end = $4,
         updated_at = NOW()
     WHERE stripe_subscription_id = $5`,
    [
      subscription.status,
      new Date(subscription.current_period_start * 1000),
      new Date(subscription.current_period_end * 1000),
      subscription.cancel_at_period_end,
      subscription.id,
    ]
  );
}

/**
 * 处理订阅取消
 */
async function handleSubscriptionDeleted(subscription) {
  console.log(`Subscription deleted: ${subscription.id}`);
  
  // 更新订阅状态
  await query(
    `UPDATE subscriptions 
     SET status = 'canceled',
         canceled_at = NOW(),
         updated_at = NOW()
     WHERE stripe_subscription_id = $1`,
    [subscription.id]
  );
  
  // 获取用户ID
  const userResult = await query(
    'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
    [subscription.id]
  );
  
  if (userResult.rows.length > 0) {
    const userId = userResult.rows[0].user_id;
    
    // 降级用户到免费版
    await userService.updateUserPlan(userId, 'free');
    
    console.log(`User ${userId} downgraded to free plan`);
  }
}

export default router;
