/**
 * Service Worker 测试页面组件
 * 提供可视化的 SW 测试界面
 */

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  RefreshCw, 
  Trash2, 
  Power,
  Wifi,
  WifiOff,
  Download,
  FileCheck
} from 'lucide-react';
import { toast } from 'sonner';
import swTester from '@/lib/sw-tester';

interface TestResult {
  name: string;
  status: 'pass' | 'fail' | 'pending';
  message: string;
  details?: unknown;
}

export function SWTestPage() {
  const [isSupported, setIsSupported] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [cacheStats, setCacheStats] = useState<Record<string, { count: number; urls: string[] }>>({});
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 初始化
  useEffect(() => {
    const init = async () => {
      const supported = 'serviceWorker' in navigator;
      setIsSupported(supported);

      if (!supported) {
        toast.error('Service Worker 不支持');
        return;
      }

      // 注册 SW
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        setRegistration(reg);
        console.log('[SW Test] Registered:', reg.scope);
      } catch (error) {
        console.error('[SW Test] Registration failed:', error);
        toast.error('Service Worker 注册失败');
      }

      // 监听网络状态
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    };

    init();
  }, []);

  // 运行测试
  const runTests = useCallback(async () => {
    setIsRunning(true);
    setTestResults([]);

    try {
      const results = await swTester.runAllTests();
      setTestResults(results as TestResult[]);
      
      const passed = results.filter(r => r.status === 'pass').length;
      const total = results.length;
      
      toast.success(`测试完成：${passed}/${total} 通过`);
      
      // 获取缓存统计
      const stats = await swTester.getCacheStats();
      setCacheStats(stats);
    } catch (error) {
      console.error('[SW Test] Error:', error);
      toast.error('测试执行失败');
    } finally {
      setIsRunning(false);
    }
  }, []);

  // 清除缓存
  const clearCaches = useCallback(async () => {
    try {
      await swTester.clearAllCaches();
      setCacheStats({});
      toast.success('缓存已清除');
    } catch {
      toast.error('清除缓存失败');
    }
  }, []);

  // 注销 SW
  const unregisterSW = useCallback(async () => {
    try {
      await swTester.unregister();
      setRegistration(null);
      toast.success('Service Worker 已注销');
    } catch {
      toast.error('注销失败');
    }
  }, []);

  // 强制更新
  const forceUpdate = useCallback(async () => {
    try {
      await swTester.forceUpdate();
      toast.success('更新检查完成');
    } catch {
      toast.error('更新失败');
    }
  }, []);

  // 计算通过率
  const passRate = testResults.length > 0
    ? (testResults.filter(r => r.status === 'pass').length / testResults.length) * 100
    : 0;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Service Worker 测试</h1>
            <p className="text-muted-foreground mt-1">
              测试 PWA 功能、缓存策略和离线支持
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isOnline ? 'default' : 'destructive'}>
              {isOnline ? (
                <>
                  <Wifi className="w-3 h-3 mr-1" />
                  在线
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 mr-1" />
                  离线
                </>
              )}
            </Badge>
            <Badge variant={registration ? 'default' : 'secondary'}>
              {registration ? 'SW 已注册' : 'SW 未注册'}
            </Badge>
          </div>
        </div>

        {/* 支持性检查 */}
        {!isSupported && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <XCircle className="w-5 h-5" />
                Service Worker 不支持
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                您的浏览器不支持 Service Worker。请使用 Chrome、Firefox、Edge 或 Safari 11.3+。
              </p>
            </CardContent>
          </Card>
        )}

        {/* 操作按钮 */}
        <Card>
          <CardHeader>
            <CardTitle>操作</CardTitle>
            <CardDescription>控制 Service Worker 和缓存</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={runTests}
                disabled={isRunning || !isSupported}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRunning ? 'animate-spin' : ''}`} />
                {isRunning ? '测试中...' : '运行所有测试'}
              </Button>

              <Button
                variant="outline"
                onClick={clearCaches}
                disabled={!registration}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                清除缓存
              </Button>

              <Button
                variant="outline"
                onClick={forceUpdate}
                disabled={!registration}
              >
                <Download className="w-4 h-4 mr-2" />
                检查更新
              </Button>

              <Button
                variant="outline"
                onClick={unregisterSW}
                disabled={!registration}
              >
                <Power className="w-4 h-4 mr-2" />
                注销 SW
              </Button>

              <Button
                variant="outline"
                onClick={() => window.open('/offline.html', '_blank')}
              >
                <FileCheck className="w-4 h-4 mr-2" />
                打开离线页面
              </Button>
            </div>

            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                💡 提示：在 DevTools → Network 面板中勾选 "Offline" 来测试离线模式
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 测试结果 */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>测试结果</CardTitle>
                  <CardDescription>
                    {testResults.filter(r => r.status === 'pass').length}/{testResults.length} 通过
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{passRate.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">通过率</div>
                </div>
              </div>
              <Progress value={passRate} className="mt-2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {result.status === 'pass' ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : result.status === 'fail' ? (
                        <XCircle className="w-5 h-5 text-red-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                      )}
                      <div>
                        <div className="font-medium">{result.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {result.message}
                        </div>
                      </div>
                    </div>
                    {typeof result.details === 'string' && result.details && (
                      <Badge variant="secondary" className="text-xs">
                        详情
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 缓存统计 */}
        {Object.keys(cacheStats).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>缓存统计</CardTitle>
              <CardDescription>当前缓存的资源</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(cacheStats).map(([name, data]) => (
                  <div key={name} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <code className="text-sm font-medium">{name}</code>
                      <Badge>{data.count} 个资源</Badge>
                    </div>
                    {data.urls && data.urls.length > 0 && (
                      <div className="text-xs text-muted-foreground space-y-1">
                        {data.urls.map((url: string, i: number) => (
                          <div key={i} className="truncate">{url}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 快速测试指南 */}
        <Card>
          <CardHeader>
            <CardTitle>📖 测试指南</CardTitle>
            <CardDescription>如何测试 Service Worker 功能</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">1️⃣ 首次加载测试</h4>
                <p className="text-muted-foreground">
                  点击 "运行所有测试"，检查 Service Worker 是否正常注册，缓存是否创建。
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-2">2️⃣ 重复访问测试</h4>
                <p className="text-muted-foreground">
                  刷新页面，查看 Network 面板，确认资源从缓存加载（显示 "memory cache" 或 "disk cache"）。
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-2">3️⃣ 离线测试</h4>
                <p className="text-muted-foreground">
                  在 DevTools → Network 面板中勾选 "Offline"，然后刷新页面，应该显示离线页面。
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-2">4️⃣ 缓存更新测试</h4>
                <p className="text-muted-foreground">
                  点击 "清除缓存"，然后刷新页面，确认资源重新从网络加载。
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-2">5️⃣ PWA 安装测试</h4>
                <p className="text-muted-foreground">
                  如果浏览器支持，地址栏会出现安装图标（⊕），点击可安装应用。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 控制台访问 */}
        <Card>
          <CardHeader>
            <CardTitle>🖥️ 控制台命令</CardTitle>
            <CardDescription>在浏览器控制台快速执行</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 font-mono text-sm bg-muted p-4 rounded-lg">
              <div>
                <code className="text-primary">testSW()</code>
                <p className="text-muted-foreground text-xs mt-1">- 运行所有测试</p>
              </div>
              <div>
                <code className="text-primary">clearSWCaches()</code>
                <p className="text-muted-foreground text-xs mt-1">- 清除所有缓存</p>
              </div>
              <div>
                <code className="text-primary">unregisterSW()</code>
                <p className="text-muted-foreground text-xs mt-1">- 注销 Service Worker</p>
              </div>
              <div>
                <code className="text-primary">updateSW()</code>
                <p className="text-muted-foreground text-xs mt-1">- 强制更新 SW</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SWTestPage;
