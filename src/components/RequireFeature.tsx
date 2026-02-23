import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFeatureAccess, type FeatureKey } from '@/hooks/useFeatureAccess';
import { useAuth } from '@/contexts/auth-core';
import { createCheckoutSession } from '@/lib/payments';
import { configApi } from '@/lib/api';

type PaymentFlags = {
  activeProviderId: string | null;
  useOnZh: boolean;
  useOnEn: boolean;
};

type RequireFeatureProps = {
  feature: FeatureKey;
  children: ReactNode;
  fallback?: ReactNode;
};

function getPlanForFeature(feature: FeatureKey): 'pro' | 'career' {
  if (feature === 'career_tools') return 'career';
  return 'pro';
}

function getPlanId(plan: 'pro' | 'career'): string {
  if (plan === 'career') return 'cn_career';
  return 'cn_pro';
}

export function RequireFeature({ feature, children, fallback }: RequireFeatureProps) {
  const { allowed: hasAccess, isLoading, reason } = useFeatureAccess(feature);
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // 加载中显示占位符
  if (isLoading) {
    return (
      <div className="border border-dashed border-border rounded-xl p-4 sm:p-5 bg-muted/40 animate-pulse">
        <div className="h-16 bg-muted rounded-lg" />
      </div>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const isEn = location.pathname.startsWith('/en');
  const locale = isEn ? 'en' : 'zh';

  const handleUpgrade = async () => {
    let flags: PaymentFlags | null = null;
    try {
      flags = await configApi.getPaymentFlags();
    } catch {
      flags = null;
    }
    const plan = getPlanForFeature(feature);
    const planId = getPlanId(plan);

    const allowCheckout =
      flags &&
      flags.activeProviderId &&
      ((locale === 'zh' && flags.useOnZh) || (locale === 'en' && flags.useOnEn));

    if (!allowCheckout) {
      navigate(isEn ? '/en' : '/');
      return;
    }

    try {
      await createCheckoutSession({
        planId,
        locale: locale === 'en' ? 'en' : 'zh',
        sourcePage: `feature-${feature}`,
      });
    } catch {
      navigate(isEn ? '/en' : '/');
    }
  };

  const handleLogin = () => {
    const path = location.pathname + location.search + location.hash;
    const isEn = location.pathname.startsWith('/en');
    const loginPath = isEn ? '/en/login' : '/login';
    navigate(`${loginPath}?redirect=${encodeURIComponent(path)}`);
  };

  const title = isEn ? 'Unlock this feature for a full experience' : '解锁此功能以获得完整体验';
  const defaultDescription = isEn
    ? 'Upgrade to Pro to access full AI tools, detailed reports and advanced job tools.'
    : '升级到专业版后，可使用完整 AI 能力、深度报告和进阶求职工具。';
  const description = reason || defaultDescription;
  const loginLabel = isEn ? 'Log in / Sign up' : '登录 / 注册';
  const upgradeLabel = isEn ? 'Upgrade to unlock' : '立即升级解锁';

  return (
    <div className="border border-dashed border-border rounded-xl p-4 sm:p-5 bg-muted/40 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-start gap-3 flex-1">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
          <Lock className="w-4 h-4 text-primary" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">
            {title}
          </p>
          <p className="text-xs text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {!isLoggedIn && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={handleLogin}
          >
            <LogIn className="w-3 h-3" />
            {loginLabel}
          </Button>
        )}
        <Button
          size="sm"
          className="gap-1 bg-brand-orange hover:bg-brand-orange/90 text-white"
          onClick={handleUpgrade}
        >
          <Sparkles className="w-3 h-3" />
          {upgradeLabel}
        </Button>
      </div>
    </div>
  );
}
