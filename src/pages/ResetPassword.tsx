import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { authApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  // 验证 token
  useEffect(() => {
    if (token) {
      authApi
        .verifyResetToken(token)
        .catch(() => {
          setIsValid(false);
        });
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error(isEnglish ? 'Passwords do not match' : '两次输入的密码不一致');
      return;
    }

    if (password.length < 6) {
      toast.error(isEnglish ? 'Password must be at least 6 characters' : '密码至少需要6位');
      return;
    }

    setIsLoading(true);

    try {
      if (token) {
        await authApi.resetPassword(token, { password });
        setIsSuccess(true);
        toast.success(isEnglish ? 'Password reset successful' : '密码重置成功');
        setTimeout(() => navigate(isEnglish ? '/en/login' : '/login'), 2000);
      }
    } catch {
      toast.error(isEnglish ? 'Reset failed, please try again' : '重置失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValid) {
    return (
      <div className="min-h-screen bg-background">
        {isEnglish ? <NavigationEn /> : <Navbar />}
        <main className="pt-24 pb-16">
          <div className="max-w-md mx-auto px-4 text-center">
            <Card>
              <CardContent className="pt-6">
                <p className="text-red-500 mb-4">
                  {isEnglish ? 'Link expired or invalid' : '链接已过期或无效'}
                </p>
                <Button
                  onClick={() => navigate(isEnglish ? '/en/forgot-password' : '/forgot-password')}
                  className="bg-brand-orange hover:bg-brand-orange/90"
                >
                  {isEnglish ? 'Get new link' : '重新获取链接'}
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
            <CardHeader>
              <CardTitle>{isEnglish ? 'Reset Password' : '重置密码'}</CardTitle>
              <CardDescription>{isEnglish ? 'Set your new password' : '设置您的新密码'}</CardDescription>
            </CardHeader>
            <CardContent>
              {isSuccess ? (
                <div className="text-center py-4">
                  <p className="text-green-600">{isEnglish ? '✓ Password reset successful' : '✓ 密码重置成功'}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {isEnglish ? 'Redirecting to login page...' : '即将跳转到登录页面...'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    type="password"
                    placeholder={isEnglish ? 'New password' : '新密码'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Input
                    type="password"
                    placeholder={isEnglish ? 'Confirm new password' : '确认新密码'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange/90"
                    disabled={isLoading}
                  >
                    {isLoading
                      ? isEnglish
                        ? 'Resetting...'
                        : '重置中...'
                      : isEnglish
                        ? 'Reset Password'
                        : '重置密码'}
                  </Button>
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
