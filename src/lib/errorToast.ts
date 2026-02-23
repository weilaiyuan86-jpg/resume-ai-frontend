/**
 * 统一的错误提示工具
 * Unified Error Toast Utility
 * 
 * 提供友好的错误提示，包含错误原因和解决方案
 */

import { toast } from 'sonner';
import type { NavigateFunction } from 'react-router-dom';

interface ErrorToastOptions {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

/**
 * 权益相关错误
 */
export const showEntitlementError = (
  featureName: string,
  remaining: number,
  navigate?: NavigateFunction
) => {
  const options: ErrorToastOptions = {
    title: '次数已用完',
    description: `您的${featureName}次数已用完`,
    duration: 5000,
  };

  if (remaining === 0) {
    options.description = `您的${featureName}次数已用完，请升级套餐或明日再来`;
    
    if (navigate) {
      options.action = {
        label: '升级套餐',
        onClick: () => navigate('/pricing'),
      };
    }
  } else if (remaining > 0 && remaining <= 2) {
    options.description = `您的${featureName}剩余次数不足（${remaining}次），建议升级套餐`;
    options.title = '剩余次数不足';
    
    if (navigate) {
      options.action = {
        label: '查看套餐',
        onClick: () => navigate('/pricing'),
      };
    }
  }

  toast.error(options.title, options);
};

/**
 * 登录相关错误
 */
export const showLoginError = (navigate?: NavigateFunction) => {
  toast.error('请先登录', {
    description: '此功能需要登录后才能使用',
    action: navigate ? {
      label: '立即登录',
      onClick: () => navigate('/login'),
    } : undefined,
    duration: 5000,
  });
};

/**
 * 网络错误
 */
export const showNetworkError = (customMessage?: string) => {
  toast.error('网络错误', {
    description: customMessage || '请检查网络连接后重试',
    duration: 5000,
  });
};

/**
 * API 错误
 */
export const showApiError = (
  error: unknown,
  featureName?: string
) => {
  let title = '操作失败';
  let description = '请稍后重试';

  const err = error as { response?: { status?: number }; message?: string } | Error | null | undefined;

  if (err && 'response' in err && err.response?.status === 401) {
    title = '未授权';
    description = '请先登录后再试';
  } else if (err && 'response' in err && err.response?.status === 403) {
    title = '权限不足';
    description = featureName 
      ? `您需要升级套餐才能使用${featureName}`
      : '您的套餐不包含此功能';
  } else if (err && 'response' in err && err.response?.status === 429) {
    title = '请求过于频繁';
    description = '请稍后再试';
  } else if (err && 'message' in err && typeof err.message === 'string') {
    description = err.message;
  }

  toast.error(title, {
    description,
    duration: 5000,
  });
};

/**
 * 成功提示
 */
export const showSuccessToast = (
  message: string,
  options?: {
    description?: string;
    action?: { label: string; onClick: () => void };
  }
) => {
  toast.success(message, {
    description: options?.description,
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    duration: 3000,
  });
};

/**
 * 信息提示
 */
export const showInfoToast = (
  message: string,
  options?: {
    description?: string;
    duration?: number;
  }
) => {
  toast.info(message, {
    description: options?.description,
    duration: options?.duration || 3000,
  });
};

/**
 * 警告提示
 */
export const showWarningToast = (
  message: string,
  options?: {
    description?: string;
    action?: { label: string; onClick: () => void };
  }
) => {
  toast.warning(message, {
    description: options?.description,
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
    duration: 5000,
  });
};

/**
 * 加载提示
 */
export const showLoadingToast = (message: string) => {
  return toast.loading(message);
};

/**
 * 更新加载提示
 */
export const updateLoadingToast = (
  toastId: string | number,
  type: 'success' | 'error' | 'default',
  message: string
) => {
  const toastFunc = {
    success: toast.success,
    error: toast.error,
    default: toast,
  }[type];

  toastFunc(message, {
    id: toastId,
  });
};

export default {
  showEntitlementError,
  showLoginError,
  showNetworkError,
  showApiError,
  showSuccessToast,
  showInfoToast,
  showWarningToast,
  showLoadingToast,
  updateLoadingToast,
};
