/**
 * 统一后端 API 服务入口
 * Unified Backend API Server
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import dotenv from 'dotenv';
import fileUpload from 'express-fileupload';
import cookieParser from 'cookie-parser';

import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { healthRouter } from './api/health.js';
import { aiRouter } from './api/ai/index.js';
import { contentRouter } from './api/content/index.js';
import { adminContentRouter } from './api/admin/content.js';
import { resumeRouter } from './api/resume/index.js';
import resumeDraftRouter from './api/resume/draft.js';
import { authRouter } from './api/auth/index.js';
import { configRouter } from './api/config/index.js';
import { blogRouter } from './api/blog/index.js';
import { blogFactoryRouter } from './api/blogFactory/index.js';
import passport from './config/passport.js';
import oauthRouter from './api/auth/oauth.js';
import passwordRouter from './api/auth/password.js';
import webhookRouter from './api/payments/webhook.js';
import paymentsRouter from './api/payments/index.js';
import thirdPartyPaymentsRouter from './api/payments/third-party.js';
import adminRouter from './api/admin/index.js';
import { aiAdminRouter } from './api/admin/ai.js';
import userRouter from './api/user/index.js';
import activitiesRouter from './api/activities/index.js';
import keywordRouter from './api/keyword/index.js';
import imagesRouter from './api/images/index.js';
import atsFileParserRouter from './api/ats/fileParser.js';
import atsUsageRouter from './api/ats/usage.js';
import atsAnalyzeRouter from './api/ats/analyze.js';
import interviewRouter from './api/interview/index.js';
import interviewHistoryRouter from './api/interview/history.js';
import sitemapRouter from './api/sitemap/index.js';

// 商业化系统
import pricingRouter from './api/pricing/index.js';
import ordersRouter from './api/orders/index.js';
import entitlementsRouter from './api/entitlements/index.js';
import adminPricingRouter from './api/admin/pricing.js';
import adminOrdersRouter from './api/admin/orders.js';
import adminEntitlementsRouter from './api/admin/entitlements.js';
import adminPaymentSettingsRouter from './api/admin/payment-settings.js';
import subscriptionsRouter from './api/subscriptions/index.js';
import couponsRouter from './api/coupons/index.js';
import recommendationsRouter from './api/recommendations/index.js';
import changelogRouter from './api/changelog/index.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// 初始化 AI 服务
import { aiService } from './services/ai/index.js';
aiService.initialize();

// 安全中间件
app.use(
  helmet({
    contentSecurityPolicy: NODE_ENV === 'production' ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // React需要
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        connectSrc: ["'self'", "https://api.evalshare.com", "https://www.evalshare.com"],
        mediaSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameSrc: ["'self'"],
        upgradeInsecureRequests: [],
      },
    } : false,
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000, // 1年
      includeSubDomains: true,
      preload: true,
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }),
);

// CORS 配置 - 严格限制来源
const defaultProdOrigins = ['https://www.evalshare.com', 'https://evalshare.com'];
const allowedOrigins = NODE_ENV === 'production'
  ? (process.env.ALLOWED_ORIGINS?.split(',').filter(Boolean) || defaultProdOrigins)
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      // 允许无 origin（如 mobile app、curl）
      if (!origin) {
        callback(null, true);
        return;
      }

      // 检查是否在允许列表中
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`🚫 CORS blocked: ${origin}`);
        callback(new Error(`Not allowed by CORS: ${origin}`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Request-ID'],
    exposedHeaders: ['X-Request-ID', 'X-RateLimit-Remaining'],
  }),
);

app.use(
  compression({
    threshold: 1024,
  }),
);

// Cookie解析中间件
app.use(cookieParser());

const csrfShouldSkip = (path) => {
  if (!path) return false;
  if (path.startsWith('/health')) return true;
  if (path.startsWith('/api/webhooks/')) return true;
  return false;
};

const csrfProtection = (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  if (csrfShouldSkip(req.path)) {
    return next();
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;

  if (!originHeader && !refererHeader) {
    return next();
  }

  const source = originHeader || refererHeader;

  const frontendUrl = process.env.FRONTEND_URL;
  const trustedOrigins = [...allowedOrigins];
  if (frontendUrl) {
    trustedOrigins.push(frontendUrl);
  }

  const trustedHosts = [];
  for (const o of trustedOrigins) {
    try {
      const url = new URL(o);
      trustedHosts.push(url.host);
    } catch {
    }
  }

  let sourceHost = null;
  try {
    const url = new URL(source);
    sourceHost = url.host;
  } catch {
  }

  if (sourceHost && trustedHosts.includes(sourceHost)) {
    return next();
  }

  console.warn('CSRF origin check failed', {
    path: req.path,
    method: req.method,
    origin: originHeader || null,
    referer: refererHeader || null,
    ip: req.ip,
  });

  return res.status(403).json({
    success: false,
    error: {
      code: 'CSRF_FORBIDDEN',
      message: '非法请求来源',
    },
  });
};

app.use(csrfProtection);

const getClientKey = (req) => {
  const userId = req.user && req.user.id;
  if (userId) {
    return `user:${userId}`;
  }
  const ip =
    req.ip ||
    req.headers['x-forwarded-for'] ||
    (req.connection && req.connection.remoteAddress) ||
    'unknown';
  return `ip:${ip}`;
};

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: NODE_ENV === 'production' ? 100 : 1000,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: '请求过于频繁，请稍后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientKey,
  handler: (req, res, next, options) => {
    console.warn('Global rate limit triggered', {
      path: req.path,
      key: getClientKey(req),
    });
    res.status(options.statusCode || 429).json(options.message);
  },
});
app.use(limiter);

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'AI 请求过于频繁，请稍后再试',
    },
  },
  keyGenerator: getClientKey,
  handler: (req, res, next, options) => {
    console.warn('AI rate limit triggered', {
      path: req.path,
      key: getClientKey(req),
    });
    res.status(options.statusCode || 429).json(options.message);
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: NODE_ENV === 'production' ? 20 : 200,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: '认证请求过于频繁，请稍后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientKey,
  handler: (req, res, next, options) => {
    console.warn('Auth rate limit triggered', {
      path: req.path,
      key: getClientKey(req),
    });
    res.status(options.statusCode || 429).json(options.message);
  },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: NODE_ENV === 'production' ? 50 : 500,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: '支付相关请求过于频繁，请稍后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientKey,
  handler: (req, res, next, options) => {
    console.warn('Payment rate limit triggered', {
      path: req.path,
      key: getClientKey(req),
    });
    res.status(options.statusCode || 429).json(options.message);
  },
});

const atsLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: NODE_ENV === 'production' ? 30 : 300,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'ATS 请求过于频繁，请稍后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientKey,
  handler: (req, res, next, options) => {
    console.warn('ATS rate limit triggered', {
      path: req.path,
      key: getClientKey(req),
    });
    res.status(options.statusCode || 429).json(options.message);
  },
});

// 初始化 Passport
app.use(passport.initialize());

const shouldSkipBodyParser = (path) => {
  return path === '/api/webhooks/stripe';
};

app.use((req, res, next) => {
  if (shouldSkipBodyParser(req.path)) {
    return next();
  }
  return express.json({
    limit: '10mb',
    verify: (reqInner, resInner, buf) => {
      if (buf.length > 10 * 1024 * 1024) {
        const error = new Error('Request entity too large');
        error.statusCode = 413;
        error.code = 'PAYLOAD_TOO_LARGE';
        throw error;
      }
    },
  })(req, res, next);
});

app.use((req, res, next) => {
  if (shouldSkipBodyParser(req.path)) {
    return next();
  }
  return express.urlencoded({ extended: true, limit: '10mb' })(req, res, next);
});

// 文件上传中间件
app.use(fileUpload({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  abortOnLimit: true,
  responseOnLimit: JSON.stringify({
    success: false,
    message: 'File too large. Maximum size is 10MB',
  }),
}));

// 请求体大小错误处理
app.use((err, req, res, next) => {
  if (err.statusCode === 413 || err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: '请求体超过 10MB 限制',
      },
    });
  }
  next(err);
});

// 请求日志
app.use(requestLogger);

// 健康检查
app.use('/health', healthRouter);

// API 路由
app.use('/api/ai', aiLimiter, aiRouter);
app.use('/api/content', contentRouter);
app.use('/api/admin/content', adminContentRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/resume', resumeDraftRouter);
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/config', configRouter);
app.use('/api/blog', blogRouter);
app.use('/api/blog-factory', aiLimiter, blogFactoryRouter);
app.use('/api/auth/oauth', authLimiter, oauthRouter);
app.use('/api/auth/password', authLimiter, passwordRouter);
app.use('/api/webhooks', webhookRouter);
app.use('/api/payments', paymentLimiter, paymentsRouter);
app.use('/api/payments', thirdPartyPaymentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin/ai', aiAdminRouter);  // AI 管理后台
app.use('/api/user', userRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/keywords', aiLimiter, keywordRouter);  // 关键词研究 API
app.use('/api/images', aiLimiter, imagesRouter);     // AI 图片生成 API
app.use('/api/ats', atsLimiter, atsFileParserRouter);
app.use('/api/ats', atsLimiter, atsUsageRouter);
app.use('/api/ats', atsLimiter, atsAnalyzeRouter);
app.use('/api/interview', interviewRouter);          // AI 面试评估 API
app.use('/api/interview', interviewHistoryRouter);   // AI 面试历史 API

app.use('/api/pricing', pricingRouter);
app.use('/api/orders', paymentLimiter, ordersRouter);
app.use('/api/user/entitlements', entitlementsRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/coupons', couponsRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/changelog', changelogRouter);
app.use('/api/admin/pricing', adminPricingRouter);
app.use('/api/admin/orders', adminOrdersRouter);
app.use('/api/admin/entitlements', adminEntitlementsRouter);
app.use('/api/admin/payment-settings', adminPaymentSettingsRouter);

// SEO 相关路由
app.use('/', sitemapRouter);

// API 测试端点
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
});

// 全局错误处理
app.use(errorHandler);

// 启动服务器
const server = app.listen(PORT, (err) => {
  if (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
  console.log(`🚀 API Server running on port ${PORT}`);
  console.log(`📍 Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

// 处理服务器错误
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('🔒 Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('🔒 Server closed');
    process.exit(0);
  });
});

export default app;
