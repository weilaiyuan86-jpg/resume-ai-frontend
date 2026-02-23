/**
 * 性能监控与分析
 * Performance Monitoring & Analytics
 */

import { env, isAnalyticsEnabled } from './env';

// LayoutShift 类型定义
interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

// Web Vitals 指标类型
interface WebVitalsMetric {
  id: string;
  name: 'CLS' | 'FCP' | 'FID' | 'INP' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  entries: PerformanceEntry[];
  navigationType: string;
}

type ReportHandler = (metric: WebVitalsMetric) => void;

// Observer 清理管理
let observers: PerformanceObserver[] = [];
let visibilityHandlers: Array<() => void> = [];

/**
 * Web Vitals 指标阈值
 */
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FCP: { good: 1800, poor: 3000 },
  FID: { good: 100, poor: 300 },
  INP: { good: 200, poor: 500 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
};

/**
 * 获取指标评级
 */
function getRating(name: WebVitalsMetric['name'], value: number): WebVitalsMetric['rating'] {
  const threshold = THRESHOLDS[name];
  if (!threshold) return 'good';

  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

/**
 * 上报指标到分析服务
 */
function reportMetric(metric: WebVitalsMetric) {
  // 控制台输出（开发环境）
  if (import.meta.env.DEV) {
    const emoji = metric.rating === 'good' ? '✅' : metric.rating === 'poor' ? '❌' : '⚠️';
    console.log(`${emoji} ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`);
  }

  // 发送到 Google Analytics
  if (isAnalyticsEnabled && window.gtag) {
    window.gtag('event', metric.name, {
      event_category: 'Web Vitals',
      value: Math.round(metric.value),
      event_label: metric.id,
      custom_parameter_1: metric.rating,
    });
  }

  // 发送到自定义分析服务
  if (env.VITE_ERROR_REPORTING_URL) {
    sendToAnalytics(metric);
  }
}

/**
 * 发送到自定义分析服务
 */
type NavigatorWithConnection = Navigator & {
  connection?: {
    effectiveType?: string;
  };
};

function sendToAnalytics(metric: WebVitalsMetric) {
  const payload = {
    ...metric,
    url: window.location.href,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    connection: (navigator as NavigatorWithConnection).connection?.effectiveType,
  };

  const body = JSON.stringify(payload);

  // 使用 sendBeacon 或 fetch
  if (navigator.sendBeacon) {
    navigator.sendBeacon(`${env.VITE_API_URL}/analytics/vitals`, body);
  } else {
    fetch(`${env.VITE_API_URL}/analytics/vitals`, {
      method: 'POST',
      body,
      keepalive: true,
    }).catch(() => {
      // 静默失败
    });
  }
}

/**
 * 清理所有 observers 和事件监听器
 */
function cleanupObservers() {
  // 断开所有 observers
  observers.forEach((observer) => observer.disconnect());
  observers = [];

  // 移除所有 visibilitychange 监听器
  visibilityHandlers.forEach((handler) => {
    window.removeEventListener('visibilitychange', handler);
  });
  visibilityHandlers = [];
}

/**
 * 计算 CLS (Cumulative Layout Shift)
 */
function getCLS(report: ReportHandler) {
  let value = 0;
  const entries: LayoutShift[] = [];
  let hasReported = false;

  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as LayoutShift[]) {
      if (!entry.hadRecentInput) {
        entries.push(entry);
        value += entry.value;
      }
    }
  });

  observer.observe({ entryTypes: ['layout-shift'] });
  observers.push(observer);

  const handler = () => {
    if (document.visibilityState === 'hidden' && !hasReported) {
      hasReported = true;
      observer.disconnect();
      report({
        id: generateId(),
        name: 'CLS',
        value,
        rating: getRating('CLS', value),
        delta: value,
        entries,
        navigationType: 'navigate',
      });
      window.removeEventListener('visibilitychange', handler);
    }
  };

  window.addEventListener('visibilitychange', handler);
  visibilityHandlers.push(handler);
}

/**
 * 计算 FCP (First Contentful Paint)
 */
function getFCP(report: ReportHandler) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === 'first-contentful-paint') {
        observer.disconnect();
        const value = entry.startTime;
        report({
          id: generateId(),
          name: 'FCP',
          value,
          rating: getRating('FCP', value),
          delta: value,
          entries: [entry],
          navigationType: 'navigate',
        });
      }
    }
  });

  observer.observe({ entryTypes: ['paint'] });
  observers.push(observer);
}

/**
 * 计算 LCP (Largest Contentful Paint)
 */
function getLCP(report: ReportHandler) {
  let value = 0;
  let lastEntry: PerformanceEntry | null = null;
  let hasReported = false;

  const observer = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    if (entries.length > 0) {
      lastEntry = entries[entries.length - 1];
      value = lastEntry.startTime;
    }
  });

  observer.observe({ entryTypes: ['largest-contentful-paint'] });
  observers.push(observer);

  const handler = () => {
    if (document.visibilityState === 'hidden' && lastEntry && !hasReported) {
      hasReported = true;
      observer.disconnect();
      report({
        id: generateId(),
        name: 'LCP',
        value,
        rating: getRating('LCP', value),
        delta: value,
        entries: [lastEntry],
        navigationType: 'navigate',
      });
      window.removeEventListener('visibilitychange', handler);
    }
  };

  window.addEventListener('visibilitychange', handler);
  visibilityHandlers.push(handler);
}

/**
 * 计算 FID (First Input Delay)
 */
interface FirstInputEntry extends PerformanceEntry {
  processingStart: number;
}

function getFID(report: ReportHandler) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as FirstInputEntry[]) {
      const delay = entry.processingStart - entry.startTime;
      observer.disconnect();
      report({
        id: generateId(),
        name: 'FID',
        value: delay,
        rating: getRating('FID', delay),
        delta: delay,
        entries: [entry],
        navigationType: 'navigate',
      });
    }
  });

  observer.observe({ entryTypes: ['first-input'] });
  observers.push(observer);
}

/**
 * 计算 TTFB (Time to First Byte)
 */
function getTTFB(report: ReportHandler) {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  if (navigation) {
    const value = navigation.responseStart;
    report({
      id: generateId(),
      name: 'TTFB',
      value,
      rating: getRating('TTFB', value),
      delta: value,
      entries: [navigation],
      navigationType: 'navigate',
    });
  }
}

/**
 * 计算 INP (Interaction to Next Paint) - 实验性指标
 */
function getINP(report: ReportHandler) {
  const interactions: { delay: number; entry: PerformanceEntry }[] = [];

  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const delay = entry.duration;
      interactions.push({ delay, entry });
    }
  });

  try {
    observer.observe({ entryTypes: ['event'], buffered: true } as PerformanceObserverInit);
    observers.push(observer);

    const handler = () => {
      if (document.visibilityState === 'hidden' && interactions.length > 0) {
        observer.disconnect();
        // 取最差的 98% 分位数作为 INP
        const sorted = interactions.sort((a, b) => b.delay - a.delay);
        const index = Math.floor(sorted.length * 0.02);
        const worst = sorted[Math.max(0, index)];

        if (worst) {
          report({
            id: generateId(),
            name: 'INP',
            value: worst.delay,
            rating: getRating('INP', worst.delay),
            delta: worst.delay,
            entries: [worst.entry],
            navigationType: 'navigate',
          });
        }
        window.removeEventListener('visibilitychange', handler);
      }
    };

    window.addEventListener('visibilitychange', handler);
    visibilityHandlers.push(handler);
  } catch {
    // 浏览器不支持 event 类型 observer
  }
}

/**
 * 生成唯一 ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * 初始化所有 Web Vitals 监控
 */
export function initWebVitals() {
  if (typeof window === 'undefined') return;

  // 检查 Performance API 支持
  if (!('performance' in window)) {
    console.warn('Performance API not supported');
    return;
  }

  // 清理之前的 observers（防止 SPA 路由切换时的重复注册）
  cleanupObservers();

  getCLS(reportMetric);
  getFCP(reportMetric);
  getLCP(reportMetric);
  getFID(reportMetric);
  getTTFB(reportMetric);
  getINP(reportMetric);

  console.log('📊 Web Vitals monitoring initialized');
}

/**
 * 页面性能报告
 */
export function getPagePerformance() {
  if (typeof window === 'undefined') return null;

  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

  if (!navigation) {
    return null;
  }

  return {
    dns: navigation.domainLookupEnd - navigation.domainLookupStart,
    tcp: navigation.connectEnd - navigation.connectStart,
    ttfb: navigation.responseStart,
    domReady: navigation.domContentLoadedEventEnd,
    loadComplete: navigation.loadEventEnd,
    resourceCount: performance.getEntriesByType('resource').length,
  };
}

/**
 * 用户行为追踪
 */
export const analytics = {
  /**
   * 追踪页面浏览
   */
  pageView: (path: string, title?: string) => {
    if (window.gtag) {
      window.gtag('config', env.VITE_GA_MEASUREMENT_ID || '', {
        page_path: path,
        page_title: title,
      });
    }
  },

  /**
   * 追踪事件
   */
  event: (name: string, params?: Record<string, unknown>) => {
    if (window.gtag) {
      window.gtag('event', name, params);
    }

    // 控制台输出
    if (import.meta.env.DEV) {
      console.log('📈 Event:', name, params);
    }
  },

  /**
   * 追踪错误
   */
  error: (error: Error, context?: Record<string, unknown>) => {
    analytics.event('exception', {
      description: error.message,
      fatal: false,
      ...context,
    });
  },
};

// 扩展 Window 接口
declare global {
  interface Window {
    gtag: (command: string, targetId: string, config?: Record<string, unknown>) => void;
  }
}

export default initWebVitals;
