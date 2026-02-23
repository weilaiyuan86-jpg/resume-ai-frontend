/**
 * 用户个人信息相关 API
 * User Profile API Routes
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { findUserById, updateUser } from '../auth/index.js';
import { getUserStats } from '../../services/userStatsMemory.js';

const router = Router();

router.get('/stats', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const stats = getUserStats(userId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取用户统计失败',
      },
    });
  }
});

router.get('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '需要身份验证',
        },
      });
    }

    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '用户不存在',
        },
      });
    }

    const profile = {
      email: user.email,
      fullName: user.fullName || user.name || '',
      phone: user.phone || '',
      location: user.location || '',
      plan: user.plan || 'free',
    };

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取用户资料失败',
      },
    });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '需要身份验证',
        },
      });
    }

    const { fullName, phone, location } = req.body || {};

    const updates = {};
    if (typeof fullName === 'string') {
      const trimmed = fullName.trim();
      updates.fullName = trimmed || null;
      if (trimmed) {
        updates.name = trimmed;
      }
    }
    if (typeof phone === 'string') {
      updates.phone = phone.trim();
    }
    if (typeof location === 'string') {
      updates.location = location.trim();
    }

    const updated = await updateUser(userId, updates);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '用户不存在',
        },
      });
    }

    const profile = {
      email: updated.email,
      fullName: updated.fullName || updated.name || '',
      phone: updated.phone || '',
      location: updated.location || '',
      plan: updated.plan || 'free',
    };

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '更新用户资料失败',
      },
    });
  }
});

export default router;
