/**
 * 图片预加载 Hook
 * Image Preload Hook for preloading critical images
 */

import { useState, useEffect, useCallback } from 'react';

export type ImageLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface UseImagePreloadOptions {
  src: string;
  enabled?: boolean;
}

export interface UseImagePreloadReturn {
  status: ImageLoadStatus;
  isLoaded: boolean;
  isLoading: boolean;
  isError: boolean;
  reload: () => void;
}

/**
 * 预加载单张图片
 * Preload a single image
 */
export function useImagePreload(options: UseImagePreloadOptions): UseImagePreloadReturn {
  const { src, enabled = true } = options;
  const [status, setStatus] = useState<ImageLoadStatus>('idle');

  const loadImage = useCallback(() => {
    if (!src) {
      setStatus('error');
      return;
    }

    setStatus('loading');

    const img = new Image();
    
    img.onload = () => {
      setStatus('loaded');
    };
    
    img.onerror = () => {
      setStatus('error');
    };

    img.src = src;

    // 如果图片已经缓存，立即触发 onload
    if (img.complete) {
      setStatus('loaded');
    }
  }, [src]);

  useEffect(() => {
    if (!enabled) {
      const schedule = () => {
        setStatus('idle');
      };
      if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
        window.requestAnimationFrame(schedule);
      } else {
        setTimeout(schedule, 0);
      }
      return;
    }

    const scheduleLoad = () => {
      loadImage();
    };

    if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
      window.requestAnimationFrame(scheduleLoad);
    } else {
      setTimeout(scheduleLoad, 0);
    }
  }, [enabled, loadImage]);

  const reload = useCallback(() => {
    loadImage();
  }, [loadImage]);

  return {
    status,
    isLoaded: status === 'loaded',
    isLoading: status === 'loading',
    isError: status === 'error',
    reload,
  };
}

export interface UseImagesPreloadOptions {
  srcs: string[];
  enabled?: boolean;
  onAllLoaded?: () => void;
  onError?: (failedSrcs: string[]) => void;
}

export interface UseImagesPreloadReturn {
  statuses: Record<string, ImageLoadStatus>;
  overallStatus: ImageLoadStatus;
  loadedCount: number;
  totalCount: number;
  progress: number; // 0-100
  isAllLoaded: boolean;
  hasErrors: boolean;
  reload: (src?: string) => void;
  reloadAll: () => void;
}

/**
 * 预加载多张图片
 * Preload multiple images
 */
export function useImagesPreload(options: UseImagesPreloadOptions): UseImagesPreloadReturn {
  const { srcs, enabled = true, onAllLoaded, onError } = options;
  const [statuses, setStatuses] = useState<Record<string, ImageLoadStatus>>({});

  const loadImages = useCallback(() => {
    if (srcs.length === 0) {
      setStatuses({});
      return;
    }

    const newStatuses: Record<string, ImageLoadStatus> = {};
    srcs.forEach(src => {
      newStatuses[src] = 'loading';
    });
    setStatuses(newStatuses);

    const promises = srcs.map((src) => {
      return new Promise<{ src: string; success: boolean }>((resolve) => {
        const img = new Image();

        img.onload = () => {
          setStatuses(prev => ({ ...prev, [src]: 'loaded' }));
          resolve({ src, success: true });
        };

        img.onerror = () => {
          setStatuses(prev => ({ ...prev, [src]: 'error' }));
          resolve({ src, success: false });
        };

        img.src = src;

        if (img.complete) {
          const success = img.naturalWidth > 0;
          setStatuses(prev => ({ ...prev, [src]: success ? 'loaded' : 'error' }));
          resolve({ src, success });
        }
      });
    });

    Promise.all(promises).then((results) => {
      const failedSrcs = results.filter(r => !r.success).map(r => r.src);
      if (failedSrcs.length > 0) {
        onError?.(failedSrcs);
      }
      if (failedSrcs.length === 0) {
        onAllLoaded?.();
      }
    });
  }, [srcs, onAllLoaded, onError]);

  useEffect(() => {
    if (!enabled) {
      const scheduleClear = () => {
        setStatuses({});
      };

      if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
        window.requestAnimationFrame(scheduleClear);
      } else {
        setTimeout(scheduleClear, 0);
      }
      return;
    }

    const scheduleLoad = () => {
      loadImages();
    };

    if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
      window.requestAnimationFrame(scheduleLoad);
    } else {
      setTimeout(scheduleLoad, 0);
    }
  }, [enabled, loadImages]);

  // 计算总体状态
  const loadedCount = Object.values(statuses).filter(s => s === 'loaded').length;
  const errorCount = Object.values(statuses).filter(s => s === 'error').length;
  const loadingCount = Object.values(statuses).filter(s => s === 'loading').length;
  const totalCount = srcs.length;
  const progress = totalCount > 0 ? Math.round((loadedCount / totalCount) * 100) : 0;

  let overallStatus: ImageLoadStatus = 'idle';
  if (loadingCount > 0) {
    overallStatus = 'loading';
  } else if (loadedCount === totalCount && totalCount > 0) {
    overallStatus = 'loaded';
  } else if (errorCount === totalCount && totalCount > 0) {
    overallStatus = 'error';
  } else if (errorCount > 0) {
    overallStatus = 'loading'; // 部分错误，仍在进行中
  }

  const reload = useCallback((src?: string) => {
    if (src) {
      setStatuses(prev => ({ ...prev, [src]: 'loading' }));

      const img = new Image();
      img.onload = () => {
        setStatuses(prev => ({ ...prev, [src]: 'loaded' }));
      };
      img.onerror = () => {
        setStatuses(prev => ({ ...prev, [src]: 'error' }));
      };
      img.src = src;

      if (img.complete) {
        const success = img.naturalWidth > 0;
        setStatuses(prev => ({ ...prev, [src]: success ? 'loaded' : 'error' }));
      }
    } else {
      const failedSrcs = Object.entries(statuses)
        .filter(([, status]) => status === 'error')
        .map(([src]) => src);

      failedSrcs.forEach((failedSrc) => {
        setStatuses(prev => ({ ...prev, [failedSrc]: 'loading' }));

        const img = new Image();
        img.onload = () => {
          setStatuses(prev => ({ ...prev, [failedSrc]: 'loaded' }));
        };
        img.onerror = () => {
          setStatuses(prev => ({ ...prev, [failedSrc]: 'error' }));
        };
        img.src = failedSrc;

        if (img.complete) {
          const success = img.naturalWidth > 0;
          setStatuses(prev => ({ ...prev, [failedSrc]: success ? 'loaded' : 'error' }));
        }
      });
    }
  }, [statuses]);

  const reloadAll = useCallback(() => {
    loadImages();
  }, [loadImages]);

  return {
    statuses,
    overallStatus,
    loadedCount,
    totalCount,
    progress,
    isAllLoaded: loadedCount === totalCount && totalCount > 0,
    hasErrors: errorCount > 0,
    reload,
    reloadAll,
  };
}

export default useImagePreload;
