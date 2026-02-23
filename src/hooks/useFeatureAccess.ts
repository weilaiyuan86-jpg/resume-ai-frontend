import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth-core';

export type FeatureKey =
  | 'ats_check'
  | 'ats_full_report'
  | 'ai_rewrite'
  | 'ai_tools'
  | 'ai_interview'
  | 'cover_letter'
  | 'salary_guide'
  | 'resume_export'
  | 'resume_pro'
  | 'jobtracker_pro'
  | 'career_tools'
  | 'template_access'
  | 'resume_storage'
  | 'career_consulting';

interface FeatureAccessResult {
  allowed: boolean;
  hasAccess: boolean;
  reason?: string;
  currentUsage: number;
  limit: number;
  remaining: number;
  featureName: string;
  unlimited?: boolean;
  isLoading: boolean;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * 功能权限检查 Hook
 * 使用新的会员权益系统 API
 */
export function useFeatureAccess(feature: FeatureKey): FeatureAccessResult {
  const { user, isLoggedIn } = useAuth();
  const [result, setResult] = useState<FeatureAccessResult>({
    allowed: false,
    hasAccess: false,
    currentUsage: 0,
    limit: 0,
    remaining: 0,
    featureName: feature,
    isLoading: true,
  });

  const checkAccess = useCallback(async () => {
    if (!isLoggedIn || !user) {
      setResult({
        allowed: false,
        hasAccess: false,
        reason: '请先登录',
        currentUsage: 0,
        limit: 0,
        remaining: 0,
        featureName: feature,
        isLoading: false,
      });
      return;
    }

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
      const res = await fetch(`${API_BASE_URL}/user/entitlements/check/${feature}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        // 如果API失败，回退到基于plan的判断
        const plan = user?.plan || 'free';
        const fallbackAllowed = plan !== 'free';
        setResult({
          allowed: fallbackAllowed,
          hasAccess: fallbackAllowed,
          currentUsage: 0,
          limit: fallbackAllowed ? -1 : 0,
          remaining: fallbackAllowed ? -1 : 0,
          featureName: feature,
          unlimited: fallbackAllowed,
          isLoading: false,
        });
        return;
      }

      const data = await res.json();
      if (data.success) {
        setResult({
          allowed: data.data.allowed,
          hasAccess: data.data.allowed,
          reason: data.data.reason,
          currentUsage: data.data.currentUsage || 0,
          limit: data.data.limit || 0,
          remaining: data.data.remaining || 0,
          featureName: data.data.featureName || feature,
          unlimited: data.data.unlimited,
          isLoading: false,
        });
      } else {
        throw new Error(data.message || '检查权限失败');
      }
    } catch (error) {
      console.error('Feature access check failed:', error);
      // 出错时允许访问（避免阻塞用户），但记录错误
      const plan = user?.plan || 'free';
      const fallbackAllowed = plan !== 'free';
      setResult({
        allowed: fallbackAllowed,
        hasAccess: fallbackAllowed,
        currentUsage: 0,
        limit: fallbackAllowed ? -1 : 0,
        remaining: fallbackAllowed ? -1 : 0,
        featureName: feature,
        unlimited: fallbackAllowed,
        isLoading: false,
      });
    }
  }, [feature, isLoggedIn, user]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  return result;
}

/**
 * 批量检查多个功能权限
 */
export function useMultipleFeatureAccess(features: FeatureKey[]) {
  const { user, isLoggedIn } = useAuth();
  const [results, setResults] = useState<Record<string, FeatureAccessResult>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkMultiple = async () => {
      if (!isLoggedIn || !user) {
        const emptyResults: Record<string, FeatureAccessResult> = {};
        features.forEach(f => {
          emptyResults[f] = {
            allowed: false,
          hasAccess: false,
            reason: '请先登录',
            currentUsage: 0,
            limit: 0,
            remaining: 0,
            featureName: f,
            isLoading: false,
          };
        });
        setResults(emptyResults);
        setIsLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
        const res = await fetch(`${API_BASE_URL}/user/entitlements/check-multiple`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ features }),
        });

        if (!res.ok) throw new Error('批量检查失败');

        const data = await res.json();
        if (data.success) {
          const mappedResults: Record<string, FeatureAccessResult> = {};
          type ApiFeatureAccess = {
            allowed: boolean;
            reason?: string;
            currentUsage?: number;
            limit?: number;
            remaining?: number;
            featureName?: string;
            unlimited?: boolean;
          };
          Object.entries(data.data as Record<string, ApiFeatureAccess>).forEach(([key, value]) => {
            mappedResults[key] = {
              allowed: value.allowed,
              hasAccess: value.allowed,
              reason: value.reason,
              currentUsage: value.currentUsage ?? 0,
              limit: value.limit ?? 0,
              remaining: value.remaining ?? 0,
              featureName: value.featureName || key,
              unlimited: value.unlimited,
              isLoading: false,
            };
          });
          setResults(mappedResults);
        }
      } catch (error) {
        console.error('Multiple feature check failed:', error);
        // 出错时使用基于plan的回退
        const plan = user?.plan || 'free';
        const fallbackResults: Record<string, FeatureAccessResult> = {};
        features.forEach(f => {
          const allowed = plan !== 'free';
          fallbackResults[f] = {
            allowed,
          hasAccess: allowed,
            currentUsage: 0,
            limit: allowed ? -1 : 0,
            remaining: allowed ? -1 : 0,
            featureName: f,
            unlimited: allowed,
            isLoading: false,
          };
        });
        setResults(fallbackResults);
      } finally {
        setIsLoading(false);
      }
    };

    checkMultiple();
  }, [features, isLoggedIn, user]);

  return { results, isLoading };
}

/**
 * 记录功能使用
 */
export async function recordFeatureUsage(
  featureKey: FeatureKey,
  quantity: number = 1,
  metadata?: Record<string, unknown>
): Promise<{ success: boolean; remaining?: number; error?: string }> {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
    if (!token) {
      return { success: false, error: '未登录' };
    }

    const res = await fetch(`${API_BASE_URL}/user/entitlements/use/${featureKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity, metadata }),
    });

    const data = await res.json();
    
    if (data.success) {
      return { 
        success: true, 
        remaining: data.data?.remaining 
      };
    } else {
      return { 
        success: false, 
        error: data.message || '记录使用失败' 
      };
    }
  } catch (error: unknown) {
    const message =
      error && typeof error === 'object' && 'message' in error && typeof (error as { message?: string }).message === 'string'
        ? (error as { message?: string }).message || '网络错误'
        : '网络错误';
    return {
      success: false,
      error: message,
    };
  }
}
