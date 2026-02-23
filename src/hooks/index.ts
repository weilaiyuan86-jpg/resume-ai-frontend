/**
 * Hooks 索引
 * Hooks Index
 */

export { useInViewport } from './useInViewport';
export { useLocalStorage } from './useLocalStorage';
export { useReducedMotion } from './useReducedMotion';
export { useSiteConfig } from './useSiteConfig';
export { useTheme } from './useTheme';
export { useIsMobile } from './use-mobile';
export { useAiQuota, checkLocalAiQuota, recordLocalAiUsage } from './useAiQuota';
export { useImagePreload, useImagesPreload } from './use-image-preload';

// Performance monitoring hooks
export {
  usePerformance,
  useWebVital,
  useRenderPerformance,
  useLongTaskObserver,
  useResourceObserver,
  useLayoutMeasurement,
  useDebouncedMeasure,
  getRating,
  getRatingEmoji,
  formatDuration,
} from './use-performance';
export type {
  UsePerformanceOptions,
  UsePerformanceReturn,
  ComponentMetrics,
} from './use-performance';
