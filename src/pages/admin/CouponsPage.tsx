/**
 * 优惠券页面
 * Coupons Page
 */

import { useState, useEffect } from 'react';
import { Tag, Percent, DollarSign, Calendar, CheckCircle, XCircle, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { VariantProps } from 'class-variance-authority';
import { badgeVariants } from '@/components/ui/badge-variants';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Coupon {
  id: string;
  code: string;
  name: string;
  discountType: string;
  discountValue: number;
  trialDays: number;
  expiresAt: string;
  applicablePlans: string[];
  status: string;
  usedAt: string;
}

type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];

export default function CouponsPage() {
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [claimCode, setClaimCode] = useState('');
  const [showClaimDialog, setShowClaimDialog] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/coupons', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` },
      });

      const result = await response.json();

      if (result.success) {
        setCoupons(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
      toast.error('加载优惠券失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleClaim = async () => {
    if (!claimCode.trim()) {
      toast.error('请输入优惠券代码');
      return;
    }

    try {
      // 先验证
      const validateRes = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ code: claimCode }),
      });

      const validateResult = await validateRes.json();

      if (!validateResult.data.available) {
        toast.error(validateResult.data.reason);
        return;
      }

      // 领取
      const claimRes = await fetch('/api/coupons/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ code: claimCode }),
      });

      const claimResult = await claimRes.json();

      if (claimResult.success) {
        toast.success('优惠券领取成功');
        setClaimCode('');
        setShowClaimDialog(false);
        fetchCoupons();
      } else {
        toast.error(claimResult.error?.message || '领取失败');
      }
    } catch {
      toast.error('领取优惠券失败');
    }
  };

  const getDiscountBadge = (coupon: Coupon) => {
    if (coupon.discountType === 'percentage') {
      return (
        <Badge className="bg-green-600">
          <Percent className="w-3 h-3 mr-1" />
          {coupon.discountValue}% OFF
        </Badge>
      );
    } else if (coupon.discountType === 'fixed') {
      return (
        <Badge className="bg-blue-600">
          <DollarSign className="w-3 h-3 mr-1" />
          ${coupon.discountValue} OFF
        </Badge>
      );
    } else if (coupon.discountType === 'trial') {
      return (
        <Badge className="bg-purple-600">
          <Calendar className="w-3 h-3 mr-1" />
          {coupon.trialDays} 天试用
        </Badge>
      );
    }

    return null;
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: BadgeVariant; label: string }> = {
      available: { variant: 'default', label: '可用' },
      used: { variant: 'secondary', label: '已使用' },
      expired: { variant: 'destructive', label: '已过期' },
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">我的优惠券</h2>
          <p className="text-muted-foreground">管理和使用您的优惠券</p>
        </div>
        <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
          <DialogTrigger asChild>
            <Button>
              <Gift className="w-4 h-4 mr-2" />
              领取优惠券
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>领取优惠券</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  优惠券代码
                </label>
                <Input
                  value={claimCode}
                  onChange={(e) => setClaimCode(e.target.value)}
                  placeholder="输入优惠券代码"
                />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={handleClaim}>
                  立即领取
                </Button>
                <Button variant="outline" onClick={() => setShowClaimDialog(false)}>
                  取消
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 可用优惠券 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {coupons.filter(c => c.status === 'available').map((coupon) => (
          <Card key={coupon.id} className="border-green-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-green-600" />
                  <CardTitle className="text-lg">{coupon.name}</CardTitle>
                </div>
                {getStatusBadge(coupon.status)}
              </div>
              <CardDescription className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded">{coupon.code}</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                {getDiscountBadge(coupon)}
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                适用于：{coupon.applicablePlans?.join(', ') || '所有套餐'}
              </p>
              <p className="text-xs text-muted-foreground">
                有效期至：{new Date(coupon.expiresAt).toLocaleDateString('zh-CN')}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 已使用/过期优惠券 */}
      {coupons.filter(c => c.status !== 'available').length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>历史记录</CardTitle>
            <CardDescription>已使用或过期的优惠券</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {coupons.filter(c => c.status !== 'available').map((coupon) => (
                <div
                  key={coupon.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{coupon.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {coupon.code}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {getDiscountBadge(coupon)}
                    {getStatusBadge(coupon.status)}
                    {coupon.usedAt && (
                      <div className="text-xs text-muted-foreground">
                        使用于 {new Date(coupon.usedAt).toLocaleDateString('zh-CN')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 优惠券统计 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">可用优惠券</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {coupons.filter(c => c.status === 'available').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已使用</CardTitle>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {coupons.filter(c => c.status === 'used').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已过期</CardTitle>
            <XCircle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {coupons.filter(c => c.status === 'expired').length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
