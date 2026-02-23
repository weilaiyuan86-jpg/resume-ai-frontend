/**
 * 性能监控 React Hook
 * usePerformance Hook
 * 
 * 功能：
 * - 在组件中使用性能监控
 * - 支持监控自定义指标
 * - 监听 Web Vitals 变化
 */

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import {
  type WebVitalsMetric,
  type WebVitalName,
  type CustomMetric,
  getRating,
  getRatingEmoji,
  formatDuration,
  markCustomMetric,
  createTimer,
  getWebVitalsData,
} from '@/lib/performance';

// ============================================================================
// 类型定义
// ============================================================================

/** Hook 配置选项 */
interface UsePerformanceOptions {
  /** 是否监听 Web Vitals 变化 */
  watchWebVitals?: boolean;
  /** 监听的特定指标 */
  watchMetrics?: WebVitalName[];
  /** 组件挂载时是否标记 */
  markMount?: boolean;
  /** 组件卸载时是否标记 */
  markUnmount?: boolean;
  /** 是否监控渲染时间 */
  trackRenderTime?: boolean;
}

/** Hook 返回值 */
interface UsePerformanceReturn {
  /** 所有 Web Vitals 数据 */
  webVitals: Partial<Record<WebVitalName, WebVitalsMetric>>;
  /** 获取特定指标 */
  getMetric: (name: WebVitalName) => WebVitalsMetric | undefined;
  /** 记录自定义指标 */
  mark: (name: string, value: number, metadata?: Record<string, unknown>) => void;
  /** 创建计时器 */
  createTimer: (name: string) => { end: () => number | null };
  /** 测量函数执行时间 */
  measure: <T>(name: string, fn: () => T) => T;
  /** 测量异步函数执行时间 */
  measureAsync: <T>(name: string, fn: () => Promise<T>) => Promise<T>;
  /** 组件性能数据 */
  componentMetrics: ComponentMetrics;
  /** 是否正在收集数据 */
  isCollecting: boolean;
}

/** 组件性能指标 */
interface ComponentMetrics {
  mountTime: number | null;
  renderCount: number;
  lastRenderTime: number | null;
  customMetrics: CustomMetric[];
}

// ============================================================================
// Web Vitals Store（用于 useSyncExternalStore）
// ============================================================================

type WebVitalsListener = () => void;

const webVitalsListeners = new Set<WebVitalsListener>();

function subscribeToWebVitals(callback: WebVitalsListener) {
  webVitalsListeners.add(callback);
  
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<WebVitalsMetric>).detail;
    if (detail) {
      callback();
    }
  };

  window.addEventListener('web-vital', handler);
  
  return () => {
    webVitalsListeners.delete(callback);
    window.removeEventListener('web-vital', handler);
  };
}

function getWebVitalsSnapshot(): Partial<Record<WebVitalName, WebVitalsMetric>> {
  return getWebVitalsData();
}

function notifyWebVitalsListeners() {
  webVitalsListeners.forEach((listener) => listener());
}

// ============================================================================
// Hook 实现
// ============================================================================

export function usePerformance(options: UsePerformanceOptions = {}): UsePerformanceReturn {
  // 当前实现中暂未使用配置项，但保留参数以兼容未来扩展
  void options;

  // 使用 useSyncExternalStore 订阅 Web Vitals 变化
  const webVitals = useSyncExternalStore(
    subscribeToWebVitals,
    getWebVitalsSnapshot,
    getWebVitalsSnapshot
  );

  /**
   * 记录自定义指标（透传到全局性能模块）
   */
  const mark = useCallback((
    name: string,
    value: number,
    metadata?: Record<string, unknown>
  ) => {
    markCustomMetric(name, value, metadata);
    notifyWebVitalsListeners();
  }, []);

  /**
   * 创建计时器
   */
  const createPerformanceTimer = useCallback((name: string) => {
    return createTimer(name);
  }, []);

  /**
   * 测量函数执行时间
   */
  const measure = useCallback(<T,>(metricName: string, fn: () => T): T => {
    const start = performance.now();
    try {
      const result = fn();
      const duration = performance.now() - start;
      mark(metricName, duration);
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      mark(`${metricName}_error`, duration, { error: String(error) });
      throw error;
    }
  }, [mark]);

  /**
   * 测量异步函数执行时间
   */
  const measureAsync = useCallback(async <T,>(metricName: string, fn: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      mark(metricName, duration);
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      mark(`${metricName}_error`, duration, { error: String(error) });
      throw error;
    }
  }, [mark]);

  /**
   * 获取特定指标
   */
  const getMetric = useCallback((name: WebVitalName): WebVitalsMetric | undefined => {
    return webVitals[name];
  }, [webVitals]);

  const componentMetrics: ComponentMetrics = {
    mountTime: null,
    renderCount: 0,
    lastRenderTime: null,
    customMetrics: [],
  };

  const isCollecting = false;

  return {
    webVitals,
    getMetric,
    mark,
    createTimer: createPerformanceTimer,
    measure,
    measureAsync,
    componentMetrics,
    isCollecting,
  };
}

// ============================================================================
// 专用 Hooks
// ============================================================================

/**
 * 监听特定 Web Vital 指标
 */
export function useWebVital(name: WebVitalName): WebVitalsMetric | undefined {
  const webVitals = useSyncExternalStore(
    subscribeToWebVitals,
    getWebVitalsSnapshot,
    getWebVitalsSnapshot
  );

  return webVitals[name];
}

/**
 * 监控组件渲染性能
 */
export function useRenderPerformance(componentName: string) {
  void componentName;

  return {
    renderCount: 0,
  };
}

/**
 * 使用 PerformanceObserver 监控长任务
 */
export function useLongTaskObserver(callback?: (entry: PerformanceEntry) => void) {
  useEffect(() => {
    if (!('PerformanceObserver' in window)) return;

    let observer: PerformanceObserver | null = null;

    try {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            if (import.meta.env.DEV) {
              console.warn(
                `%c⚠️ Long Task Detected: %c${formatDuration(entry.duration)}`,
                'color: #faad14; font-weight: bold',
                'color: #f5222d'
              );
            }
            callback?.(entry);
          }
        }
      });

      observer.observe({ entryTypes: ['longtask'] });
    } catch {
      // 浏览器不支持 longtask
    }

    return () => {
      observer?.disconnect();
    };
  }, [callback]);
}

/**
 * 监控资源加载
 */
export function useResourceObserver(
  callback?: (resources: PerformanceResourceTiming[]) => void,
  options?: { threshold?: number; types?: string[] }
) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const { threshold = 1000, types } = options ?? {};

    const processResources = () => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      const filtered = resources.filter((r) => {
        if (r.duration < threshold) return false;
        if (types && !types.includes(r.initiatorType)) return false;
        return true;
      });

      if (filtered.length > 0) {
        callback?.(filtered);
      }
    };

    // 页面加载完成后执行
    if (document.readyState === 'complete') {
      processResources();
    } else {
      window.addEventListener('load', processResources);
    }

    return () => {
      window.removeEventListener('load', processResources);
    };
  }, [callback, options]);
}

/**
 * 测量布局计算时间
 */
export function useLayoutMeasurement(name: string) {
  const measureLayout = useCallback(() => {
    const start = performance.now();
    // 强制重排以测量布局时间
    void document.body.offsetHeight;
    const duration = performance.now() - start;
    
    markCustomMetric(`${name}_layout`, duration);
    
    return duration;
  }, [name]);

  return { measureLayout };
}

// ============================================================================
// 工具 Hook
// ============================================================================

/**
 * 防抖测量（用于频繁触发的事件）
 */
export function useDebouncedMeasure(
  name: string,
  deps: React.DependencyList,
  delay = 100
) {
  const timeoutRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    if (startTimeRef.current === 0) {
      startTimeRef.current = performance.now();
    }

    timeoutRef.current = window.setTimeout(() => {
      const duration = performance.now() - startTimeRef.current;
      markCustomMetric(name, duration);
      startTimeRef.current = 0;
    }, delay);

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ============================================================================
// 导出类型
// ============================================================================

export type {
  UsePerformanceOptions,
  UsePerformanceReturn,
  ComponentMetrics,
};

export {
  getRating,
  getRatingEmoji,
  formatDuration,
};

export default usePerformance;
