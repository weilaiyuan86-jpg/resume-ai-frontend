/**
 * 统一认证上下文
 * Unified Authentication Context
 */

import { useEffect, useState, type ReactNode, useCallback } from 'react';
import { authApi } from '@/lib/api';
import type { User } from '@/types';
import { AuthContext, checkCanAccessAdmin, type AuthState, type AuthContextValue } from './auth-core';

const STORAGE_KEY_USER = 'user';
const STORAGE_KEY_TOKEN = 'auth_token';

/**
 * 从存储中获取用户信息
 */
function getUserFromStorage(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY_USER);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    // 基本验证
    if (!parsed.email || !parsed.role) return null;
    return parsed as User;
  } catch {
    return null;
  }
}

/**
 * 保存认证信息到存储
 */
function saveAuthToStorage(user: User, token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  localStorage.setItem(STORAGE_KEY_TOKEN, token);
}

/**
 * 清除认证信息
 */
function clearAuthFromStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY_USER);
  localStorage.removeItem(STORAGE_KEY_TOKEN);
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoggedIn: false,
    isLoading: true,
    role: null,
  });

  /**
   * 初始化认证状态
   */
  useEffect(() => {
    const initAuth = async () => {
      const user = getUserFromStorage();
      const token = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_TOKEN) : null;

      if (user && token) {
        try {
          // 验证 token 是否有效（带超时）
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          
          try {
            const response = await authApi.getCurrentUser();
            clearTimeout(timeoutId);
            setState({
              user: response,
              isLoggedIn: true,
              isLoading: false,
              role: response.role,
            });
            return;
          } catch {
            // Token 无效或超时，清除认证信息
            clearAuthFromStorage();
          }
        } catch {
          // 忽略错误
        }
      }
      
      // 未登录状态
      clearAuthFromStorage();
      setState({
        user: null,
        isLoggedIn: false,
        isLoading: false,
        role: null,
      });
    };

    initAuth();
  }, []);

  /**
   * 监听存储变化（多标签页同步）
   */
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_USER || e.key === STORAGE_KEY_TOKEN) {
        const user = getUserFromStorage();
        setState(prev => ({
          ...prev,
          user,
          isLoggedIn: !!user,
          role: user?.role || null,
        }));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  /**
   * 登录
   */
  const login = useCallback(async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    const { user, token } = response;
    
    saveAuthToStorage(user, token);
    
    setState({
      user,
      isLoggedIn: true,
      isLoading: false,
      role: user.role,
    });

    // 触发自定义事件
    window.dispatchEvent(new CustomEvent('auth-changed', { detail: { user } }));
    return user;
  }, []);

  /**
   * 注册
   */
  const register = useCallback(async (email: string, password: string, name?: string) => {
    const response = await authApi.register({ email, password, name });
    const { user, token } = response;
    
    saveAuthToStorage(user, token);
    
    setState({
      user,
      isLoggedIn: true,
      isLoading: false,
      role: user.role,
    });

    window.dispatchEvent(new CustomEvent('auth-changed', { detail: { user } }));
    return user;
  }, []);

  /**
   * 登出
   */
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // 忽略登出错误
    }
    
    clearAuthFromStorage();
    
    setState({
      user: null,
      isLoggedIn: false,
      isLoading: false,
      role: null,
    });

    window.dispatchEvent(new CustomEvent('auth-changed'));
  }, []);

  /**
   * 刷新用户信息
   */
  const refreshUser = useCallback(async () => {
    try {
      const user = await authApi.getCurrentUser();
      setState(prev => ({
        ...prev,
        user,
        isLoggedIn: true,
        role: user.role,
      }));
    } catch {
      // 刷新失败，清除认证
      clearAuthFromStorage();
      setState({
        user: null,
        isLoggedIn: false,
        isLoading: false,
        role: null,
      });
    }
  }, []);

  const value: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    canAccessAdmin: checkCanAccessAdmin(state.role),
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
