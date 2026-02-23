/**
 * 统一加载状态组件
 * Unified Loading Component
 */

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LoadingProps {
  /**
   * 加载图标大小
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * 加载提示文字
   */
  text?: string;
  /**
   * 是否显示全屏遮罩
   */
  overlay?: boolean;
  /**
   * 自定义类名
   */
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

const textClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

/**
 * 基础加载组件
 */
export function Loading({
  size = 'md',
  text,
  overlay = false,
  className,
}: LoadingProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center',
        overlay && 'fixed inset-0 bg-black/50 z-50',
        className
      )}
      role="status"
      aria-live="polite"
      aria-label={text || '加载中'}
    >
      <Loader2
        className={cn(
          'animate-spin text-brand-orange',
          sizeClasses[size]
        )}
        aria-hidden="true"
      />
      {text && (
        <span className={cn('ml-3 font-medium text-foreground', textClasses[size])}>
          {text}
        </span>
      )}
    </div>
  );
}

/**
 * 页面级加载组件
 */
export function PageLoading({ text = '加载中...' }: { text?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loading size="lg" text={text} />
    </div>
  );
}

/**
 * 按钮内加载图标（用于按钮加载状态）
 */
export function ButtonLoading({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  return (
    <Loader2
      className={cn(
        'animate-spin',
        size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'
      )}
      aria-hidden="true"
    />
  );
}

/**
 * 卡片加载骨架屏
 */
export function Skeleton({
  className,
  variant = 'rect',
}: {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
}) {
  return (
    <div
      className={cn(
        'animate-pulse bg-muted',
        variant === 'circle' && 'rounded-full',
        variant === 'text' && 'h-4 w-full max-w-[200px]',
        className
      )}
      aria-hidden="true"
    />
  );
}

export default Loading;
