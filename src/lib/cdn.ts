/**
 * CDN 配置
 * 用于生产环境静态资源加速
 */

// CDN 基础 URL（生产环境）
export const CDN_URL = import.meta.env.VITE_CDN_URL || '';

/**
 * 将静态资源 URL 转换为 CDN URL
 * @param url 原始 URL
 * @param options 转换选项
 */
export function cdnUrl(
  url: string,
  options: {
    /** 图片质量（1-100） */
    quality?: number;
    /** 图片宽度 */
    width?: number;
    /** 图片高度 */
    height?: number;
    /** 图片格式（webp, avif, jpg, png） */
    format?: 'webp' | 'avif' | 'jpg' | 'png';
    /** 裁剪模式（cover, contain, fill） */
    fit?: 'cover' | 'contain' | 'fill';
    /** 模糊程度（0-100） */
    blur?: number;
  } = {}
): string {
  // 如果没有配置 CDN，返回原始 URL
  if (!CDN_URL) {
    return url;
  }

  // 如果是外部 URL 或已经是 CDN URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // 如果是 SVG 或特殊格式，直接返回
  if (url.endsWith('.svg') || url.includes('data:')) {
    return url;
  }

  // 构建 CDN URL
  const cdnBase = CDN_URL.replace(/\/$/, '');
  let cdnUrl = `${cdnBase}${url}`;

  // 添加图片处理参数（Cloudflare Images 格式）
  const params = new URLSearchParams();

  if (options.quality) {
    params.append('q', options.quality.toString());
  }

  if (options.width) {
    params.append('w', options.width.toString());
  }

  if (options.height) {
    params.append('h', options.height.toString());
  }

  if (options.format) {
    params.append('f', options.format);
  }

  if (options.fit) {
    params.append('fit', options.fit);
  }

  if (options.blur) {
    params.append('blur', options.blur.toString());
  }

  if (params.toString()) {
    cdnUrl += `?${params.toString()}`;
  }

  return cdnUrl;
}

/**
 * 预加载关键 CDN 资源
 */
export function preloadCDNResources(resources: string[]): void {
  if (typeof document === 'undefined') return;

  resources.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = cdnUrl(url);
    document.head.appendChild(link);
  });
}

/**
 * 图片 CDN 优化配置
 */
export const imageCDNConfig = {
  // 默认质量
  defaultQuality: 80,

  // 缩略图配置
  thumbnail: {
    width: 400,
    height: 300,
    quality: 75,
    fit: 'cover' as const,
  },

  // 中等尺寸配置
  medium: {
    width: 800,
    height: 600,
    quality: 80,
    fit: 'cover' as const,
  },

  // 大尺寸配置
  large: {
    width: 1920,
    height: 1080,
    quality: 85,
    fit: 'cover' as const,
  },

  // 响应式尺寸
  responsive: [320, 640, 1024, 1920],
};

/**
 * 生成响应式图片 srcset
 */
export function generateSrcSet(
  baseUrl: string,
  widths: number[] = imageCDNConfig.responsive,
  format: 'webp' | 'avif' | 'jpg' = 'webp'
): string {
  return widths
    .map((width) => {
      const url = cdnUrl(baseUrl, {
        width,
        quality: imageCDNConfig.defaultQuality,
        format,
      });
      return `${url} ${width}w`;
    })
    .join(', ');
}

/**
 * 生成响应式图片 sizes 属性
 */
export function generateSizes(): string {
  return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
}

/**
 * 字体 CDN 配置
 */
export const fontCDNConfig = {
  // Google Fonts 基础 URL
  googleFonts: 'https://fonts.googleapis.com',
  googleFontsCSS: 'https://fonts.googleapis.com/css2',
  // 字体预连接
  preconnect: [
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
  ],
};

/**
 * 添加字体预连接
 */
export function addFontPreconnect(): void {
  if (typeof document === 'undefined') return;

  fontCDNConfig.preconnect.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = url;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
}

/**
 * 分析 CDN 配置
 */
export const analyticsCDNConfig = {
  // Google Analytics
  ga: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  // Google Tag Manager
  gtm: import.meta.env.VITE_GTM_ID || '',
  // Sentry
  sentry: import.meta.env.VITE_SENTRY_DSN || '',
};

/**
 * 第三方脚本 CDN 配置
 */
export const thirdPartyCDNConfig = {
  // Unpkg
  unpkg: 'https://unpkg.com',
  // jsDelivr
  jsdelivr: 'https://cdn.jsdelivr.net',
  // Cloudflare CDN
  cloudflare: 'https://cdnjs.cloudflare.com/ajax/libs',
};

/**
 * 获取第三方库的 CDN URL
 */
export function getThirdPartyCDNUrl(
  pkg: string,
  version: string,
  path: string,
  provider: 'unpkg' | 'jsdelivr' | 'cloudflare' = 'jsdelivr'
): string {
  switch (provider) {
    case 'unpkg':
      return `${thirdPartyCDNConfig.unpkg}/${pkg}@${version}/${path}`;
    case 'cloudflare':
      return `${thirdPartyCDNConfig.cloudflare}/${pkg}/${version}/${path}`;
    case 'jsdelivr':
    default:
      return `${thirdPartyCDNConfig.jsdelivr}/npm/${pkg}@${version}/${path}`;
  }
}

export default {
  cdnUrl,
  preloadCDNResources,
  imageCDNConfig,
  fontCDNConfig,
  analyticsCDNConfig,
  thirdPartyCDNConfig,
  generateSrcSet,
  generateSizes,
  addFontPreconnect,
  getThirdPartyCDNUrl,
};
