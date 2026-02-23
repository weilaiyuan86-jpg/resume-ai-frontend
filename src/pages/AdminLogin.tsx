import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Shield } from 'lucide-react';
import { useAuth } from '../contexts/auth-core';
import { Button } from '../components/ui/button';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function AdminLogin() {
  const { login, user, isLoading, canAccessAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const plainPassword = password;
      if (!trimmedEmail || !plainPassword) {
        setError('请输入管理员邮箱和密码');
        return;
      }
      const loggedInUser = await login(trimmedEmail, plainPassword);
      if (!loggedInUser.role || (loggedInUser.role !== 'super_admin' && loggedInUser.role !== 'admin' && loggedInUser.role !== 'viewer')) {
        setError('当前账号没有后台访问权限，请使用后台管理账号登录。');
        return;
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message || '登录失败，请稍后重试。' : '登录失败，请稍后重试。',
      );
    }
  };

  useEffect(() => {
    if (user && canAccessAdmin) {
      navigate(from, { replace: true });
    }
  }, [user, canAccessAdmin, from, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50/60 via-white to-white">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white/80 backdrop-blur rounded-2xl shadow-card border border-amber-100 p-8">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">后台管理登录</h1>
            <p className="mt-2 text-sm text-gray-600">
              仅限 EvalShare 管理员使用。普通用户请使用常规登录入口。
            </p>
          </div>

          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  管理员邮箱
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  密码
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="请输入密码"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg shadow-sm"
              disabled={isLoading}
            >
              {isLoading ? '登录中...' : '登录后台'}
            </Button>

            <p className="text-xs text-center text-gray-500">
              如需开通后台账号，请联系系统管理员。
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
