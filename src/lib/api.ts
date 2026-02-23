/**
 * API 客户端封装
 * API Client
 *
 * 提供统一的 HTTP 请求处理和错误管理
 */

import type {
  ApiResponse,
  AtsCheckRequest,
  AtsCheckResponse,
  User,
  SiteConfig,
  UserRole,
} from '@/types';
import type { ErrorCodeType } from '@/types';

type ErrorCode = ErrorCodeType;

let API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// 本地开发环境强制使用相对路径，让 Vite 代理生效
if (typeof window !== 'undefined') {
  const origin = window.location.origin;
  const isLocalOrigin = /localhost|127\.0\.0\.1/.test(origin);
  const isAbsolute = /^https?:\/\//.test(API_BASE_URL);
  
  // 本地开发时，如果配置的是完整URL，改为相对路径使用代理
  if (isLocalOrigin && isAbsolute) {
    API_BASE_URL = '/api';
  }
  
  // 生产环境安全检查
  const isProdOrigin = !isLocalOrigin;
  if (isProdOrigin && (API_BASE_URL.includes('localhost') || isAbsolute)) {
    API_BASE_URL = '/api';
  }
}
const REQUEST_TIMEOUT = 30000; // 30 秒
const MAX_RETRIES = 3; // 最大重试次数
const RETRY_DELAY = 1000; // 初始重试延迟（毫秒）

// 自定义错误类
export class ApiError extends Error {
  code: ErrorCode;
  details?: Record<string, string[]>;
  statusCode: number;
  
  constructor(
    code: ErrorCode,
    message: string,
    details?: Record<string, string[]>,
    statusCode: number = 500
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.statusCode = statusCode;
  }
}

// 请求拦截器类型
interface RequestConfig extends RequestInit {
  timeout?: number;
  skipAuth?: boolean;
  retries?: number;
}

/**
 * 获取认证 Token
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token');
}

/**
 * 清除认证信息
 */
function clearAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
}

/**
 * 延迟函数
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 处理响应
 */
async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');

  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text().catch(() => '');
    console.error(
      '[API] 非JSON响应:',
      response.url,
      '状态:',
      response.status,
      'Content-Type:',
      contentType,
      '内容片段:',
      text.substring(0, 200),
    );
    const message =
      response.status >= 500
        ? '服务器开小差了，请稍后重试'
        : '请求失败，请稍后重试';
    throw new ApiError(
      'INTERNAL_ERROR' as ErrorCode,
      message,
      {
        raw: [text.substring(0, 200)],
        contentType: [contentType || 'unknown'],
      },
      response.status,
    );
  }

  let data: ApiResponse<T>;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      'INTERNAL_ERROR' as ErrorCode,
      '解析响应失败',
      undefined,
      500
    );
  }

  // 请求失败
  if (!data.success) {
    const errorCode = data.error?.code || 'INTERNAL_ERROR';
    const errorMessage = data.error?.message || '请求失败';
    throw new ApiError(
      errorCode as ErrorCode,
      errorMessage,
      data.error?.details,
      response.status
    );
  }

  return data.data as T;
}

/**
 * 处理网络错误
 */
function handleNetworkError(error: unknown): never {
  if (error instanceof ApiError) {
    throw error;
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    throw new ApiError(
      'SERVICE_UNAVAILABLE' as ErrorCode,
      '网络连接失败，请检查网络设置',
      undefined,
      503
    );
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      throw new ApiError(
        'SERVICE_UNAVAILABLE' as ErrorCode,
        '请求超时，请稍后重试',
        undefined,
        408
      );
    }
  }

  throw new ApiError(
    'INTERNAL_ERROR' as ErrorCode,
    '发生未知错误，请稍后重试',
    undefined,
    500
  );
}

/**
 * 指数退避重试
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number,
  context: string
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // 如果是 4xx 错误，不重试
      if (error instanceof ApiError && error.statusCode >= 400 && error.statusCode < 500) {
        throw error;
      }

      // 如果是最后一次尝试，直接抛出错误
      if (attempt === maxRetries - 1) {
        break;
      }

      // 指数退避：1s, 2s, 4s
      const delayTime = RETRY_DELAY * Math.pow(2, attempt);
      console.warn(
        `[API] ${context} 失败，${delayTime / 1000}s 后重试 (${attempt + 1}/${maxRetries})`,
      );
      await delay(delayTime);
    }
  }

  throw handleNetworkError(lastError);
}

/**
 * 基础请求函数
 */
async function request<T>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> {
  const { timeout = REQUEST_TIMEOUT, skipAuth = false, retries = MAX_RETRIES, ...restConfig } =
    config;

  // 构建完整 URL
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  // 构建请求头
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...((restConfig.headers as Record<string, string>) || {}),
  };

  // 添加认证头（仅在需要认证时）
  if (!skipAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // 创建 AbortController 用于超时控制
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const makeRequest = async () => {
    const response = await fetch(url, {
      ...restConfig,
      headers,
      signal: controller.signal,
      credentials: 'include', // 支持httpOnly cookie跨域发送
    });

    clearTimeout(timeoutId);

    // 处理 401 未授权（仅对需要认证的请求触发全局登出/跳转）
    if (response.status === 401 && !skipAuth) {
      clearAuth();
      const currentPath =
        typeof window !== 'undefined'
          ? window.location.pathname + window.location.search + window.location.hash
          : '/';
      const isEnglishPath = currentPath.startsWith('/en');
      const loginPath = isEnglishPath ? '/en/login' : '/login';
      const redirectUrl = encodeURIComponent(currentPath);
      setTimeout(() => {
        window.location.href = `${loginPath}?redirect=${redirectUrl}`;
      }, 0);
      throw new ApiError(
        'UNAUTHORIZED' as ErrorCode,
        '登录已过期，请重新登录',
        undefined,
        401
      );
    }

    // 处理 403 禁止访问
    if (response.status === 403) {
      throw new ApiError(
        'FORBIDDEN' as ErrorCode,
        '无权访问该资源',
        undefined,
        403
      );
    }

    return handleResponse<T>(response);
  };

  try {
    return await makeRequest();
  } catch (error) {
    clearTimeout(timeoutId);
    
    // 网络错误，使用重试机制
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return withRetry(
        async () => {
          const retryController = new AbortController();
          const retryTimeoutId = setTimeout(() => retryController.abort(), timeout);
          
          try {
            const retryResponse = await fetch(url, {
              ...restConfig,
              headers,
              signal: retryController.signal,
            });
            clearTimeout(retryTimeoutId);
            return handleResponse<T>(retryResponse);
          } catch (retryError) {
            clearTimeout(retryTimeoutId);
            throw retryError;
          }
        },
        retries,
        `${config.method || 'GET'} ${endpoint}`
      );
    }
    
    handleNetworkError(error);
  }
}

/**
 * API 客户端
 */
export const api = {
  /**
   * GET 请求
   */
  get: <T>(endpoint: string, config?: RequestConfig) =>
    request<T>(endpoint, { ...config, method: 'GET' }),

  /**
   * POST 请求
   */
  post: <T>(endpoint: string, data?: unknown, config?: RequestConfig) =>
    request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * PUT 请求
   */
  put: <T>(endpoint: string, data?: unknown, config?: RequestConfig) =>
    request<T>(endpoint, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * PATCH 请求
   */
  patch: <T>(endpoint: string, data?: unknown, config?: RequestConfig) =>
    request<T>(endpoint, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  /**
   * DELETE 请求
   */
  delete: <T>(endpoint: string, config?: RequestConfig) =>
    request<T>(endpoint, { ...config, method: 'DELETE' }),

  /**
   * 上传文件
   */
  upload: async <T>(
    endpoint: string,
    file: File,
    onProgress?: (progress: number) => void,
    timeout = 60000 // 默认60秒超时
  ): Promise<T> => {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${API_BASE_URL}${endpoint}`;
    const token = getAuthToken();

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      let isCompleted = false;

      // 设置超时
      if (timeout > 0) {
        timeoutId = setTimeout(() => {
          if (!isCompleted) {
            isCompleted = true;
            xhr.abort();
            reject(
              new ApiError(
                'SERVICE_UNAVAILABLE' as ErrorCode,
                '上传超时，请重试',
                undefined,
                408
              )
            );
          }
        }, timeout);
      }

      // 清理函数
      const cleanup = () => {
        isCompleted = true;
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      };

      // 上传进度
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            onProgress(progress);
          }
        });
      }

      xhr.addEventListener('load', () => {
        cleanup();

        if (xhr.status >= 200 && xhr.status < 300) {
          // 检查 Content-Type
          const contentType = xhr.getResponseHeader('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            reject(
              new ApiError(
                'INTERNAL_ERROR' as ErrorCode,
                '服务器返回了非 JSON 响应',
                undefined,
                xhr.status
              )
            );
            return;
          }

          try {
            const data = JSON.parse(xhr.responseText);
            if (data.success) {
              resolve(data.data);
            } else {
              // 空值检查
              const errorCode = data.error?.code || 'INTERNAL_ERROR';
              const errorMessage = data.error?.message || '未知错误';
              reject(
                new ApiError(
                  errorCode as ErrorCode,
                  errorMessage,
                  data.error?.details,
                  xhr.status
                )
              );
            }
          } catch {
            reject(
              new ApiError(
                'INTERNAL_ERROR' as ErrorCode,
                '解析响应失败',
                undefined,
                500
              )
            );
          }
        } else if (xhr.status === 401) {
          clearAuth();
          const currentPath =
            typeof window !== 'undefined'
              ? window.location.pathname +
                window.location.search +
                window.location.hash
              : '/';
          const isEnglishPath = currentPath.startsWith('/en');
          const loginPath = isEnglishPath ? '/en/login' : '/login';
          const redirectUrl = encodeURIComponent(currentPath);
          setTimeout(() => {
            window.location.href = `${loginPath}?redirect=${redirectUrl}`;
          }, 0);
          reject(
            new ApiError('UNAUTHORIZED' as ErrorCode, '登录已过期', undefined, 401)
          );
        } else {
          reject(
            new ApiError(
              'INTERNAL_ERROR' as ErrorCode,
              `HTTP ${xhr.status}`,
              undefined,
              xhr.status
            )
          );
        }
      });

      xhr.addEventListener('error', () => {
        cleanup();
        reject(
          new ApiError(
            'SERVICE_UNAVAILABLE' as ErrorCode,
            '网络请求失败',
            undefined,
            503
          )
        );
      });

      xhr.addEventListener('abort', () => {
        cleanup();
        // 只有非超时引起的 abort 才报错
        if (!isCompleted) {
          reject(
            new ApiError(
              'SERVICE_UNAVAILABLE' as ErrorCode,
              '请求已取消',
              undefined,
              408
            )
          );
        }
      });

      xhr.open('POST', url);
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      xhr.send(formData);
    });
  },
};

// ============================================
// 业务 API 封装
// ============================================

/**
 * 认证相关 API
 */
export const authApi = {
  /**
   * 用户注册
   */
  register: (data: { email: string; password: string; name?: string }) =>
    api.post<{ user: User; token: string }>('/auth/register', data, { skipAuth: true }),

  /**
   * 用户登录
   */
  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/auth/login', data, { skipAuth: true }),

  /**
   * 退出登录
   */
  logout: () => api.post('/auth/logout'),

  /**
   * 获取当前用户
   */
  getCurrentUser: () => api.get<User>('/auth/me'),

  /**
   * 刷新 Token
   */
  refreshToken: (token: string) =>
    api.post<{ token: string }>('/auth/refresh', { token }, { skipAuth: true }),

  /**
   * 忘记密码
   */
  forgotPassword: (data: { email: string }) =>
    api.post('/auth/password/forgot', data, { skipAuth: true }),

  /**
   * 验证重置 Token
   */
  verifyResetToken: (token: string) =>
    api.get(`/auth/password/reset/verify/${token}`, { skipAuth: true }),

  /**
   * 重置密码
   */
  resetPassword: (token: string, data: { password: string }) =>
    api.post(`/auth/password/reset/${token}`, data, { skipAuth: true }),
};

/**
 * ATS 检测相关 API
 */
export const atsApi = {
  /**
   * 执行 ATS 检测
   */
  check: (data: AtsCheckRequest) =>
    api.post<AtsCheckResponse>('/ai/ats-check', data),

  /**
   * AI 润色
   */
  polish: (data: { content: string; type: string; tone?: string }) =>
    api.post<{ polished: string; improvements: string[] }>('/ai/polish', data),
};

/**
 * 简历相关 API
 */
export const resumeApi = {
  /**
   * 获取简历列表
   */
  getList: () => api.get('/resume'),

  /**
   * 获取单个简历
   */
  getById: (id: string) => api.get(`/resume/${id}`),

  /**
   * 创建简历
   */
  create: (data: unknown) => api.post('/resume', data),

  /**
   * 更新简历
   */
  update: (id: string, data: unknown) => api.put(`/resume/${id}`, data),

  /**
   * 删除简历
   */
  delete: (id: string) => api.delete(`/resume/${id}`),

  /**
   * 解析简历文件
   */
  parse: (file: File, onProgress?: (progress: number) => void) =>
    api.upload('/resume/parse', file, onProgress),
};

/**
 * 配置相关 API
 */
export const configApi = {
  /**
   * 获取站点配置
   */
  getSiteConfig: () => api.get<{ config: SiteConfig }>('/config', { skipAuth: true }),

  /**
   * 更新站点配置
   */
  updateSiteConfig: (config: SiteConfig) => api.put('/config', config),

  getPaymentFlags: () =>
    api.get<{
      activeProviderId: string | null;
      useOnZh: boolean;
      useOnEn: boolean;
    }>('/config/payment-flags', { skipAuth: true }),
};

/**
 * AI 相关 API
 */
export const aiApi = {
  /**
   * 生成面试问题
   */
  generateInterviewQuestion: (data: {
    jobTitle: string;
    jobDescription?: string;
    questionType?: string;
    difficulty?: string;
  }) => api.post('/ai/interview-question', data),

  /**
   * 生成求职信
   */
  generateCoverLetter: (data: {
    resumeText: string;
    jobDescription: string;
    companyName: string;
    tone?: string;
  }) => api.post<{ coverLetter: string; highlights: string[] }>('/ai/cover-letter', data),

  /**
   * AI 聊天
   */
  chat: (data: { messages: Array<{ role: string; content: string }>; context?: string }) =>
    api.post<{ message: string; usage?: unknown }>('/ai/chat', data),
};

/**
 * 用户相关 API
 */
export const userApi = {
  /**
   * 获取用户统计数据
   */
  getStats: () =>
    api.get<{ resumes: number; applications: number; interviews: number; offers: number }>(
      '/user/stats',
    ),

  /**
   * 获取用户资料
   */
  getProfile: () =>
    api.get<{ email: string; fullName?: string; phone?: string; location?: string; plan?: string }>(
      '/user/profile',
    ),

  /**
   * 更新用户资料
   */
  updateProfile: (data: { fullName?: string; phone?: string; location?: string }) =>
    api.put<{ email: string; fullName?: string; phone?: string; location?: string; plan?: string }>(
      '/user/profile',
      data,
    ),

  /**
   * 上传头像
   */
  uploadAvatar: (file: File, onProgress?: (progress: number) => void) =>
    api.upload<{ avatarUrl: string }>('/user/avatar', file, onProgress),

  /**
   * 修改密码
   */
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/password/change', data),

  /**
   * 获取订单列表
   */
  getOrders: (params?: { page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    const queryString = searchParams.toString();
    const path = queryString ? `/orders?${queryString}` : '/orders';
    return api.get<{
      items: unknown[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(path);
  },

  /**
   * 获取订单详情
   */
  getOrderDetail: (orderId: string) =>
    api.get(`/orders/${orderId}`),
};

/**
 * 活动相关 API
 */
export const activityApi = {
  /**
   * 获取最近活动
   */
  getRecent: () => api.get<Array<{ id: string; action: string; target: string; date: string }>>('/activities/recent'),
};

/**
 * 支付相关 API
 */
export const paymentApi = {
  /**
   * 获取价格方案列表
   */
  getPlans: (region?: string, locale?: string) =>
    api.get<{
      plans: Array<{
        code: string;
        name: string;
        price: number;
        currency: string;
        interval: 'month' | 'year' | string;
        features?: string[];
        popular?: boolean;
      }>;
      currency: string;
    }>(`/payments/plans?region=${region || 'CN'}&locale=${locale || 'zh-CN'}`),

  /**
   * 创建结账会话
   */
  createCheckoutSession: (data: { planCode: string; locale: string; sourcePage?: string }) =>
    api.post<{ checkoutUrl: string; sessionId: string; orderNo: string }>('/payments/checkout', data),

  /**
   * 检查支付会话状态
   */
  checkSession: (sessionId: string) =>
    api.get<{
      status: 'pending' | 'paid' | 'failed' | string;
      order: {
        id: string;
        planName?: string;
        amount?: number;
        currency?: string;
      } | null;
    }>(`/payments/check-session?session_id=${sessionId}`),

  /**
   * 获取订单详情（通过订单号）
   */
  getOrder: (orderId: string) =>
    api.get<{ id: string; planName: string; amount: number }>(`/orders/${orderId}`),

  /**
   * 验证礼品卡
   */
  verifyGiftCard: (data: { code: string }) =>
    api.post<{ valid: boolean; amount?: number; message?: string }>('/payments/giftcard/verify', data),
};

export interface AdminUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  status: 'active' | 'disabled' | 'pending' | 'deleted';
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AdminUserEntitlements {
  userId: number;
  planType: string;
  planExpiresAt?: string | null;
  entitlements: Record<
    string,
    {
      limit: number;
      period: string;
      name: string;
      nameEn?: string;
      description?: string;
      unit?: string;
      currentUsage?: number;
    }
  >;
  usageCurrent?: Record<
    string,
    {
      count: number;
    }
  >;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminDashboardStats {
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

export interface AdminSecurityOverview {
  adminStatus: {
    totalUsers: number;
    adminUsers: number;
    adminRatio: number;
    todayNewUsers: number;
  };
  atsStats: {
    todayChecks: number;
    checks7d: number;
    heavyUsers24h: Array<{ key: string; count: number }>;
  };
  aiStats: {
    requests24h: number;
    errors24h: number;
    errorRate24h: number;
  };
  paymentStats: {
    paidOrders24h: number;
    failedOrders24h: number;
  };
  loginStats: {
    total24h: number;
    failed24h: number;
    failureRate24h: number;
    topFailedIps24h: Array<{ ip: string; count: number }>;
    topFailedUsers24h: Array<{ email: string; count: number }>;
  };
  ipStats: {
    topAtsIp24h: Array<{ ip: string; count: number }>;
    topLoginFailedIp24h: Array<{ ip: string; count: number }>;
  };
  regionStats: {
    topLocations: Array<{ location: string; count: number }>;
  };
  riskSummary: Array<{
    level: 'info' | 'warning';
    code: string;
    message: string;
  }>;
  generatedAt: string;
}

export interface AdminLoginFailure {
  email: string;
  ip: string | null;
  reason: string | null;
  success: boolean;
  createdAt: string;
}

export interface AdminBlockedIp {
  ip: string;
  reason: string | null;
  created_by?: string | null;
  created_at?: string;
}

export interface SystemMeta {
  version: string;
  frontendStack: string;
  backendStack: string;
  nodeVersion: string;
  database: string;
  lastUpdated: string;
  changelog: Array<{
    id: string;
    version: string;
    date: string;
    summary: string;
  }>;
}

export const adminApi = {
  getDashboard: () => api.get<AdminDashboardStats>('/admin/dashboard'),
  getSecurityOverview: () => api.get<AdminSecurityOverview>('/admin/security-overview'),
  getLoginFailures: (email: string, limit?: number) => {
    const params = new URLSearchParams();
    params.set('email', email);
    if (typeof limit === 'number') {
      params.set('limit', String(limit));
    }
    const queryString = params.toString();
    return api.get<AdminLoginFailure[]>(
      `/admin/security/login-failures${queryString ? `?${queryString}` : ''}`
    );
  },
  getBlockedIps: () => api.get<AdminBlockedIp[]>('/admin/security/blocked-ips'),
  blockIp: (ip: string, reason?: string) =>
    api.post<{ ip: string }>('/admin/security/block-ip', { ip, reason }),
  unblockIp: (ip: string) =>
    api.delete<{ ip: string }>(`/admin/security/block-ip/${encodeURIComponent(ip)}`),
  getUsers: (params?: { page?: number; limit?: number; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    const queryString = searchParams.toString();
    const path = queryString ? `/admin/users?${queryString}` : '/admin/users';
    return api.get<{ users: AdminUser[]; pagination: AdminUserPagination }>(path);
  },
  updateUser: (id: string, data: Partial<Pick<AdminUser, 'name' | 'email' | 'role' | 'status'>>) =>
    api.put<AdminUser>(`/admin/users/${id}`, data),
  resetUserPassword: (id: string, password: string) =>
    api.post(`/admin/users/${id}/reset-password`, { password }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getUserEntitlements: (userId: string) =>
    api.get<{
      user: {
        id: string;
        name: string;
        email: string;
        role: string;
        createdAt: string;
      };
      entitlements: AdminUserEntitlements;
      currentMonthUsage: Record<string, number>;
    }>(`/admin/entitlements/user/${userId}`),
  
  // 为用户升级/降级套餐
  upgradeUserPlan: (
    userId: string,
    data: {
      planType: 'free' | 'pro' | 'career';
      expiresAt?: string;
      reason?: string;
      lang?: string;
    }
  ) =>
    api.post<{
      success: boolean;
      message: string;
      data: AdminUserEntitlements;
    }>(`/admin/entitlements/user/${userId}/upgrade-plan`, data),
  
  // 调整用户单项权益
  adjustUserEntitlements: (
    userId: string,
    data: {
      adjustments: Array<{
        key: string;
        limit: number;
        period?: string;
      }>;
      expiresAt?: string;
      reason?: string;
      lang?: string;
    }
  ) =>
    api.post<{
      success: boolean;
      message: string;
      data: AdminUserEntitlements;
    }>(`/admin/entitlements/user/${userId}/adjust`, data),
  
  // 为用户添加奖励额度
  addUserBonus: (
    userId: string,
    data: {
      bonus: Record<string, number>;
      expiresAt?: string;
      reason?: string;
      lang?: string;
    }
  ) =>
    api.post<{
      success: boolean;
      message: string;
      data: AdminUserEntitlements;
    }>(`/admin/entitlements/user/${userId}/add-bonus`, data),
  
  // 获取用户权益操作日志
  getUserEntitlementLogs: (userId: string, params?: { limit?: number; offset?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    const queryString = searchParams.toString();
    return api.get<
      Array<{
        id: number;
        operationType: string;
        details: Record<string, unknown>;
        createdAt: string;
        admin: {
          name: string;
          email: string;
        };
      }>
    >(`/admin/entitlements/user/${userId}/operation-logs${queryString ? `?${queryString}` : ''}`);
  },
  
  // 网站配置
  getSiteConfig: () => api.get('/admin/config/site'),
  updateSiteConfig: (data: Record<string, unknown>) => api.put('/admin/config/site', data),
  
  // 功能开关
  getFeatureFlags: () => api.get('/admin/config/features'),
  updateFeatureFlags: (data: Record<string, unknown>) => api.put('/admin/config/features', data),
  
  // 外观设置
  getAppearance: () => api.get('/admin/config/appearance'),
  updateAppearance: (data: Record<string, unknown>) => api.put('/admin/config/appearance', data),
  
  // 支付配置
  getPaymentConfig: () => api.get('/admin/config/payments'),
  updatePaymentConfig: (data: Record<string, unknown>) => api.put('/admin/config/payments', data),
  
  // OAuth 配置
  getOAuthConfig: (provider: string) =>
    api.get(`/admin/config/oauth/${provider}`),
  updateOAuthConfig: (data: {
    provider: string;
    clientId: string;
    clientSecret?: string;
    enabled?: boolean;
    callbackURL?: string;
  }) => api.post('/admin/config/oauth', data),
  
  // AI 配置
  getAIConfig: () => api.get('/admin/config/ai'),
  updateAIConfig: (data: Record<string, unknown>) => api.put('/admin/config/ai', data),
  getSystemMeta: () => api.get<SystemMeta>('/admin/config/system-meta'),
  updateSystemMeta: (data: SystemMeta) =>
    api.put<SystemMeta>('/admin/config/system-meta', data),
  getSecurityAlertsConfig: () =>
    api.get<{
      adminRatioWarning: number;
      aiErrorRateWarning: number;
      loginFailureRateWarning: number;
      loginFailureMinTotal: number;
      loginSingleIpFailureWarning: number;
      emailAlertsEnabled: boolean;
      emailRecipients: string[];
    }>('/admin/config/security-alerts'),
  updateSecurityAlertsConfig: (data: {
    adminRatioWarning: number;
    aiErrorRateWarning: number;
    loginFailureRateWarning: number;
    loginFailureMinTotal: number;
    loginSingleIpFailureWarning: number;
    emailAlertsEnabled: boolean;
    emailRecipients: string[];
  }) => api.post('/admin/config/security-alerts', data),
  
  // 关键词配置（后台管理）
  getKeywordConfigs: () => api.get('/admin/keyword-configs'),
  saveKeywordConfig: (data: Record<string, unknown>) => api.post('/admin/keyword-configs', data),
  deleteKeywordConfig: (id: string) => api.delete(`/admin/keyword-configs/${id}`),
  
  // 关键词研究
  researchKeywords: (keyword: string, options?: Record<string, unknown>) => 
    api.post('/keywords/research', { keyword, ...options }),
  generateLongTail: (keyword: string, count?: number) => 
    api.post('/keywords/long-tail', { keyword, count }),
  analyzeKeyword: (keyword: string, language?: string) => 
    api.post('/keywords/analyze', { keyword, language }),
  getKeywordStats: () => api.get('/keywords/stats'),
  getKeywordGroups: () => api.get('/keywords/groups'),
  saveKeywordGroup: (data: Record<string, unknown>) => api.post('/keywords/groups', data),
  addKeywordToGroup: (
    groupId: string,
    data: { keywordId: string; isPrimary?: boolean; targetRank?: number; notes?: string }
  ) => api.post(`/keywords/groups/${groupId}/items`, data),
  removeKeywordFromGroup: (groupId: string, keywordId: string) =>
    api.delete(`/keywords/groups/${groupId}/items/${keywordId}`),
  
  // AI 图片生成
  generateImage: (data: { title: string; keywords?: string[]; category?: string; style?: string }) =>
    api.post('/images/generate', data),
  generateImagesBatch: (data: { title: string; keywords?: string[]; category?: string; count?: number }) =>
    api.post('/images/generate-batch', data),
  getGeneratedImages: (params?: { page?: number; limit?: number; category?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.category) searchParams.set('category', params.category);
    const queryString = searchParams.toString();
    return api.get(`/images${queryString ? `?${queryString}` : ''}`);
  },
  deleteImage: (id: string) => api.delete(`/images/${id}`),
  
  // 内容质量管理
  getContentQualityStats: () => api.get<{
    stats: unknown;
    summary?: unknown;
  }>('/content/quality/stats'),
  getContentQualityList: (params?: {
    status?: string;
    minScore?: number;
    maxScore?: number;
    search?: string;
    limit?: number;
    offset?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    return api.get<{
      items: unknown[];
      pagination?: {
        total: number;
        limit: number;
        offset: number;
      };
    }>(`/content/quality/list${queryString ? `?${queryString}` : ''}`);
  },
  optimizeContent: (id: string) =>
    api.post<{ success: boolean; message?: string }>(`/content/quality/optimize/${id}`),
  batchOptimizeContent: (postIds: string[]) =>
    api.post<{ success: boolean; message?: string }>(
      '/content/quality/batch-update',
      { postIds }
    ),
  getComments: (params?: {
    status?: string;
    search?: string;
    postId?: string;
    limit?: number;
    offset?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    return api.get<{
      items: Array<{
        id: string;
        postId: string;
        slug: string;
        titleZh?: string;
        titleEn?: string;
        authorName?: string;
        content: string;
        isApproved: boolean;
        createdAt: string;
      }>;
    }>(`/admin/comments${queryString ? `?${queryString}` : ''}`);
  },
  approveComment: (id: string) =>
    api.post<{ message: string }>(`/admin/comments/${id}/approve`),
  deleteComment: (id: string) => api.delete<{ message: string }>(`/admin/comments/${id}`),
};

export default api;
