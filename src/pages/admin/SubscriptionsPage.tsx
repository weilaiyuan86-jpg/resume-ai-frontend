/**
 * 订阅管理页面
 * Subscription Management Page
 */

import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { VariantProps } from 'class-variance-authority';
import { badgeVariants } from '@/components/ui/badge-variants';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Subscription {
  id: string;
  planCode: string;
  planName: string;
  status: string;
  billingCycle: string;
  currentPeriodEnd: string;
  trialEnd: string;
  canceledAt: string;
}

type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];

export default function SubscriptionsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const [allSubsRes, activeRes] = await Promise.all([
        fetch('/api/subscriptions', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` },
        }),
        fetch('/api/subscriptions/active', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` },
        }),
      ]);

      const allSubs = await allSubsRes.json();
      const active = await activeRes.json();

      if (allSubs.success) {
        setSubscriptions(allSubs.data);
      }

      if (active.success && active.data) {
        setActiveSubscription(active.data);
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
      toast.error('加载订阅信息失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm('确定要取消订阅吗？')) return;

    try {
      const response = await fetch(`/api/subscriptions/${id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          reason: '用户主动取消',
          cancelAtPeriodEnd: true,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('订阅已取消，有效期至周期结束');
        fetchSubscriptions();
      } else {
        toast.error(result.error?.message || '取消失败');
      }
    } catch {
      toast.error('取消订阅失败');
    }
  };

  const handleReactivate = async (id: string) => {
    try {
      const response = await fetch(`/api/subscriptions/${id}/reactivate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        toast.success('订阅已恢复');
        fetchSubscriptions();
      } else {
        toast.error(result.error?.message || '恢复失败');
      }
    } catch {
      toast.error('恢复订阅失败');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: BadgeVariant; label: string }> = {
      active: { variant: 'default', label: '活跃' },
      trialing: { variant: 'secondary', label: '试用中' },
      canceled: { variant: 'destructive', label: '已取消' },
      past_due: { variant: 'destructive', label: '逾期' },
    };

    const config = statusMap[status] || { variant: 'outline', label: status };

    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">我的订阅</h2>
          <p className="text-muted-foreground">管理您的订阅和付费计划</p>
        </div>
        <Button onClick={() => navigate('/pricing')}>
          升级套餐
        </Button>
      </div>

      {/* 当前活跃订阅 */}
      {activeSubscription && (
        <Card className="border-green-200 bg-green-50/60">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <CardTitle>当前订阅</CardTitle>
              </div>
              {getStatusBadge(activeSubscription.status)}
            </div>
            <CardDescription>
              套餐：{activeSubscription.planName} ({activeSubscription.billingCycle === 'yearly' ? '年付' : '月付'})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <div className="text-sm text-muted-foreground">周期结束</div>
                <div className="font-medium">
                  {new Date(activeSubscription.currentPeriodEnd).toLocaleDateString('zh-CN')}
                </div>
              </div>
              {activeSubscription.trialEnd && (
                <div>
                  <div className="text-sm text-muted-foreground">试用结束</div>
                  <div className="font-medium">
                    {new Date(activeSubscription.trialEnd).toLocaleDateString('zh-CN')}
                  </div>
                </div>
              )}
              {activeSubscription.canceledAt && (
                <div>
                  <div className="text-sm text-muted-foreground">取消时间</div>
                  <div className="font-medium">
                    {new Date(activeSubscription.canceledAt).toLocaleDateString('zh-CN')}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              {activeSubscription.canceledAt && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReactivate(activeSubscription.id)}
                >
                  <RefreshCw className="w-3 h-3 mr-2" />
                  恢复订阅
                </Button>
              )}
              {!activeSubscription.canceledAt && activeSubscription.status !== 'canceled' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCancel(activeSubscription.id)}
                >
                  <XCircle className="w-3 h-3 mr-2" />
                  取消订阅
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 订阅历史 */}
      <Card>
        <CardHeader>
          <CardTitle>订阅历史</CardTitle>
          <CardDescription>查看您的所有订阅记录</CardDescription>
        </CardHeader>
        <CardContent>
          {subscriptions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无订阅记录
            </div>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <CreditCard className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{sub.planName}</div>
                      <div className="text-sm text-muted-foreground">
                        {sub.billingCycle === 'yearly' ? '年付' : '月付'} · 
                        结束于 {new Date(sub.currentPeriodEnd).toLocaleDateString('zh-CN')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(sub.status)}
                    {sub.canceledAt && sub.status === 'canceled' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReactivate(sub.id)}
                      >
                        恢复
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 订阅统计 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总订阅数</CardTitle>
            <CreditCard className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subscriptions.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃订阅</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {subscriptions.filter(s => s.status === 'active' || s.status === 'trialing').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已取消</CardTitle>
            <XCircle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {subscriptions.filter(s => s.status === 'canceled').length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
