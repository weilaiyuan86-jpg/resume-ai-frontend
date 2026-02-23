/**
 * AI 润色免费额度管理 Hook
 * AI Polish Quota Management Hook
 * 
 * 免费用户每月 3 次 AI 润色体验
 * Free users get 3 AI polish experiences per month
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/auth-core';

// 本地存储 key
const LOCAL_STORAGE_KEY = 'ai_polish_quota_v1';

// 每月免费额度
const MONTHLY_FREE_QUOTA = 3;

// API 基础 URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * 本地存储数据结构
 */
interface LocalQuotaData {
  /** 已使用次数 */
  used: number;
  /** 当前月份 (YYYY-MM) */
  month: string;
  /** 最后更新时间 */
  updatedAt: string;
}

/**
 * Hook 返回类型
 */
export interface AiQuotaResult {
  /** 是否还有免费额度 */
  hasQuota: boolean;
  /** 剩余次数 */
  remaining: number;
  /** 总额度 */
  total: number;
  /** 已使用次数 */
  used: number;
  /** 记录使用 */
  recordUsage: () => Promise<boolean>;
  /** 重置额度（用于新月份） */
  resetQuota: () => void;
  /** 是否正在加载 */
  isLoading: boolean;
  /** 是否已登录 */
  isLoggedIn: boolean;
}

/**
 * 获取当前年月字符串 (YYYY-MM)
 */
function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * 获取默认的本地存储数据
 */
function getDefaultLocalData(): LocalQuotaData {
  return {
    used: 0,
    month: getCurrentMonth(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * 从 localStorage 读取额度数据
 */
function readLocalQuota(): LocalQuotaData {
  if (typeof window === 'undefined') {
    return getDefaultLocalData();
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return getDefaultLocalData();
    }

    const data: LocalQuotaData = JSON.parse(raw);
    const currentMonth = getCurrentMonth();

    // 检查是否需要重置（新月份）
    if (data.month !== currentMonth) {
      return getDefaultLocalData();
    }

    return data;
  } catch (error) {
    console.error('Failed to read AI quota from localStorage:', error);
    return getDefaultLocalData();
  }
}

/**
 * 写入额度数据到 localStorage
 */
function writeLocalQuota(data: LocalQuotaData): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to write AI quota to localStorage:', error);
  }
}

/**
 * AI 润色免费额度管理 Hook
 * 
 * @returns AiQuotaResult 额度管理结果
 */
export function useAiQuota(): AiQuotaResult {
  const { isLoggedIn } = useAuth();
  const [localUsed, setLocalUsed] = useState(() => readLocalQuota().used);
  const [apiUsed, setApiUsed] = useState(0);
  const isLoading = false;

  // 已登录用户：从 API 获取额度
  useEffect(() => {
    if (!isLoggedIn) return;

    const fetchQuota = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
        if (!token) return;

        const res = await fetch(`${API_BASE_URL}/user/entitlements/ai_rewrite`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          // API 失败时使用本地存储
          return;
        }

        const data = await res.json();
        if (data.success && data.data) {
          // 计算已使用量
          const limit = data.data.limit || MONTHLY_FREE_QUOTA;
          const remaining = data.data.remaining || 0;
          setApiUsed(Math.max(0, limit - remaining));
        }
      } catch (error) {
        console.error('Failed to fetch AI quota from API:', error);
        // API 失败时保持使用本地存储
      }
    };

    fetchQuota();
  }, [isLoggedIn]);

  // 计算当前已使用量
  const used = isLoggedIn ? apiUsed : localUsed;

  // 计算剩余额度
  const remaining = useMemo(() => {
    return Math.max(0, MONTHLY_FREE_QUOTA - used);
  }, [used]);

  // 是否还有额度
  const hasQuota = useMemo(() => {
    return remaining > 0;
  }, [remaining]);

  /**
   * 记录使用
   * @returns 是否记录成功
   */
  const recordUsage = useCallback(async (): Promise<boolean> => {
    // 检查是否还有额度
    if (!hasQuota) {
      return false;
    }

    if (isLoggedIn) {
      // 已登录用户：调用 API 记录使用
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
        if (!token) {
          // Token 不存在，退回到本地存储
          const newUsed = localUsed + 1;
          setLocalUsed(newUsed);
          writeLocalQuota({
            used: newUsed,
            month: getCurrentMonth(),
            updatedAt: new Date().toISOString(),
          });
          return true;
        }

        const res = await fetch(`${API_BASE_URL}/user/entitlements/use/ai_rewrite`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity: 1 }),
        });

        if (!res.ok) {
          // API 失败，尝试读取错误信息
          const errorData = await res.json().catch(() => ({}));
          if (errorData.message?.includes('quota') || errorData.message?.includes('额度')) {
            return false;
          }
          // 其他错误，仍然更新本地状态
        }

        const data = await res.json();
        
        if (data.success) {
          // 更新 API 使用量
          const newUsed = apiUsed + 1;
          setApiUsed(newUsed);
          return true;
        } else if (data.message?.includes('quota') || data.message?.includes('额度')) {
          return false;
        }

        // 其他情况，更新本地状态
        const newUsed = apiUsed + 1;
        setApiUsed(newUsed);
        return true;
      } catch (error) {
        console.error('Failed to record AI usage via API:', error);
        // API 失败，使用本地存储作为后备
        const newUsed = localUsed + 1;
        setLocalUsed(newUsed);
        writeLocalQuota({
          used: newUsed,
          month: getCurrentMonth(),
          updatedAt: new Date().toISOString(),
        });
        return true;
      }
    } else {
      // 未登录用户：更新本地存储
      const newUsed = localUsed + 1;
      setLocalUsed(newUsed);
      writeLocalQuota({
        used: newUsed,
        month: getCurrentMonth(),
        updatedAt: new Date().toISOString(),
      });
      return true;
    }
  }, [hasQuota, isLoggedIn, localUsed, apiUsed]);

  /**
   * 重置额度（手动触发，通常用于新月份）
   */
  const resetQuota = useCallback((): void => {
    const defaultData = getDefaultLocalData();
    setLocalUsed(0);
    setApiUsed(0);
    writeLocalQuota(defaultData);
  }, []);

  return {
    hasQuota,
    remaining,
    total: MONTHLY_FREE_QUOTA,
    used,
    recordUsage,
    resetQuota,
    isLoading,
    isLoggedIn,
  };
}

/**
 * 检查未登录用户是否还有 AI 润色额度
 * 用于非组件场景
 */
export function checkLocalAiQuota(): { hasQuota: boolean; remaining: number; total: number } {
  const data = readLocalQuota();
  const remaining = Math.max(0, MONTHLY_FREE_QUOTA - data.used);
  return {
    hasQuota: remaining > 0,
    remaining,
    total: MONTHLY_FREE_QUOTA,
  };
}

/**
 * 记录未登录用户的 AI 润色使用
 * 用于非组件场景
 */
export function recordLocalAiUsage(): boolean {
  const data = readLocalQuota();
  
  if (data.used >= MONTHLY_FREE_QUOTA) {
    return false;
  }

  const newData: LocalQuotaData = {
    used: data.used + 1,
    month: getCurrentMonth(),
    updatedAt: new Date().toISOString(),
  };

  writeLocalQuota(newData);
  return true;
}

export default useAiQuota;
