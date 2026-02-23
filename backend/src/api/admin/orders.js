/**
 * 管理后台 - 订单管理API
 */
import express from 'express';
import { orderService } from '../../services/orderService.js';
import { userService } from '../../services/userService.js';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

// 所有路由需要管理员权限
router.use(requireAuth);
router.use(requireAdmin);

/**
 * GET /api/admin/orders
 * 获取所有订单列表
 */
router.get('/', async (req, res) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      status: req.query.status,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      search: req.query.search,
    };
    
    const result = await orderService.listOrders(filters);
    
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
 * GET /api/admin/orders/stats
 * 获取订单统计
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    
    const stats = await orderService.getOrderStats(startDate, endDate);
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('获取订单统计失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取订单统计失败',
    });
  }
});

/**
 * GET /api/admin/orders/:id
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
 * POST /api/admin/orders/:id/refund
 * 订单退款
 */
router.post('/:id/refund', async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { amount, reason } = req.body;
    
    const order = await orderService.refundOrder(orderId, amount, reason);
    
    // 如果全额退款，降级用户到免费版
    if (amount >= order.amount || !amount) {
      await userService.updateUserPlan(order.userId, 'free');
    }
    
    res.json({
      success: true,
      data: order,
      message: '退款成功',
    });
  } catch (error) {
    console.error('退款失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '退款失败',
    });
  }
});

export default router;
