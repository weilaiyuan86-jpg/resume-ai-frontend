/**
 * 滚动动画 Hook
 * 统一处理 GSAP ScrollTrigger 动画，消除重复代码
 */

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { ensureGSAP } from '@/lib/gsap';
import { useReducedMotion } from './useReducedMotion';

// 动画配置项
export interface AnimationItem {
  /** 目标元素选择器 */
  selector: string;
  /** 动画起始状态 */
  from: gsap.TweenVars;
  /** 动画结束状态 */
  to: gsap.TweenVars;
  /** 触发位置 */
  start?: string;
  /** stagger 延迟（用于多个元素） */
  stagger?: number;
}

// Hook 配置选项
export interface UseScrollAnimationOptions {
  /** 动画配置数组 */
  animations: AnimationItem[];
  /** 默认触发位置 */
  defaultStart?: string;
  /** 默认动画时长 */
  defaultDuration?: number;
  /** 默认缓动函数 */
  defaultEase?: string;
  /** 依赖项数组 */
  deps?: React.DependencyList;
}

/**
 * 滚动动画 Hook
 * 
 * 使用示例:
 * ```tsx
 * const sectionRef = useScrollAnimation({
 *   animations: [
 *     { selector: '.header', from: { y: 30, opacity: 0 }, to: { y: 0, opacity: 1 } },
 *     { selector: '.card', from: { y: 50, opacity: 0 }, to: { y: 0, opacity: 1 }, stagger: 0.15 },
 *   ],
 *   defaultStart: 'top 85%',
 * });
 * 
 * return <div ref={sectionRef}>...</div>;
 * ```
 */
export function useScrollAnimation({
  animations,
  defaultStart = 'top 85%',
  defaultDuration = 0.6,
  defaultEase = 'power3.out',
  deps = [],
}: UseScrollAnimationOptions): RefObject<HTMLDivElement | null> {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    // 如果用户偏好减少动画，则不执行
    if (prefersReducedMotion) return;
    
    // 如果没有动画配置或 ref 不存在，直接返回
    if (!animations.length || !sectionRef.current) return;

    let ctx: any;

    const runAnimation = async () => {
      try {
        const result = await ensureGSAP();
        if (!result) return;
        const { gsap } = result;

        ctx = gsap.context(() => {
          animations.forEach(({ selector, from, to, start, stagger }) => {
            const elements = sectionRef.current?.querySelectorAll(selector);
            if (!elements || elements.length === 0) return;

            // 构建动画配置
            const animationConfig: gsap.TweenVars = {
              ...from,
              scrollTrigger: {
                trigger: sectionRef.current,
                start: start || defaultStart,
                toggleActions: 'play none none none',
              },
            };

            const toConfig: gsap.TweenVars = {
              ...to,
              duration: to.duration || defaultDuration,
              ease: to.ease || defaultEase,
              stagger: stagger || (to as { stagger?: number }).stagger,
            };

            gsap.fromTo(elements, animationConfig, toConfig);
          });
        }, sectionRef);
      } catch (error) {
        console.error('Scroll animation error:', error);
      }
    };

    runAnimation();

    // 清理函数
    return () => {
      ctx?.revert();
    };
  }, [prefersReducedMotion, defaultStart, defaultDuration, defaultEase, animations, deps]);

  return sectionRef;
}

/**
 * 简化的滚动动画 Hook
 * 用于简单的标题 + 内容卡片布局
 * 
 * 使用示例:
 * ```tsx
 * const sectionRef = useSimpleScrollAnimation({
 *   headerSelector: '.section-header',
 *   cardSelector: '.section-card',
 *   cardStagger: 0.15,
 * });
 * ```
 */
export interface UseSimpleScrollAnimationOptions {
  /** 标题选择器 */
  headerSelector?: string;
  /** 卡片选择器 */
  cardSelector?: string;
  /** 卡片 stagger 延迟 */
  cardStagger?: number;
  /** 触发位置 */
  start?: string;
  /** 依赖项 */
  deps?: React.DependencyList;
}

export function useSimpleScrollAnimation({
  headerSelector = '.section-header',
  cardSelector = '.section-card',
  cardStagger = 0.15,
  start = 'top 85%',
  deps = [],
}: UseSimpleScrollAnimationOptions = {}): RefObject<HTMLDivElement | null> {
  return useScrollAnimation({
    animations: [
      {
        selector: headerSelector,
        from: { y: 30, opacity: 0 },
        to: { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
        start,
      },
      {
        selector: cardSelector,
        from: { y: 50, opacity: 0 },
        to: { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
        stagger: cardStagger,
        start,
      },
    ],
    deps,
  });
}

export default useScrollAnimation;
