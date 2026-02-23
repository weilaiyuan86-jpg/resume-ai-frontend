/**
 * Service Worker 注册和管理
 * 提供 PWA 支持、离线缓存、性能优化
 * 
 * 功能：
 * 1. 静态资源缓存（Cache First）
 * 2. API 请求缓存（Network First with fallback）
 * 3. 图片缓存（Cache First with expiration）
 * 4. 离线页面支持
 * 5. 后台同步
 * 6. 推送通知
 */

// Service Worker 配置
const SW_CONFIG = {
  scope: '/',
  updateInterval: 60 * 60 * 1000, // 每小时检查一次更新
  cacheMaxAge: 7 * 24 * 60 * 60 * 1000, // 缓存有效期 7 天
};

// 检查是否支持 Service Worker
export const isServiceWorkerSupported = (): boolean => {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
};

// 检查是否支持后台同步
export const isBackgroundSyncSupported = (): boolean => {
  return typeof ServiceWorkerRegistration !== 'undefined' && 'sync' in ServiceWorkerRegistration.prototype;
};

// 检查是否支持推送通知
export const isPushSupported = (): boolean => {
  return typeof window !== 'undefined' && 'PushManager' in window;
};

// 检查是否支持缓存 API
export const isCacheSupported = (): boolean => {
  return typeof caches !== 'undefined';
};

/**
 * 注册 Service Worker
 * 
 * @returns Promise<ServiceWorkerRegistration | null>
 */
export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!isServiceWorkerSupported()) {
    console.log('[SW] Service Worker not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: SW_CONFIG.scope,
    });

    console.log('[SW] Service Worker registered:', registration.scope);

    // 监听 Service Worker 状态变化
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;

      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // 发现新版本，提示用户更新
            console.log('[SW] New version available');
            showUpdateNotification(newWorker);
          }
        });
      }
    });

    // 定期检查更新
    if (typeof setInterval !== 'undefined') {
      setInterval(() => {
        registration.update();
      }, SW_CONFIG.updateInterval);
    }

    // 监听控制器变化
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('[SW] Controller changed, page will reload on next navigation');
    });

    return registration;
  } catch (error) {
    console.error('[SW] Service Worker registration failed:', error);
    return null;
  }
};

/**
 * 注销 Service Worker
 */
export const unregisterServiceWorker = async (): Promise<boolean> => {
  if (!isServiceWorkerSupported()) return false;

  try {
    const registration = await navigator.serviceWorker.ready;
    const result = await registration.unregister();
    console.log('[SW] Service Worker unregistered:', result);
    return result;
  } catch (error) {
    console.error('[SW] Service Worker unregistration failed:', error);
    return false;
  }
};

/**
 * 显示更新通知
 */
const showUpdateNotification = (worker: ServiceWorker) => {
  // 触发自定义事件，让 UI 层处理
  const event = new CustomEvent('sw-update-available', {
    detail: { worker },
  });
  window.dispatchEvent(event);
};

/**
 * 跳过等待，立即激活新版本
 */
export const skipWaiting = async (): Promise<void> => {
  if (!isServiceWorkerSupported()) return;

  const registration = await navigator.serviceWorker.ready;
  
  if (registration.waiting) {
    registration.waiting.postMessage('skipWaiting');
  }
};

/**
 * 请求后台同步
 */
export const requestBackgroundSync = async (tag: string): Promise<boolean> => {
  if (!isServiceWorkerSupported() || !isBackgroundSyncSupported()) {
    return false;
  }

  try {
    const registration = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
      sync?: { register: (tag: string) => Promise<void> | void };
    };
    if (!registration.sync) {
      return false;
    }
    const result = registration.sync.register(tag);
    if (result instanceof Promise) {
      await result;
    }
    console.log('[SW] Background sync registered:', tag);
    return true;
  } catch (error) {
    console.error('[SW] Background sync registration failed:', error);
    return false;
  }
};

/**
 * 请求推送通知权限
 */
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!isPushSupported()) {
    throw new Error('Push notifications not supported');
  }

  const permission = await Notification.requestPermission();
  console.log('[SW] Notification permission:', permission);
  return permission;
};

/**
 * 订阅推送通知
 */
export const subscribeToPush = async (
  publicVapidKey: string
): Promise<PushSubscription | null> => {
  if (!isPushSupported()) {
    return null;
  }

  try {
    const permission = await requestNotificationPermission();
    if (permission !== 'granted') {
      return null;
    }

    const registration = await navigator.serviceWorker.ready;

    const existingSubscription = await registration.pushManager.getSubscription();
    if (existingSubscription) {
      return existingSubscription;
    }

    const serverKey = urlBase64ToUint8Array(publicVapidKey);
    const applicationServerKey = serverKey.buffer as ArrayBuffer;

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });

    console.log('[SW] Push subscription created');
    return subscription;
  } catch (error) {
    console.error('[SW] Push subscription failed:', error);
    return null;
  }
};

/**
 * 取消推送订阅
 */
export const unsubscribeFromPush = async (): Promise<boolean> => {
  if (!isPushSupported()) return false;

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      await subscription.unsubscribe();
      console.log('[SW] Push subscription cancelled');
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('[SW] Push unsubscription failed:', error);
    return false;
  }
};

/**
 * 检查当前网络状态
 */
export const getNetworkStatus = (): {
  online: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
} => {
  const connection =
    (navigator as Navigator & {
      connection?: {
        effectiveType?: string;
        downlink?: number;
        rtt?: number;
      };
      mozConnection?: {
        effectiveType?: string;
        downlink?: number;
        rtt?: number;
      };
      webkitConnection?: {
        effectiveType?: string;
        downlink?: number;
        rtt?: number;
      };
    }).connection ||
    (navigator as Navigator & { mozConnection?: { effectiveType?: string; downlink?: number; rtt?: number } })
      .mozConnection ||
    (navigator as Navigator & { webkitConnection?: { effectiveType?: string; downlink?: number; rtt?: number } })
      .webkitConnection;

  return {
    online: navigator.onLine,
    effectiveType: connection?.effectiveType,
    downlink: connection?.downlink,
    rtt: connection?.rtt,
  };
};

/**
 * 监听网络状态变化
 */
export const listenToNetworkChanges = (
  onOnline: () => void,
  onOffline: () => void
): (() => void) => {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  // 返回清理函数
  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
};

/**
 * 将 base64 URL 安全字符串转换为 Uint8Array
 */
const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
};

/**
 * 缓存 API 响应
 */
export const cacheApiResponse = async (
  url: string,
  data: unknown,
  cacheName: string = 'api-cache'
): Promise<void> => {
  if (!isServiceWorkerSupported()) return;

  try {
    const cache = await caches.open(cacheName);
    const response = new Response(JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json',
        'Date': new Date().toUTCString(),
      },
    });
    await cache.put(url, response);
  } catch (error) {
    console.error('[SW] Cache API response failed:', error);
  }
};

/**
 * 从缓存获取 API 响应
 */
export const getCachedApiResponse = async <T>(
  url: string,
  cacheName: string = 'api-cache'
): Promise<T | null> => {
  if (!isServiceWorkerSupported()) return null;

  try {
    const cache = await caches.open(cacheName);
    const response = await cache.match(url);
    
    if (response) {
      const data = await response.json();
      return data as T;
    }
    
    return null;
  } catch (error) {
    console.error('[SW] Get cached API response failed:', error);
    return null;
  }
};

export default {
  registerServiceWorker,
  unregisterServiceWorker,
  skipWaiting,
  requestBackgroundSync,
  requestNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
  getNetworkStatus,
  listenToNetworkChanges,
  cacheApiResponse,
  getCachedApiResponse,
  isServiceWorkerSupported,
  isBackgroundSyncSupported,
  isPushSupported,
};
