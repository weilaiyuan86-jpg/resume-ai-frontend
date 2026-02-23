import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { authApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authApi.forgotPassword({ email });
      setIsSent(true);
      toast.success(isEnglish ? 'Reset link sent to your email' : '重置链接已发送到您的邮箱');
    } catch {
      toast.error(isEnglish ? 'Failed to send, please check your email address' : '发送失败，请检查邮箱地址');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {isEnglish ? <NavigationEn /> : <Navbar />}
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle>{isEnglish ? 'Forgot Password' : '忘记密码'}</CardTitle>
              <CardDescription>
                {isEnglish
                  ? 'Enter your email address and we will send you a reset link'
                  : '输入您的邮箱地址，我们将发送重置链接'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSent ? (
                <div className="text-center py-4">
                  <p className="text-green-600 mb-4">{isEnglish ? '✓ Reset link sent' : '✓ 重置链接已发送'}</p>
                  <p className="text-sm text-muted-foreground">
                    {isEnglish
                      ? 'Please check your email and click the link to reset your password'
                      : '请检查您的邮箱，点击链接重置密码'}
                  </p>
                  <Button asChild className="mt-4 bg-brand-orange hover:bg-brand-orange/90">
                    <Link to={isEnglish ? '/en/login' : '/login'}>{isEnglish ? 'Back to Login' : '返回登录'}</Link>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    type="email"
                    placeholder={isEnglish ? 'Enter your email' : '请输入邮箱'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange/90"
                    disabled={isLoading}
                  >
                    {isLoading
                      ? isEnglish
                        ? 'Sending...'
                        : '发送中...'
                      : isEnglish
                        ? 'Send Reset Link'
                        : '发送重置链接'}
                  </Button>
                  <p className="text-center text-sm">
                    <Link to={isEnglish ? '/en/login' : '/login'} className="text-brand-orange hover:underline">
                      {isEnglish ? 'Back to Login' : '返回登录'}
                    </Link>
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
