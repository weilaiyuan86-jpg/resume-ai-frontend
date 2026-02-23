/**
 * 加载状态组件
 * Loading State Components
 * 
 * 提供统一的加载状态显示
 */

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 页面级加载
 */
interface PageLoaderProps {
  message?: string;
  className?: string;
}

export function PageLoader({ message = '加载中...', className = '' }: PageLoaderProps) {
  return (
    <div className={cn("min-h-screen bg-background flex items-center justify-center", className)}>
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

/**
 * 内容级加载（骨架屏）
 */
interface ContentSkeletonProps {
  lines?: number;
  className?: string;
}

export function ContentSkeleton({ lines = 3, className = '' }: ContentSkeletonProps) {
  return (
    <div className={cn("space-y-3 animate-pulse", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-4 bg-muted rounded",
            i === lines - 1 ? "w-3/4" : "w-full"
          )}
        />
      ))}
    </div>
  );
}

/**
 * 按钮加载状态
 */
interface ButtonLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ButtonLoader({ size = 'md', className = '' }: ButtonLoaderProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <Loader2 className={cn("animate-spin text-current", sizeClasses[size], className)} />
  );
}

/**
 * 卡片加载状态
 */
interface CardSkeletonProps {
  count?: number;
  className?: string;
}

export function CardSkeleton({ count = 3, className = '' }: CardSkeletonProps) {
  return (
    <div className={cn("grid gap-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-6 space-y-3 animate-pulse">
          <div className="h-4 bg-muted rounded w-1/4" />
          <div className="h-8 bg-muted rounded w-3/4" />
          <div className="flex gap-2">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-4 bg-muted rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * 表格加载状态
 */
interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({ rows = 5, columns = 4, className = '' }: TableSkeletonProps) {
  return (
    <div className={cn("space-y-3 animate-pulse", className)}>
      {/* 表头 */}
      <div className="flex gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-4 bg-muted rounded flex-1" />
        ))}
      </div>
      {/* 表格行 */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="h-10 bg-muted rounded flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * 图表加载状态
 */
export function ChartSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={cn("space-y-4 animate-pulse", className)}>
      <div className="h-4 bg-muted rounded w-1/4" />
      <div className="h-64 bg-muted rounded" />
      <div className="flex justify-between">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-4 bg-muted rounded w-8" />
        ))}
      </div>
    </div>
  );
}

/**
 * 全屏加载遮罩
 */
interface LoadingOverlayProps {
  message?: string;
  show?: boolean;
}

export function LoadingOverlay({ message = '加载中...', show = true }: LoadingOverlayProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-card rounded-xl p-8 shadow-lg text-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export default {
  PageLoader,
  ContentSkeleton,
  ButtonLoader,
  CardSkeleton,
  TableSkeleton,
  ChartSkeleton,
  LoadingOverlay,
};
