/**
 * 用户权益显示组件
 * User Entitlements Display Component
 * 
 * 显示当前用户的会员等级、剩余次数等信息
 */

import { Badge } from '@/components/ui/badge';
import { useEntitlements } from '@/hooks/useEntitlements';
import { Crown, FileText, Sparkles, Download, MessageSquare } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface UserEntitlementsDisplayProps {
  className?: string;
  showDetails?: boolean;
}

export function UserEntitlementsDisplay({ 
  className = '', 
  showDetails = true 
}: UserEntitlementsDisplayProps) {
  const { entitlements, isLoading } = useEntitlements();

  if (isLoading || !entitlements) {
    return null;
  }

  const plan = entitlements.plan || 'free';
  const planName = plan === 'pro' ? '专业版' : plan === 'career' ? '求职加速版' : '免费版';
  const planColor = plan === 'pro' ? 'bg-gradient-to-r from-brand-orange to-orange-500 text-white' : 
                    plan === 'career' ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white' : 
                    'bg-gray-100 text-gray-700';

  // 获取各项权益的剩余次数
  const getRemaining = (key: string) => {
    const entitlement = (entitlements as Record<string, unknown> | undefined)?.[key];
    if (!entitlement || typeof entitlement !== 'object') return null;
    const remaining = (entitlement as { remaining?: number }).remaining;
    if (typeof remaining !== 'number') return null;
    return remaining === -1 ? '无限' : `${remaining}`;
  };

  const isLowQuota = (key: string) => {
    const entitlement = (entitlements as Record<string, unknown> | undefined)?.[key];
    if (!entitlement || typeof entitlement !== 'object') return false;
    const remaining = (entitlement as { remaining?: number }).remaining;
    if (typeof remaining !== 'number') return false;
    return remaining !== -1 && remaining <= 2 && remaining > 0;
  };

  return (
    <TooltipProvider>
      <div className={`flex items-center gap-2 ${className}`}>
        {/* 会员等级徽章 */}
        <Tooltip>
          <TooltipTrigger>
            <Badge className={`${planColor} border-0 gap-1`}>
              <Crown className="w-3 h-3" />
              <span className="text-xs">{planName}</span>
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>当前会员等级：{planName}</p>
            {plan === 'free' && <p className="text-xs text-muted-foreground">升级专业版解锁无限次使用</p>}
          </TooltipContent>
        </Tooltip>

        {showDetails && (
          <>
            {/* ATS 检测权益 */}
            {getRemaining('ats_check') && (
              <Tooltip>
                <TooltipTrigger>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <FileText className="w-3 h-3" />
                    <span>ATS: {getRemaining('ats_check')}</span>
                    {isLowQuota('ats_check') && (
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    )}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>ATS 检测剩余次数：{getRemaining('ats_check')}</p>
                  {isLowQuota('ats_check') && (
                    <p className="text-xs text-amber-600">剩余次数不足，建议升级</p>
                  )}
                </TooltipContent>
              </Tooltip>
            )}

            {/* AI 润色权益 */}
            {getRemaining('ai_rewrite') && (
              <Tooltip>
                <TooltipTrigger>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <Sparkles className="w-3 h-3" />
                    <span>AI: {getRemaining('ai_rewrite')}</span>
                    {isLowQuota('ai_rewrite') && (
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    )}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>AI 润色剩余次数：{getRemaining('ai_rewrite')}</p>
                  {isLowQuota('ai_rewrite') && (
                    <p className="text-xs text-amber-600">剩余次数不足，建议升级</p>
                  )}
                </TooltipContent>
              </Tooltip>
            )}

            {/* AI 面试权益 */}
            {getRemaining('ai_interview') && (
              <Tooltip>
                <TooltipTrigger>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <MessageSquare className="w-3 h-3" />
                    <span>面试：{getRemaining('ai_interview')}</span>
                    {isLowQuota('ai_interview') && (
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    )}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>AI 面试剩余次数：{getRemaining('ai_interview')}</p>
                  {isLowQuota('ai_interview') && (
                    <p className="text-xs text-amber-600">剩余次数不足，建议升级</p>
                  )}
                </TooltipContent>
              </Tooltip>
            )}

            {/* PDF 导出权益 */}
            {getRemaining('resume_export') && (
              <Tooltip>
                <TooltipTrigger>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <Download className="w-3 h-3" />
                    <span>导出：{getRemaining('resume_export')}</span>
                    {isLowQuota('resume_export') && (
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                    )}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>PDF 导出剩余次数：{getRemaining('resume_export')}</p>
                  {isLowQuota('resume_export') && (
                    <p className="text-xs text-amber-600">剩余次数不足，建议升级</p>
                  )}
                </TooltipContent>
              </Tooltip>
            )}
          </>
        )}
      </div>
    </TooltipProvider>
  );
}

export default UserEntitlementsDisplay;
