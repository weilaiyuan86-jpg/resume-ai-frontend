import { useEffect, useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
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

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const sessionId = searchParams.get('order_id');
  const { refresh } = useEntitlements();

  useEffect(() => {
    if (!sessionId) {
      setIsLoading(false);
      setError(isEnglish ? 'Invalid session ID' : '无效的会话ID');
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
          setError(isEnglish ? 'Payment not completed' : '支付未完成');
        }
      } catch (err) {
        console.error('Check payment status error:', err);
        const message =
          err instanceof Error
            ? err.message
            : isEnglish
              ? 'Failed to verify payment'
              : '验证支付失败';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    checkPaymentStatus();
  }, [sessionId, isEnglish, refresh]);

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
        {isEnglish ? <NavigationEn /> : <Navbar />}
        <main className="pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-brand-orange mx-auto mb-4" />
            <p className="text-slate-600">{isEnglish ? 'Confirming payment...' : '确认支付结果...'}</p>
          </div>
        </main>
        {isEnglish ? <FooterEn /> : <Footer />}
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        {isEnglish ? <NavigationEn /> : <Navbar />}
        <main className="pt-24 pb-16">
          <div className="max-w-md mx-auto px-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-red-600 text-2xl">!</span>
                </div>
                <h1 className="text-2xl font-bold mb-2">{isEnglish ? 'Payment Verification Failed' : '支付验证失败'}</h1>
                <p className="text-muted-foreground mb-6">{error}</p>
                <Button asChild variant="outline" className="w-full">
                  <Link to={isEnglish ? '/en/pricing' : '/pricing'}>
                    {isEnglish ? 'Back to Pricing' : '返回定价页'}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        {isEnglish ? <FooterEn /> : <Footer />}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {isEnglish ? <NavigationEn /> : <Navbar />}
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">{isEnglish ? 'Payment Successful' : '支付成功'}</h1>
              <p className="text-muted-foreground mb-6">
                {isEnglish ? 'Thank you for your purchase! Your order has been confirmed.' : '感谢您的购买！订单已确认。'}
              </p>

              {order && (
                <div className="bg-muted rounded-lg p-4 mb-6 text-left space-y-2">
                  <p className="text-sm">
                    <span className="text-slate-500">{isEnglish ? 'Order No:' : '订单号：'}</span>
                    <span className="font-mono ml-2">{order.orderNo || order.id}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-slate-500">{isEnglish ? 'Plan:' : '商品：'}</span>
                    <span className="ml-2">{order.planName}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-slate-500">{isEnglish ? 'Amount:' : '金额：'}</span>
                    <span className="ml-2 font-medium">{formatCurrency(order.amount, order.currency)}</span>
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Button asChild className="w-full bg-brand-orange hover:bg-brand-orange/90">
                  <Link to={isEnglish ? '/en/profile' : '/profile'}>
                    {isEnglish ? 'View My Benefits' : '查看我的权益'}
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to={isEnglish ? '/en' : '/'}>{isEnglish ? 'Back to Home' : '返回首页'}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
