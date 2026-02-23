/**
 * 懒加载图片组件
 * Lazy Image Component with WebP support, blur loading effect, and error handling
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from './skeleton';

export interface LazyImageProps {
  src: string;
  alt: string;
  webpSrc?: string;
  placeholderSrc?: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: string;
  priority?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

type LoadingState = 'idle' | 'placeholder-loading' | 'placeholder-loaded' | 'loading' | 'loaded' | 'error';

export function LazyImage({
  src,
  alt,
  webpSrc,
  placeholderSrc,
  className,
  containerClassName,
  aspectRatio = '16/9',
  priority = false,
  onLoad,
  onError,
}: LazyImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(
    priority ? 'loading' : 'idle'
  );
  const [isInViewport, setIsInViewport] = useState(priority);
  const [supportsWebP, setSupportsWebP] = useState(true);

  // 检测浏览器是否支持 WebP
  useEffect(() => {
    const checkWebPSupport = async () => {
      try {
        const webpData = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
        const img = new Image();
        img.src = webpData;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        setSupportsWebP(img.width > 0 && img.height > 0);
      } catch {
        setSupportsWebP(false);
      }
    };
    checkWebPSupport();
  }, []);

  // IntersectionObserver 懒加载
  useEffect(() => {
    if (priority || typeof window === 'undefined') return;

    if (typeof IntersectionObserver === 'undefined') {
      const schedule = () => {
        setIsInViewport(true);
        setLoadingState('loading');
      };

      if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
        window.requestAnimationFrame(schedule);
      } else {
        setTimeout(schedule, 0);
      }

      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInViewport(true);
          setLoadingState('loading');
          observer.disconnect();
        }
      },
      { rootMargin: '50px', threshold: 0.01 }
    );

    const element = containerRef.current;
    if (element) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [priority]);

  // 加载占位图
  useEffect(() => {
    if (!isInViewport || !placeholderSrc || loadingState !== 'loading') return;

    const img = new Image();
    img.src = placeholderSrc;
    
    img.onload = () => {
      setLoadingState('placeholder-loaded');
    };
    
    img.onerror = () => {
      // 占位图加载失败，直接加载主图
      setLoadingState('placeholder-loaded');
    };
  }, [isInViewport, placeholderSrc, loadingState]);

  // 确定最终图片源
  const getImageSrc = useCallback(() => {
    if (webpSrc && supportsWebP) {
      return webpSrc;
    }
    return src;
  }, [src, webpSrc, supportsWebP]);

  // 图片加载完成
  const handleImageLoad = useCallback(() => {
    setLoadingState('loaded');
    onLoad?.();
  }, [onLoad]);

  // 图片加载失败
  const handleImageError = useCallback(() => {
    // 如果 WebP 加载失败，尝试原格式
    if (webpSrc && supportsWebP) {
      setSupportsWebP(false);
      return;
    }
    setLoadingState('error');
    onError?.();
  }, [onError, webpSrc, supportsWebP]);

  // 是否显示骨架屏
  const showSkeleton = loadingState === 'idle' || loadingState === 'loading' || loadingState === 'placeholder-loading';
  
  // 是否显示占位图
  const showPlaceholder = loadingState === 'placeholder-loaded' || 
    ((loadingState === 'loading' || loadingState === 'placeholder-loading') && placeholderSrc);
  
  // 是否显示主图
  const showMainImage = isInViewport && loadingState !== 'idle';

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden bg-muted',
        containerClassName
      )}
      style={{ aspectRatio }}
    >
      {/* 骨架屏占位 */}
      {showSkeleton && (
        <Skeleton className="absolute inset-0 rounded-none" />
      )}

      {/* 低质量占位图 */}
      {showPlaceholder && placeholderSrc && (
        <img
          src={placeholderSrc}
          alt={alt}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
            (loadingState as any) === 'loaded' ? 'opacity-0' : 'opacity-100',
            'blur-sm'
          )}
        />
      )}

      {/* 主图片 */}
      {showMainImage && (
        <picture>
          {webpSrc && (
            <source
              srcSet={webpSrc}
              type="image/webp"
              onError={() => setSupportsWebP(false)}
            />
          )}
          <img
            src={getImageSrc()}
            alt={alt}
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={cn(
              'h-full w-full object-cover transition-all duration-700',
              loadingState === 'loaded' ? 'opacity-100 blur-0' : 'opacity-0 blur-sm',
              className
            )}
          />
        </picture>
      )}

      {/* 错误状态 */}
      {loadingState === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs">Failed to load</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default LazyImage;
