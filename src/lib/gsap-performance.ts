/**
 * GSAP 性能优化工具
 * 解决滚动动画性能问题，减少低端设备卡顿
 */

import { ensureGSAP, getGSAP, getScrollTrigger } from './gsap';

// 检测是否为低端设备
export const isLowEndDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  // 检测内存
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory && memory < 4) return true;
  
  // 检测 CPU 核心数
  const cores = navigator.hardwareConcurrency;
  if (cores && cores <= 2) return true;
  
  // 检测是否为移动设备
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  
  // 检测是否开启了减少动画偏好
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  return isMobile || prefersReducedMotion;
};

// 检测是否支持 Intersection Observer（用于替代 ScrollTrigger）
export const supportsIntersectionObserver = (): boolean => {
  return typeof IntersectionObserver !== 'undefined';
};

// 优化后的滚动动画配置
export const optimizedScrollConfig = {
  // 低端设备减少动画复杂度
  useSimpleAnimations: isLowEndDevice(),
  
  // 批量刷新 ScrollTrigger 的时间间隔
  refreshInterval: 250,
  
  // 动画帧率限制
  fpsLimit: isLowEndDevice() ? 30 : 60,
  
  // 是否启用 will-change 优化
  useWillChange: !isLowEndDevice(),
};

// 用于存储待处理的刷新请求
let pendingRefresh: number | null = null;

/**
 * 优化的 ScrollTrigger 刷新
 * 使用防抖减少刷新频率
 */
export const optimizedRefresh = (): void => {
  if (typeof window === 'undefined') return;
  
  if (pendingRefresh) {
    window.cancelAnimationFrame(pendingRefresh);
  }
  
  pendingRefresh = window.requestAnimationFrame(() => {
    const ST = getScrollTrigger();
    if (!ST) return;
    ST.refresh();
    pendingRefresh = null;
  });
};

type ScrollTriggerInstance = any;

// 存储所有活动的 ScrollTrigger 实例
const activeTriggers: Set<ScrollTriggerInstance> = new Set();

/**
 * 创建优化的 ScrollTrigger 动画
 * 自动根据设备性能调整动画参数
 */
type GsapAnimation = any;

export const createOptimizedScrollTrigger = async (
  element: HTMLElement,
  animationCallback: (gsap: GSAP) => GsapAnimation,
  options: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    markers?: boolean;
    once?: boolean;
  } = {}
): Promise<() => void> => {
  const result = await ensureGSAP();
  if (!result) {
    return () => {};
  }
  const { gsap, ScrollTrigger } = result as any;
  
  // 如果是低端设备且非关键动画，使用 Intersection Observer 替代
  if (optimizedScrollConfig.useSimpleAnimations && supportsIntersectionObserver()) {
    return createIntersectionObserverAnimation(element);
  }
  
  const {
    start = 'top 80%',
    end = 'bottom 20%',
    scrub = false,
    markers = false,
    once = true,
  } = options;
  
  // 优化动画配置
  const tween = animationCallback(gsap);
  
  const trigger = ScrollTrigger.create({
    trigger: element,
    start,
    end,
    scrub: scrub ? (optimizedScrollConfig.useSimpleAnimations ? 0.5 : scrub) : false,
    markers: import.meta.env.DEV && markers,
    once,
    animation: tween,
    // 性能优化：使用 fastScrollEnd
    fastScrollEnd: optimizedScrollConfig.useSimpleAnimations,
    // 防止布局抖动
    preventOverlaps: true,
  });
  
  activeTriggers.add(trigger);
  
  // 返回清理函数
  return () => {
    trigger.kill();
    activeTriggers.delete(trigger);
  };
};

/**
 * 使用 Intersection Observer 作为轻量级替代方案
 * 适合低端设备
 */
const createIntersectionObserverAnimation = (
  element: HTMLElement
): (() => void) => {
  let hasAnimated = false;
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          ensureGSAP().then((result) => {
            if (!result) return;
            const { gsap } = result as any;
            gsap.fromTo(
              element,
              { opacity: 0, y: 20 },
              { 
                opacity: 1, 
                y: 0, 
                duration: 0.4,
                ease: 'power2.out',
              }
            );
          });
          // 动画触发后取消观察
          observer.unobserve(element);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -10% 0px',
    }
  );
  
  observer.observe(element);
  
  return () => observer.disconnect();
};

/**
 * 批量清理所有 ScrollTrigger
 * 页面切换时调用
 */
export const cleanupAllScrollTriggers = (): void => {
  activeTriggers.forEach(trigger => trigger.kill());
  activeTriggers.clear();
  const ST = getScrollTrigger();
  if (ST) {
    ST.getAll().forEach((st: any) => st.kill());
  }
};

/**
 * 优化后的入场动画
 * 使用 CSS transform 和 opacity 避免重排
 */
export const optimizedEntranceAnimation = async (
  elements: HTMLElement | HTMLElement[],
  options: {
    y?: number;
    opacity?: number;
    duration?: number;
    stagger?: number;
    delay?: number;
  } = {}
): Promise<() => void> => {
  const result = await ensureGSAP();
  if (!result) {
    return () => {};
  }
  const { gsap } = result as any;
  
  const {
    y = 30,
    opacity = 0,
    duration = optimizedScrollConfig.useSimpleAnimations ? 0.4 : 0.6,
    stagger = 0.1,
    delay = 0,
  } = options;
  
  // 低端设备禁用 stagger 动画
  const actualStagger = optimizedScrollConfig.useSimpleAnimations ? 0 : stagger;
  
  const tween = gsap.fromTo(
    elements,
    { 
      y, 
      opacity,
      // 使用 will-change 优化渲染
      willChange: optimizedScrollConfig.useWillChange ? 'transform, opacity' : 'auto',
    },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger: actualStagger,
      delay,
      ease: 'expo.out',
      // 动画完成后移除 will-change
      onComplete: () => {
        if (Array.isArray(elements)) {
          elements.forEach(el => {
            if (el) el.style.willChange = 'auto';
          });
        } else if (elements) {
          elements.style.willChange = 'auto';
        }
      },
    }
  );
  
  return () => tween.kill();
};

/**
 * 节流函数 - 用于滚动事件
 */
export const throttle = <T extends (...args: unknown[]) => void>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * 防抖函数 - 用于 resize 事件
 */
export const debounce = <T extends (...args: unknown[]) => void>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export default {
  isLowEndDevice,
  supportsIntersectionObserver,
  optimizedScrollConfig,
  optimizedRefresh,
  createOptimizedScrollTrigger,
  cleanupAllScrollTriggers,
  optimizedEntranceAnimation,
  throttle,
  debounce,
};
