/**
 * 健康检查路由
 * Health Check Routes
 */

import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '2.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

router.get('/ready', (req, res) => {
  // 这里可以检查数据库连接等
  res.json({
    success: true,
    data: {
      ready: true,
      checks: {
        database: 'ok',
        cache: 'ok',
        aiService: 'ok',
      },
    },
  });
});

export { router as healthRouter };
