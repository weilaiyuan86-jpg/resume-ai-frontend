/**
 * 友好的错误提示组件
 * 提供具体的错误信息、原因和解决方案
 */

// import { useNavigate } from 'react-router-dom';
import { 
  XCircle, 
  AlertTriangle, 
  Info, 
  CheckCircle,
  ArrowRight,
  RefreshCw,
  Crown,
  Lock,
  WifiOff,
  ServerOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

// 错误类型定义
export type ErrorType = 
  | 'QUOTA_EXCEEDED'
  | 'AUTH_REQUIRED'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'VALIDATION_ERROR'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'PAYMENT_REQUIRED'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FORMAT'
  | 'GENERIC';

// 错误配置接口
interface ErrorConfig {
  icon: typeof XCircle;
  title: string;
  titleEn: string;
  defaultMessage: string;
  defaultMessageEn: string;
  action?: {
    label: string;
    labelEn: string;
    href?: string;
    onClick?: () => void;
  };
  showRetry?: boolean;
}

// 错误配置映射
const errorConfigs: Record<ErrorType, ErrorConfig> = {
  QUOTA_EXCEEDED: {
    icon: Crown,
    title: '次数已用完',
    titleEn: 'Quota Exceeded',
    defaultMessage: '您的使用次数已达到上限，升级会员可解锁更多功能。',
    defaultMessageEn: 'You\'ve reached your usage limit. Upgrade to unlock more features.',
    action: {
      label: '升级会员',
      labelEn: 'Upgrade Now',
      href: '/pricing',
    },
  },
  AUTH_REQUIRED: {
    icon: Lock,
    title: '需要登录',
    titleEn: 'Login Required',
    defaultMessage: '请先登录以继续使用此功能。',
    defaultMessageEn: 'Please log in to continue using this feature.',
    action: {
      label: '立即登录',
      labelEn: 'Log In',
      href: '/login',
    },
  },
  NETWORK_ERROR: {
    icon: WifiOff,
    title: '网络连接失败',
    titleEn: 'Connection Error',
    defaultMessage: '无法连接到服务器，请检查您的网络连接。',
    defaultMessageEn: 'Unable to connect to server. Please check your internet connection.',
    showRetry: true,
  },
  SERVER_ERROR: {
    icon: ServerOff,
    title: '服务器错误',
    titleEn: 'Server Error',
    defaultMessage: '服务器暂时不可用，我们正在努力修复中。请稍后再试。',
    defaultMessageEn: 'Server is temporarily unavailable. Please try again later.',
    showRetry: true,
  },
  VALIDATION_ERROR: {
    icon: AlertTriangle,
    title: '输入信息有误',
    titleEn: 'Validation Error',
    defaultMessage: '请检查您输入的信息是否正确。',
    defaultMessageEn: 'Please check if your input is correct.',
  },
  PERMISSION_DENIED: {
    icon: Lock,
    title: '权限不足',
    titleEn: 'Permission Denied',
    defaultMessage: '您没有权限执行此操作。',
    defaultMessageEn: 'You don\'t have permission to perform this action.',
    action: {
      label: '了解会员权益',
      labelEn: 'View Plans',
      href: '/pricing',
    },
  },
  NOT_FOUND: {
    icon: Info,
    title: '内容不存在',
    titleEn: 'Not Found',
    defaultMessage: '您查找的内容不存在或已被删除。',
    defaultMessageEn: 'The content you\'re looking for doesn\'t exist or has been removed.',
  },
  RATE_LIMITED: {
    icon: AlertTriangle,
    title: '请求过于频繁',
    titleEn: 'Too Many Requests',
    defaultMessage: '您的操作过于频繁，请稍后再试。',
    defaultMessageEn: 'You\'re doing that too often. Please try again later.',
    showRetry: true,
  },
  PAYMENT_REQUIRED: {
    icon: Crown,
    title: '需要付费',
    titleEn: 'Payment Required',
    defaultMessage: '此功能需要付费才能使用。',
    defaultMessageEn: 'This feature requires payment to use.',
    action: {
      label: '查看定价',
      labelEn: 'View Pricing',
      href: '/pricing',
    },
  },
  FILE_TOO_LARGE: {
    icon: AlertTriangle,
    title: '文件过大',
    titleEn: 'File Too Large',
    defaultMessage: '文件大小超过限制（最大 10MB），请压缩后重试。',
    defaultMessageEn: 'File size exceeds limit (max 10MB). Please compress and try again.',
  },
  UNSUPPORTED_FORMAT: {
    icon: AlertTriangle,
    title: '不支持的格式',
    titleEn: 'Unsupported Format',
    defaultMessage: '请上传 PDF、DOC 或 DOCX 格式的文件。',
    defaultMessageEn: 'Please upload a PDF, DOC, or DOCX file.',
  },
  GENERIC: {
    icon: XCircle,
    title: '操作失败',
    titleEn: 'Something Went Wrong',
    defaultMessage: '操作未能完成，请重试。',
    defaultMessageEn: 'The operation could not be completed. Please try again.',
    showRetry: true,
  },
};

// 检测错误类型
export function detectErrorType(error: unknown): ErrorType {
  const err = error as {
    code?: string;
    message?: string;
    response?: {
      status?: number;
      data?: {
        error?: {
          code?: string;
          message?: string;
        };
      };
    };
  } | null | undefined;

  const errorCode = err?.code || err?.response?.data?.error?.code;
  const statusCode = err?.response?.status;
  const message = err?.message || err?.response?.data?.error?.message || '';
  
  // 根据错误码判断
  if (errorCode === 'QUOTA_EXCEEDED' || message.includes('quota') || message.includes('limit')) {
    return 'QUOTA_EXCEEDED';
  }
  if (errorCode === 'AUTH_REQUIRED' || statusCode === 401 || message.includes('unauthorized')) {
    return 'AUTH_REQUIRED';
  }
  if (errorCode === 'PERMISSION_DENIED' || statusCode === 403) {
    return 'PERMISSION_DENIED';
  }
  if (statusCode === 404 || message.includes('not found')) {
    return 'NOT_FOUND';
  }
  if (errorCode === 'RATE_LIMITED' || statusCode === 429) {
    return 'RATE_LIMITED';
  }
  if (statusCode === 413 || message.includes('too large') || message.includes('size')) {
    return 'FILE_TOO_LARGE';
  }
  if (statusCode === 402 || errorCode === 'PAYMENT_REQUIRED') {
    return 'PAYMENT_REQUIRED';
  }
  if (statusCode && statusCode >= 500) {
    return 'SERVER_ERROR';
  }
  if (err?.code === 'ERR_NETWORK' || err?.code === 'ECONNABORTED' || message.includes('network')) {
    return 'NETWORK_ERROR';
  }
  if (statusCode === 400 || statusCode === 422) {
    return 'VALIDATION_ERROR';
  }
  
  return 'GENERIC';
}

// 显示友好错误提示
export function showFriendlyError(
  error: unknown,
  options?: {
    type?: ErrorType;
    message?: string;
    messageEn?: string;
    onRetry?: () => void;
    isEnglish?: boolean;
  }
): void {
  const errorType = options?.type || detectErrorType(error);
  const config = errorConfigs[errorType];
  const isEnglish = options?.isEnglish ?? (typeof localStorage !== 'undefined' && localStorage.getItem('i18nextLng') === 'en');
  
  const title = isEnglish ? config.titleEn : config.title;
  const description = isEnglish 
    ? (options?.messageEn || config.defaultMessageEn)
    : (options?.message || config.defaultMessage || (error instanceof Error ? error.message : ''));

  const Icon = config.icon;

  toast.error(
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Icon className="w-5 h-5 text-red-500 flex-shrink-0" />
        <span className="font-semibold">{title}</span>
      </div>
      <p className="text-sm text-gray-600 ml-7">{description}</p>
      
      {/* 操作按钮 */}
      {(config.action || config.showRetry) && (
        <div className="flex gap-2 ml-7 mt-1">
          {config.action && (
            <Button
              size="sm"
              className="bg-brand-orange hover:bg-brand-orange/90 text-white text-xs"
              onClick={() => {
                if (config.action!.onClick) {
                  config.action!.onClick!();
                } else if (config.action!.href) {
                  window.location.href = config.action!.href;
                }
              }}
            >
              {isEnglish ? config.action.labelEn : config.action.label}
              <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          )}
          {config.showRetry && options?.onRetry && (
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={options.onRetry}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              {isEnglish ? 'Try Again' : '重试'}
            </Button>
          )}
        </div>
      )}
    </div>,
    {
      duration: 5000,
      className: 'border-l-4 border-red-500',
    }
  );
}

// 显示成功提示
export function showFriendlySuccess(
  title: string,
  titleEn: string,
  message?: string,
  messageEn?: string,
  options?: {
    action?: {
      label: string;
      labelEn: string;
      onClick: () => void;
    };
  }
) {
  const isEnglish = typeof localStorage !== 'undefined' && localStorage.getItem('i18nextLng') === 'en';
  
  toast.success(
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
        <span className="font-semibold">{isEnglish ? titleEn : title}</span>
      </div>
      {(isEnglish ? messageEn : message) && (
        <p className="text-sm text-gray-600 ml-7">{isEnglish ? messageEn : message}</p>
      )}
      {options?.action && (
        <Button
          size="sm"
          variant="outline"
          className="ml-7 mt-1 text-xs w-fit"
          onClick={options.action.onClick}
        >
          {isEnglish ? options.action.labelEn : options.action.label}
        </Button>
      )}
    </div>,
    {
      duration: 3000,
      className: 'border-l-4 border-green-500',
    }
  );
}

// 显示信息提示
export function showFriendlyInfo(
  title: string,
  titleEn: string,
  message?: string,
  messageEn?: string
) {
  const isEnglish = typeof localStorage !== 'undefined' && localStorage.getItem('i18nextLng') === 'en';
  
  toast(
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />
        <span className="font-semibold">{isEnglish ? titleEn : title}</span>
      </div>
      {(isEnglish ? messageEn : message) && (
        <p className="text-sm text-gray-600 ml-7">{isEnglish ? messageEn : message}</p>
      )}
    </div>,
    {
      duration: 4000,
      className: 'border-l-4 border-blue-500',
    }
  );
}

// 显示警告提示
export function showFriendlyWarning(
  title: string,
  titleEn: string,
  message?: string,
  messageEn?: string
) {
  const isEnglish = typeof localStorage !== 'undefined' && localStorage.getItem('i18nextLng') === 'en';
  
  toast.warning(
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
        <span className="font-semibold">{isEnglish ? titleEn : title}</span>
      </div>
      {(isEnglish ? messageEn : message) && (
        <p className="text-sm text-gray-600 ml-7">{isEnglish ? messageEn : message}</p>
      )}
    </div>,
    {
      duration: 4000,
      className: 'border-l-4 border-amber-500',
    }
  );
}

export default {
  showError: showFriendlyError,
  showSuccess: showFriendlySuccess,
  showInfo: showFriendlyInfo,
  showWarning: showFriendlyWarning,
  detectErrorType,
};
