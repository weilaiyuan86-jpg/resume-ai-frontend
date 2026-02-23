/**
 * 错误边界组件
 * Error Boundary Component
 *
 * 捕获子组件树中的 JavaScript 错误，防止整个应用白屏
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });

    // 调用自定义错误处理
    this.props.onError?.(error, errorInfo);

    // 记录错误（生产环境可发送到错误上报服务）
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // 在生产环境，可以发送到错误上报服务
    if (import.meta.env.PROD) {
      this.reportError(error, errorInfo);
    }
  }

  /**
   * 上报错误到监控服务
   */
  private async reportError(error: Error, errorInfo: ErrorInfo) {
    const errorReportingUrl = import.meta.env.VITE_ERROR_REPORTING_URL;
    if (!errorReportingUrl) return;

    try {
      await fetch(errorReportingUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
          componentStack: errorInfo.componentStack,
          url: window.location.href,
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch {
      // 静默失败
    }
  }

  /**
   * 重置错误状态
   */
  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  /**
   * 返回首页
   */
  handleGoHome = () => {
    window.location.href = '/';
  };

  /**
   * 刷新页面
   */
  handleRefresh = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // 使用自定义 fallback
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // 默认错误 UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center shadow-lg">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>

            <h2 className="text-xl font-bold text-foreground mb-2">
              出错了
            </h2>

            <p className="text-muted-foreground mb-6">
              {this.state.error?.message || '发生未知错误，请稍后重试'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                onClick={this.handleReset}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                重试
              </Button>

              <Button
                variant="outline"
                onClick={this.handleRefresh}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                刷新页面
              </Button>

              <Button
                onClick={this.handleGoHome}
                className="flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90"
              >
                <Home className="w-4 h-4" />
                返回首页
              </Button>
            </div>

            {import.meta.env.DEV && this.state.error?.stack && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-muted-foreground mb-2">
                  错误详情（开发环境）
                </summary>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-auto max-h-64">
                  <code>{this.state.error.stack}</code>
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * 错误边界 Hook 版本（用于函数组件）
 */
export default ErrorBoundary;
