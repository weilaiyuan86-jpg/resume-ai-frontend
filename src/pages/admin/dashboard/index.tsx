import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Users, FileText, CreditCard,
  Sparkles, TrendingUp, Eye, UserPlus, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { adminApi } from '@/lib/api';
import type { SystemMeta } from '@/lib/api';
import { useDashboardStore } from '@/stores/admin/dashboard';

interface DashboardPageProps {
  onNavigate: (tab: string) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { stats, loading, fetchStats, startAutoRefresh, stopAutoRefresh, lastUpdated } = useDashboardStore();
  const [systemMeta, setSystemMeta] = useState<SystemMeta | null>(null);
  const [loadingSystemMeta, setLoadingSystemMeta] = useState(false);

  // 初始加载
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // 启动自动刷新（30 秒）
  useEffect(() => {
    startAutoRefresh(30000); // 30 秒刷新一次

    return () => {
      stopAutoRefresh();
    };
  }, [startAutoRefresh, stopAutoRefresh]);

  // 监听刷新事件
  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'dashboard') return;
      fetchStats();
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [fetchStats]);

  useEffect(() => {
    let mounted = true;
    const loadSystemMeta = async () => {
      setLoadingSystemMeta(true);
      try {
        const data = await adminApi.getSystemMeta();
        if (mounted) {
          setSystemMeta(data);
        }
      } catch (error) {
        console.error('Load system meta error:', error);
      } finally {
        if (mounted) {
          setLoadingSystemMeta(false);
        }
      }
    };

    loadSystemMeta();

    return () => {
      mounted = false;
    };
  }, []);

  const statCards = [
    { 
      label: '总用户数', 
      value: stats?.totalUsers || 0, 
      change: '+12%',
      icon: Users,
      color: 'bg-blue-500',
      tab: 'users'
    },
    { 
      label: '简历总数', 
      value: stats?.totalResumes || 0, 
      change: '+5%',
      icon: FileText,
      color: 'bg-green-500',
      tab: 'content'
    },
    { 
      label: '检测次数', 
      value: stats?.totalChecks || 0, 
      change: '+8%',
      icon: Sparkles,
      color: 'bg-purple-500',
      tab: 'content'
    },
    { 
      label: '今日访问', 
      value: stats?.todayVisits || 0, 
      change: '+15%',
      icon: Eye,
      color: 'bg-orange-500',
      tab: ''
    },
    { 
      label: '今日新用户', 
      value: stats?.todayNewUsers || 0, 
      change: '+3%',
      icon: UserPlus,
      color: 'bg-pink-500',
      tab: 'users'
    },
    { 
      label: '转化率', 
      value: `${stats?.conversionRate || 0}%`, 
      change: '+1.2%',
      icon: TrendingUp,
      color: 'bg-teal-500',
      tab: ''
    },
  ];

  const quickActions = [
    { label: '管理用户', icon: Users, tab: 'users', color: 'text-blue-600' },
    { label: '管理内容', icon: FileText, tab: 'content', color: 'text-green-600' },
    { label: '支付设置', icon: CreditCard, tab: 'payments', color: 'text-purple-600' },
    { label: 'AI 配置', icon: Sparkles, tab: 'ai', color: 'text-orange-600' },
  ];

  return (
    <div className="space-y-6">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>最后更新：</span>
          <span className="font-medium">
            {lastUpdated ? lastUpdated.toLocaleTimeString('zh-CN') : '从未'}
          </span>
          {loading && (
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchStats}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          刷新数据
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          // 加载骨架屏
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-24" />
              </CardContent>
            </Card>
          ))
        ) : (
          statCards.map((stat, index) => (
            <Card 
              key={index} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => stat.tab && onNavigate(stat.tab)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">{stat.label}</p>
                    <div className="flex items-end gap-2 mt-2">
                      <p className="text-3xl font-bold text-gray-900">
                        {typeof stat.value === 'number' 
                          ? stat.value.toLocaleString() 
                          : stat.value
                        }
                      </p>
                      <Badge variant="outline" className="text-green-600 border-green-200">
                        {stat.change}
                      </Badge>
                    </div>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg text-white`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 快捷操作 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5" />
              快捷操作
            </CardTitle>
            <CardDescription>常用的管理操作入口</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => (
                <Button
                  key={action.tab}
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => onNavigate(action.tab)}
                >
                  <action.icon className={`h-6 w-6 ${action.color}`} />
                  <span className="text-sm">{action.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 最近活动 */}
        <Card>
          <CardHeader>
            <CardTitle>最近活动</CardTitle>
            <CardDescription>系统的最新动态</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recentActivity?.length ? (
              <div className="space-y-3">
                {stats.recentActivity.map((activity, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                暂无活动记录
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 系统状态 */}
      <Card>
        <CardHeader>
          <CardTitle>系统状态</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">系统版本</p>
              <p className="font-medium mt-1">
                {loadingSystemMeta && !systemMeta ? '加载中...' : systemMeta?.version || 'v2.0.0'}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">Node.js</p>
              <p className="font-medium mt-1">
                {systemMeta?.nodeVersion || 'v20.11.0'}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">数据库</p>
              <p className="font-medium mt-1">
                {systemMeta?.database || 'PostgreSQL 16'}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">最后更新</p>
              <p className="font-medium mt-1">
                {systemMeta
                  ? new Date(systemMeta.lastUpdated).toLocaleDateString()
                  : new Date().toLocaleDateString()}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">前端架构</p>
              <p className="font-medium mt-1">
                {systemMeta?.frontendStack || 'React + TypeScript + Vite'}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">后端架构</p>
              <p className="font-medium mt-1">
                {systemMeta?.backendStack || 'Node.js + Express + PostgreSQL'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
