/**
 * 环境变量验证与访问
 * Environment Variables Validation & Access
 * 
 * 注意：仅包含前端必需的环境变量
 * 敏感配置（如 API Key）应仅在后端使用
 */

import { z } from 'zod';

// 环境变量 Schema 定义
const envSchema = z.object({
  // 必需变量 - 支持相对路径 (/api) 或完整 URL
  VITE_API_URL: z.string()
    .refine(
      (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
      'API URL 必须是有效的 URL 格式 (以 / 开头或 http:// https://)'
    ),

  // 可选变量 - 仅前端相关
  VITE_BASE_URL: z.string().url().optional(),
  VITE_GA_MEASUREMENT_ID: z.string().optional(),
  VITE_GTM_ID: z.string().optional(),
  VITE_ENABLE_ANALYTICS: z.enum(['true', 'false']).optional().default('false'),
  VITE_ERROR_REPORTING_URL: z.string().url().optional(),
  VITE_APP_VERSION: z.string().optional().default('1.0.0'),
  VITE_BUILD_TIME: z.string().optional(),
  
  // 功能开关
  VITE_ENABLE_AI_INTERVIEW: z.enum(['true', 'false']).optional().default('true'),
  VITE_ENABLE_ATS_CHECKER: z.enum(['true', 'false']).optional().default('true'),
  VITE_SLACK_WEBHOOK_URL: z.string().optional(),
  VITE_DINGTALK_WEBHOOK_URL: z.string().optional(),
  VITE_WECOM_WEBHOOK_URL: z.string().optional(),
  VITE_ALERT_EMAIL: z.string().optional(),
});

type EnvSchema = z.infer<typeof envSchema>;

/**
 * 验证环境变量
 */
function validateEnv(): EnvSchema {
  try {
    return envSchema.parse(import.meta.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
      console.error('❌ 环境变量验证失败:');
      issues.forEach(issue => console.error(`  - ${issue}`));
      
      // 开发环境抛出错误
      if (import.meta.env.DEV) {
        throw new Error(`环境变量验证失败:\n${issues.join('\n')}`);
      }
    }
    throw error;
  }
}

// 导出的环境变量（已验证）
export const env = validateEnv();

/**
 * 获取环境变量（带默认值）
 */
export function getEnv<K extends keyof EnvSchema>(
  key: K,
  defaultValue?: EnvSchema[K]
): EnvSchema[K] {
  const value = env[key];
  if (value === undefined && defaultValue === undefined) {
    throw new Error(`环境变量 ${key} 未定义`);
  }
  return (value ?? defaultValue) as EnvSchema[K];
}

/**
 * 检查环境变量是否存在
 */
export function hasEnv(key: keyof EnvSchema): boolean {
  return env[key] !== undefined;
}

/**
 * 是否是开发环境
 */
export const isDev = import.meta.env.DEV;

/**
 * 是否是生产环境
 */
export const isProd = import.meta.env.PROD;

/**
 * 是否启用分析
 */
export const isAnalyticsEnabled = env.VITE_ENABLE_ANALYTICS === 'true';

/**
 * 应用信息
 */
export const appInfo = {
  version: env.VITE_APP_VERSION,
  buildTime: env.VITE_BUILD_TIME,
  environment: isProd ? 'production' : 'development',
};
