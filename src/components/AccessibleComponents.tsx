/**
 * 无障碍访问组件集合
 * 提供 ARIA 支持、键盘导航、焦点管理等功能
 */

import { useEffect, useRef, useCallback, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

// ==================== Skip Link ====================
// 跳过导航链接，让键盘用户快速跳到主内容
export function SkipLink({
  href = '#main-content',
  children = '跳到主内容',
  className,
}: {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4',
        'focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground',
        'focus:rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2',
        className
      )}
    >
      {children}
    </a>
  );
}

// ==================== Screen Reader Only ====================
// 仅对屏幕阅读器可见的内容
export function ScreenReaderOnly({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn('sr-only', className)}>{children}</span>;
}

// ==================== Visually Hidden ====================
// 视觉上隐藏但保留给辅助技术
export function VisuallyHidden({
  children,
  as = 'span',
  className,
}: {
  children: React.ReactNode;
  as?: 'span' | 'div' | 'p';
  className?: string;
}) {
  const Component = as;
  return (
    <Component className={cn('sr-only', className)}>
      {children}
    </Component>
  );
}

// ==================== Focus Trap ====================
// 焦点陷阱，用于模态框等
export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isActive) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Focus first focusable element
      const container = containerRef.current;
      if (container) {
        const focusableElements = container.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        firstElement?.focus();
      }
    } else {
      // Restore previous focus
      previousFocusRef.current?.focus();
    }
  }, [isActive]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    const container = containerRef.current;
    if (!container) return;

    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement?.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement?.focus();
    }
  }, []);

  return { containerRef, handleKeyDown };
}

// ==================== Live Region ====================
// 实时区域，用于屏幕阅读器宣布动态内容
export function LiveRegion({
  id,
  ariaLive = 'polite',
  ariaAtomic = true,
  className,
}: {
  id: string;
  ariaLive?: 'polite' | 'assertive' | 'off';
  ariaAtomic?: boolean;
  className?: string;
}) {
  return (
    <div
      id={id}
      aria-live={ariaLive}
      aria-atomic={ariaAtomic}
      className={cn('sr-only', className)}
    />
  );
}

// ==================== Announce ====================
// 宣布消息给屏幕阅读器
export function announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const liveRegion = document.getElementById(`live-region-${priority}`);
  if (liveRegion) {
    liveRegion.textContent = message;
    // Clear after announcement
    setTimeout(() => {
      liveRegion.textContent = '';
    }, 1000);
  }
}

// ==================== AccessibleButton ====================
// 带完整 ARIA 支持的按钮
interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaPressed?: boolean;
  isLoading?: boolean;
  loadingText?: string;
}

export function AccessibleButton({
  children,
  ariaLabel,
  ariaDescribedBy,
  ariaExpanded,
  ariaControls,
  ariaPressed,
  isLoading,
  loadingText,
  disabled,
  onClick,
  className,
  ...props
}: AccessibleButtonProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(e as unknown as React.MouseEvent<HTMLButtonElement>);
    }
  }, [onClick]);

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-pressed={ariaPressed}
      aria-disabled={disabled || isLoading}
      disabled={disabled || isLoading}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    >
      {isLoading && loadingText ? loadingText : children}
    </button>
  );
}

// ==================== AccessibleLink ====================
// 带完整 ARIA 支持的链接
interface AccessibleLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | true | false;
  external?: boolean;
}

export function AccessibleLink({
  children,
  ariaLabel,
  ariaDescribedBy,
  ariaCurrent,
  external = false,
  href,
  className,
  ...props
}: AccessibleLinkProps) {
  const externalProps = external
    ? {
        target: '_blank' as const,
        rel: 'noopener noreferrer',
        'aria-label': ariaLabel || `${children} (在新窗口打开)`,
      }
    : {};

  return (
    <a
      href={href}
      aria-label={!external ? ariaLabel : undefined}
      aria-describedby={ariaDescribedBy}
      aria-current={ariaCurrent}
      className={cn(
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        'rounded-sm',
        className
      )}
      {...externalProps}
      {...props}
    >
      {children}
    </a>
  );
}

// ==================== AccessibleInput ====================
// 带完整 ARIA 支持的输入框
interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  id: string;
}

export function AccessibleInput({
  label,
  error,
  helperText,
  id,
  required,
  disabled,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: AccessibleInputProps) {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const describedByIds = [helperId, errorId, ariaDescribedBy]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <span aria-hidden="true" className="text-destructive ml-1">*</span>}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={describedByIds}
        aria-required={required}
        disabled={disabled}
        className={cn(
          'w-full px-3 py-2 border rounded-md',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          error && 'border-destructive focus:ring-destructive',
          disabled && 'opacity-50 cursor-not-allowed bg-muted'
        )}
        {...props}
      />
      {helperText && !error && (
        <p id={helperId} className="text-sm text-muted-foreground">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ==================== AccessibleSelect ====================
// 带完整 ARIA 支持的下拉框
interface AccessibleSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  helperText?: string;
  id: string;
  options: { value: string; label: string; disabled?: boolean }[];
}

export function AccessibleSelect({
  label,
  error,
  helperText,
  id,
  required,
  disabled,
  options,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: AccessibleSelectProps) {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const describedByIds = [helperId, errorId, ariaDescribedBy]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <span aria-hidden="true" className="text-destructive ml-1">*</span>}
      </label>
      <select
        id={id}
        aria-invalid={!!error}
        aria-describedby={describedByIds}
        aria-required={required}
        disabled={disabled}
        className={cn(
          'w-full px-3 py-2 border rounded-md',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          error && 'border-destructive focus:ring-destructive',
          disabled && 'opacity-50 cursor-not-allowed bg-muted'
        )}
        {...props}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {helperText && !error && (
        <p id={helperId} className="text-sm text-muted-foreground">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ==================== AccessibleAlert ====================
// 可访问的警告/提示组件
interface AccessibleAlertProps {
  children: React.ReactNode;
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  className?: string;
  onClose?: () => void;
}

export function AccessibleAlert({
  children,
  type = 'info',
  title,
  className,
  onClose,
}: AccessibleAlertProps) {
  const typeStyles = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    error: 'bg-red-50 border-red-200 text-red-800',
  };

  const role = type === 'error' ? 'alert' : 'status';
  const ariaLive = type === 'error' ? 'assertive' : 'polite';

  return (
    <div
      role={role}
      aria-live={ariaLive}
      className={cn(
        'border rounded-lg p-4',
        typeStyles[type],
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1">
          {title && (
            <h4 className="font-semibold mb-1">{title}</h4>
          )}
          <div className="text-sm">{children}</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭提示"
            className="text-current opacity-60 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current rounded"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

// ==================== AccessibleModal ====================
// 可访问的模态框组件
interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export function AccessibleModal({
  isOpen,
  onClose,
  title,
  children,
  className,
  showCloseButton = true,
}: AccessibleModalProps) {
  const { containerRef, handleKeyDown } = useFocusTrap(isOpen);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          'bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto',
          'focus:outline-none',
          className
        )}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 id="modal-title" className="text-lg font-semibold">
            {title}
          </h2>
          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭对话框"
              className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary rounded p-1"
            >
              ×
            </button>
          )}
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

// ==================== Keyboard Navigation ====================
// 键盘导航钩子
export function useKeyboardNavigation(
  itemCount: number,
  onSelect: (index: number) => void,
  isVertical = true
) {
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key;
    const isNext = isVertical ? key === 'ArrowDown' : key === 'ArrowRight';
    const isPrev = isVertical ? key === 'ArrowUp' : key === 'ArrowLeft';

    if (isNext) {
      e.preventDefault();
      setFocusedIndex((prev) => {
        const next = prev < itemCount - 1 ? prev + 1 : 0;
        itemRefs.current[next]?.focus();
        return next;
      });
    } else if (isPrev) {
      e.preventDefault();
      setFocusedIndex((prev) => {
        const next = prev > 0 ? prev - 1 : itemCount - 1;
        itemRefs.current[next]?.focus();
        return next;
      });
    } else if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      if (focusedIndex >= 0) {
        onSelect(focusedIndex);
      }
    } else if (key === 'Home') {
      e.preventDefault();
      setFocusedIndex(0);
      itemRefs.current[0]?.focus();
    } else if (key === 'End') {
      e.preventDefault();
      setFocusedIndex(itemCount - 1);
      itemRefs.current[itemCount - 1]?.focus();
    }
  }, [itemCount, onSelect, isVertical, focusedIndex]);

  return {
    focusedIndex,
    setFocusedIndex,
    itemRefs,
    handleKeyDown,
  };
}

import { useState } from 'react';

export {
  useState,
};
