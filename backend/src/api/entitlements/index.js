/**
 * 会员权益API - 支持中英文双语
 */
import express from 'express';
import { entitlementService } from '../../services/entitlementService.js';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/index.js';

const router = express.Router();

// 所有路由需要登录
router.use(requireAuth);

/**
 * GET /api/user/entitlements
 * 获取当前用户权益
 * Query: ?lang=zh|en (可选)
 */
router.get('/', async (req, res) => {
  try {
    const lang = req.query.lang || req.user.preferred_language || 'zh';
    const entitlements = await entitlementService.getUserEntitlements(req.user.id, lang);
    
    res.json({
      success: true,
      data: entitlements,
    });
  } catch (error) {
    console.error('获取用户权益失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取用户权益失败',
    });
  }
});

/**
 * GET /api/user/entitlements/check/:featureKey
 * 检查特定功能权限
 * Query: ?lang=zh|en (可选)
 */
router.get('/check/:featureKey', async (req, res) => {
  try {
    const { featureKey } = req.params;
    const lang = req.query.lang || req.user.preferred_language || 'zh';
    const result = await entitlementService.checkEntitlement(req.user.id, featureKey, lang);
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('检查权限失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '检查权限失败',
    });
  }
});

/**
 * POST /api/user/entitlements/check-multiple
 * 批量检查多个功能权限
 * Body: { features: ['ats_check', 'ai_polish'], lang: 'zh' }
 */
router.post('/check-multiple', async (req, res) => {
  try {
    const { features, lang } = req.body;
    const effectiveLang = lang || req.user.preferred_language || 'zh';
    
    if (!Array.isArray(features)) {
      return res.status(400).json({
        success: false,
        message: 'features必须是数组',
      });
    }
    
    const results = await entitlementService.checkMultipleEntitlements(
      req.user.id, 
      features, 
      effectiveLang
    );
    
    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('批量检查权限失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '批量检查权限失败',
    });
  }
});

/**
 * POST /api/user/entitlements/use/:featureKey
 * 记录功能使用（前端调用）
 * Body: { quantity: 1, metadata: {}, lang: 'zh' }
 */
router.post('/use/:featureKey', async (req, res) => {
  try {
    const { featureKey } = req.params;
    const { quantity = 1, metadata = {}, lang } = req.body;
    const effectiveLang = lang || req.user.preferred_language || 'zh';
    
    const result = await entitlementService.recordUsage(
      req.user.id,
      featureKey,
      quantity,
      metadata,
      effectiveLang
    );
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('记录使用失败:', error);
    res.status(400).json({
      success: false,
      message: error.message || '记录使用失败',
    });
  }
});

/**
 * POST /api/user/entitlements/switch-language
 * 切换用户语言设置
 * Body: { lang: 'en' }
 */
router.post('/switch-language', async (req, res) => {
  try {
    const { lang } = req.body;
    
    if (!['zh', 'en'].includes(lang)) {
      return res.status(400).json({
        success: false,
        message: '无效的语言，支持 zh 或 en',
      });
    }
    
    // 更新用户语言偏好
    await entitlementService.switchLanguage(req.user.id, lang);
    
    // 同时更新 users 表
    const { query } = await import('../../database/db.js');
    await query(
      'UPDATE users SET preferred_language = $1 WHERE id = $2',
      [lang, req.user.id]
    );
    
    res.json({
      success: true,
      message: lang === 'en' ? 'Language switched successfully' : '语言切换成功',
    });
  } catch (error) {
    console.error('切换语言失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '切换语言失败',
    });
  }
});

/**
 * POST /api/user/entitlements/start-trial
 * 开始7天免费试用
 */
router.post('/start-trial', async (req, res) => {
  try {
    const { lang = 'zh' } = req.body;
    
    // 检查用户是否已经使用过试用
    const existingTrial = await query(
      `SELECT trial_started_at, trial_ended_at 
       FROM user_trials 
       WHERE user_id = $1`,
      [req.user.id]
    );
    
    if (existingTrial.rows.length > 0) {
      const trial = existingTrial.rows[0];
      if (trial.trial_ended_at && new Date(trial.trial_ended_at) > new Date()) {
        return res.status(400).json({
          success: false,
          message: lang === 'en' 
            ? 'You have already used your free trial'
            : '您已经使用过免费试用',
        });
      }
    }
    
    // 计算试用结束时间（7天后）
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 7);
    
    // 记录试用信息
    await query(
      `INSERT INTO user_trials (user_id, trial_started_at, trial_ends_at, plan_type)
       VALUES ($1, NOW(), $2, 'pro')
       ON CONFLICT (user_id) 
       DO UPDATE SET trial_started_at = NOW(), trial_ends_at = $2, plan_type = 'pro'`,
      [req.user.id, trialEndDate]
    );
    
    // 激活Pro试用
    await entitlementService.upgradeUserPlan(req.user.id, 'pro', trialEndDate, lang);
    
    res.json({
      success: true,
      message: lang === 'en' 
        ? '7-day free trial started successfully'
        : '7天免费试用已开始',
      data: {
        trialEndsAt: trialEndDate,
        planType: 'pro',
      },
    });
  } catch (error) {
    console.error('开始试用失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '开始试用失败',
    });
  }
});

/**
 * GET /api/user/entitlements/trial-status
 * 获取试用状态
 */
router.get('/trial-status', async (req, res) => {
  try {
    const result = await query(
      `SELECT trial_started_at, trial_ends_at, plan_type 
       FROM user_trials 
       WHERE user_id = $1`,
      [req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          hasTrial: false,
          isActive: false,
        },
      });
    }
    
    const trial = result.rows[0];
    const now = new Date();
    const isActive = new Date(trial.trial_ends_at) > now;
    
    res.json({
      success: true,
      data: {
        hasTrial: true,
        isActive,
        trialStartedAt: trial.trial_started_at,
        trialEndsAt: trial.trial_ends_at,
        planType: trial.plan_type,
        daysRemaining: isActive 
          ? Math.ceil((new Date(trial.trial_ends_at) - now) / (1000 * 60 * 60 * 24))
          : 0,
      },
    });
  } catch (error) {
    console.error('获取试用状态失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取试用状态失败',
    });
  }
});

/**
 * GET /api/user/entitlements/usage-stats
 * 获取用户使用统计
 */
router.get('/usage-stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const stats = await entitlementService.getUsageStats(
      req.user.id,
      startDate,
      endDate
    );
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('获取使用统计失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取使用统计失败',
    });
  }
});

/**
 * GET /api/user/entitlements/usage-records
 * 获取详细使用记录
 */
router.get('/usage-records', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const featureKey = req.query.featureKey;
    
    const records = await entitlementService.getUsageRecords(
      req.user.id,
      featureKey,
      page,
      limit
    );
    
    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    console.error('获取使用记录失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取使用记录失败',
    });
  }
});

export default router;
