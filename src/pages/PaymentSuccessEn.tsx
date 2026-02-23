import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useEntitlements } from '@/hooks/useEntitlements';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface OrderInfo {
  id: string;
  orderNo: string;
  planName: string;
  amount: number;
  currency: string;
  paymentStatus: string;
}

export default function PaymentSuccessEn() {
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const sessionId = searchParams.get('order_id');
  const { refresh } = useEntitlements();

  useEffect(() => {
    if (!sessionId) {
      setIsLoading(false);
      setError('Invalid session ID');
      return;
    }

    const checkPaymentStatus = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
        
        const res = await fetch(`${API_BASE_URL}/payments/check-session?session_id=${sessionId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error?.message || '检查支付状态失败');
        }

        if (data.data.status === 'paid') {
          setOrder(data.data.order);
          // 刷新用户权益（确保前端显示已升级的会员等级）
          refresh();
        } else {
          setError('Payment not completed');
        }
      } catch (err) {
        console.error('Check payment status error:', err);
        const message =
          err instanceof Error ? err.message : 'Failed to verify payment';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    checkPaymentStatus();
  }, [sessionId, refresh]);

  const formatCurrency = (amount: number, currency: string) => {
    const symbols: Record<string, string> = {
      CNY: '¥',
      USD: '$',
      TWD: 'NT$',
      HKD: 'HK$',
    };
    return `${symbols[currency] || currency}${amount.toFixed(2)}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationEn />
        <main className="pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-brand-orange mx-auto mb-4" />
            <p className="text-slate-600">Confirming payment...</p>
          </div>
        </main>
        <FooterEn />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationEn />
        <main className="pt-24 pb-16">
          <div className="max-w-md mx-auto px-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-red-600 text-2xl">!</span>
                </div>
                <h1 className="text-2xl font-bold mb-2">Payment Verification Failed</h1>
                <p className="text-muted-foreground mb-6">{error}</p>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/en/pricing">
                    Back to Pricing
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <FooterEn />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Payment Successful</h1>
              <p className="text-muted-foreground mb-6">
                Thank you for your purchase! Your order has been confirmed.
              </p>

              {order && (
                <div className="bg-muted rounded-lg p-4 mb-6 text-left space-y-2">
                  <p className="text-sm">
                    <span className="text-slate-500">Order No:</span>
                    <span className="font-mono ml-2">{order.orderNo || order.id}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-slate-500">Plan:</span>
                    <span className="ml-2">{order.planName}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-slate-500">Amount:</span>
                    <span className="ml-2 font-medium">{formatCurrency(order.amount, order.currency)}</span>
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Button asChild className="w-full bg-brand-orange hover:bg-brand-orange/90">
                  <Link to="/en/profile">
                    View My Benefits
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/en">Back to Home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
