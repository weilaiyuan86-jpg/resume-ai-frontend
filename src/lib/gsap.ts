/**
 * GSAP 按需加载工具
 * 延迟加载 GSAP 核心库和插件，避免阻塞首屏
 */

import { useEffect, useRef } from 'react';

let gsapInstance: any = null;
let scrollTriggerInstance: any = null;
let isInitializing = false;
let initPromise: Promise<{ gsap: any; ScrollTrigger: any } | null> | null = null;

/**
 * 初始化 GSAP（按需加载）
 * 只在需要时加载，避免阻塞首屏
 */
export async function ensureGSAP(): Promise<{
  gsap: any;
  ScrollTrigger: any;
} | null> {
  // 如果已经初始化过，直接返回
  if (gsapInstance && scrollTriggerInstance) {
    return { gsap: gsapInstance, ScrollTrigger: scrollTriggerInstance };
  }

  // 如果正在初始化，等待完成
  if (isInitializing && initPromise) {
    return initPromise;
  }

  isInitializing = true;

  initPromise = (async () => {
    try {
      // 动态导入 GSAP
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      // 注册插件
      gsap.registerPlugin(ScrollTrigger);

      // 优化配置
      ScrollTrigger.defaults({
        refreshPriority: 0, // 降低刷新优先级
        markers: false, // 生产环境禁用 markers
      });

      // 移动端优化
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );

      if (isMobile) {
        ScrollTrigger.config({
          ignoreMobileResize: true,
          autoRefreshEvents: 'visibilitychange',
        });
      }

      gsapInstance = gsap;
      scrollTriggerInstance = ScrollTrigger;

      return { gsap, ScrollTrigger };
    } catch (error) {
      console.warn('GSAP 加载失败，功能将降级:', error);
      return null;
    } finally {
      isInitializing = false;
    }
  })();

  return initPromise;
}

/**
 * 获取 GSAP 实例（同步版本，如果已加载）
 */
export function getGSAP(): any | null {
  return gsapInstance;
}

/**
 * 获取 ScrollTrigger 实例（同步版本，如果已加载）
 */
export function getScrollTrigger(): any | null {
  return scrollTriggerInstance || null;
}

/**
 * 检查 GSAP 是否已加载
 */
export function isGSAPLoaded(): boolean {
  return gsapInstance !== null;
}

/**
 * 清理 GSAP 实例（用于热更新或卸载）
 */
export function cleanupGSAP(): void {
  if (scrollTriggerInstance) {
    scrollTriggerInstance.getAll().forEach((trigger: any) => trigger.kill());
  }
  gsapInstance = null;
  scrollTriggerInstance = null;
  isInitializing = false;
  initPromise = null;
}

/**
 * 使用 GSAP 动画的 Hook
 * 自动处理加载和清理
 */
export function useGSAPAnimation<T extends HTMLElement>(
  animationFn: (gsap: typeof import('gsap'), element: T) => void,
  dependencies: unknown[] = []
) {
   
  const elementRef = useRef<T>(null);

  useEffect(() => {
    let animation: any = null;

    const initAnimation = async () => {
      const result = await ensureGSAP();
      if (!result || !elementRef.current) return;

      const { gsap } = result;
      animation = animationFn(gsap, elementRef.current);
    };

    initAnimation();

    return () => {
      if (animation) {
        animation.kill();
      }
    };
  }, dependencies);

  return elementRef;
}

export default {
  ensureGSAP,
  getGSAP,
  getScrollTrigger,
  isGSAPLoaded,
  cleanupGSAP,
};
