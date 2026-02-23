/**
 * 优化图片组件
 * 支持懒加载、WebP、占位符、渐进式加载
 */

import { useState, useEffect, useRef, type ImgHTMLAttributes, type CSSProperties } from 'react';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding'> {
  /** 图片占位符（低质量预览或纯色） */
  placeholder?: string;
  /** 启用懒加载（默认启用） */
  lazy?: boolean;
  /** 图片加载失败时的备用图片 */
  fallback?: string;
  /** 图片容器样式 */
  containerClassName?: string;
  /** 图片容器样式对象 */
  containerStyle?: CSSProperties;
  /** 启用渐进式加载（默认启用） */
  progressive?: boolean;
  /** 图片质量（1-100，默认 80） */
  quality?: number;
  /** 响应式图片尺寸（用于 srcset） */
  sizes?: string;
  /** 响应式图片源（用于 srcset） */
  srcSet?: string;
  /** 加载完成回调 */
  onLoadComplete?: () => void;
  /** 加载失败回调 */
  onLoadError?: () => void;
}

/**
 * 优化图片组件
 * 
 * @example
 * ```tsx
 * <OptimizedImage
 *   src="/hero-image.jpg"
 *   alt="Hero"
 *   placeholder="/hero-image-thumb.jpg"
 *   lazy={true}
 *   className="w-full h-64 object-cover"
 * />
 * ```
 */
export function OptimizedImage({
  src,
  alt,
  placeholder,
  lazy = true,
  fallback,
  containerClassName,
  containerStyle,
  progressive = true,
  quality = 80,
  sizes,
  srcSet,
  onLoadComplete,
  onLoadError,
  className = '',
  style,
  ...props
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(!lazy);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // 处理图片加载完成
  const handleLoad = () => {
    setIsLoaded(true);
    onLoadComplete?.();
  };

  // 处理图片加载失败
  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
    onLoadError?.();
  };

  // Intersection Observer 用于懒加载
  useEffect(() => {
    if (!lazy || !imgRef.current) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observerRef.current?.disconnect();
          }
        });
      },
      {
        rootMargin: '50px', // 提前 50px 开始加载
        threshold: 0.01,
      }
    );

    observerRef.current.observe(imgRef.current);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [lazy]);

  // 图片样式
  const baseStyles: CSSProperties = {
    transition: 'opacity 0.3s ease-in-out',
    opacity: isLoaded ? 1 : 0,
  };

  // 占位符样式
  const placeholderStyles: CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: style?.objectFit || 'cover',
    filter: placeholder ? 'blur(10px)' : 'none',
    transition: 'opacity 0.3s ease-in-out',
    opacity: isLoaded ? 0 : 1,
  };

  return (
    <div
      className={containerClassName}
      style={{
        position: 'relative',
        overflow: 'hidden',
        ...containerStyle,
      }}
    >
      {/* 占位符 */}
      {placeholder && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          style={placeholderStyles}
          loading="eager"
          decoding="async"
        />
      )}

      {/* 主图片 */}
      {isInView ? (
        <img
          ref={imgRef}
          src={hasError && fallback ? fallback : src}
          alt={alt}
          className={className}
          style={{
            ...baseStyles,
            ...style,
          }}
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
          sizes={sizes}
          srcSet={srcSet}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      ) : (
        // 懒加载占位
        <div
          ref={imgRef}
          className={className}
          style={{
            ...style,
            backgroundColor: '#f0f0f0',
          }}
        />
      )}

      {/* 加载失败备用内容 */}
      {hasError && fallback && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#999',
            fontSize: '14px',
          }}
        >
          <p>图片加载失败</p>
        </div>
      )}
    </div>
  );
}

/**
 * 响应式图片组件
 * 自动生成多尺寸 srcset
 */
interface ResponsiveImageProps extends Omit<OptimizedImageProps, 'srcSet' | 'sizes'> {
  widths?: number[];
  sizes?: string;
}

/**
 * 生成响应式 srcset
 */
function generateSrcSet(baseUrl: string, widths: number[] = [320, 640, 1024, 1920]): string {
  // 检查是否是云存储 URL（支持自动缩放）
  const isCloudStorage = baseUrl.includes('cloudinary') || 
                         baseUrl.includes('imgix') || 
                         baseUrl.includes('cloudflare');

  if (!isCloudStorage) {
    // 对于本地图片，返回单个 URL
    return baseUrl;
  }

  return widths
    .map((width) => {
      // 根据不同服务生成不同的 URL 格式
      if (baseUrl.includes('cloudinary')) {
        return `${baseUrl.replace('/upload/', `/upload/w_${width},q_auto/`)} ${width}w`;
      }
      if (baseUrl.includes('imgix')) {
        return `${baseUrl}?w=${width}&q=${80} ${width}w`;
      }
      if (baseUrl.includes('cloudflare')) {
        return `${baseUrl}?width=${width}&quality=${80} ${width}w`;
      }
      return `${baseUrl} ${width}w`;
    })
    .join(', ');
}

/**
 * 响应式图片组件
 */
export function ResponsiveImage({
  widths = [320, 640, 1024, 1920],
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  ...props
}: ResponsiveImageProps) {
  const srcSet = props.src ? generateSrcSet(props.src, widths) : undefined;

  return (
    <OptimizedImage
      {...props}
      srcSet={srcSet}
      sizes={sizes}
    />
  );
}

/**
 * 背景图片组件
 * 用于需要背景图的场景
 */
interface BackgroundImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
  overlay?: boolean;
}

export function BackgroundImage({
  src,
  alt = '',
  className,
  style,
  children,
  overlay = false,
}: BackgroundImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        backgroundImage: `url(${src})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: isLoaded ? 1 : 0.5,
        transition: 'opacity 0.5s ease-in-out',
        ...style,
      }}
      onLoad={() => setIsLoaded(true)}
    >
      {overlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
          }}
        />
      )}
      {children}
    </div>
  );
}

export default OptimizedImage;
