/**
 * 加载状态管理 Hook
 * 统一管理异步操作的加载状态，防止重复提交
 */

import { useState, useCallback, useRef } from 'react';

interface LoadingState<TData = unknown> {
  isLoading: boolean;
  error: Error | null;
  data: TData | null;
}

interface UseLoadingOptions<TData = unknown> {
  onSuccess?: (data: TData) => void;
  onError?: (error: Error) => void;
  resetOnExecute?: boolean;
}

export function useLoading<TData = unknown>(options: UseLoadingOptions<TData> = {}) {
  const [state, setState] = useState<LoadingState<TData>>({
    isLoading: false,
    error: null,
    data: null,
  });

  // 使用 ref 防止重复执行
  const isExecutingRef = useRef(false);

  const execute = useCallback(
    async (
      asyncFunction: (...args: unknown[]) => Promise<TData>,
      ...args: unknown[]
    ): Promise<TData | null> => {
      // 防止重复执行
      if (isExecutingRef.current) {
        console.warn('Operation already in progress');
        return null;
      }

      isExecutingRef.current = true;

      if (options.resetOnExecute !== false) {
        setState({ isLoading: true, error: null, data: null });
      } else {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
      }

      try {
        const result = await asyncFunction(...args);
        setState({ isLoading: false, error: null, data: result });
        options.onSuccess?.(result);
        return result;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        setState({ isLoading: false, error: err, data: null });
        options.onError?.(err);
        throw err;
      } finally {
        isExecutingRef.current = false;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    isExecutingRef.current = false;
    setState({ isLoading: false, error: null, data: null });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, isLoading: loading }));
  }, []);

  return {
    ...state,
    execute,
    reset,
    setLoading,
    isExecuting: () => isExecutingRef.current,
  };
}

// 按钮加载状态 Hook
export function useButtonLoading() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLoading = useCallback(() => {
    setIsLoading(true);
    setIsSuccess(false);
  }, []);

  const stopLoading = useCallback((success = false) => {
    setIsLoading(false);
    if (success) {
      setIsSuccess(true);
      // 2秒后重置成功状态
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setIsSuccess(false);
      }, 2000);
    }
  }, []);

  const reset = useCallback(() => {
    setIsLoading(false);
    setIsSuccess(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  return {
    isLoading,
    isSuccess,
    startLoading,
    stopLoading,
    reset,
  };
}

// 多操作加载状态管理
export function useMultiLoading(operationIds: string[]) {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>(
    () => Object.fromEntries(operationIds.map((id) => [id, false]))
  );

  const startLoading = useCallback((id: string) => {
    setLoadingStates((prev) => ({ ...prev, [id]: true }));
  }, []);

  const stopLoading = useCallback((id: string) => {
    setLoadingStates((prev) => ({ ...prev, [id]: false }));
  }, []);

  const isLoading = useCallback(
    (id?: string) => {
      if (id) return loadingStates[id] || false;
      return Object.values(loadingStates).some(Boolean);
    },
    [loadingStates]
  );

  return {
    loadingStates,
    startLoading,
    stopLoading,
    isLoading,
  };
}

// 防抖加载 Hook
export function useDebounceLoading(delay = 300) {
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLoading = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsLoading(true);
    }, delay);
  }, [delay]);

  const stopLoading = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsLoading(false);
  }, []);

  return {
    isLoading,
    startLoading,
    stopLoading,
  };
}

export default useLoading;
