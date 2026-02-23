/**
 * 骨架屏组件集合
 * 用于加载状态展示
 */

import * as React from 'react';
import { cn } from '@/lib/utils';

// 基础骨架屏
interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'card' | 'text' | 'circle' | 'avatar';
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  animate?: boolean;
  style?: React.CSSProperties;
}

export function Skeleton({
  className,
  variant = 'default',
  width,
  height,
  rounded = false,
  animate = true,
  style: externalStyle,
}: SkeletonProps) {
  const variantClasses = {
    default: 'bg-muted',
    card: 'bg-card border border-border rounded-lg',
    text: 'bg-muted rounded',
    circle: 'bg-muted rounded-full',
    avatar: 'bg-muted rounded-full',
  };

  const style: React.CSSProperties = {
    ...(externalStyle || {}),
  };
  if (width !== undefined) {
    style.width = typeof width === 'number' ? `${width}px` : width;
  }
  if (height !== undefined) {
    style.height = typeof height === 'number' ? `${height}px` : height;
  }

  return (
    <div
      className={cn(
        variantClasses[variant],
        animate && 'animate-pulse',
        rounded && 'rounded-lg',
        className
      )}
      style={style}
      aria-hidden="true"
    />
  );
}

// 文本骨架屏
export function TextSkeleton({
  lines = 3,
  className,
  lastLineWidth = '60%',
}: {
  lines?: number;
  className?: string;
  lastLineWidth?: string;
}) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'w-full h-4 bg-muted rounded animate-pulse',
            i === lines - 1 && lastLineWidth !== '100%' && `w-[${lastLineWidth}]`
          )}
          style={i === lines - 1 && lastLineWidth !== '100%' ? { width: lastLineWidth } : undefined}
        />
      ))}
    </div>
  );
}

// 卡片骨架屏
export function CardSkeleton({
  hasImage = true,
  hasTitle = true,
  hasDescription = true,
  hasFooter = false,
  className,
}: {
  hasImage?: boolean;
  hasTitle?: boolean;
  hasDescription?: boolean;
  hasFooter?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn('bg-card border border-border rounded-lg p-4 space-y-4', className)}
      aria-hidden="true"
    >
      {hasImage && (
        <Skeleton
          variant="default"
          height={160}
          rounded
          className="w-full"
        />
      )}
      {hasTitle && (
        <Skeleton variant="text" height={24} className="w-3/4" />
      )}
      {hasDescription && (
        <TextSkeleton lines={2} lastLineWidth="40%" />
      )}
      {hasFooter && (
        <div className="flex items-center justify-between pt-2">
          <Skeleton variant="text" height={20} className="w-20" />
          <Skeleton variant="text" height={36} className="w-24 rounded-md" />
        </div>
      )}
    </div>
  );
}

// 头像骨架屏
export function AvatarSkeleton({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Skeleton
      variant="avatar"
      width={size}
      height={size}
      className={className}
    />
  );
}

// 列表骨架屏
export function ListSkeleton({
  items = 5,
  hasAvatar = false,
  hasAction = false,
  className,
}: {
  items?: number;
  hasAvatar?: boolean;
  hasAction?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)} aria-hidden="true">
      {Array.from({ length: items }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg"
        >
          {hasAvatar && <AvatarSkeleton size={40} />}
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" height={18} className="w-1/3" />
            <Skeleton variant="text" height={14} className="w-2/3" />
          </div>
          {hasAction && (
            <Skeleton variant="text" height={32} className="w-16 rounded-md" />
          )}
        </div>
      ))}
    </div>
  );
}

// 表格骨架屏
export function TableSkeleton({
  rows = 5,
  cols = 4,
  className,
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {/* Header */}
      <div className="flex gap-2 pb-2 border-b">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            height={20}
            className="flex-1"
          />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-2 py-2">
          {Array.from({ length: cols }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="text"
              height={16}
              className="flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// 定价卡片骨架屏
export function PricingCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        'bg-card border border-border rounded-xl p-6 space-y-6',
        className
      )}
      aria-hidden="true"
    >
      {/* Plan name */}
      <Skeleton variant="text" height={24} className="w-1/2 mx-auto" />
      
      {/* Price */}
      <div className="flex items-baseline justify-center gap-1">
        <Skeleton variant="text" height={20} className="w-8" />
        <Skeleton variant="text" height={48} className="w-24" />
        <Skeleton variant="text" height={16} className="w-16" />
      </div>
      
      {/* Features */}
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton variant="circle" width={20} height={20} />
            <Skeleton variant="text" height={16} className="flex-1" />
          </div>
        ))}
      </div>
      
      {/* Button */}
      <Skeleton variant="text" height={44} rounded className="w-full" />
    </div>
  );
}

// 全页骨架屏
export function PageSkeleton({
  hasHeader = true,
  hasHero = true,
  sections = 3,
  className,
}: {
  hasHeader?: boolean;
  hasHero?: boolean;
  sections?: number;
  className?: string;
}) {
  return (
    <div className={cn('min-h-screen bg-background', className)} aria-hidden="true">
      {/* Header */}
      {hasHeader && (
        <div className="h-16 border-b flex items-center px-4 gap-4">
          <Skeleton variant="text" height={32} className="w-32" />
          <div className="flex-1" />
          <Skeleton variant="text" height={36} className="w-24 rounded-md" />
        </div>
      )}
      
      {/* Hero */}
      {hasHero && (
        <div className="py-16 px-4 text-center space-y-6">
          <Skeleton variant="text" height={48} className="w-3/4 max-w-lg mx-auto" />
          <Skeleton variant="text" height={24} className="w-1/2 max-w-md mx-auto" />
          <div className="flex justify-center gap-4">
            <Skeleton variant="text" height={44} className="w-32 rounded-md" />
            <Skeleton variant="text" height={44} className="w-32 rounded-md" />
          </div>
        </div>
      )}
      
      {/* Sections */}
      <div className="px-4 py-8 space-y-8">
        {Array.from({ length: sections }).map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton variant="text" height={32} className="w-48" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, j) => (
                <CardSkeleton key={j} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skeleton;
