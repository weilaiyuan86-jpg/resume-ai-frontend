/**
 * 优惠券 API
 * Coupons API
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';

const router = Router();

/**
 * 验证优惠券
 * POST /api/coupons/validate
 */
router.post('/validate', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '请提供优惠券代码',
        },
      });
    }
    
    // 调用数据库函数验证
    const result = await query(
      `SELECT * FROM is_coupon_available($1, $2)`,
      [code, userId]
    );
    
    const row = result.rows[0];
    
    res.json({
      success: true,
      data: {
        available: row.available,
        reason: row.reason,
        couponId: row.coupon_id,
      },
    });
  } catch (error) {
    console.error('验证优惠券失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATE_COUPON_ERROR',
        message: '验证优惠券失败',
      },
    });
  }
});

/**
 * 领取优惠券
 * POST /api/coupons/claim
 */
router.post('/claim', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '请提供优惠券代码',
        },
      });
    }
    
    // 验证优惠券
    const validateResult = await query(
      `SELECT * FROM is_coupon_available($1, $2)`,
      [code, userId]
    );
    
    const validateRow = validateResult.rows[0];
    
    if (!validateRow.available) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'COUPON_UNAVAILABLE',
          message: validateRow.reason,
        },
      });
    }
    
    // 检查是否已有该优惠券
    const existingResult = await query(
      `SELECT id FROM user_coupons 
       WHERE user_id = $1 AND coupon_id = $2 AND status = 'available'`,
      [userId, validateRow.coupon_id]
    );
    
    if (existingResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_CLAIMED',
          message: '您已领取过该优惠券',
        },
      });
    }
    
    // 创建用户优惠券记录
    const claimResult = await query(
      `INSERT INTO user_coupons (user_id, coupon_id, status)
       VALUES ($1, $2, 'available')
       RETURNING *`,
      [userId, validateRow.coupon_id]
    );
    
    // 更新优惠券使用计数
    await query(
      `UPDATE coupons SET used_count = used_count + 1 WHERE id = $1`,
      [validateRow.coupon_id]
    );
    
    res.json({
      success: true,
      data: claimResult.rows[0],
      message: '优惠券领取成功',
    });
  } catch (error) {
    console.error('领取优惠券失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CLAIM_COUPON_ERROR',
        message: '领取优惠券失败',
      },
    });
  }
});

/**
 * 获取用户优惠券列表
 * GET /api/coupons
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status } = req.query;
    
    let sql = `
      SELECT uc.*, c.code, c.name, c.discount_type, c.discount_value, 
             c.trial_days, c.expires_at, c.applicable_plans
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.user_id = $1
    `;
    
    const params = [userId];
    let paramIndex = 2;
    
    if (status) {
      sql += ` AND uc.status = $${paramIndex++}`;
      params.push(status);
    }
    
    sql += ` ORDER BY uc.created_at DESC`;
    
    const result = await query(sql, params);
    
    res.json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        applicablePlans: row.applicable_plans,
      })),
    });
  } catch (error) {
    console.error('获取优惠券列表失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_COUPONS_ERROR',
        message: '获取优惠券列表失败',
      },
    });
  }
});

/**
 * 使用优惠券
 * POST /api/coupons/:id/use
 */
router.post('/:id/use', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { orderId } = req.body;
    
    // 验证优惠券归属
    const couponResult = await query(
      `SELECT uc.*, c.discount_type, c.discount_value, c.trial_days
       FROM user_coupons uc
       JOIN coupons c ON uc.coupon_id = c.id
       WHERE uc.id = $1 AND uc.user_id = $2`,
      [id, userId]
    );
    
    if (couponResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COUPON_NOT_FOUND',
          message: '优惠券不存在',
        },
      });
    }
    
    const coupon = couponResult.rows[0];
    
    if (coupon.status !== 'available') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'COUPON_NOT_AVAILABLE',
          message: '优惠券不可用',
        },
      });
    }
    
    // 更新优惠券状态为已使用
    await query(
      `UPDATE user_coupons 
       SET status = 'used', used_at = NOW(), order_id = $1
       WHERE id = $2`,
      [orderId, id]
    );
    
    res.json({
      success: true,
      data: {
        discountType: coupon.discount_type,
        discountValue: coupon.discount_value,
        trialDays: coupon.trial_days,
      },
      message: '优惠券使用成功',
    });
  } catch (error) {
    console.error('使用优惠券失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'USE_COUPON_ERROR',
        message: '使用优惠券失败',
      },
    });
  }
});

/**
 * 管理后台：获取优惠券统计
 * GET /api/coupons/admin/stats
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
    
    const result = await query(`
      SELECT 
        COUNT(*) as total_coupons,
        COUNT(*) FILTER (WHERE is_active = true) as active_coupons,
        COUNT(*) FILTER (WHERE used_count > 0) as used_coupons,
        SUM(used_count) as total_uses,
        AVG(used_count) as avg_uses_per_coupon
      FROM coupons
    `);
    
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('获取优惠券统计失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_COUPON_STATS_ERROR',
        message: '获取优惠券统计失败',
      },
    });
  }
});

export default router;
