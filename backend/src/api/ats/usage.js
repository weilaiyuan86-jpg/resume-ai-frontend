/**
 * ATS 使用限制和历史记录 API
 * ATS Usage Limit & History API
 */

import express from 'express';
import { optionalAuth } from '../../middleware/auth.js';
import { query } from '../../database/index.js';

const router = express.Router();
router.use(optionalAuth);

const DEFAULT_DAILY_LIMIT = 3;

/**
 * GET /api/ats/check-usage
 * 检查今日使用次数
 */
router.get('/check-usage', async (req, res) => {
  try {
    const userId = req.user?.id || req.ip; // 登录用户用ID，未登录用IP
    const today = new Date().toISOString().slice(0, 10);

    // 查询今日使用次数
    const result = await query(
      `SELECT COUNT(*) as count 
       FROM ats_analysis_history 
       WHERE (user_id = $1 OR anonymous_id = $1) 
       AND DATE(created_at) = $2`,
      [userId, today]
    );

    const used = parseInt(result.rows[0]?.count || '0', 10);
    const limit = req.user?.subscription?.atsDailyLimit || DEFAULT_DAILY_LIMIT;

    res.json({
      success: true,
      used,
      limit,
      canUse: used < limit,
      remaining: Math.max(0, limit - used),
    });
  } catch (error) {
    console.error('Check usage error:', error);
    // 出错时允许继续使用（降级策略）
    res.json({
      success: true,
      used: 0,
      limit: DEFAULT_DAILY_LIMIT,
      canUse: true,
      remaining: DEFAULT_DAILY_LIMIT,
      warning: 'Usage check failed, allowing fallback',
    });
  }
});

/**
 * POST /api/ats/save-history
 * 保存分析历史
 */
router.post('/save-history', async (req, res) => {
  try {
    const { fileName, jobTitle, score, result } = req.body;
    const userId = req.user?.id || null;
    const anonymousId = req.user?.id ? null : req.ip;

    const insertResult = await query(
      `INSERT INTO ats_analysis_history 
       (user_id, anonymous_id, file_name, job_title, score, result, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING id`,
      [userId, anonymousId, fileName, jobTitle, score, JSON.stringify(result)]
    );

    res.json({
      success: true,
      id: insertResult.rows[0].id,
      message: 'History saved',
    });
  } catch (error) {
    console.error('Save history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save history',
    });
  }
});

/**
 * GET /api/ats/history
 * 获取分析历史
 */
router.get('/history', async (req, res) => {
  try {
    const userId = req.user?.id || req.ip;
    const limit = parseInt(req.query.limit || '10', 10);

    const result = await query(
      `SELECT id, file_name, job_title, score, result, created_at
       FROM ats_analysis_history 
       WHERE (user_id = $1 OR anonymous_id = $1)
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );

    res.json({
      success: true,
      history: result.rows.map(row => ({
        id: row.id,
        fileName: row.file_name,
        jobTitle: row.job_title,
        score: row.score,
        result: row.result,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get history',
    });
  }
});

export default router;
