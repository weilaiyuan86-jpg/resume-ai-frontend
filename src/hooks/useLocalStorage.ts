/**
 * 优化的 localStorage Hook
 * Optimized localStorage Hook with SSR support
 */

import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoading, setIsLoading] = useState(true);

  // 初始化时读取 localStorage
  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsLoading(false);
      return;
    }

    const readStorage = () => {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
          setValue(JSON.parse(raw));
        }
      } catch (error) {
        console.error(`Failed to read localStorage key "${key}":`, error);
      } finally {
        setIsLoading(false);
      }
    };

    // 使用 requestIdleCallback 延迟读取，避免阻塞主线程
    if ('requestIdleCallback' in window) {
      requestIdleCallback(readStorage, { timeout: 1000 });
    } else {
      // 降级使用 setTimeout
      setTimeout(readStorage, 0);
    }
  }, [key]);

  // 更新 localStorage 和 state
  const setStoredValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const valueToStore = newValue instanceof Function ? newValue(prev) : newValue;
        
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(key, JSON.stringify(valueToStore));
          } catch (error) {
            console.error(`Failed to write localStorage key "${key}":`, error);
          }
        }
        
        return valueToStore;
      });
    },
    [key]
  );

  // 监听其他标签页的更改
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setValue(JSON.parse(event.newValue));
        } catch (error) {
          console.error(`Failed to parse localStorage change for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [value, setStoredValue, isLoading];
}

export default useLocalStorage;
