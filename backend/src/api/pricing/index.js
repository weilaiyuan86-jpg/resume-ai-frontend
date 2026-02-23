/**
 * 价格管理公共API
 */
import express from 'express';
import { pricingService } from '../../services/pricingService.js';

const router = express.Router();

/**
 * GET /api/pricing/plans
 * 获取当前地区的价格方案列表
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
      message: error.message || '获取价格列表失败',
    });
  }
});

/**
 * GET /api/pricing/plans/:code
 * 获取单个价格方案详情
 */
router.get('/plans/:code', async (req, res) => {
  try {
    const plan = await pricingService.getPlanByCode(req.params.code);
    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('获取价格方案失败:', error);
    res.status(404).json({
      success: false,
      message: error.message || '价格方案不存在',
    });
  }
});

export default router;
