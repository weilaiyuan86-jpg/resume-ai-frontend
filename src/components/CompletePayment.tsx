/**
 * 完整支付组件
 * Complete Payment Component
 * 支持 Stripe, Sellix.io, Sell.app, PayPal, 礼品卡
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ExternalLink, CreditCard, Gift } from 'lucide-react';
import { toast } from 'sonner';

interface CompletePaymentProps {
  planCode: string;
  planName: string;
  price: number;
  currency: string;
  onSuccess?: (orderId: string) => void;
  onCancel?: () => void;
}

export function CompletePayment({ 
  planCode, 
  planName, 
  price, 
  currency,
  onSuccess,
  onCancel 
}: CompletePaymentProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [giftCardCode, setGiftCardCode] = useState('');
  const [showGiftCardInput, setShowGiftCardInput] = useState(false);

  const displayPlanName = planName;

  // Sellix.io 支付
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
          planName: displayPlanName,
          returnUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/failed`,
        }),
      });

      const result = await response.json();

      if (result.success) {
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

  // Sell.app 支付
  const handleSellPayment = async () => {
    setLoading('sell');
    try {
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

  // PayPal 支付
  const handlePayPalPayment = async () => {
    setLoading('paypal');
    try {
      const response = await fetch('/api/payments/paypal/create', {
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
        window.location.href = result.data.approveUrl;
      } else {
        toast.error(result.error?.message || '创建订单失败');
      }
    } catch (error) {
      console.error('PayPal payment error:', error);
      toast.error('创建订单失败');
    } finally {
      setLoading(null);
    }
  };

  // 礼品卡支付
  const handleGiftCardPayment = async () => {
    if (!giftCardCode.trim()) {
      toast.error('请输入礼品卡代码');
      return;
    }

    setLoading('gift-card-verify');
    try {
      // 验证礼品卡
      const verifyResponse = await fetch('/api/payments/gift-card/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: giftCardCode }),
      });

      const verifyResult = await verifyResponse.json();

      if (!verifyResult.success || !verifyResult.data.valid) {
        toast.error(verifyResult.data?.message || '礼品卡无效');
        return;
      }

      // 检查金额是否足够
      if (verifyResult.data.amount < price) {
        toast.error(`礼品卡余额不足，需要 ${price} ${currency}，礼品卡余额 ${verifyResult.data.amount} ${currency}`);
        return;
      }

      // 创建订单
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          planCode,
          paymentMethod: 'gift_card',
        }),
      });

      const orderResult = await orderResponse.json();

      if (!orderResult.success) {
        toast.error('创建订单失败');
        return;
      }

      // 使用礼品卡
      const useResponse = await fetch('/api/payments/gift-card/use', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          code: giftCardCode,
          orderId: orderResult.data.id,
        }),
      });

      const useResult = await useResponse.json();

      if (useResult.success) {
        toast.success('礼品卡支付成功');
        onSuccess?.(orderResult.data.id);
      } else {
        toast.error(useResult.error?.message || '支付失败');
      }
    } catch (error) {
      console.error('Gift card payment error:', error);
      toast.error('支付失败');
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          选择支付方式
        </CardTitle>
        <CardDescription>
          支持多种安全支付方式
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 第三方支付 */}
        <div className="space-y-3">
          <div className="text-sm font-medium">第三方支付</div>
          
          {/* Sellix.io */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                  <span className="text-xs font-bold text-blue-600">Sx</span>
                </div>
                <div>
                  <div className="font-medium">Sellix.io</div>
                  <div className="text-xs text-muted-foreground">支付宝、微信、信用卡、PayPal</div>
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

          {/* PayPal */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                  <span className="text-xs font-bold text-blue-800">PP</span>
                </div>
                <div>
                  <div className="font-medium">PayPal</div>
                  <div className="text-xs text-muted-foreground">支持 PayPal 账户支付</div>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={handlePayPalPayment}
              disabled={loading !== null}
            >
              {loading === 'paypal' ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
                  创建订单...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  使用 PayPal 支付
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
                  <div className="text-xs text-muted-foreground">加密货币、PayPal</div>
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
        </div>

        {/* 礼品卡支付 */}
        <div className="space-y-3">
          <div className="text-sm font-medium">礼品卡支付</div>
          
          <div className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
                <Gift className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <div className="font-medium">礼品卡 / 优惠码</div>
                <div className="text-xs text-muted-foreground">支持 Amazon、Apple 等礼品卡</div>
              </div>
            </div>
            
            {showGiftCardInput ? (
              <div className="space-y-2">
                <Input
                  placeholder="输入礼品卡代码"
                  value={giftCardCode}
                  onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                  disabled={loading !== null}
                />
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={handleGiftCardPayment}
                    disabled={loading === 'gift-card-verify' || loading === 'gift-card-use'}
                  >
                    {loading === 'gift-card-verify' || loading === 'gift-card-use' ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></span>
                        验证中...
                      </span>
                    ) : (
                      '使用礼品卡'
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowGiftCardInput(false);
                      setGiftCardCode('');
                    }}
                  >
                    取消
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowGiftCardInput(true)}
              >
                <Gift className="w-4 h-4 mr-2" />
                使用礼品卡支付
              </Button>
            )}
          </div>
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

export default CompletePayment;
