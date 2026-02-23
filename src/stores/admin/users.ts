/**
 * 用户管理状态管理
 * User Management Store
 */

import { create } from 'zustand';
import { adminApi, type AdminUser, type AdminUserPagination } from '@/lib/api';

interface FetchParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
}

interface UserState {
  users: AdminUser[];
  pagination: AdminUserPagination;
  loading: boolean;
  error: string | null;
  fetchUsers: (params?: FetchParams) => Promise<void>;
  updateUserRole: (id: string, role: AdminUser['role']) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  loading: false,
  error: null,

  fetchUsers: async (params = {}) => {
    const { pagination } = get();
    set({ loading: true, error: null });
    
    try {
      const result = await adminApi.getUsers({
        page: params.page || pagination.page,
        limit: params.limit || pagination.limit,
        search: params.search,
      });
      
      set({ 
        users: result.users,
        pagination: result.pagination,
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : '获取用户失败',
        loading: false 
      });
    }
  },

  updateUserRole: async (id: string, role: AdminUser['role']) => {
    await adminApi.updateUser(id, { role });
    const { users } = get();
    set({
      users: users.map(u => (u.id === id ? { ...u, role } : u)),
    });
  },

  deleteUser: async (id: string) => {
    await adminApi.deleteUser(id);
    const { users } = get();
    set({
      users: users.filter(u => u.id !== id),
    });
  },

  setPage: (page: number) => {
    set(state => ({ 
      pagination: { ...state.pagination, page } 
    }));
  },

  setLimit: (limit: number) => {
    set(state => ({ 
      pagination: { ...state.pagination, limit, page: 1 } 
    }));
  },
}));
