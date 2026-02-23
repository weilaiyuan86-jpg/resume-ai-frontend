/**
 * 会员权益卡片组件
 * 用于个人中心展示用户权益
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useEntitlements, PLAN_LABELS } from '@/hooks/useEntitlements';
import { 
  Crown, 
  FileCheck, 
  Wand2, 
  FolderOpen, 
  Layout, 
  MessageSquare, 
  Users,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

// 图标映射
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  FileCheck,
  Wand2,
  FolderOpen,
  Layout,
  MessageSquare,
  Users,
};

export function EntitlementCard() {
  const { entitlements, isLoading, planType, planExpiresAt, isFree } = useEntitlements();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const planLabel = PLAN_LABELS[planType || 'free'];

  // 计算总使用量百分比
  const calculateUsagePercent = (current: number, limit: number) => {
    if (limit === -1) return 0;
    if (limit === 0) return 100;
    return Math.min(100, (current / limit) * 100);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            <span>我的权益</span>
          </div>
          <Badge className={planLabel.color}>
            {planLabel.name}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* 到期提醒 */}
        {planExpiresAt && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="text-yellow-800 font-medium">会员即将到期</p>
              <p className="text-yellow-600">
                有效期至: {new Date(planExpiresAt).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
        )}

        {/* 权益列表 */}
        <div className="space-y-4">
          {entitlements?.entitlements && Object.entries(entitlements.entitlements).map(([key, config]) => {
            const Icon = iconMap[key] || FileCheck;
            const isUnlimited = config.limit === -1;
            const isNotAvailable = config.limit === 0;
            const currentUsage = config.currentUsage || 0;
            const usagePercent = calculateUsagePercent(currentUsage, config.limit);
            const remaining = isUnlimited ? -1 : Math.max(0, config.limit - currentUsage);

            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium">{config.name}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {isUnlimited ? (
                      <span className="text-green-600 font-medium">无限</span>
                    ) : isNotAvailable ? (
                      <span className="text-gray-400">-</span>
                    ) : (
                      <span className={remaining === 0 ? 'text-red-500' : ''}>
                        {currentUsage} / {config.limit} {config.unit}
                      </span>
                    )}
                  </span>
                </div>
                
                {!isUnlimited && !isNotAvailable && (
                  <Progress 
                    value={usagePercent} 
                    className="h-2"
                  />
                )}
                
                {remaining === 0 && !isUnlimited && (
                  <p className="text-xs text-red-500">
                    本月额度已用完
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* 升级提示 */}
        {isFree && (
          <div className="pt-4 border-t">
            <p className="text-sm text-gray-500 mb-3">
              升级到专业版，解锁无限次数和更多功能
            </p>
            <Button 
              className="w-full group"
              onClick={() => navigate('/pricing')}
            >
              查看升级方案
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        )}

        {/* 查看更多链接 */}
        <Button 
          variant="ghost" 
          className="w-full text-sm"
          onClick={() => navigate('/profile/usage')}
        >
          查看详细使用记录
        </Button>
      </CardContent>
    </Card>
  );
}

// 简化版权益展示（用于导航栏或侧边栏）
export function EntitlementBadge() {
  const { planType, isLoading } = useEntitlements();
  
  if (isLoading) return null;
  
  const planLabel = PLAN_LABELS[planType || 'free'];
  
  return (
    <Badge className={`${planLabel.color} text-white`}>
      {planLabel.name}
    </Badge>
  );
}

// 权益检查提示组件
interface EntitlementGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function EntitlementGuard({ children, fallback }: EntitlementGuardProps) {
  const [allowed] = useState<boolean | null>(null);

  // 简化的实现，实际使用时应该使用useFeatureAccess hook
  // 这里仅作为示例

  if (allowed === null) {
    return <>{fallback || children}</>;
  }

  if (!allowed) {
    return (
      <Card className="p-6 text-center">
        <Crown className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">需要升级</h3>
        <p className="text-gray-500 mb-4">此功能需要专业版或更高版本</p>
        <Button onClick={() => window.location.href = '/pricing'}>
          立即升级
        </Button>
      </Card>
    );
  }

  return <>{children}</>;
}
