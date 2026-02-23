/// <reference types="vite/client" />

/**
 * 环境变量类型定义
 * Environment Variables Type Definitions
 */

interface ImportMetaEnv {
  /** API 基础地址 */
  readonly VITE_API_URL: string;
  
  /** 站点基础地址 */
  readonly VITE_BASE_URL?: string;
  
  /** OpenAI API Key（仅服务端使用，前端不需要） */
  readonly VITE_OPENAI_API_KEY?: string;
  
  /** Stripe 公钥 */
  readonly VITE_STRIPE_PUBLIC_KEY?: string;
  
  /** Google Analytics 测量 ID */
  readonly VITE_GA_MEASUREMENT_ID?: string;
  
  /** Google Tag Manager ID */
  readonly VITE_GTM_ID?: string;
  
  /** 是否启用分析 */
  readonly VITE_ENABLE_ANALYTICS?: string;
  
  /** 错误上报服务 URL */
  readonly VITE_ERROR_REPORTING_URL?: string;
  
  /** 应用版本 */
  readonly VITE_APP_VERSION?: string;
  
  /** 构建时间 */
  readonly VITE_BUILD_TIME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * NodeJS 环境变量（构建时使用）
 */
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    PORT?: string;
  }
}
