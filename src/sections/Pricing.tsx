import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Sparkles, Zap, Building2, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CardListSkeleton } from '@/components/PageSkeleton';
import { useAuth } from '@/contexts/auth-core';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { 
  optimizedEntranceAnimation, 
  isLowEndDevice,
  cleanupAllScrollTriggers 
} from '@/lib/gsap-performance';
import { RegionSelector } from '@/components/RegionSelector';
import { getUserRegion, regionConfigs, type Region } from '@/lib/region';
import { getPricingByRegion } from '@/lib/pricingByRegion';

// 移除硬编码价格，改为从API获取
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// 默认定价方案已迁移至多地区配置，保留逻辑由 getPricingByRegion 提供

type PricingIcon = 'sparkles' | 'zap' | 'building';

type PlanFeature = string | {
  name: string;
  isIncluded?: boolean;
};

interface PricingPlan {
  id: number;
  code: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: string;
  planType: 'free' | 'pro' | 'career';
  features: PlanFeature[];
  isPopular: boolean;
  stripePriceId?: string;
  isPromotional?: boolean;
  originalPrice?: number;
}

const iconMap: Record<PricingIcon, typeof Sparkles> = {
  sparkles: Sparkles,
  zap: Zap,
  building: Building2,
};

// 获取图标类型的辅助函数
function getIconType(planType: string, index: number): PricingIcon {
  if (planType === 'free' || index === 0) return 'sparkles';
  if (planType === 'career' || index === 2) return 'building';
  return 'zap';
}

export default function Pricing() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [currentRegion, setCurrentRegion] = useState<Region>('US');
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');
  const { isLoggedIn } = useAuth();
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';

  // 获取当前地区并加载对应定价
  useEffect(() => {
    const region = getUserRegion();
    setCurrentRegion(region);
    
    // 使用多地区定价配置
    const regionPricing = getPricingByRegion(region);
    
    // 转换为 PricingPlan 格式
    const transformedPlans: PricingPlan[] = regionPricing.plans.map((plan, index) => ({
      id: index + 1,
      code: plan.code,
      name: isEn ? plan.nameEn : plan.name,
      description: isEn ? plan.descriptionEn : plan.description,
      price: plan.monthlyPrice,
      currency: plan.currency,
      billingCycle: 'monthly',
      planType: plan.code === 'free' ? 'free' : plan.code === 'pro' ? 'pro' : 'career',
      features: isEn ? plan.featuresEn : plan.features,
      isPopular: plan.isPopular,
    }));
    
    setPlans(transformedPlans);
    setLoading(false);
  }, [isEn, currentRegion]);

  // 优化的动画效果
  useEffect(() => {
    if (prefersReducedMotion || loading || plans.length === 0) return;

    const cards = sectionRef.current?.querySelectorAll('.pricing-card');
    if (!cards?.length) return;

    // 使用 Intersection Observer 检测视口
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // 低端设备使用简化动画
            if (isLowEndDevice()) {
              cards.forEach((card, index) => {
                setTimeout(() => {
                  (card as HTMLElement).style.opacity = '1';
                  (card as HTMLElement).style.transform = 'translateY(0)';
                  (card as HTMLElement).style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
                }, index * 100);
              });
            } else {
              // 正常设备使用 GSAP
              optimizedEntranceAnimation(Array.from(cards) as HTMLElement[], {
                y: 40,
                duration: 0.7,
                stagger: 0.15,
              });
            }
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    // 初始状态
    cards.forEach((card) => {
      (card as HTMLElement).style.opacity = '0';
      (card as HTMLElement).style.transform = 'translateY(40px)';
    });

    observer.observe(sectionRef.current!);

    return () => {
      observer.disconnect();
      cleanupAllScrollTriggers();
    };
  }, [prefersReducedMotion, loading, plans]);

  const handlePurchase = async (plan: PricingPlan) => {
    // 免费版跳转到注册页面
    if (plan.planType === 'free') {
      if (!isLoggedIn) {
        navigate('/register');
      } else {
        toast.success(isEn ? 'You are already on the Free plan!' : '您已在使用免费版！');
      }
      return;
    }

    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    // 如果没有配置Stripe价格ID，提示用户
    if (!plan.stripePriceId) {
      toast.info('该方案暂不支持在线购买，请联系客服');
      return;
    }

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
      
      const resp = await fetch(`${API_BASE_URL}/payments/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          planCode: plan.code,
          locale: isEn ? 'en' : 'zh',
          sourcePage: location.pathname,
        }),
      });

      const data = await resp.json();

      if (!data.success) {
        throw new Error(data.error?.message || '创建支付会话失败');
      }

      // 跳转到Stripe支付页面
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '支付创建失败';
      console.error('支付创建失败:', error);
      toast.error(message);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    const symbols: Record<string, string> = {
      CNY: '¥',
      USD: '$',
      TWD: 'NT$',
      HKD: 'HK$',
    };
    return `${symbols[currency] || currency}${price.toFixed(price % 1 === 0 ? 0 : 2)}`;
  };

  const getPeriod = (billingCycle: string) => {
    if (billingCycle === 'one_time') return isEn ? '/scan' : '/次';
    if (billingCycle === 'monthly') return isEn ? '/month' : '/月';
    if (billingCycle === 'yearly') return isEn ? '/year' : '/年';
    return '';
  };

  const getCTAText = (plan: PricingPlan) => {
    if (plan.planType === 'free') return isEn ? 'Start for free' : '免费开始';
    if (plan.planType === 'career') return isEn ? 'Book consultation' : '预约职业咨询';
    return isEn ? 'Start Pro check' : '开始专业检查';
  };

  if (loading) {
    return (
      <section className="py-16 px-4 sm:px-6 lg:px-8" ref={sectionRef}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              {isEn ? 'Simple, transparent pricing' : '简单透明的定价'}
            </h2>
          </div>
          <CardListSkeleton />
        </div>
      </section>
    );
  }

  if (plans.length === 0) {
    return (
      <section className="py-16 px-4 sm:px-6 lg:px-8" ref={sectionRef}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            {isEn ? 'Simple, transparent pricing' : '简单透明的定价'}
          </h2>
          <p className="text-slate-500">{isEn ? 'No pricing plans available' : '暂无可用的价格方案'}</p>
        </div>
      </section>
    );
  }

  // 获取当前地区配置
  const regionConfig = regionConfigs[currentRegion];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8" ref={sectionRef}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-brand-orange/10 text-brand-orange border-brand-orange/20">
            <Globe className="w-3 h-3 mr-1" />
            {isEn ? `Pricing for ${regionConfig.nameEn}` : `${regionConfig.name}定价`}
          </Badge>
          
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            {isEn ? 'Simple, transparent pricing' : '简单透明的定价'}
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">
            {isEn 
              ? `Choose the plan that fits your needs. Prices shown in ${regionConfig.currency}. No hidden fees, no auto-renewal.` 
              : `选择适合你需求的方案。以 ${regionConfig.currency} 计价，无隐藏费用，无自动续费。`}
          </p>
          
          {/* 地区选择器 */}
          <div className="flex justify-center mb-8">
            <RegionSelector />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, index) => {
            const Icon = iconMap[getIconType(plan.planType, index)];
            const isPopular = plan.isPopular;

            return (
              <div
                key={plan.code}
                className={`pricing-card relative bg-white rounded-2xl border-2 transition-all duration-300 hover:shadow-xl ${
                  isPopular 
                    ? 'border-brand-orange shadow-lg scale-105 md:scale-110 z-10' 
                    : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-brand-orange text-white text-xs font-semibold px-4 py-1.5 rounded-full">
                      {isEn ? 'Most Popular' : '最受欢迎'}
                    </span>
                  </div>
                )}

                <div className="p-6 lg:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${
                      plan.planType === 'career' 
                        ? 'bg-purple-100' 
                        : plan.planType === 'pro' 
                          ? 'bg-brand-orange/10' 
                          : 'bg-blue-100'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        plan.planType === 'career' 
                          ? 'text-purple-600' 
                          : plan.planType === 'pro' 
                            ? 'text-brand-orange' 
                            : 'text-blue-600'
                      }`} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                  </div>

                  <p className="text-slate-600 text-sm mb-6 min-h-[40px]">{plan.description}</p>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      {plan.planType === 'free' ? (
                        <span className="text-4xl font-bold text-slate-900">
                          {isEn ? 'Free' : '免费'}
                        </span>
                      ) : (
                        <>
                          <span className="text-4xl font-bold text-slate-900">
                            {formatPrice(plan.price, plan.currency)}
                          </span>
                          <span className="text-slate-500">{getPeriod(plan.billingCycle)}</span>
                        </>
                      )}
                    </div>
                    {plan.isPromotional && plan.originalPrice && (
                      <div className="text-sm text-slate-400 line-through">
                        {formatPrice(plan.originalPrice, plan.currency)}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => {
                      const label = typeof feature === 'string' ? feature : feature.name;
                      return (
                        <li key={idx} className="flex items-start gap-3">
                          <Check
                            className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                              plan.planType === 'career'
                                ? 'text-purple-600'
                                : plan.planType === 'pro'
                                  ? 'text-brand-orange'
                                  : 'text-blue-600'
                            }`}
                          />
                          <span className="text-slate-700 text-sm">{label}</span>
                        </li>
                      );
                    })}
                  </ul>

                  <Button
                    onClick={() => handlePurchase(plan)}
                    className={`w-full ${
                      plan.planType === 'free'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : isPopular
                          ? 'bg-brand-orange hover:bg-brand-orange/90 text-white'
                          : plan.planType === 'career'
                            ? 'bg-purple-600 hover:bg-purple-700 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                    size="lg"
                  >
                    {getCTAText(plan)}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-slate-500 text-sm">
            {isEn
              ? `All plans include a 7-day money-back guarantee. Questions? Contact us at ${supportEmail}`
              : `所有方案均包含7天无理由退款。有疑问？请联系 ${supportEmail}`}
          </p>
        </div>
      </div>
    </section>
  );
}
