/**
 * Sentry 错误监控配置
 * Error Monitoring with Sentry
 */

import * as Sentry from '@sentry/react';

// Sentry DSN - 生产环境使用真实 DSN，开发环境可以为空
const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || '';

// 环境判断
const isProduction = import.meta.env.PROD;
const isDevelopment = import.meta.env.DEV;

/**
 * 初始化 Sentry
 */
export function initSentry() {
  // 如果没有配置 DSN，在开发环境不启用
  if (!SENTRY_DSN && isDevelopment) {
    console.log('[Sentry] Skipped in development mode without DSN');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    
    // 集成 - 简化配置避免类型问题
    integrations: [],
    
    // 采样率
    tracesSampleRate: isProduction ? 0.1 : 1.0, // 生产环境 10%，开发环境 100%
    
    // 错误采样率
    sampleRate: isProduction ? 1.0 : 0.0, // 生产环境全量，开发环境不上报
    
    // 环境标识
    environment: isProduction ? 'production' : 'development',
    
    // 发布版本
    release: import.meta.env.VITE_APP_VERSION || '1.0.0',
    
    // 禁止上报的路径
    denyUrls: [
      /localhost/,
      /127\.0\.0\.1/,
      /chrome-extension/,
      /safari-extension/,
    ],
    
    // 忽略的错误
    ignoreErrors: [
      // React 相关
      'ResizeObserver loop limit exceeded',
      'ResizeObserver loop completed with undelivered notifications.',
      // 网络错误
      'Failed to fetch',
      'NetworkError',
      'AbortError',
      // 浏览器扩展
      'chrome-extension',
      'safari-extension',
      // 第三方库常见错误
      'Cannot read properties of undefined',
    ],
    
    // 发送前过滤
    beforeSend(event) {
      // 过滤敏感信息
      if (event.exception) {
        const values = event.exception.values;
        if (values && values[0]) {
          // 移除堆栈中的敏感信息
          const stacktrace = values[0].stacktrace;
          if (stacktrace && stacktrace.frames) {
            stacktrace.frames.forEach((frame: { vars?: Record<string, unknown> }) => {
              if (frame.vars) {
                // 删除可能的敏感字段
                delete frame.vars.password;
                delete frame.vars.token;
                delete frame.vars.apiKey;
                delete frame.vars.secret;
              }
            });
          }
        }
      }
      return event;
    },
  });

  console.log('[Sentry] Initialized successfully');
}

/**
 * 手动上报错误
 */
export function captureError(error: Error, context?: Record<string, unknown>) {
  if (!SENTRY_DSN) {
    console.error('[Sentry] Error captured (not sent):', error, context);
    return;
  }
  
  Sentry.captureException(error, {
    extra: context,
  });
}

/**
 * 手动上报消息
 */
export function captureMessage(message: string, level: 'fatal' | 'error' | 'warning' | 'log' | 'info' | 'debug' = 'info') {
  if (!SENTRY_DSN) {
    console.log(`[Sentry] ${level}:`, message);
    return;
  }
  
  Sentry.captureMessage(message, level);
}

/**
 * 设置用户信息
 */
export function setUser(user: { id?: string; email?: string; username?: string } | null) {
  Sentry.setUser(user);
}

/**
 * 添加面包屑
 */
export function addBreadcrumb(
  message: string,
  category?: string,
  data?: Record<string, unknown>
) {
  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level: 'info',
  });
}

/**
 * 创建 Error Boundary 组件
 */
export const SentryErrorBoundary = Sentry.ErrorBoundary;

export default Sentry;
