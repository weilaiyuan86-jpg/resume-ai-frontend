/**
 * 前端类型定义导出
 * 从共享类型重新导出，方便组件使用
 */

export * from '../../shared/types';

// 前端特定的扩展类型
export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export interface ModalState {
  isOpen: boolean;
  data?: unknown;
}

export interface LoadingState {
  isLoading: boolean;
  error: Error | null;
  retry?: () => void;
}

// 重新导出 ErrorCodeType
export type { ErrorCodeType as ErrorCode } from '../../shared/types';
