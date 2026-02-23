/**
 * 评分展示组件
 * 用于显示 ATS 检测分数，支持颜色分级
 */

import { cn } from '@/lib/utils';
import { getScoreColorScheme, getScoreGrade } from '@/constants/homepageData';
import { AnimatedProgress } from './AnimatedProgress';

interface ScoreDisplayProps {
  /** 分数 0-100 */
  score: number;
  /** 分数标签 */
  label?: string;
  /** 是否显示进度条 */
  showProgress?: boolean;
  /** 尺寸 */
  size?: 'sm' | 'md' | 'lg';
  /** 是否显示等级 */
  showGrade?: boolean;
  /** 自定义类名 */
  className?: string;
}

/**
 * 评分展示组件
 * 
 * 使用示例:
 * ```tsx
 * <ScoreDisplay score={75} label="ATS 兼容性" showProgress />
 * <ScoreDisplay score={82} size="lg" showGrade />
 * ```
 */
export function ScoreDisplay({
  score,
  label,
  showProgress = false,
  size = 'md',
  showGrade = false,
  className,
}: ScoreDisplayProps) {
  const colorScheme = getScoreColorScheme(score);
  const grade = getScoreGrade(score);

  const sizeClasses = {
    sm: {
      container: 'gap-2',
      score: 'text-xl',
      label: 'text-xs',
      grade: 'text-xs px-1.5 py-0.5',
    },
    md: {
      container: 'gap-3',
      score: 'text-2xl',
      label: 'text-sm',
      grade: 'text-sm px-2 py-0.5',
    },
    lg: {
      container: 'gap-4',
      score: 'text-4xl',
      label: 'text-base',
      grade: 'text-base px-3 py-1',
    },
  };

  const classes = sizeClasses[size];

  return (
    <div className={cn('flex flex-col', classes.container, className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className={cn('font-bold', colorScheme.text, classes.score)}>
            {score}
          </span>
          <span className="text-muted-foreground text-sm">/100</span>
          {showGrade && (
            <span
              className={cn(
                'font-semibold rounded bg-opacity-10',
                colorScheme.bg.replace('bg-', 'bg-opacity-10 '),
                colorScheme.text,
                classes.grade
              )}
            >
              {grade}
            </span>
          )}
        </div>
        {label && (
          <span className={cn('text-muted-foreground', classes.label)}>
            {label}
          </span>
        )}
      </div>
      {showProgress && (
        <AnimatedProgress
          value={score}
          color={colorScheme.bg}
          delay={300}
          className="mt-2"
        />
      )}
    </div>
  );
}

export default ScoreDisplay;
