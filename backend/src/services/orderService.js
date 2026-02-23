/**
 * 订单管理服务
 */
import { query } from '../database/db.js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

class OrderService {
  /**
   * 生成订单号
   */
  generateOrderNo() {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `ORD${dateStr}${random}`;
  }

  /**
   * 创建订单
   */
  async createOrder(data) {
    const orderNo = this.generateOrderNo();
    
    const result = await query(
      `INSERT INTO orders 
       (order_no, user_id, user_email, plan_id, plan_code, plan_name,
        amount, currency, payment_method, stripe_session_id, 
        metadata, client_ip, user_agent, expires_at, is_subscription)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       RETURNING *`,
      [
        orderNo,
        data.userId,
        data.userEmail,
        data.planId,
        data.planCode,
        data.planName,
        data.amount,
        data.currency,
        data.paymentMethod || 'stripe',
        data.stripeSessionId || null,
        JSON.stringify(data.metadata || {}),
        data.clientIp || null,
        data.userAgent || null,
        new Date(Date.now() + 30 * 60 * 1000), // 30分钟后过期
        data.isSubscription || false,
      ]
    );
    
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 查询订单列表
   */
  async listOrders(filters = {}) {
    const { page = 1, limit = 20, userId, status, startDate, endDate, search } = filters;
    const conditions = [];
    const values = [];
    let paramIndex = 1;
    
    if (userId) {
      conditions.push(`o.user_id = $${paramIndex++}`);
      values.push(userId);
    }
    if (status) {
      conditions.push(`o.payment_status = $${paramIndex++}`);
      values.push(status);
    }
    if (startDate) {
      conditions.push(`o.created_at >= $${paramIndex++}`);
      values.push(startDate);
    }
    if (endDate) {
      conditions.push(`o.created_at <= $${paramIndex++}`);
      values.push(endDate);
    }
    if (search) {
      conditions.push(`(o.order_no ILIKE $${paramIndex} OR o.user_email ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }
    
    const whereClause = conditions.length > 0 
      ? 'WHERE ' + conditions.join(' AND ')
      : '';
    
    // 查询总数
    const countResult = await query(
      `SELECT COUNT(*) FROM orders o ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);
    
    // 查询数据
    const offset = (page - 1) * limit;
    
    const result = await query(
      `SELECT o.*, u.name as user_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, limit, offset]
    );
    
    return {
      items: result.rows.map(this.formatOrder),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 获取订单详情
   */
  async getOrderById(orderId) {
    const result = await query(
      `SELECT o.*, u.name as user_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = $1`,
      [orderId]
    );
    
    if (result.rows.length === 0) return null;
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 通过订单号获取订单
   */
  async getOrderByNo(orderNo) {
    const result = await query(
      `SELECT o.*, u.name as user_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.order_no = $1`,
      [orderNo]
    );
    
    if (result.rows.length === 0) return null;
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 通过Stripe Session ID获取订单
   */
  async getOrderByStripeSession(sessionId) {
    const result = await query(
      `SELECT o.*, u.name as user_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.stripe_session_id = $1`,
      [sessionId]
    );
    
    if (result.rows.length === 0) return null;
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 更新订单状态为已支付
   */
  async markOrderPaid(orderId, data = {}) {
    const result = await query(
      `UPDATE orders 
       SET payment_status = 'paid', 
           paid_at = NOW(),
           stripe_payment_intent_id = $1,
           stripe_invoice_id = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [data.paymentIntentId || null, data.invoiceId || null, orderId]
    );
    
    if (result.rows.length === 0) {
      throw new Error('订单不存在');
    }
    
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 更新订单状态为失败
   */
  async markOrderFailed(orderId, reason) {
    const result = await query(
      `UPDATE orders 
       SET payment_status = 'failed',
           metadata = jsonb_set(COALESCE(metadata, '{}'), '{failure_reason}', $1::jsonb),
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [JSON.stringify(reason), orderId]
    );
    
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 退款处理
   */
  async refundOrder(orderId, amount, reason) {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('订单不存在');
    if (order.paymentStatus !== 'paid') throw new Error('订单未支付');
    if (order.paymentStatus === 'refunded') throw new Error('订单已退款');
    
    const refundAmount = amount || order.amount;
    
    // Stripe退款
    if (order.stripePaymentIntentId && refundAmount > 0) {
      try {
        await stripe.refunds.create({
          payment_intent: order.stripePaymentIntentId,
          amount: Math.round(refundAmount * 100), // 转为分
          reason: 'requested_by_customer',
        });
      } catch (error) {
        throw new Error(`Stripe退款失败: ${error.message}`);
      }
    }
    
    // 更新订单状态
    const result = await query(
      `UPDATE orders 
       SET payment_status = 'refunded',
           refund_amount = $1,
           refund_reason = $2,
           refunded_at = NOW(),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [refundAmount, reason, orderId]
    );
    
    return this.formatOrder(result.rows[0]);
  }

  /**
   * 获取用户订单列表
   */
  async getUserOrders(userId, page = 1, limit = 10) {
    return this.listOrders({ userId, page, limit });
  }

  /**
   * 清理过期未支付订单
   */
  async cleanupExpiredOrders() {
    const result = await query(
      `UPDATE orders 
       SET payment_status = 'cancelled',
           updated_at = NOW()
       WHERE payment_status = 'pending'
       AND expires_at < NOW()
       RETURNING id`,
    );
    
    return result.rows.length;
  }

  /**
   * 获取订单统计
   */
  async getOrderStats(startDate, endDate) {
    const params = [];
    let dateFilter = '';
    
    if (startDate && endDate) {
      dateFilter = 'WHERE created_at BETWEEN $1 AND $2';
      params.push(startDate, endDate);
    }
    
    const result = await query(
      `SELECT 
         payment_status,
         COUNT(*) as count,
         SUM(amount) as total_amount
       FROM orders
       ${dateFilter}
       GROUP BY payment_status`,
      params
    );
    
    return result.rows.map(row => ({
      status: row.payment_status,
      count: parseInt(row.count),
      totalAmount: parseFloat(row.total_amount) || 0,
    }));
  }

  /**
   * 格式化订单数据
   */
  formatOrder(row) {
    return {
      id: row.id,
      orderNo: row.order_no,
      userId: row.user_id,
      userName: row.user_name,
      userEmail: row.user_email,
      planId: row.plan_id,
      planCode: row.plan_code,
      planName: row.plan_name,
      amount: parseFloat(row.amount),
      currency: row.currency,
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      isSubscription: row.is_subscription,
      stripeSessionId: row.stripe_session_id,
      stripePaymentIntentId: row.stripe_payment_intent_id,
      stripeInvoiceId: row.stripe_invoice_id,
      refundAmount: row.refund_amount ? parseFloat(row.refund_amount) : null,
      refundReason: row.refund_reason,
      refundedAt: row.refunded_at,
      metadata: row.metadata || {},
      clientIp: row.client_ip,
      userAgent: row.user_agent,
      createdAt: row.created_at,
      paidAt: row.paid_at,
      expiresAt: row.expires_at,
      updatedAt: row.updated_at,
    };
  }
}

export const orderService = new OrderService();
export default orderService;
