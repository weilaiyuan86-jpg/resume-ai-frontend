import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageLoading } from '@/components/ui/loading';
import { toast } from 'sonner';
import { authApi } from '@/lib/api';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (error) {
      toast.error('登录失败：' + error);
      navigate('/login');
      return;
    }

    if (token) {
      // 保存 token
      localStorage.setItem('auth_token', token);
      // 获取用户信息
      authApi
        .getCurrentUser()
        .then((user) => {
          localStorage.setItem('user', JSON.stringify(user));
          toast.success('登录成功');
          navigate('/');
        })
        .catch(() => {
          toast.error('获取用户信息失败');
          navigate('/login');
        });
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate]);

  return <PageLoading text="登录中..." />;
}
