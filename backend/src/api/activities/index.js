/**
 * 用户活动相关 API
 * User Activities API Routes
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();

router.get('/recent', requireAuth, async (req, res) => {
  try {
    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);

    const activities = [
      {
        id: `act_${Date.now()}_1`,
        action: '登录系统',
        target: '账户中心',
        date: isoDate,
      },
    ];

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取活动记录失败',
      },
    });
  }
});

export default router;

