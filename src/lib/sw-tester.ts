/**
 * Service Worker 测试工具
 * 提供完整的 SW 功能测试和调试
 */

// Service Worker 测试状态
interface SWTestResult {
  name: string;
  status: 'pass' | 'fail' | 'pending';
  message?: string;
  details?: unknown;
}

// 测试结果存储
const testResults: SWTestResult[] = [];

/**
 * Service Worker 测试类
 */
export class SWTester {
  private registration: ServiceWorkerRegistration | null = null;

  /**
   * 初始化测试
   */
  async init(): Promise<void> {
    console.group('🧪 Service Worker 测试初始化');
    
    // 检查支持性
    const isSupported = 'serviceWorker' in navigator;
    console.log('Service Worker 支持:', isSupported ? '✅' : '❌');
    
    if (!isSupported) {
      console.error('Service Worker 不支持，测试终止');
      console.groupEnd();
      return;
    }

    // 注册 SW
    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });
      console.log('Service Worker 注册:', '✅');
      console.log('Scope:', this.registration.scope);
      
      // 等待 SW 激活
      await this.waitForActivation();
      
      console.groupEnd();
    } catch (error) {
      console.error('Service Worker 注册失败:', error);
      console.groupEnd();
    }
  }

  /**
   * 等待 SW 激活
   */
  private async waitForActivation(): Promise<void> {
    return new Promise((resolve) => {
      if (navigator.serviceWorker.controller) {
        console.log('Service Worker 已激活:', '✅');
        resolve();
      } else {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          console.log('Service Worker 已激活:', '✅');
          resolve();
        });
        
        // 超时处理
        setTimeout(() => {
          console.warn('Service Worker 激活超时');
          resolve();
        }, 5000);
      }
    });
  }

  /**
   * 运行所有测试
   */
  async runAllTests(): Promise<SWTestResult[]> {
    console.group('🧪 运行所有测试');
    
    const tests = [
      this.testRegistration.bind(this),
      this.testCaches.bind(this),
      this.testOfflinePage.bind(this),
      this.testManifest.bind(this),
      this.testNetworkStatus.bind(this),
      this.testCacheAPI.bind(this),
    ];

    for (const test of tests) {
      try {
        await test();
      } catch (error) {
        console.error('测试失败:', error);
      }
    }

    console.groupEnd();
    this.printResults();
    return testResults;
  }

  /**
   * 测试 1: 注册测试
   */
  async testRegistration(): Promise<void> {
    const result: SWTestResult = {
      name: 'Service Worker 注册',
      status: 'pending',
    };

    try {
      if (this.registration) {
        result.status = 'pass';
        result.message = '注册成功';
        result.details = {
          scope: this.registration.scope,
          active: !!this.registration.active,
          installing: !!this.registration.installing,
          waiting: !!this.registration.waiting,
        };
      } else {
        result.status = 'fail';
        result.message = '注册失败';
      }
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 测试 2: 缓存测试
   */
  async testCaches(): Promise<void> {
    const result: SWTestResult = {
      name: '缓存系统',
      status: 'pending',
    };

    try {
      const cacheNames = await caches.keys();
      const expectedCaches = [
        'evalshare-static-v1.0.0',
        'evalshare-api-v1.0.0',
        'evalshare-images-v1.0.0',
        'evalshare-fonts-v1.0.0',
      ];

      const foundCaches = cacheNames.filter(name => 
        expectedCaches.includes(name)
      );

      if (foundCaches.length > 0) {
        result.status = 'pass';
        result.message = `找到 ${foundCaches.length}/${expectedCaches.length} 个缓存`;
        result.details = {
          found: foundCaches,
          expected: expectedCaches,
          total: cacheNames.length,
        };
      } else {
        result.status = 'pending';
        result.message = '缓存尚未创建（首次访问正常）';
        result.details = { expected: expectedCaches };
      }
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 测试 3: 离线页面测试
   */
  async testOfflinePage(): Promise<void> {
    const result: SWTestResult = {
      name: '离线页面',
      status: 'pending',
    };

    try {
      const response = await fetch('/offline.html');
      
      if (response.ok) {
        result.status = 'pass';
        result.message = '离线页面可访问';
        result.details = {
          status: response.status,
          url: '/offline.html',
        };
      } else {
        result.status = 'fail';
        result.message = '离线页面不可访问';
      }
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 测试 4: Manifest 测试
   */
  async testManifest(): Promise<void> {
    const result: SWTestResult = {
      name: 'PWA Manifest',
      status: 'pending',
    };

    try {
      const response = await fetch('/manifest.json');
      
      if (response.ok) {
        const manifest = await response.json();
        result.status = 'pass';
        result.message = 'Manifest 可访问';
        result.details = {
          name: manifest.name,
          short_name: manifest.short_name,
          start_url: manifest.start_url,
          icons: manifest.icons?.length || 0,
          shortcuts: manifest.shortcuts?.length || 0,
        };
      } else {
        result.status = 'fail';
        result.message = 'Manifest 不可访问';
      }
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 测试 5: 网络状态测试
   */
  async testNetworkStatus(): Promise<void> {
    const result: SWTestResult = {
      name: '网络状态',
      status: 'pending',
    };

    try {
      const online = navigator.onLine;
      const connection = (navigator as Navigator & {
        connection?: {
          effectiveType?: string;
          downlink?: number;
          rtt?: number;
        };
      }).connection;
      
      result.status = 'pass';
      result.message = online ? '在线' : '离线';
      result.details = {
        online,
        effectiveType: connection?.effectiveType,
        downlink: connection?.downlink,
        rtt: connection?.rtt,
      };
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 测试 6: 缓存 API 测试
   */
  async testCacheAPI(): Promise<void> {
    const result: SWTestResult = {
      name: '缓存 API',
      status: 'pending',
    };

    try {
      const testUrl = '/api/test';
      const testData = { test: 'data', timestamp: Date.now() };
      
      // 写入缓存
      const cache = await caches.open('test-cache');
      const response = new Response(JSON.stringify(testData), {
        headers: { 'Content-Type': 'application/json' },
      });
      await cache.put(testUrl, response);
      
      // 读取缓存
      const cachedResponse = await cache.match(testUrl);
      const cachedData = await cachedResponse?.json();
      
      if (JSON.stringify(cachedData) === JSON.stringify(testData)) {
        result.status = 'pass';
        result.message = '缓存 API 工作正常';
        result.details = {
          write: 'success',
          read: 'success',
          data: cachedData,
        };
        
        // 清理测试缓存
        await caches.delete('test-cache');
      } else {
        result.status = 'fail';
        result.message = '缓存数据不匹配';
      }
    } catch (error) {
      result.status = 'fail';
      result.message = error instanceof Error ? error.message : '未知错误';
    }

    testResults.push(result);
    this.printTestResult(result);
  }

  /**
   * 打印单个测试结果
   */
  private printTestResult(result: SWTestResult): void {
    const icon = result.status === 'pass' ? '✅' : 
                 result.status === 'fail' ? '❌' : '⏳';
    console.log(`${icon} ${result.name}: ${result.message}`);
    if (result.details) {
      console.log('   ', result.details);
    }
  }

  /**
   * 打印所有测试结果
   */
  private printResults(): void {
    const passed = testResults.filter(r => r.status === 'pass').length;
    const failed = testResults.filter(r => r.status === 'fail').length;
    const pending = testResults.filter(r => r.status === 'pending').length;
    
    console.group('📊 测试结果汇总');
    console.log(`总计：${testResults.length} 个测试`);
    console.log(`✅ 通过：${passed}`);
    console.log(`❌ 失败：${failed}`);
    console.log(`⏳ 待定：${pending}`);
    console.log(`📈 通过率：${((passed / testResults.length) * 100).toFixed(1)}%`);
    console.groupEnd();
  }

  /**
   * 清除所有缓存
   */
  async clearAllCaches(): Promise<void> {
    console.group('🗑️ 清除所有缓存');
    
    const cacheNames = await caches.keys();
    
    for (const name of cacheNames) {
      await caches.delete(name);
      console.log(`已删除缓存：${name}`);
    }
    
    console.log('所有缓存已清除');
    console.groupEnd();
  }

  /**
   * 注销 Service Worker
   */
  async unregister(): Promise<void> {
    console.group('🔕 注销 Service Worker');
    
    if (this.registration) {
      await this.registration.unregister();
      console.log('Service Worker 已注销');
    } else {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const registration of registrations) {
        await registration.unregister();
        console.log('Service Worker 已注销:', registration.scope);
      }
    }
    
    console.groupEnd();
  }

  /**
   * 强制更新 SW
   */
  async forceUpdate(): Promise<void> {
    console.group('🔄 强制更新 Service Worker');
    
    if (this.registration) {
      await this.registration.update();
      console.log('Service Worker 更新检查完成');
    } else {
      console.warn('Service Worker 未注册');
    }
    
    console.groupEnd();
  }

  /**
   * 模拟离线模式
   */
  simulateOffline(offline: boolean): void {
    console.log(`📡 模拟离线模式：${offline ? '开启' : '关闭'}`);
    // 注意：实际的离线模式需要在 DevTools Network 面板设置
    console.log('提示：请在 DevTools → Network → Offline 设置离线模式');
  }

  /**
   * 获取缓存统计
   */
  async getCacheStats(): Promise<Record<string, { count: number; urls: string[] }>> {
    const cacheNames = await caches.keys();
    const stats: Record<string, { count: number; urls: string[] }> = {};
    
    for (const name of cacheNames) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      stats[name] = {
        count: keys.length,
        urls: keys.map(k => k.url).slice(0, 5), // 只显示前 5 个
      };
    }
    
    return stats;
  }
}

/**
 * 创建全局测试实例
 */
const swTester = new SWTester();

// 导出到全局作用域方便测试
if (typeof window !== 'undefined') {
  const globalWindow = window as Window & {
    SWTester?: SWTester;
    testSW?: () => Promise<SWTestResult[]>;
    clearSWCaches?: () => Promise<void>;
    unregisterSW?: () => Promise<void>;
    updateSW?: () => Promise<void>;
  };

  globalWindow.SWTester = swTester;
  globalWindow.testSW = () => swTester.runAllTests();
  globalWindow.clearSWCaches = () => swTester.clearAllCaches();
  globalWindow.unregisterSW = () => swTester.unregister();
  globalWindow.updateSW = () => swTester.forceUpdate();
}

export default swTester;
