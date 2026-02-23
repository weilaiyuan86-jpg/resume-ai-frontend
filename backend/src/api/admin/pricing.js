/**
 * 管理后台 - 价格管理API
 */
import express from 'express';
import { pricingService } from '../../services/pricingService.js';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

// 所有路由需要管理员权限
router.use(requireAuth);
router.use(requireAdmin);

/**
 * GET /api/admin/pricing/plans
 * 获取所有价格方案列表
 */
router.get('/plans', async (req, res) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      region: req.query.region,
      isActive: req.query.isActive,
      search: req.query.search,
    };
    
    const result = await pricingService.getAdminPlans(filters);
    
    res.json({
      success: true,
      data: result,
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
 * GET /api/admin/pricing/plans/:id
 * 获取单个价格方案详情
 */
router.get('/plans/:id', async (req, res) => {
  try {
    const plan = await pricingService.getPlanById(parseInt(req.params.id));
    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('获取价格方案失败:', error);
    res.status(404).json({
      success: false,
      message: error.message || '价格方案不存在',
    });
  }
});

/**
 * POST /api/admin/pricing/plans
 * 创建新价格方案
 */
router.post('/plans', async (req, res) => {
  try {
    const {
      code,
      name,
      description,
      price,
      currency,
      billingCycle,
      region,
      locale,
      planType,
      features,
      limitations,
      entitlements,
      stripePriceId,
      stripeProductId,
      sortOrder,
      isPopular,
      isPromotional,
      originalPrice,
      promotionalEndsAt,
    } = req.body;
    
    // 验证必填字段
    if (!code || !name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: '缺少必填字段: code, name, price',
      });
    }
    
    const plan = await pricingService.createPlan({
      code,
      name,
      description,
      price,
      currency,
      billingCycle,
      region,
      locale,
      planType,
      features,
      limitations,
      entitlements,
      stripePriceId,
      stripeProductId,
      sortOrder,
      isPopular,
      isPromotional,
      originalPrice,
      promotionalEndsAt,
    });
    
    res.status(201).json({
      success: true,
      data: plan,
      message: '价格方案创建成功',
    });
  } catch (error) {
    console.error('创建价格方案失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '创建价格方案失败',
    });
  }
});

/**
 * PUT /api/admin/pricing/plans/:id
 * 更新价格方案
 */
router.put('/plans/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updateData = req.body;
    
    // 移除不允许修改的字段
    delete updateData.id;
    delete updateData.code;
    delete updateData.createdAt;
    
    const plan = await pricingService.updatePlan(id, updateData);
    
    res.json({
      success: true,
      data: plan,
      message: '价格方案更新成功',
    });
  } catch (error) {
    console.error('更新价格方案失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '更新价格方案失败',
    });
  }
});

/**
 * POST /api/admin/pricing/plans/:id/toggle-active
 * 切换价格方案启用状态
 */
router.post('/plans/:id/toggle-active', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { isActive } = req.body;
    
    const result = await pricingService.toggleActive(id, isActive);
    
    res.json({
      success: true,
      data: result,
      message: '状态更新成功',
    });
  } catch (error) {
    console.error('切换状态失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '状态更新失败',
    });
  }
});

/**
 * POST /api/admin/pricing/plans/:id/clone
 * 复制价格方案
 */
router.post('/plans/:id/clone', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const newPlan = await pricingService.clonePlan(id);
    
    res.json({
      success: true,
      data: newPlan,
      message: '价格方案复制成功',
    });
  } catch (error) {
    console.error('复制价格方案失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '复制价格方案失败',
    });
  }
});

/**
 * DELETE /api/admin/pricing/plans/:id
 * 删除价格方案（软删除）
 */
router.delete('/plans/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await pricingService.deletePlan(id);
    
    res.json({
      success: true,
      message: '价格方案已删除',
    });
  } catch (error) {
    console.error('删除价格方案失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '删除价格方案失败',
    });
  }
});

export default router;
