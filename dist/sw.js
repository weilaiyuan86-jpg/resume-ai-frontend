/**
 * EvalShare Service Worker - 优化版
 * 提供离线缓存、性能优化和 PWA 支持
 * 
 * 优化内容：
 * 1. 支持 WebP/AVIF 现代图片格式
 * 2. LRU 智能缓存清理策略
 * 3. 缓存大小限制管理
 * 4. 图片自适应质量降级（根据网络状况）
 * 5. 预加载关键路由功能
 * 6. 优化的缓存版本管理
 * 
 * 缓存策略：
 * 1. 静态资源 - Cache First
 * 2. API 请求 - Network First with fallback
 * 3. 图片资源 - Cache First with expiration & adaptive quality
 * 4. 字体 - Cache First
 * 5. 页面导航 - Network First with offline fallback
 */

// ==================== 配置常量 ====================

// 缓存版本管理 - 使用日期+版本号格式，便于追踪
const CACHE_VERSION = 'v2.0.0';
const CACHE_BUILD_DATE = '2026-02-23';
const FULL_VERSION = `${CACHE_VERSION}-${CACHE_BUILD_DATE}`;

// 各类型缓存名称
const CACHE_NAME = `evalshare-static-${FULL_VERSION}`;
const API_CACHE_NAME = `evalshare-api-${FULL_VERSION}`;
const IMAGE_CACHE_NAME = `evalshare-images-${FULL_VERSION}`;
const FONT_CACHE_NAME = `evalshare-fonts-${FULL_VERSION}`;
const ROUTE_CACHE_NAME = `evalshare-routes-${FULL_VERSION}`;

// 离线页面
const OFFLINE_PAGE = '/offline.html';

// ==================== 缓存限制配置 ====================

// 缓存大小限制（条目数）
const CACHE_LIMITS = {
  [CACHE_NAME]: 200,        // 静态资源
  [API_CACHE_NAME]: 100,    // API 缓存
  [IMAGE_CACHE_NAME]: 150,  // 图片缓存
  [FONT_CACHE_NAME]: 50,    // 字体缓存
  [ROUTE_CACHE_NAME]: 30,   // 路由缓存
};

// 缓存总大小限制（MB）
const MAX_CACHE_SIZE_MB = 100;
const MAX_CACHE_BYTES = MAX_CACHE_SIZE_MB * 1024 * 1024;

// 缓存过期时间（毫秒）
const CACHE_EXPIRATION = {
  [API_CACHE_NAME]: 5 * 60 * 1000,      // API: 5分钟
  [IMAGE_CACHE_NAME]: 7 * 24 * 60 * 60 * 1000,  // 图片: 7天
  [ROUTE_CACHE_NAME]: 24 * 60 * 60 * 1000,      // 路由: 1天
};

// ==================== 预缓存配置 ====================

// 需要预缓存的静态资源
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/favicon.svg',
];

// 关键路由 - 预加载
const CRITICAL_ROUTES = [
  '/',
  '/login',
  '/register',
  '/dashboard',
  '/resume',
  '/interview',
];

// 静态资源路径前缀
const STATIC_PATHS = [
  '/assets/',
  '/static/',
  '/fonts/',
  '/images/',
];

// API 端点前缀
const API_PREFIX = '/api';

// ==================== 图片格式支持 ====================

// 支持的图片扩展名（包含现代格式 WebP/AVIF）
const IMAGE_EXTENSIONS = [
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico',
  '.avif', '.jxl',  // 现代格式
];

// 字体文件扩展名
const FONT_EXTENSIONS = ['.woff', '.woff2', '.ttf', '.otf', '.eot'];

// 图片质量配置（用于自适应降级）
const IMAGE_QUALITY = {
  high: { suffix: '', maxWidth: 1920 },      // 原图
  medium: { suffix: '@medium', maxWidth: 800 }, // 中等质量
  low: { suffix: '@low', maxWidth: 400 },    // 低质量
};

// ==================== LRU 缓存管理器 ====================

class LRUCacheManager {
  constructor() {
    this.accessOrder = new Map(); // 记录访问顺序
    this.cacheSizes = new Map();  // 记录缓存大小
  }

  /**
   * 记录缓存访问
   */
  async recordAccess(cacheName, request) {
    const key = `${cacheName}|${request.url}`;
    this.accessOrder.set(key, Date.now());
  }

  /**
   * 获取缓存条目大小（近似值）
   */
  async getEntrySize(response) {
    if (!response) return 0;
    const blob = await response.clone().blob();
    return blob.size;
  }

  /**
   * 检查并执行 LRU 清理
   */
  async enforceLimits(cacheName) {
    const cache = await caches.open(cacheName);
    const entries = await cache.keys();
    const limit = CACHE_LIMITS[cacheName] || 100;

    if (entries.length <= limit) return;

    console.log(`[SW] Cache ${cacheName} exceeds limit (${entries.length}/${limit}), running LRU cleanup...`);

    // 获取所有条目的访问记录
    const entriesWithAccess = entries.map(request => {
      const key = `${cacheName}|${request.url}`;
      return {
        request,
        lastAccess: this.accessOrder.get(key) || 0,
      };
    });

    // 按访问时间排序（最久未访问的在前面）
    entriesWithAccess.sort((a, b) => a.lastAccess - b.lastAccess);

    // 删除最久未访问的条目，直到低于限制
    const toDelete = entriesWithAccess.slice(0, entries.length - limit);
    for (const entry of toDelete) {
      await cache.delete(entry.request);
      this.accessOrder.delete(`${cacheName}|${entry.request.url}`);
      console.log(`[SW] LRU removed: ${entry.request.url}`);
    }

    console.log(`[SW] LRU cleanup complete, removed ${toDelete.length} entries`);
  }

  /**
   * 清理过期缓存
   */
  async cleanupExpired(cacheName) {
    const maxAge = CACHE_EXPIRATION[cacheName];
    if (!maxAge) return;

    const cache = await caches.open(cacheName);
    const entries = await cache.keys();
    const now = Date.now();
    let deleted = 0;

    for (const request of entries) {
      const response = await cache.match(request);
      if (response) {
        const dateHeader = response.headers.get('sw-cache-date');
        const cacheDate = dateHeader ? parseInt(dateHeader, 10) : null;
        
        if (cacheDate && (now - cacheDate > maxAge)) {
          await cache.delete(request);
          this.accessOrder.delete(`${cacheName}|${request.url}`);
          deleted++;
        }
      }
    }

    if (deleted > 0) {
      console.log(`[SW] Cleaned up ${deleted} expired entries from ${cacheName}`);
    }
  }

  /**
   * 估算总缓存大小
   */
  async getTotalCacheSize() {
    let total = 0;
    const cacheNames = [CACHE_NAME, API_CACHE_NAME, IMAGE_CACHE_NAME, FONT_CACHE_NAME, ROUTE_CACHE_NAME];
    
    for (const name of cacheNames) {
      try {
        const cache = await caches.open(name);
        const entries = await cache.keys();
        for (const request of entries.slice(0, 10)) { // 采样估算
          const response = await cache.match(request);
          if (response) {
            const blob = await response.clone().blob();
            total += blob.size * (entries.length / Math.min(entries.length, 10));
            break;
          }
        }
      } catch (e) {
        // 忽略错误
      }
    }
    
    return total;
  }

  /**
   * 如果总缓存过大，执行全局清理
   */
  async enforceGlobalLimit() {
    const totalSize = await this.getTotalCacheSize();
    
    if (totalSize > MAX_CACHE_BYTES) {
      console.log(`[SW] Total cache size (${Math.round(totalSize / 1024 / 1024)}MB) exceeds limit, cleaning up...`);
      
      // 优先清理图片缓存（通常最大）
      await this.cleanupExpired(IMAGE_CACHE_NAME);
      await this.enforceLimits(IMAGE_CACHE_NAME);
      
      // 清理 API 缓存
      await this.cleanupExpired(API_CACHE_NAME);
      await this.enforceLimits(API_CACHE_NAME);
    }
  }
}

// 全局 LRU 管理器实例
const lruManager = new LRUCacheManager();

// ==================== 网络检测 ====================

/**
 * 获取当前网络状态
 */
function getNetworkStatus() {
  const connection = navigator.connection || 
                     navigator.mozConnection || 
                     navigator.webkitConnection;
  
  if (!connection) {
    return { type: 'unknown', effectiveType: '4g', saveData: false };
  }

  return {
    type: connection.type,
    effectiveType: connection.effectiveType, // 'slow-2g', '2g', '3g', '4g'
    saveData: connection.saveData || false,
    downlink: connection.downlink,
    rtt: connection.rtt,
  };
}

/**
 * 判断是否需要低质量图片
 */
function shouldUseLowQualityImage() {
  const status = getNetworkStatus();
  
  // 如果用户开启了省流量模式
  if (status.saveData) return true;
  
  // 根据网络类型判断
  if (status.effectiveType === 'slow-2g' || status.effectiveType === '2g') {
    return true;
  }
  
  // 慢网络（高延迟或低速率）
  if (status.rtt > 500 || (status.downlink && status.downlink < 0.5)) {
    return true;
  }
  
  return false;
}

/**
 * 判断是否需要中等质量图片
 */
function shouldUseMediumQualityImage() {
  const status = getNetworkStatus();
  
  if (status.saveData) return false; // 省流量模式下已经返回低质量
  if (status.effectiveType === '3g') return true;
  if (status.rtt > 200 || (status.downlink && status.downlink < 1.5)) return true;
  
  return false;
}

/**
 * 获取适合当前网络的图片 URL
 */
function getAdaptiveImageUrl(originalUrl) {
  // 检查是否已经是处理过的 URL
  if (originalUrl.includes('@medium') || originalUrl.includes('@low')) {
    return originalUrl;
  }

  let quality = IMAGE_QUALITY.high;
  
  if (shouldUseLowQualityImage()) {
    quality = IMAGE_QUALITY.low;
  } else if (shouldUseMediumQualityImage()) {
    quality = IMAGE_QUALITY.medium;
  }

  // 如果不需要降级，返回原图
  if (quality === IMAGE_QUALITY.high) {
    return originalUrl;
  }

  // 尝试构造降级图片 URL
  const url = new URL(originalUrl);
  const path = url.pathname;
  
  // 在文件名后添加质量后缀
  const lastDotIndex = path.lastIndexOf('.');
  if (lastDotIndex > 0) {
    const newPath = path.slice(0, lastDotIndex) + quality.suffix + path.slice(lastDotIndex);
    url.pathname = newPath;
    return url.toString();
  }
  
  return originalUrl;
}

// ==================== 安装事件 ====================

self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker...');
  console.log(`[SW] Cache version: ${FULL_VERSION}`);
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Pre-caching static assets');
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => {
        console.log('[SW] Installation complete, skipping waiting');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Installation failed:', error);
      })
  );
});

// ==================== 激活事件 ====================

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker...');
  
  const currentCaches = [CACHE_NAME, API_CACHE_NAME, IMAGE_CACHE_NAME, FONT_CACHE_NAME, ROUTE_CACHE_NAME];
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              // 删除不属于当前版本的缓存
              const isCurrentVersion = currentCaches.includes(cacheName);
              const isOldVersion = cacheName.startsWith('evalshare-') && !isCurrentVersion;
              return isOldVersion;
            })
            .map((cacheName) => {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        // 执行过期缓存清理
        return Promise.all([
          lruManager.cleanupExpired(API_CACHE_NAME),
          lruManager.cleanupExpired(IMAGE_CACHE_NAME),
          lruManager.cleanupExpired(ROUTE_CACHE_NAME),
        ]);
      })
      .then(() => {
        console.log('[SW] Activation complete, claiming clients');
        return self.clients.claim();
      })
      .catch((error) => {
        console.error('[SW] Activation failed:', error);
      })
  );
});

// ==================== 获取事件 ====================

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // 只处理 HTTP/HTTPS 请求
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }
  
  // 根据请求类型选择缓存策略
  if (isNavigationRequest(request)) {
    event.respondWith(handleNavigationRequest(request));
  } else if (isApiRequest(request)) {
    event.respondWith(handleApiRequest(request));
  } else if (isImageRequest(request)) {
    event.respondWith(handleImageRequest(request));
  } else if (isFontRequest(request)) {
    event.respondWith(handleFontRequest(request));
  } else if (isStaticRequest(request)) {
    event.respondWith(handleStaticRequest(request));
  } else {
    event.respondWith(handleDefaultRequest(request));
  }
});

// ==================== 请求类型判断 ====================

function isNavigationRequest(request) {
  return request.mode === 'navigate';
}

function isApiRequest(request) {
  return request.url.includes(API_PREFIX);
}

function isImageRequest(request) {
  const url = request.url.toLowerCase();
  return IMAGE_EXTENSIONS.some(ext => url.endsWith(ext)) ||
         request.destination === 'image';
}

function isFontRequest(request) {
  const url = request.url.toLowerCase();
  return FONT_EXTENSIONS.some(ext => url.endsWith(ext)) ||
         request.destination === 'font';
}

function isStaticRequest(request) {
  return STATIC_PATHS.some(path => request.url.includes(path));
}

// ==================== 请求处理函数 ====================

/**
 * 处理页面导航请求 - 委托给浏览器（避免首页白屏问题）
 */
async function handleNavigationRequest(request) {
  return fetch(request);
}

/**
 * 处理 API 请求 - Network First with fallback
 */
async function handleApiRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(API_CACHE_NAME);
      
      // 添加自定义时间戳头
      const headers = new Headers(networkResponse.headers);
      headers.set('sw-cache-date', Date.now().toString());
      
      const responseToCache = new Response(networkResponse.clone().body, {
        status: networkResponse.status,
        statusText: networkResponse.statusText,
        headers: headers,
      });
      
      cache.put(request, responseToCache);
      lruManager.recordAccess(API_CACHE_NAME, request);
      
      // 异步执行缓存限制检查
      lruManager.enforceLimits(API_CACHE_NAME).catch(console.error);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] API failed, trying cache:', request.url);
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      // 检查是否过期
      const dateHeader = cachedResponse.headers.get('sw-cache-date');
      if (dateHeader) {
        const age = Date.now() - parseInt(dateHeader, 10);
        if (age < CACHE_EXPIRATION[API_CACHE_NAME]) {
          console.log('[SW] Serving cached API response');
          return cachedResponse;
        }
      } else {
        return cachedResponse;
      }
    }
    
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          code: 'OFFLINE',
          message: '当前处于离线状态，请检查网络连接'
        }
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

/**
 * 处理图片请求 - Cache First with expiration & adaptive quality
 */
async function handleImageRequest(request) {
  const cache = await caches.open(IMAGE_CACHE_NAME);
  
  // 网络自适应：根据网络状况尝试获取不同质量的图片
  const adaptiveUrl = getAdaptiveImageUrl(request.url);
  const actualRequest = adaptiveUrl !== request.url 
    ? new Request(adaptiveUrl, { ...request })
    : request;
  
  // 先检查缓存（优先查找原图，再查找自适应版本）
  let cachedResponse = await cache.match(request);
  if (!cachedResponse && adaptiveUrl !== request.url) {
    cachedResponse = await cache.match(actualRequest);
  }
  
  if (cachedResponse) {
    // 检查缓存是否过期
    const dateHeader = cachedResponse.headers.get('sw-cache-date');
    const cacheDate = dateHeader ? parseInt(dateHeader, 10) : null;
    
    if (cacheDate) {
      const age = Date.now() - cacheDate;
      const maxAge = CACHE_EXPIRATION[IMAGE_CACHE_NAME];
      
      if (age < maxAge) {
        console.log('[SW] Serving cached image:', request.url);
        lruManager.recordAccess(IMAGE_CACHE_NAME, request);
        return cachedResponse;
      }
    }
    
    // 缓存过期，后台更新
    fetchAndCacheWithTimestamp(actualRequest, IMAGE_CACHE_NAME).catch(console.error);
    console.log('[SW] Serving stale image, updating in background:', request.url);
    return cachedResponse;
  }
  
  // 缓存未命中，从网络获取
  try {
    const networkResponse = await fetch(actualRequest);
    
    if (networkResponse.ok) {
      await cacheWithTimestamp(cache, actualRequest, networkResponse.clone());
      lruManager.recordAccess(IMAGE_CACHE_NAME, actualRequest);
      
      // 异步执行缓存限制检查
      lruManager.enforceLimits(IMAGE_CACHE_NAME).catch(console.error);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Image fetch failed:', request.url);
    
    // 如果是自适应请求失败，尝试回退到原图
    if (adaptiveUrl !== request.url) {
      try {
        const fallbackResponse = await caches.match(request);
        if (fallbackResponse) return fallbackResponse;
      } catch (e) {
        // 忽略
      }
    }
    
    return new Response('', { status: 404 });
  }
}

/**
 * 处理字体请求 - Cache First
 */
async function handleFontRequest(request) {
  const cache = await caches.open(FONT_CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    console.log('[SW] Serving cached font:', request.url);
    lruManager.recordAccess(FONT_CACHE_NAME, request);
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      await cacheWithTimestamp(cache, request, networkResponse.clone());
      lruManager.recordAccess(FONT_CACHE_NAME, request);
      lruManager.enforceLimits(FONT_CACHE_NAME).catch(console.error);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Font fetch failed:', request.url);
    return new Response('', { status: 404 });
  }
}

/**
 * 处理静态资源请求 - Cache First
 */
async function handleStaticRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    console.log('[SW] Serving cached static asset:', request.url);
    lruManager.recordAccess(CACHE_NAME, request);
    
    // 后台更新（stale-while-revalidate 模式）
    fetchAndCacheWithTimestamp(request, CACHE_NAME).catch(console.error);
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      await cacheWithTimestamp(cache, request, networkResponse.clone());
      lruManager.recordAccess(CACHE_NAME, request);
      lruManager.enforceLimits(CACHE_NAME).catch(console.error);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Static asset fetch failed:', request.url);
    return new Response('', { status: 404 });
  }
}

/**
 * 处理默认请求 - Network First
 */
async function handleDefaultRequest(request) {
  try {
    return await fetch(request);
  } catch (error) {
    console.log('[SW] Default fetch failed, trying cache:', request.url);
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    return new Response('', { status: 404 });
  }
}

// ==================== 缓存工具函数 ====================

/**
 * 带时间戳的缓存
 */
async function cacheWithTimestamp(cache, request, response) {
  const headers = new Headers(response.headers);
  headers.set('sw-cache-date', Date.now().toString());
  
  const responseToCache = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers,
  });
  
  await cache.put(request, responseToCache);
}

/**
 * 后台获取并缓存（带时间戳）
 */
async function fetchAndCacheWithTimestamp(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      await cacheWithTimestamp(cache, request, response);
    }
  } catch (error) {
    console.log('[SW] Background fetch failed:', request.url);
  }
}

// ==================== 消息处理 ====================

self.addEventListener('message', (event) => {
  const { data } = event;
  
  if (!data) return;
  
  switch (data.type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'CLEAR_CACHE':
      handleClearCache(event);
      break;
      
    case 'PRECACHE':
      handlePrecache(event);
      break;
      
    case 'PRELOAD_ROUTES':
      handlePreloadRoutes(event);
      break;
      
    case 'GET_CACHE_STATUS':
      handleGetCacheStatus(event);
      break;
      
    case 'CLEANUP_CACHES':
      handleCleanupCaches(event);
      break;
      
    default:
      break;
  }
});

/**
 * 处理清除缓存消息
 */
function handleClearCache(event) {
  const cacheName = event.data.cacheName;
  if (cacheName) {
    caches.delete(cacheName).then(() => {
      console.log('[SW] Cache cleared:', cacheName);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true });
      }
    });
  }
}

/**
 * 处理预缓存消息
 */
function handlePrecache(event) {
  const urls = event.data.urls;
  if (urls && urls.length > 0) {
    caches.open(CACHE_NAME).then((cache) => {
      Promise.all(
        urls.map(url => 
          fetch(url)
            .then(response => {
              if (response.ok) {
                return cacheWithTimestamp(cache, new Request(url), response);
              }
            })
            .catch(err => console.log('[SW] Precache failed for:', url, err))
        )
      ).then(() => {
        console.log('[SW] Assets pre-cached:', urls);
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ success: true, cached: urls.length });
        }
      });
    });
  }
}

/**
 * 处理预加载路由消息
 */
async function handlePreloadRoutes(event) {
  const routes = event.data.routes || CRITICAL_ROUTES;
  const results = [];
  
  const cache = await caches.open(ROUTE_CACHE_NAME);
  
  for (const route of routes) {
    try {
      const response = await fetch(route);
      if (response.ok) {
        await cacheWithTimestamp(cache, new Request(route), response);
        results.push({ route, success: true });
        console.log('[SW] Preloaded route:', route);
      } else {
        results.push({ route, success: false, error: 'HTTP error' });
      }
    } catch (err) {
      results.push({ route, success: false, error: err.message });
    }
  }
  
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage({ 
      success: true, 
      results,
      cached: results.filter(r => r.success).length 
    });
  }
}

/**
 * 获取缓存状态
 */
async function handleGetCacheStatus(event) {
  const cacheNames = [CACHE_NAME, API_CACHE_NAME, IMAGE_CACHE_NAME, FONT_CACHE_NAME, ROUTE_CACHE_NAME];
  const status = {};
  
  for (const name of cacheNames) {
    const cache = await caches.open(name);
    const entries = await cache.keys();
    status[name] = {
      entries: entries.length,
      limit: CACHE_LIMITS[name] || 'unlimited',
    };
  }
  
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage({ success: true, status, version: FULL_VERSION });
  }
}

/**
 * 手动清理缓存
 */
async function handleCleanupCaches(event) {
  const results = await Promise.all([
    lruManager.cleanupExpired(API_CACHE_NAME),
    lruManager.cleanupExpired(IMAGE_CACHE_NAME),
    lruManager.cleanupExpired(ROUTE_CACHE_NAME),
    lruManager.enforceGlobalLimit(),
  ]);
  
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage({ success: true, results });
  }
}

// ==================== 后台同步 ====================

self.addEventListener('sync', (event) => {
  console.log('[SW] Sync event:', event.tag);
  
  if (event.tag === 'sync-queue') {
    event.waitUntil(processSyncQueue());
  } else if (event.tag === 'cleanup-caches') {
    event.waitUntil(cleanupAllCaches());
  }
});

/**
 * 后台同步队列处理
 */
async function processSyncQueue() {
  console.log('[SW] Processing sync queue...');
  
  try {
    // 从 IndexedDB 获取待同步的操作队列
    const pendingOperations = await getPendingOperations();
    
    if (pendingOperations.length === 0) {
      console.log('[SW] No pending operations');
      return;
    }
    
    const results = [];
    
    for (const operation of pendingOperations) {
      try {
        const result = await executeOperation(operation);
        results.push({ id: operation.id, success: true, result });
        // 成功后从队列移除
        await removePendingOperation(operation.id);
      } catch (error) {
        results.push({ id: operation.id, success: false, error: error.message });
        // 失败时增加重试计数
        await incrementRetryCount(operation.id);
      }
    }
    
    console.log('[SW] Sync queue processed:', results);
    
    // 通知所有客户端同步结果
    const clientsList = await self.clients.matchAll();
    clientsList.forEach(client => {
      client.postMessage({
        type: 'SYNC_COMPLETE',
        results: results,
      });
    });
    
  } catch (error) {
    console.error('[SW] Sync queue processing failed:', error);
    throw error; // 触发重试
  }
}

/**
 * 获取待同步的操作队列（使用 IndexedDB）
 */
async function getPendingOperations() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EvalShareDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      
      // 检查对象存储是否存在
      if (!db.objectStoreNames.contains('syncQueue')) {
        resolve([]);
        return;
      }
      
      const transaction = db.transaction(['syncQueue'], 'readonly');
      const store = transaction.objectStore('syncQueue');
      const getAll = store.getAll();
      
      getAll.onsuccess = () => resolve(getAll.result || []);
      getAll.onerror = () => reject(getAll.error);
    };
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('syncQueue')) {
        const store = db.createObjectStore('syncQueue', { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('retryCount', 'retryCount', { unique: false });
      }
    };
  });
}

/**
 * 执行具体操作
 */
async function executeOperation(operation) {
  const { type, url, method, body, headers } = operation;
  
  const fetchOptions = {
    method: method || 'POST',
    headers: headers || { 'Content-Type': 'application/json' },
  };
  
  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  
  const response = await fetch(url, fetchOptions);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

/**
 * 从队列移除操作
 */
async function removePendingOperation(id) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EvalShareDB', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['syncQueue'], 'readwrite');
      const store = transaction.objectStore('syncQueue');
      store.delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
    
    request.onerror = () => reject(request.error);
  });
}

/**
 * 增加重试计数
 */
async function incrementRetryCount(id) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EvalShareDB', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['syncQueue'], 'readwrite');
      const store = transaction.objectStore('syncQueue');
      
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const data = getReq.result;
        if (data) {
          data.retryCount = (data.retryCount || 0) + 1;
          data.lastRetry = Date.now();
          
          // 如果重试次数过多，移动到失败队列
          if (data.retryCount > 3) {
            data.status = 'failed';
          }
          
          store.put(data);
        }
        resolve();
      };
      getReq.onerror = () => reject(getReq.error);
    };
    
    request.onerror = () => reject(request.error);
  });
}

/**
 * 清理所有缓存
 */
async function cleanupAllCaches() {
  console.log('[SW] Running scheduled cache cleanup...');
  
  await Promise.all([
    lruManager.cleanupExpired(API_CACHE_NAME),
    lruManager.cleanupExpired(IMAGE_CACHE_NAME),
    lruManager.cleanupExpired(ROUTE_CACHE_NAME),
    lruManager.enforceLimits(CACHE_NAME),
    lruManager.enforceLimits(API_CACHE_NAME),
    lruManager.enforceLimits(IMAGE_CACHE_NAME),
    lruManager.enforceGlobalLimit(),
  ]);
  
  console.log('[SW] Scheduled cache cleanup complete');
}

// ==================== 推送通知 ====================

self.addEventListener('push', (event) => {
  console.log('[SW] Push received');
  
  let data = {};
  try {
    data = event.data.json();
  } catch (e) {
    data = { title: 'EvalShare', body: '你有新的消息' };
  }
  
  const options = {
    body: data.body || '你有新的消息',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/',
    },
    actions: [
      { action: 'open', title: '查看' },
      { action: 'dismiss', title: '关闭' },
    ],
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'EvalShare', options)
  );
});

/**
 * 通知点击处理
 */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        for (let client of windowClients) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// ==================== 定期后台任务 ====================

// 使用周期性后台同步（如果支持）
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'cache-cleanup') {
    event.waitUntil(cleanupAllCaches());
  }
});

console.log('[SW] Optimized Service Worker loaded - Version:', FULL_VERSION);
