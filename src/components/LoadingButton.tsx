/**
 * 加载按钮组件
 * 带加载状态和成功状态的按钮
 */

import { Button } from '@/components/ui/button';
import { Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VariantProps } from 'class-variance-authority';
import { buttonVariants } from '@/components/ui/button-variants';
import * as React from 'react';

interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  isSuccess?: boolean;
  loadingText?: string;
  successText?: string;
  loadingIcon?: React.ReactNode;
  successIcon?: React.ReactNode;
  asChild?: boolean;
}

export function LoadingButton({
  children,
  isLoading = false,
  isSuccess = false,
  loadingText,
  successText,
  loadingIcon = <Loader2 className="w-4 h-4 animate-spin" />,
  successIcon = <Check className="w-4 h-4" />,
  disabled,
  className,
  variant = 'default',
  size = 'default',
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      disabled={disabled || isLoading}
      className={cn(
        'relative transition-all duration-200',
        isSuccess && 'bg-green-600 hover:bg-green-700',
        className
      )}
      variant={variant}
      size={size}
      {...props}
    >
      {/* Loading State */}
      {isLoading && (
        <span className="flex items-center gap-2">
          {loadingIcon}
          {loadingText || children}
        </span>
      )}
      
      {/* Success State */}
      {!isLoading && isSuccess && (
        <span className="flex items-center gap-2">
          {successIcon}
          {successText || children}
        </span>
      )}
      
      {/* Normal State */}
      {!isLoading && !isSuccess && children}
    </Button>
  );
}

// 带加载状态的图标按钮
interface LoadingIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  icon: React.ReactNode;
  loadingIcon?: React.ReactNode;
  asChild?: boolean;
}

export function LoadingIconButton({
  icon,
  isLoading = false,
  loadingIcon = <Loader2 className="w-4 h-4 animate-spin" />,
  disabled,
  children,
  className,
  variant = 'default',
  size = 'default',
  ...props
}: LoadingIconButtonProps) {
  return (
    <Button 
      disabled={disabled || isLoading} 
      className={className}
      variant={variant}
      size={size}
      {...props}
    >
      {isLoading ? loadingIcon : icon}
      {children}
    </Button>
  );
}

export default LoadingButton;
