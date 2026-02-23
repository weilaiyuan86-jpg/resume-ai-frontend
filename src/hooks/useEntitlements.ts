/**
 * 会员权益 Hooks
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

// 类型定义
export interface EntitlementCheck {
  allowed: boolean;
  reason?: string;
  currentUsage: number;
  limit: number;
  remaining: number;
  featureName: string;
  unlimited?: boolean;
}

export interface UserEntitlements {
  userId?: number;
  plan?: 'free' | 'pro' | 'career';
  planType?: 'free' | 'pro' | 'career';
  planExpiresAt?: string;
  entitlements?: Record<string, {
    limit: number;
    period: string;
    name: string;
    nameEn: string;
    description: string;
    unit: string;
    currentUsage: number;
  }>;
  usageCurrent?: Record<string, { count: number; updatedAt: string }>;
  [key: string]: unknown;
}

export interface UsageStats {
  byFeature: {
    featureKey: string;
    totalUsage: number;
    usageCount: number;
    lastUsedAt?: string;
  }[];
}

// Hook: 获取用户权益
export function useEntitlements() {
  const queryClient = useQueryClient();
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['user', 'entitlements'],
    queryFn: async (): Promise<UserEntitlements> => {
      const res = await fetch('/api/user/entitlements', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      if (!res.ok) throw new Error('获取权益失败');
      const data = await res.json();
      return data.data;
    },
    staleTime: 5 * 60 * 1000, // 5分钟缓存
  });

  // 检查特定功能权限
  const checkFeature = useCallback(async (featureKey: string): Promise<EntitlementCheck> => {
    const res = await fetch(`/api/user/entitlements/check/${featureKey}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
      },
    });
    if (!res.ok) throw new Error('检查权限失败');
    const result = await res.json();
    return result.data;
  }, []);

  // 批量检查
  const checkMultiple = useCallback(async (features: string[]): Promise<Record<string, EntitlementCheck>> => {
    const res = await fetch('/api/user/entitlements/check-multiple', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({ features }),
    });
    if (!res.ok) throw new Error('批量检查权限失败');
    const result = await res.json();
    return result.data;
  }, []);

  // 记录使用
  const recordUsage = useMutation({
    mutationFn: async ({
      featureKey,
      quantity = 1,
      metadata = {},
    }: {
      featureKey: string;
      quantity?: number;
      metadata?: Record<string, unknown>;
    }) => {
      const res = await fetch(`/api/user/entitlements/use/${featureKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({ quantity, metadata }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || '记录使用失败');
      }
      return res.json();
    },
    onSuccess: () => {
      // 刷新权益数据
      queryClient.invalidateQueries({ queryKey: ['user', 'entitlements'] });
    },
  });

  // 获取使用统计
  const { data: usageStats } = useQuery({
    queryKey: ['user', 'usage-stats'],
    queryFn: async (): Promise<UsageStats> => {
      const res = await fetch('/api/user/entitlements/usage-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      if (!res.ok) throw new Error('获取统计失败');
      const result = await res.json();
      return result.data;
    },
  });

  return {
    entitlements: data,
    isLoading,
    error,
    checkFeature,
    checkMultiple,
    recordUsage: recordUsage.mutateAsync,
    isRecording: recordUsage.isPending,
    usageStats,
    // 快捷判断
    isPro: data?.planType === 'pro' || data?.planType === 'career',
    isCareer: data?.planType === 'career',
    isFree: data?.planType === 'free',
    planType: data?.planType,
    planExpiresAt: data?.planExpiresAt,
    // 刷新
    refresh: () => queryClient.invalidateQueries({ queryKey: ['user', 'entitlements'] }),
  };
}

// Hook: 检查单个功能权限（自动获取状态）
export function useFeatureAccess(featureKey: string) {
  const [checkResult, setCheckResult] = useState<EntitlementCheck | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const { checkFeature } = useEntitlements();

  useQuery({
    queryKey: ['feature-access', featureKey],
    queryFn: async () => {
      setIsChecking(true);
      try {
        const result = await checkFeature(featureKey);
        setCheckResult(result);
        return result;
      } finally {
        setIsChecking(false);
      }
    },
    staleTime: 60000, // 1分钟缓存
  });

  return {
    allowed: checkResult?.allowed ?? false,
    isChecking,
    checkResult,
    remaining: checkResult?.remaining ?? 0,
    limit: checkResult?.limit ?? 0,
    unlimited: checkResult?.unlimited ?? false,
    reason: checkResult?.reason,
  };
}

// Hook: 使用功能的包装器
export function useFeatureWithCheck(featureKey: string) {
  const { checkFeature, recordUsage } = useEntitlements();
  const [isLoading, setIsLoading] = useState(false);

  const useFeature = useCallback(
    async <TResult>(
      fn: (...args: unknown[]) => Promise<TResult>,
      ...args: unknown[]
    ): Promise<TResult | null> => {
    setIsLoading(true);
    try {
      // 先检查权限
      const check = await checkFeature(featureKey);
      if (!check.allowed) {
        toast.error(check.reason || '无权使用该功能');
        return null;
      }

      // 执行功能
      const result = await fn(...args);

      // 记录使用
      await recordUsage({ featureKey });

      return result;
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error && typeof (error as { message?: string }).message === 'string'
          ? (error as { message?: string }).message || '操作失败'
          : '操作失败';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [featureKey, checkFeature, recordUsage]);

  return {
    useFeature,
    isLoading,
  };
}

// 权益定义（前端展示用）
export const ENTITLEMENT_LABELS: Record<string, { name: string; icon: string }> = {
  ats_check: { name: 'ATS简历检测', icon: 'FileCheck' },
  ai_rewrite: { name: 'AI智能润色', icon: 'Wand2' },
  resume_storage: { name: '简历存储', icon: 'FolderOpen' },
  template_access: { name: '高级模板', icon: 'Layout' },
  ai_interview: { name: 'AI模拟面试', icon: 'MessageSquare' },
  career_consulting: { name: '职业咨询', icon: 'Users' },
};

export const PLAN_LABELS: Record<string, { name: string; color: string }> = {
  free: { name: '免费版', color: 'bg-gray-500' },
  pro: { name: '专业版', color: 'bg-blue-500' },
  career: { name: '求职加速版', color: 'bg-purple-500' },
};
