/**
 * 第三方支付组件
 * Third-party Payment Component
 * 支持 Sellix.io 和 Sell.app
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

interface ThirdPartyPaymentProps {
  planCode: string;
  planName: string;
  price: number;
  currency: string;
  onSuccess?: (orderId: string) => void;
  onCancel?: () => void;
}

export function ThirdPartyPayment({ 
  planCode, 
  planName, 
  price, 
  currency,
  onSuccess,
  onCancel 
}: ThirdPartyPaymentProps) {
  const [loading, setLoading] = useState<'sellix' | 'sell' | null>(null);

  const handleSellixPayment = async () => {
    setLoading('sellix');
    try {
      const response = await fetch('/api/payments/sellix/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          planCode,
          returnUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/failed`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        const orderId = result.data?.orderId as string | undefined;
        if (orderId && onSuccess) {
          onSuccess(orderId);
        }
        window.location.href = result.data.checkoutUrl;
      } else {
        toast.error(result.error?.message || '创建订单失败');
      }
    } catch (error) {
      console.error('Sellix payment error:', error);
      toast.error('创建订单失败');
    } finally {
      setLoading(null);
    }
  };

  const handleSellPayment = async () => {
    setLoading('sell');
    try {
      // 这里需要配置 Sell.app 的产品 ID
      const productId = 12345; // 替换为实际产品 ID

      const response = await fetch('/api/payments/sell/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          productId,
          planCode,
        }),
      });

      const result = await response.json();

      if (result.success) {
        const orderId = result.data?.orderId as string | undefined;
        if (orderId && onSuccess) {
          onSuccess(orderId);
        }
        window.location.href = result.data.checkoutUrl;
      } else {
        toast.error(result.error?.message || '创建订单失败');
      }
    } catch (error) {
      console.error('Sell payment error:', error);
      toast.error('创建订单失败');
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          其他支付方式
        </CardTitle>
        <CardDescription>
          支持 Sellix.io 和 Sell.app 安全支付
          {planName && (
            <span className="ml-1">
              当前选择：{planName}（{price} {currency}）
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Sellix.io */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                <span className="text-xs font-bold text-blue-600">Sx</span>
              </div>
              <div>
                <div className="font-medium">Sellix.io</div>
                <div className="text-xs text-muted-foreground">支持支付宝、微信、信用卡</div>
              </div>
            </div>
            <Badge variant="default">推荐</Badge>
          </div>
          <Button
            className="w-full"
            onClick={handleSellixPayment}
            disabled={loading !== null}
          >
            {loading === 'sellix' ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
                创建订单...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                使用 Sellix 支付
                <ExternalLink className="w-4 h-4" />
              </span>
            )}
          </Button>
        </div>

        {/* Sell.app */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                <span className="text-xs font-bold text-green-600">S</span>
              </div>
              <div>
                <div className="font-medium">Sell.app</div>
                <div className="text-xs text-muted-foreground">支持加密货币、PayPal</div>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleSellPayment}
            disabled={loading !== null}
          >
            {loading === 'sell' ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
                创建订单...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                使用 Sell.app 支付
                <ExternalLink className="w-4 h-4" />
              </span>
            )}
          </Button>
        </div>

        {/* 支付说明 */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span>安全加密，保护您的支付信息</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span>支持多种支付方式</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span>即时到账，自动开通会员</span>
          </div>
        </div>

        {/* 取消按钮 */}
        {onCancel && (
          <Button
            variant="ghost"
            className="w-full mt-4"
            onClick={onCancel}
            disabled={loading !== null}
          >
            返回
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default ThirdPartyPayment;
