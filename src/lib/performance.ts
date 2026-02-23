/**
 * 性能监控工具
 * Performance Monitoring Utilities
 * 
 * 功能：
 * - 监控 Core Web Vitals (LCP, INP, CLS, FCP, TTFB, FID)
 * - 监控资源加载时间
 * - 支持发送到分析服务器
 * - 支持本地开发时控制台输出
 */

import { env } from './env';

// ============================================================================
// 类型定义
// ============================================================================

/** Web Vitals 指标名称 */
export type WebVitalName = 'CLS' | 'FCP' | 'FID' | 'INP' | 'LCP' | 'TTFB';

/** 评级 */
export type Rating = 'good' | 'needs-improvement' | 'poor';

/** Web Vitals 指标数据 */
export interface WebVitalsMetric {
  id: string;
  name: WebVitalName;
  value: number;
  rating: Rating;
  delta: number;
  entries: PerformanceEntry[];
  navigationType: string;
  timestamp: number;
}

/** 资源加载指标 */
export interface ResourceMetric {
  name: string;
  initiatorType: string;
  duration: number;
  size: number;
  startTime: number;
  responseEnd: number;
}

/** 自定义性能指标 */
export interface CustomMetric {
  name: string;
  value: number;
  metadata?: Record<string, unknown>;
  timestamp: number;
}

/** 性能报告处理器 */
export type ReportHandler = (metric: WebVitalsMetric) => void;

/** 性能配置选项 */
export interface PerformanceConfig {
  /** 是否启用控制台输出（开发环境） */
  debug?: boolean;
  /** 分析服务器 URL */
  analyticsUrl?: string;
  /** 采样率 (0-1) */
  sampleRate?: number;
  /** 是否监控资源加载 */
  trackResources?: boolean;
  /** 资源监控阈值（超过此时间的资源会被记录） */
  resourceThreshold?: number;
}

// ============================================================================
// 阈值配置
// ============================================================================

/** Web Vitals 指标阈值（单位：毫秒，CLS 除外） */
const THRESHOLDS: Record<WebVitalName, { good: number; poor: number }> = {
  CLS: { good: 0.1, poor: 0.25 },
  FCP: { good: 1800, poor: 3000 },
  FID: { good: 100, poor: 300 },
  INP: { good: 200, poor: 500 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
};

// ============================================================================
// 内部状态
// ============================================================================

let config: PerformanceConfig = {
  debug: import.meta.env.DEV,
  analyticsUrl: env.VITE_API_URL ? `${env.VITE_API_URL}/analytics/vitals` : undefined,
  sampleRate: 1.0,
  trackResources: true,
  resourceThreshold: 1000,
};

const observers: PerformanceObserver[] = [];
const visibilityHandlers: Array<() => void> = [];
const customMetrics: CustomMetric[] = [];
const webVitalsData: Partial<Record<WebVitalName, WebVitalsMetric>> = {};

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 生成唯一 ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * 获取指标评级
 */
export function getRating(name: WebVitalName, value: number): Rating {
  const threshold = THRESHOLDS[name];
  if (!threshold) return 'good';

  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

/**
 * 获取评级对应的表情符号
 */
export function getRatingEmoji(rating: Rating): string {
  switch (rating) {
    case 'good':
      return '✅';
    case 'poor':
      return '❌';
    case 'needs-improvement':
      return '⚠️';
    default:
      return '❓';
  }
}

/**
 * 格式化时间显示
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms.toFixed(0)}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * 格式化字节大小
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

// ============================================================================
// 上报功能
// ============================================================================

/**
 * 上报指标到分析服务器
 */
function sendToAnalytics(metric: WebVitalsMetric): void {
  if (!config.analyticsUrl) return;

  // 采样率检查
  if (Math.random() > (config.sampleRate ?? 1)) return;

  const payload = {
    ...metric,
    url: window.location.href,
    userAgent: navigator.userAgent,
    connection: (navigator as NavigatorWithConnection).connection?.effectiveType,
  };

  const body = JSON.stringify(payload);

  // 优先使用 sendBeacon，页面卸载时更可靠
  if (navigator.sendBeacon) {
    navigator.sendBeacon(config.analyticsUrl, body);
  } else {
    fetch(config.analyticsUrl, {
      method: 'POST',
      body,
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => {
      // 静默失败，不影响用户体验
    });
  }
}

/**
 * 控制台输出指标（开发环境）
 */
function logMetric(metric: WebVitalsMetric): void {
  if (!config.debug) return;

  const emoji = getRatingEmoji(metric.rating);
  const unit = metric.name === 'CLS' ? '' : 'ms';
  const value = metric.name === 'CLS' ? metric.value.toFixed(3) : metric.value.toFixed(0);
  
  console.log(
    `%c${emoji} ${metric.name}: %c${value}${unit} %c(${metric.rating})`,
    'color: #1890ff; font-weight: bold',
    metric.rating === 'good' ? 'color: #52c41a' : metric.rating === 'poor' ? 'color: #f5222d' : 'color: #faad14',
    'color: #999'
  );
}

/**
 * 报告指标（内部统一处理）
 */
function reportMetric(metric: WebVitalsMetric): void {
  // 存储指标
  webVitalsData[metric.name] = metric;

  // 控制台输出
  logMetric(metric);

  // 发送到分析服务器
  sendToAnalytics(metric);

  // 触发自定义事件
  window.dispatchEvent(
    new CustomEvent('web-vital', { detail: metric })
  );
}

// ============================================================================
// Core Web Vitals 监控
// ============================================================================

/** Layout Shift 类型 */
interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

/** First Input 类型 */
interface FirstInputEntry extends PerformanceEntry {
  processingStart: number;
}

/** Navigator 连接类型 */
interface NavigatorWithConnection extends Navigator {
  connection?: {
    effectiveType?: string;
    saveData?: boolean;
  };
}

/**
 * 监控 CLS (Cumulative Layout Shift)
 */
function observeCLS(): void {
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
      reportMetric({
        id: generateId(),
        name: 'CLS',
        value,
        rating: getRating('CLS', value),
        delta: value,
        entries,
        navigationType: 'navigate',
        timestamp: Date.now(),
      });
      window.removeEventListener('visibilitychange', handler);
    }
  };

  window.addEventListener('visibilitychange', handler);
  visibilityHandlers.push(handler);
}

/**
 * 监控 FCP (First Contentful Paint)
 */
function observeFCP(): void {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === 'first-contentful-paint') {
        observer.disconnect();
        reportMetric({
          id: generateId(),
          name: 'FCP',
          value: entry.startTime,
          rating: getRating('FCP', entry.startTime),
          delta: entry.startTime,
          entries: [entry],
          navigationType: 'navigate',
          timestamp: Date.now(),
        });
      }
    }
  });

  observer.observe({ entryTypes: ['paint'] });
  observers.push(observer);
}

/**
 * 监控 LCP (Largest Contentful Paint)
 */
function observeLCP(): void {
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
      reportMetric({
        id: generateId(),
        name: 'LCP',
        value,
        rating: getRating('LCP', value),
        delta: value,
        entries: [lastEntry],
        navigationType: 'navigate',
        timestamp: Date.now(),
      });
      window.removeEventListener('visibilitychange', handler);
    }
  };

  window.addEventListener('visibilitychange', handler);
  visibilityHandlers.push(handler);
}

/**
 * 监控 FID (First Input Delay)
 */
function observeFID(): void {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as FirstInputEntry[]) {
      const delay = entry.processingStart - entry.startTime;
      observer.disconnect();
      reportMetric({
        id: generateId(),
        name: 'FID',
        value: delay,
        rating: getRating('FID', delay),
        delta: delay,
        entries: [entry],
        navigationType: 'navigate',
        timestamp: Date.now(),
      });
    }
  });

  observer.observe({ entryTypes: ['first-input'] });
  observers.push(observer);
}

/**
 * 监控 TTFB (Time to First Byte)
 */
function observeTTFB(): void {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  if (navigation) {
    const value = navigation.responseStart;
    reportMetric({
      id: generateId(),
      name: 'TTFB',
      value,
      rating: getRating('TTFB', value),
      delta: value,
      entries: [navigation],
      navigationType: 'navigate',
      timestamp: Date.now(),
    });
  }
}

/**
 * 监控 INP (Interaction to Next Paint)
 */
function observeINP(): void {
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
        // 取 98% 分位数作为 INP
        const sorted = interactions.sort((a, b) => b.delay - a.delay);
        const index = Math.floor(sorted.length * 0.02);
        const worst = sorted[Math.max(0, index)];

        if (worst) {
          reportMetric({
            id: generateId(),
            name: 'INP',
            value: worst.delay,
            rating: getRating('INP', worst.delay),
            delta: worst.delay,
            entries: [worst.entry],
            navigationType: 'navigate',
            timestamp: Date.now(),
          });
        }
        window.removeEventListener('visibilitychange', handler);
      }
    };

    window.addEventListener('visibilitychange', handler);
    visibilityHandlers.push(handler);
  } catch {
    // 浏览器不支持 event 类型 observer
    if (config.debug) {
      console.warn('INP monitoring not supported in this browser');
    }
  }
}

// ============================================================================
// 资源加载监控
// ============================================================================

/**
 * 监控资源加载性能
 */
export function observeResources(): void {
  if (!config.trackResources) return;

  const processResources = () => {
    const resources = performance.getEntriesByType('resource');
    const slowResources: ResourceMetric[] = [];

    for (const resource of resources) {
      const r = resource as PerformanceResourceTiming;
      if (r.duration > (config.resourceThreshold ?? 1000)) {
        slowResources.push({
          name: r.name,
          initiatorType: r.initiatorType,
          duration: r.duration,
          size: r.transferSize,
          startTime: r.startTime,
          responseEnd: r.responseEnd,
        });
      }
    }

    if (slowResources.length > 0 && config.debug) {
      console.group('🐌 Slow Resources');
      slowResources
        .sort((a, b) => b.duration - a.duration)
        .forEach((r) => {
          console.log(
            `%c${r.initiatorType}: %c${r.name.split('/').pop()} %c- ${formatDuration(r.duration)}`,
            'color: #1890ff',
            'color: #333',
            'color: #f5222d'
          );
        });
      console.groupEnd();
    }

    // 发送到分析服务器
    if (slowResources.length > 0 && config.analyticsUrl) {
      const body = JSON.stringify({
        type: 'slow-resources',
        url: window.location.href,
        resources: slowResources.slice(0, 10), // 最多发送 10 个
        timestamp: new Date().toISOString(),
      });

      if (navigator.sendBeacon) {
        navigator.sendBeacon(`${config.analyticsUrl}/resources`, body);
      }
    }
  };

  // 页面加载完成后分析资源
  if (document.readyState === 'complete') {
    processResources();
  } else {
    window.addEventListener('load', processResources);
  }
}

// ============================================================================
// 初始化与配置
// ============================================================================

/**
 * 配置性能监控
 */
export function configurePerformance(options: PerformanceConfig): void {
  config = { ...config, ...options };
}

/**
 * 清理所有 observers
 */
export function cleanupPerformanceObservers(): void {
  observers.forEach((observer) => observer.disconnect());
  observers.length = 0;

  visibilityHandlers.forEach((handler) => {
    window.removeEventListener('visibilitychange', handler);
  });
  visibilityHandlers.length = 0;
}

/**
 * 初始化性能监控
 */
export function initPerformanceMonitoring(options?: PerformanceConfig): void {
  if (typeof window === 'undefined') return;

  // 检查 Performance API 支持
  if (!('performance' in window) || !('PerformanceObserver' in window)) {
    console.warn('Performance API not supported');
    return;
  }

  // 应用配置
  if (options) {
    configurePerformance(options);
  }

  // 清理之前的 observers
  cleanupPerformanceObservers();

  // 启动各项监控
  observeCLS();
  observeFCP();
  observeLCP();
  observeFID();
  observeTTFB();
  observeINP();
  observeResources();

  if (config.debug) {
    console.log('📊 Performance monitoring initialized');
  }
}

// ============================================================================
// 自定义指标
// ============================================================================

/**
 * 记录自定义性能指标
 */
export function markCustomMetric(
  name: string,
  value: number,
  metadata?: Record<string, unknown>
): void {
  const metric: CustomMetric = {
    name,
    value,
    metadata,
    timestamp: Date.now(),
  };

  customMetrics.push(metric);

  if (config.debug) {
    console.log(`📏 Custom Metric: ${name} = ${value}`, metadata || '');
  }

  // 触发自定义事件
  window.dispatchEvent(
    new CustomEvent('custom-metric', { detail: metric })
  );
}

/**
 * 使用 Performance Mark API 标记时间点
 */
export function mark(name: string): void {
  if ('performance' in window && 'mark' in performance) {
    performance.mark(name);
  }
}

/**
 * 测量两个标记之间的时间
 */
export function measure(name: string, startMark?: string, endMark?: string): number | null {
  if (!('performance' in window) || !('measure' in performance)) {
    return null;
  }

  try {
    performance.measure(name, startMark, endMark);
    const entries = performance.getEntriesByName(name, 'measure');
    const lastEntry = entries[entries.length - 1];
    
    if (lastEntry) {
      markCustomMetric(name, lastEntry.duration);
      return lastEntry.duration;
    }
  } catch (e) {
    if (config.debug) {
      console.warn(`Failed to measure ${name}:`, e);
    }
  }
  
  return null;
}

/**
 * 创建性能计时器
 */
export function createTimer(name: string): { end: () => number | null } {
  const startTime = performance.now();
  
  return {
    end: () => {
      const duration = performance.now() - startTime;
      markCustomMetric(name, duration);
      return duration;
    },
  };
}

// ============================================================================
// 数据获取
// ============================================================================

/**
 * 获取所有 Web Vitals 数据
 */
export function getWebVitalsData(): Partial<Record<WebVitalName, WebVitalsMetric>> {
  return { ...webVitalsData };
}

/**
 * 获取单个 Web Vital 数据
 */
export function getWebVital(name: WebVitalName): WebVitalsMetric | undefined {
  return webVitalsData[name];
}

/**
 * 获取自定义指标列表
 */
export function getCustomMetrics(): CustomMetric[] {
  return [...customMetrics];
}

/**
 * 获取页面性能报告
 */
export function getPagePerformanceReport() {
  if (typeof window === 'undefined') return null;

  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

  if (!navigation) {
    return null;
  }

  return {
    // DNS 查询时间
    dns: navigation.domainLookupEnd - navigation.domainLookupStart,
    // TCP 连接时间
    tcp: navigation.connectEnd - navigation.connectStart,
    // SSL 握手时间
    ssl: navigation.secureConnectionStart > 0
      ? navigation.connectEnd - navigation.secureConnectionStart
      : 0,
    // 首字节时间 (TTFB)
    ttfb: navigation.responseStart,
    // 下载时间
    download: navigation.responseEnd - navigation.responseStart,
    // DOM 解析时间
    domParse: navigation.domInteractive - navigation.responseEnd,
    // DOM Ready 时间
    domReady: navigation.domContentLoadedEventEnd,
    // 页面完全加载时间
    loadComplete: navigation.loadEventEnd,
    // 资源数量
    resourceCount: performance.getEntriesByType('resource').length,
  };
}

/**
 * 获取资源加载报告
 */
export function getResourceReport(): ResourceMetric[] {
  if (typeof window === 'undefined') return [];

  return performance
    .getEntriesByType('resource')
    .map((r) => {
      const resource = r as PerformanceResourceTiming;
      return {
        name: resource.name,
        initiatorType: resource.initiatorType,
        duration: resource.duration,
        size: resource.transferSize,
        startTime: resource.startTime,
        responseEnd: resource.responseEnd,
      };
    })
    .sort((a, b) => b.duration - a.duration);
}

// ============================================================================
// 性能优化配置
// ============================================================================

import type { ReactNode } from 'react';

/** 图片懒加载配置 */
export const imageLazyLoadConfig = {
  rootMargin: '50px',
  threshold: 0,
  triggerOnce: true,
};

/** 组件懒加载配置 */
export const componentLazyLoadConfig = {
  suspenseFallback: null as ReactNode,
};

/** 预加载关键资源 */
export function preloadResources(): void {
  if (typeof document === 'undefined') return;

  // 预加载关键字体
  const fontLink = document.createElement('link');
  fontLink.rel = 'preload';
  fontLink.as = 'font';
  fontLink.type = 'font/woff2';
  fontLink.crossOrigin = 'anonymous';
  fontLink.href = '/fonts/inter-var.woff2';
  document.head.appendChild(fontLink);

  // 预加载关键图片
  const heroImage = document.createElement('link');
  heroImage.rel = 'preload';
  heroImage.as = 'image';
  heroImage.href = '/hero-image.webp';
  document.head.appendChild(heroImage);

  // 预连接 API
  const preconnect = document.createElement('link');
  preconnect.rel = 'preconnect';
  preconnect.href = env.VITE_API_URL || '/api';
  document.head.appendChild(preconnect);
}

/** 代码分割配置 */
export const codeSplittingConfig = {
  manualChunks: {
    'react-vendor': ['react', 'react-dom', 'react-router-dom'],
    'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
    'animation-vendor': ['gsap'],
  },
};

/** 图片优化配置 */
export const imageOptimizationConfig = {
  formats: ['webp', 'avif'],
  sizes: [320, 640, 1024, 1920],
  quality: 80,
};

/** 缓存策略 */
export const cacheStrategy = {
  api: {
    maxAge: 300,
    staleWhileRevalidate: 600,
  },
  images: {
    maxAge: 2592000,
  },
  static: {
    maxAge: 31536000,
  },
};

// ============================================================================
// 向后兼容
// ============================================================================

/**
 * 初始化 Web Vitals（向后兼容）
 * @deprecated 使用 initPerformanceMonitoring 替代
 */
export function initWebVitals(): void {
  initPerformanceMonitoring();
}

/**
 * 性能监控（向后兼容）
 * @deprecated 使用 initPerformanceMonitoring 替代
 */
export function trackPerformance(): void {
  initPerformanceMonitoring();
}

// ============================================================================
// 全局类型扩展
// ============================================================================

declare global {
  interface Window {
    __PERFORMANCE_MONITORING__?: {
      config: PerformanceConfig;
      getWebVitals: typeof getWebVitalsData;
      getCustomMetrics: typeof getCustomMetrics;
      markCustomMetric: typeof markCustomMetric;
    };
  }
}

// 暴露到全局（便于调试）
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  window.__PERFORMANCE_MONITORING__ = {
    config,
    getWebVitals: getWebVitalsData,
    getCustomMetrics,
    markCustomMetric,
  };
}

// 默认导出
export default {
  init: initPerformanceMonitoring,
  configure: configurePerformance,
  cleanup: cleanupPerformanceObservers,
  mark: markCustomMetric,
  measure,
  createTimer,
  getWebVitals: getWebVitalsData,
  getPageReport: getPagePerformanceReport,
  getResourceReport,
  preloadResources,
};
