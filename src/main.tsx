import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClientProvider } from '@tanstack/react-query';

import './index.css';
import './styles/mobile.css';
import './i18n';
import App from './App.tsx';
import { queryClient } from './lib/queryClient';
import { initWebVitals } from './lib/analytics';
import { preloadResources, initPerformanceMonitoring } from './lib/performance';
import { registerServiceWorker } from './lib/serviceWorker';
import { PerformanceMonitor } from './components/performance-monitor';

const isDev = import.meta.env.DEV;
const isProd = import.meta.env.PROD;

// 初始化性能监控（生产环境也启用，但采样率降低）
if (typeof window !== 'undefined') {
  // 生产环境启用 Web Vitals 上报（10% 采样）
  if (isProd) {
    initWebVitals();
  }

  // Sentry 延迟加载（不影响首屏）
  if (isProd) {
    import('./lib/sentry')
      .then(({ initSentry }) => {
        initSentry();
      })
      .catch(() => {});
  }

  // 性能监控初始化
  initPerformanceMonitoring({
    debug: isDev,
    trackResources: true,
    // 生产环境 10% 采样，开发环境 100%
    sampleRate: isProd ? 0.1 : 1.0,
  });

  // 预加载关键资源
  preloadResources();
}

// 仅在生产环境注册 Service Worker
if (typeof window !== 'undefined' && isProd) {
  registerServiceWorker();
}

// React 18 严格模式仅在开发环境启用
const AppWrapper = isDev ? (
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <App />
        <PerformanceMonitor />
      </HelmetProvider>
    </QueryClientProvider>
  </StrictMode>
) : (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById('root')!).render(AppWrapper);
