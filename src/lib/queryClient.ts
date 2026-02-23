/**
 * React Query 客户端配置
 * React Query Client Configuration
 */

import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { toast } from 'sonner';

// 创建 QueryClient 实例
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error: unknown, query) => {
      // 全局错误处理
      if (query.meta?.errorMessage) {
        toast.error(query.meta.errorMessage as string);
      } else if (error instanceof Error && error.message) {
        toast.error(error.message);
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error: unknown, _variables, _context, mutation) => {
      // 全局错误处理
      if (mutation.meta?.errorMessage) {
        toast.error(mutation.meta.errorMessage as string);
      } else if (error instanceof Error && error.message) {
        toast.error(error.message);
      }
    },
    onSuccess: (_data, _variables, _context, mutation) => {
      // 全局成功提示
      if (mutation.meta?.successMessage) {
        toast.success(mutation.meta.successMessage as string);
      }
    },
  }),
  defaultOptions: {
    queries: {
      // 默认缓存时间：5分钟
      staleTime: 5 * 60 * 1000,
      // 错误重试次数
      retry: (failureCount, error: unknown) => {
        // 4xx 错误不重试
        if (
          typeof error === 'object' &&
          error !== null &&
          'statusCode' in error &&
          typeof (error as { statusCode: number }).statusCode === 'number'
        ) {
          const statusCode = (error as { statusCode: number }).statusCode;
          if (statusCode >= 400 && statusCode < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // 窗口重新聚焦时刷新
      refetchOnWindowFocus: false,
      // 网络重连时刷新
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});

// 查询键工厂 - 统一管理查询键
export const queryKeys = {
  // 仪表盘
  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
  },
  // 用户管理
  users: {
    all: ['users'] as const,
    list: (params?: { page?: number; limit?: number; search?: string; role?: string; status?: string }) =>
      [...queryKeys.users.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.users.all, 'detail', id] as const,
  },
  // 内容管理
  content: {
    all: ['content'] as const,
    posts: (params?: { category?: string; search?: string; page?: number; limit?: number }) =>
      [...queryKeys.content.all, 'posts', params] as const,
    post: (id: string) => [...queryKeys.content.all, 'post', id] as const,
    templates: (params?: { page?: number; limit?: number }) =>
      [...queryKeys.content.all, 'templates', params] as const,
    categories: () => [...queryKeys.content.all, 'categories'] as const,
  },
  // 关键词
  keywords: {
    all: ['keywords'] as const,
    configs: () => [...queryKeys.keywords.all, 'configs'] as const,
    stats: () => [...queryKeys.keywords.all, 'stats'] as const,
    research: (seed: string) => [...queryKeys.keywords.all, 'research', seed] as const,
  },
  // AI 图片
  images: {
    all: ['images'] as const,
    list: (params?: { page?: number; limit?: number; category?: string }) =>
      [...queryKeys.images.all, 'list', params] as const,
  },
  // 配置
  config: {
    all: ['config'] as const,
    site: () => [...queryKeys.config.all, 'site'] as const,
    appearance: () => [...queryKeys.config.all, 'appearance'] as const,
    payments: () => [...queryKeys.config.all, 'payments'] as const,
    ai: () => [...queryKeys.config.all, 'ai'] as const,
    features: () => [...queryKeys.config.all, 'features'] as const,
  },
};

// 乐观更新辅助函数
export const optimisticUpdate = {
  // 列表项更新
  updateListItem: <T extends { id: string }>(
    queryKey: readonly unknown[],
    id: string,
    updater: (item: T) => T
  ) => {
    queryClient.setQueryData<{ items: T[] } | T[]>(queryKey, (old) => {
      if (!old) return old;
      
      // 处理 { items: T[] } 格式
      if ('items' in old) {
        return {
          ...old,
          items: old.items.map((item) =>
            item.id === id ? updater(item) : item
          ),
        };
      }
      
      // 处理 T[] 格式
      return old.map((item) =>
        item.id === id ? updater(item) : item
      );
    });
  },

  // 列表项删除
  removeListItem: <T extends { id: string }>(
    queryKey: readonly unknown[],
    id: string
  ) => {
    queryClient.setQueryData<{ items: T[] } | T[]>(queryKey, (old) => {
      if (!old) return old;
      
      if ('items' in old) {
        return {
          ...old,
          items: old.items.filter((item) => item.id !== id),
        };
      }
      
      return old.filter((item) => item.id !== id);
    });
  },

  // 列表项添加
  addListItem: <T>(
    queryKey: readonly unknown[],
    item: T,
    prepend = true
  ) => {
    queryClient.setQueryData<{ items: T[] } | T[]>(queryKey, (old) => {
      if (!old) return { items: [item] } as { items: T[] };
      
      if ('items' in old) {
        return {
          ...old,
          items: prepend ? [item, ...old.items] : [...old.items, item],
        };
      }
      
      return prepend ? [item, ...old] : [...old, item];
    });
  },
};

// 分页数据处理辅助
export const paginationUtils = {
  // 合并分页数据（用于无限滚动）
  mergePages: <T>(pages: { items: T[]; nextPage?: number }[]) => {
    const items = pages.flatMap((page) => page.items);
    const lastPage = pages[pages.length - 1];
    return {
      items,
      nextPage: lastPage?.nextPage,
    };
  },

  // 提取分页参数
  getPageParams: (pageParam: unknown) => {
    if (typeof pageParam === 'object' && pageParam !== null) {
      return pageParam as { page: number; limit: number };
    }
    return { page: 1, limit: 20 };
  },
};

// 缓存失效策略
export const cacheInvalidation = {
  // 用户相关操作后失效的查询
  onUserChange: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  },
  
  // 内容相关操作后失效的查询
  onContentChange: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.content.all });
  },
  
  // 配置变更后失效的查询
  onConfigChange: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.config.all });
  },
  
  // 关键词相关操作后失效的查询
  onKeywordChange: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.keywords.all });
  },
};
