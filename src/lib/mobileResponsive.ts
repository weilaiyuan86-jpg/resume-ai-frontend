/**
 * 移动端适配 CSS
 * Mobile Responsive CSS
 * 
 * 优化移动端用户体验
 */

export const mobileResponsiveCSS = `
/* 移动端基础优化 */
@media (max-width: 768px) {
  /* 按钮最小高度 44px（手指友好） */
  button, 
  .button,
  [role="button"] {
    min-height: 44px;
    min-width: 44px;
  }

  /* 文字大小至少 16px（可读性） */
  body {
    font-size: 16px;
  }

  h1 {
    font-size: 1.75rem;
  }

  h2 {
    font-size: 1.5rem;
  }

  h3 {
    font-size: 1.25rem;
  }

  /* 输入框优化 */
  input,
  textarea,
  select {
    font-size: 16px; /* 防止 iOS 自动缩放 */
  }

  /* 容器优化 */
  .container {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  /* 卡片间距优化 */
  .card {
    margin-left: 0;
    margin-right: 0;
    border-radius: 12px;
  }

  /* 表格横向滚动 */
  table {
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  /* 图片自适应 */
  img {
    max-width: 100%;
    height: auto;
  }

  /* 导航优化 */
  nav {
    padding: 0.5rem 1rem;
  }

  /* 底部安全区域（iPhone X+） */
  .safe-area-bottom {
    padding-bottom: env(safe-area-inset-bottom);
  }

  /* 顶部安全区域 */
  .safe-area-top {
    padding-top: env(safe-area-inset-top);
  }

  /* 隐藏桌面端元素 */
  .hidden-mobile {
    display: none !important;
  }

  /* 显示移动端元素 */
  .show-mobile {
    display: block !important;
  }

  /* 网格布局优化 */
  .grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  /* Flex 布局优化 */
  .flex-mobile-col {
    flex-direction: column;
  }

  .flex-mobile-col > * {
    width: 100%;
  }

  /* 间距优化 */
  .space-y-6 {
    margin-top: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .gap-4 {
    gap: 1rem;
  }

  /* 内边距优化 */
  .p-6 {
    padding: 1rem;
  }

  .p-8 {
    padding: 1.25rem;
  }

  /* 对话框优化 */
  [role="dialog"] {
    margin: 1rem;
    max-width: calc(100vw - 2rem);
  }

  /* Toast 优化 */
  [data-sonner-toast] {
    left: 1rem;
    right: 1rem;
    max-width: calc(100vw - 2rem);
  }

  /* 加载动画优化 */
  .animate-spin {
    animation-duration: 1s;
  }

  /* 减少动画 */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}

/* 平板优化 */
@media (min-width: 769px) and (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .container {
    max-width: 100%;
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
}

/* 桌面端优化 */
@media (min-width: 1025px) {
  .container {
    max-width: 1280px;
    margin-left: auto;
    margin-right: auto;
  }

  .hidden-desktop {
    display: none !important;
  }
}

/* 触摸优化 */
@media (hover: none) and (pointer: coarse) {
  /* 移除 hover 效果 */
  .hover\\:bg-gray-100:hover {
    background-color: transparent;
  }

  /* 增加点击区域 */
  a,
  button {
    padding: 0.5rem 1rem;
  }

  /* 禁用 hover 提示 */
  [data-tooltip] {
    pointer-events: none;
  }
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  :root {
    --background: 0 0% 3.9%;
    --foreground: 0 0% 98%;
    --card: 0 0% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 0 0% 9%;
    --secondary: 0 0% 14.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 0 0% 14.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 14.9%;
    --input: 0 0% 14.9%;
    --ring: 0 0% 83.1%;
  }
}

/* 打印优化 */
@media print {
  nav,
  footer,
  button,
  [role="button"] {
    display: none !important;
  }

  body {
    font-size: 12pt;
    line-height: 1.5;
  }

  a {
    text-decoration: underline;
  }

  a[href]::after {
    content: " (" attr(href) ")";
  }
}
`;

/**
 * 移动端工具函数
 */

/**
 * 检查是否为移动设备
 */
export const isMobile = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= 768;
};

/**
 * 检查是否为触摸设备
 */
export const isTouchDevice = () => {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

/**
 * 检查是否支持深色模式
 */
export const prefersDarkMode = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

/**
 * 检查是否需要减少动画
 */
export const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * 获取安全区域 inset
 */
export const getSafeAreaInset = (side: 'top' | 'bottom' | 'left' | 'right') => {
  if (typeof window === 'undefined') return '0px';
  return getComputedStyle(document.documentElement).getPropertyValue(
    `--safe-area-inset-${side}`
  ) || '0px';
};

export default {
  mobileResponsiveCSS,
  isMobile,
  isTouchDevice,
  prefersDarkMode,
  prefersReducedMotion,
  getSafeAreaInset,
};
