/**
 * 动画进度条组件
 * 用于 Hero、ReportDemo 等展示评分的场景
 */

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedProgressProps {
  /** 进度值 0-100 */
  value: number;
  /** 进度条颜色 */
  color?: string;
  /** 动画延迟（毫秒） */
  delay?: number;
  /** 自定义类名 */
  className?: string;
  /** 是否显示百分比文本 */
  showLabel?: boolean;
  /** 高度 */
  height?: 'sm' | 'md' | 'lg';
}

/**
 * 动画进度条组件
 * 
 * 使用示例:
 * ```tsx
 * <AnimatedProgress value={75} color="bg-green-500" delay={300} />
 * <AnimatedProgress value={60} showLabel height="lg" />
 * ```
 */
export function AnimatedProgress({
  value,
  color = 'bg-brand-orange',
  delay = 0,
  className,
  showLabel = false,
  height = 'sm',
}: AnimatedProgressProps) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  const heightClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'bg-gray-100 rounded-full overflow-hidden',
          heightClasses[height]
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-1000 ease-out', color)}
          style={{ width: `${width}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>0%</span>
          <span className="font-medium text-foreground">{value}%</span>
        </div>
      )}
    </div>
  );
}

export default AnimatedProgress;
