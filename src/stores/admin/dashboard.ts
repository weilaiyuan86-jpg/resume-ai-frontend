/**
 * 仪表盘状态管理
 * Dashboard Store
 */

import { create } from 'zustand';
import { adminApi } from '@/lib/api';

interface DashboardStats {
  totalUsers: number;
  totalResumes: number;
  totalChecks: number;
  todayVisits: number;
  todayNewUsers: number;
  conversionRate: number;
  recentActivity?: Array<{
    action: string;
    user: string;
    time: string;
  }>;
}

interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  fetchStats: () => Promise<void>;
  startAutoRefresh: (intervalMs?: number) => void;
  stopAutoRefresh: () => void;
}

let refreshInterval: ReturnType<typeof setInterval> | null = null;

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: null,
  loading: false,
  error: null,
  lastUpdated: null,

  fetchStats: async () => {
    set({ loading: true, error: null });
    try {
      const data = await adminApi.getDashboard();
      set({ 
        stats: data, 
        loading: false,
        lastUpdated: new Date()
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '获取数据失败',
        loading: false
      });
    }
  },

  startAutoRefresh: (intervalMs = 30000) => {
    // 清除现有定时器
    if (refreshInterval) {
      clearInterval(refreshInterval);
    }

    // 创建新的定时器
    refreshInterval = setInterval(() => {
      get().fetchStats();
    }, intervalMs);

    console.log(`Dashboard auto-refresh started: every ${intervalMs}ms`);
  },

  stopAutoRefresh: () => {
    if (refreshInterval) {
      clearInterval(refreshInterval);
      refreshInterval = null;
      console.log('Dashboard auto-refresh stopped');
    }
  },
}));

// 清理定时器
if (typeof window !== 'undefined') {
  window.addEventListener('unload', () => {
    const { stopAutoRefresh } = useDashboardStore.getState();
    stopAutoRefresh();
  });
}
