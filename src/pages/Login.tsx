import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useAuth } from '@/contexts/auth-core';
import { ApiError } from '@/lib/api';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { config } = useSiteConfig();
  const authConfig = config.pages?.auth;
  const { login, isLoggedIn } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const redirect = searchParams.get('redirect');
  const from = (location.state as { from?: string } | null)?.from || redirect || '/';
  const isEnglish = location.pathname.startsWith('/en');

  if (isLoggedIn) {
    // 已登录用户访问登录页，直接回到首页或来源页
    const fallback = isEnglish ? '/en' : '/';
    navigate(from || fallback, { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const plainPassword = password;
    if (!trimmedEmail || !plainPassword) {
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const user = await login(trimmedEmail, plainPassword);
      const target = from || '/';
      const isAdminTarget =
        target === '/admin' || target.startsWith('/admin/');
      const role = user.role;
      const canAccessAdmin =
        role === 'super_admin' || role === 'admin' || role === 'viewer';

      if (isAdminTarget && !canAccessAdmin) {
        setError(
          isEnglish
            ? 'This account does not have admin access. Please contact the administrator.'
            : '当前账号没有后台访问权限，如需开通请联系管理员',
        );
        const fallback = isEnglish ? '/en' : '/';
        navigate(fallback, { replace: true });
        return;
      }

      navigate(target, { replace: true });
    } catch (err) {
      let message = '';

      if (err instanceof ApiError) {
        const code = err.code;
        const status = err.statusCode;

        if (
          code === 'SERVICE_UNAVAILABLE' ||
          status >= 500
        ) {
          message = isEnglish
            ? 'Server error, please try again later.'
            : '服务器开小差了，请稍后重试';
        } else if (
          code === 'VALIDATION_ERROR' ||
          code === 'BAD_REQUEST'
        ) {
          message = isEnglish
            ? 'Please enter a valid email and password.'
            : '邮箱和密码不能为空';
        } else if (code === 'RATE_LIMITED') {
          message = isEnglish
            ? 'Too many login attempts, please try again later.'
            : '登录尝试过于频繁，请稍后再试';
        } else if (code === 'UNAUTHORIZED' || code === 'FORBIDDEN') {
          message = isEnglish
            ? 'Login failed, please check your email and password.'
            : '邮箱或密码错误';
        } else {
          message =
            err.message ||
            (isEnglish
              ? 'Login failed, please try again later.'
              : '登录失败，请稍后重试');
        }
      } else if (err instanceof Error) {
        message =
          err.message ||
          (isEnglish
            ? 'Login failed, please try again later.'
            : '登录失败，请稍后重试');
      } else {
        message = isEnglish
          ? 'Login failed, please try again later.'
          : '登录失败，请稍后重试';
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-gray-3/50">
      {isEnglish ? <NavigationEn /> : <Navbar />}
      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Form */}
            <div className="bg-white rounded-2xl shadow-card p-8 lg:p-12">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-orange/10 mb-4">
                  <Sparkles className="w-8 h-8 text-brand-orange" />
                </div>
                <h1 className="text-2xl font-bold text-brand-black mb-2">
                  {isEnglish ? 'Welcome back' : (authConfig?.loginTitle || '欢迎回来')}
                </h1>
                <p className="text-brand-gray-2">
                  {isEnglish
                    ? 'Sign in to your account to continue with your applications'
                    : (authConfig?.loginSubtitle || '登录您的账户，继续创建专业简历')}
                </p>
              </div>

              {/* Social Login */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Button 
                  variant="outline" 
                  className="h-12" 
                  onClick={() => {
                    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/google`;
                  }}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>
                <Button 
                  variant="outline" 
                  className="h-12"
                  onClick={() => {
                    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/linkedin`;
                  }}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  LinkedIn
                </Button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-brand-gray-3" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-brand-gray-2">
                    {isEnglish ? 'Or continue with email' : '或使用邮箱登录'}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="email">{isEnglish ? 'Email' : '邮箱地址'}</Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gray-2" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 h-12"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">{isEnglish ? 'Password' : '密码'}</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gray-2" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12 pr-12 h-12"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray-2 hover:text-brand-gray-1"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    />
                    <Label htmlFor="remember" className="text-sm font-normal">
                      {isEnglish ? 'Remember me' : '记住我'}
                    </Label>
                  </div>
                  <Link
                    to={isEnglish ? '/en/forgot-password' : '/forgot-password'}
                    className="text-sm text-brand-orange hover:underline"
                  >
                    {isEnglish ? 'Forgot password?' : '忘记密码？'}
                  </Link>
                </div>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-brand-orange hover:bg-brand-orange/90 text-white disabled:opacity-50"
                >
                  {loading ? (isEnglish ? 'Signing in...' : '登录中...') : isEnglish ? 'Sign in' : '登录'}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </form>

              <p className="text-center mt-6 text-sm text-brand-gray-2">
                {isEnglish ? "Don't have an account? " : '还没有账户？ '}
                <Link
                  to={isEnglish ? '/en/register' : '/register'}
                  className="text-brand-orange hover:underline font-medium"
                >
                  {isEnglish ? 'Create a free account' : '免费注册'}
                </Link>
              </p>
            </div>

            {/* Right Side - Benefits */}
            <div className="hidden lg:block">
              <h2 className="text-3xl font-bold text-brand-black mb-6">
                {isEnglish
                  ? 'Join the AI resume evaluation platform'
                  : (authConfig?.loginSideTitle || '加入AI简历评估诊断平台')}
              </h2>
              <div className="space-y-6">
                {[
                  {
                    title: isEnglish ? 'Diagnose before optimizing' : '先诊断，再优化',
                    description: isEnglish
                      ? 'Run a full ATS-style diagnosis before making targeted improvements.'
                      : '先做深度评估诊断，再给出针对性的简历优化建议',
                  },
                  {
                    title: isEnglish ? 'ATS compatibility check' : 'ATS兼容性检测',
                    description: isEnglish
                      ? 'Check whether your resume can be parsed and scored correctly by ATS.'
                      : '检查简历是否能被求职者追踪系统正确解析和打分',
                  },
                  {
                    title: isEnglish ? 'Professional templates' : '专业模板库',
                    description: isEnglish
                      ? 'Access proven resume templates used by candidates in top US companies.'
                      : '数十种经过验证的专业简历模板',
                  },
                  {
                    title: isEnglish ? 'Application tracking' : '投递追踪管理',
                    description: isEnglish
                      ? 'Track every application and interview step so you never miss an opportunity.'
                      : '跟踪所有求职申请，不再错过任何机会',
                  },
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-brand-orange" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-brand-black">{benefit.title}</h3>
                      <p className="text-brand-gray-2 text-sm mt-1">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-brand-gray-3">
                <div>
                  <p className="text-3xl font-bold text-brand-orange">100K+</p>
                  <p className="text-sm text-brand-gray-2">
                    {isEnglish ? 'Accepted resumes at top companies' : '大厂录取简历样本'}
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-brand-orange">4.9</p>
                  <p className="text-sm text-brand-gray-2">
                    {isEnglish ? 'Average user rating' : '用户评分'}
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-brand-orange">100+</p>
                  <p className="text-sm text-brand-gray-2">
                    {isEnglish ? 'Professional templates' : '专业模板'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
