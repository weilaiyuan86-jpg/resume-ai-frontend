/**
 * 优化的 GSAP Hook
 * 自动处理低端设备性能和清理
 */

import { useEffect, useRef } from 'react';
import {
  isLowEndDevice,
  optimizedEntranceAnimation,
  createOptimizedScrollTrigger,
  cleanupAllScrollTriggers,
} from '@/lib/gsap-performance';

interface UseOptimizedEntranceOptions {
  y?: number;
  opacity?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
  triggerOnce?: boolean;
}

/**
 * 优化的入场动画 Hook
 */
export const useOptimizedEntrance = <T extends HTMLElement>(
  options: UseOptimizedEntranceOptions = {}
) => {
  const elementRef = useRef<T>(null);
  const animationRef = useRef<(() => void) | null>(null);

  const {
    y = 30,
    opacity = 0,
    duration,
    stagger = 0.1,
    delay = 0,
    triggerOnce = true,
  } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // 如果用户偏好减少动画，跳过
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      // 直接显示元素
      element.style.opacity = '1';
      element.style.transform = 'none';
      return;
    }

    // 使用 Intersection Observer 触发动画
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            optimizedEntranceAnimation(element, {
              y,
              opacity,
              duration,
              stagger,
              delay,
            }).then((cleanupFn) => {
              animationRef.current = cleanupFn;
            });

            if (triggerOnce) {
              observer.disconnect();
            }
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -10% 0px',
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (animationRef.current) {
        animationRef.current();
      }
    };
  }, [y, opacity, duration, stagger, delay, triggerOnce]);

  return elementRef;
};

interface UseOptimizedScrollTriggerOptions {
  start?: string;
  end?: string;
  scrub?: boolean | number;
  markers?: boolean;
  once?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
}

type GsapAnimation = any;

/**
 * 优化的滚动触发动画 Hook
 */
export const useOptimizedScrollTrigger = <T extends HTMLElement>(
  animationCallback: (element: T) => GsapAnimation,
  options: UseOptimizedScrollTriggerOptions = {}
) => {
  const elementRef = useRef<T>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const {
    start = 'top 80%',
    end = 'bottom 20%',
    scrub = false,
    markers = false,
    once = true,
    onEnter,
    onLeave,
  } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // 如果用户偏好减少动画，直接执行回调
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      onEnter?.();
      return;
    }

    // 低端设备使用简单的淡入效果
    if (isLowEndDevice()) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              element.style.opacity = '1';
              element.style.transform = 'translateY(0)';
              element.style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
              onEnter?.();
              
              if (once) {
                observer.disconnect();
              }
            } else if (!once) {
              element.style.opacity = '0';
              element.style.transform = 'translateY(20px)';
              onLeave?.();
            }
          });
        },
        { threshold: 0.1 }
      );

      // 初始状态
      element.style.opacity = '0';
      element.style.transform = 'translateY(20px)';

      observer.observe(element);

      return () => observer.disconnect();
    }

    // 正常设备使用 GSAP
    const createAnimation = (() => animationCallback(element)) as (gsap: any) => GsapAnimation;

    createOptimizedScrollTrigger(
      element,
      createAnimation,
      {
        start,
        end,
        scrub,
        markers,
        once,
      }
    ).then((cleanup) => {
      cleanupRef.current = cleanup;
    });

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, [start, end, scrub, markers, once, onEnter, onLeave, animationCallback]);

  return elementRef;
};

/**
 * 批量入场动画 Hook
 * 用于子元素依次入场
 */
export const useStaggeredEntrance = <T extends HTMLElement>(
  childSelector: string,
  options: UseOptimizedEntranceOptions = {}
) => {
  const containerRef = useRef<T>(null);

  const {
    y = 30,
    opacity = 0,
    duration,
    stagger = 0.1,
    delay = 0,
  } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      const children = container.querySelectorAll(childSelector);
      children.forEach((child) => {
        (child as HTMLElement).style.opacity = '1';
        (child as HTMLElement).style.transform = 'none';
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const children = container.querySelectorAll(childSelector);
            
            if (isLowEndDevice()) {
              // 低端设备：简单的淡入，无 stagger
              children.forEach((child, index) => {
                setTimeout(() => {
                  (child as HTMLElement).style.opacity = '1';
                  (child as HTMLElement).style.transform = 'translateY(0)';
                  (child as HTMLElement).style.transition =
                    'opacity 0.4s ease-out, transform 0.4s ease-out';
                }, index * 50);
              });
            } else {
              // 正常设备：使用 GSAP
              optimizedEntranceAnimation(
                Array.from(children) as HTMLElement[],
                {
                  y,
                  opacity,
                  duration,
                  stagger,
                  delay,
                }
              );
            }

            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    // 初始状态
    const children = container.querySelectorAll(childSelector);
    children.forEach((child) => {
      (child as HTMLElement).style.opacity = '0';
      (child as HTMLElement).style.transform = `translateY(${y}px)`;
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, [childSelector, y, opacity, duration, stagger, delay]);

  return containerRef;
};

/**
 * 页面切换时清理 GSAP 动画
 */
export const useCleanupGSAP = () => {
  useEffect(() => {
    return () => {
      cleanupAllScrollTriggers();
    };
  }, []);
};

/**
 * 视差效果 Hook（仅非低端设备）
 */
export const useParallax = <T extends HTMLElement>(speed: number = 0.5) => {
  const elementRef = useRef<T>(null);
  const rafRef = useRef<number | null>(null);
  const lastScrollRef = useRef(0);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || isLowEndDevice()) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        rafRef.current = requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const rect = element.getBoundingClientRect();
          const elementCenter = rect.top + rect.height / 2;
          const viewportCenter = window.innerHeight / 2;
          const distance = (elementCenter - viewportCenter) * speed;

          element.style.transform = `translateY(${distance}px)`;
          lastScrollRef.current = scrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [speed]);

  return elementRef;
};

export default {
  useOptimizedEntrance,
  useOptimizedScrollTrigger,
  useStaggeredEntrance,
  useCleanupGSAP,
  useParallax,
};
