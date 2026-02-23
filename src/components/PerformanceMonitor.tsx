/**
 * 性能监控组件
 * Performance Monitoring Component
 * 监控 Core Web Vitals 和自定义性能指标
 */

import { useEffect } from 'react';
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from 'web-vitals';
import { addBreadcrumb } from '@/lib/sentry';

/**
 * 上报性能指标
 */
function reportMetric(metric: Metric) {
  const { name, value, rating } = metric;
  
  // 控制台输出（开发环境）
  if (import.meta.env.DEV) {
    console.log(`[Web Vitals] ${name}:`, Math.round(value), `(${rating})`);
  }
  
  // 添加到 Sentry 面包屑
  addBreadcrumb(
    `Web Vital: ${name}`,
    'performance',
    {
      metric: name,
      value: Math.round(value),
      rating,
      delta: metric.delta,
      entries: metric.entries.length,
    }
  );
  
  // 如果性能较差，上报到 Sentry
  if (rating === 'poor') {
    import('@/lib/sentry').then(({ captureMessage }) => {
      captureMessage(
        `Poor ${name}: ${Math.round(value)}ms`,
        'warning'
      );
    });
  }
  
  // 发送到 Google Analytics（如果配置了）
  if (typeof window.gtag !== 'undefined') {
    window.gtag('event', name, {
      event_category: 'Web Vitals',
      value: Math.round(value),
      event_label: rating,
      non_interaction: true,
    });
  }
}

/**
 * 性能监控 Hook (内部使用)
 */
function usePerformanceMonitor() {
  useEffect(() => {
    // 只在生产环境或明确启用时监控
    if (import.meta.env.DEV && !import.meta.env.VITE_ENABLE_PERF_MONITOR) {
      return;
    }
    
    // 延迟执行，确保不影响首屏渲染
    const timeoutId = setTimeout(() => {
      try {
        // Core Web Vitals - 使用 v5 API
        onCLS(reportMetric);
        onINP(reportMetric);
        onLCP(reportMetric);
        
        // 其他重要指标
        onFCP(reportMetric);
        onTTFB(reportMetric);
        
        // 自定义性能标记
        if (performance.mark) {
          performance.mark('app-initialized');
        }
        
        // 长任务监控
        if ('PerformanceObserver' in window) {
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              // 长任务超过 50ms 上报
              if (entry.duration > 50) {
                addBreadcrumb(
                  'Long Task detected',
                  'performance',
                  {
                    duration: entry.duration,
                    startTime: entry.startTime,
                  }
                );
              }
            }
          });
          
          try {
            observer.observe({ entryTypes: ['longtask'] as const });
          } catch {
            // 浏览器不支持
          }
        }
        
      } catch (error) {
        console.error('[PerformanceMonitor] Error:', error);
      }
    }, 1000);
    
    return () => clearTimeout(timeoutId);
  }, []);
}

/**
 * 性能监控组件
 */
export default function PerformanceMonitor() {
  usePerformanceMonitor();
  return null; // 这是一个逻辑组件，不渲染任何 UI
}

// 使用与 analytics.ts 相同的类型声明
declare global {
  // Window.gtag 类型已在 analytics.ts 中定义
}
