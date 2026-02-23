/**
 * 后台管理表单验证 Schema
 * Admin Form Validation Schemas
 */

import { z } from 'zod';

// 网站配置 Schema
export const siteConfigSchema = z.object({
  siteName: z.string()
    .min(1, '网站名称不能为空')
    .max(50, '网站名称不能超过50个字符'),
  siteUrl: z.string()
    .min(1, '网站URL不能为空')
    .url('请输入有效的URL'),
  supportEmail: z.string()
    .min(1, '支持邮箱不能为空')
    .email('请输入有效的邮箱地址'),
  supportPhone: z.string().optional(),
  supportAddress: z.string().optional(),
  supportPhoneEn: z.string().optional(),
  supportAddressEn: z.string().optional(),
  logo: z.string().optional(),
  favicon: z.string().optional(),
  icp: z.string().optional(), // ICP备案号
  copyright: z.string().optional(),
});

// 外观设置 Schema
export const appearanceSchema = z.object({
  primaryColor: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, '请输入有效的颜色代码'),
  fontFamily: z.enum(['Inter', 'Roboto', 'Noto Sans SC', 'system-ui']),
  borderRadius: z.enum(['rounded-none', 'rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl']),
  darkMode: z.boolean(),
  sidebarCompact: z.boolean(),
  enableAnimations: z.boolean(),
});

// 功能开关 Schema
export const featureFlagsSchema = z.object({
  enableChatbot: z.boolean(),
  enableAnalytics: z.boolean(),
  enablePayments: z.boolean(),
  enableBlog: z.boolean(),
  enableTemplates: z.boolean(),
  enableKeywords: z.boolean(),
  enableAIImage: z.boolean(),
});

// Stripe 配置 Schema
export const stripeConfigSchema = z.object({
  enabled: z.boolean(),
  testMode: z.boolean(),
  publicKey: z.string().optional(),
  secretKey: z.string().optional(),
  webhookSecret: z.string().optional(),
}).refine((data) => {
  if (data.enabled && !data.testMode) {
    return !!data.publicKey && !!data.secretKey;
  }
  return true;
}, {
  message: '生产模式必须填写 Public Key 和 Secret Key',
  path: ['publicKey'],
});

// PayPal 配置 Schema
export const paypalConfigSchema = z.object({
  enabled: z.boolean(),
  sandbox: z.boolean(),
  clientId: z.string().optional(),
  clientSecret: z.string().optional(),
}).refine((data) => {
  if (data.enabled && !data.sandbox) {
    return !!data.clientId && !!data.clientSecret;
  }
  return true;
}, {
  message: '生产模式必须填写 Client ID 和 Client Secret',
  path: ['clientId'],
});

// 支付宝配置 Schema
export const alipayConfigSchema = z.object({
  enabled: z.boolean(),
  appId: z.string().optional(),
  privateKey: z.string().optional(),
  publicKey: z.string().optional(),
  alipayPublicKey: z.string().optional(),
});

// 微信支付配置 Schema
export const wechatPayConfigSchema = z.object({
  enabled: z.boolean(),
  mchId: z.string().optional(),
  appId: z.string().optional(),
  apiKey: z.string().optional(),
  apiV3Key: z.string().optional(),
});

// Sellix 配置 Schema
export const sellixConfigSchema = z.object({
  enabled: z.boolean(),
  apiKey: z.string().optional(),
});

// Sell.app 配置 Schema
export const sellConfigSchema = z.object({
  enabled: z.boolean(),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  productId: z.number().optional(),
});

// 礼品卡配置 Schema
export const giftCardConfigSchema = z.object({
  enabled: z.boolean(),
  prefix: z.string().default('GIFT'),
  defaultAmount: z.number().default(50),
  defaultCurrency: z.string().default('USD'),
  defaultExpiryDays: z.number().default(365),
});

// 完整支付配置 Schema
export const paymentConfigSchema = z.object({
  stripe: stripeConfigSchema,
  paypal: paypalConfigSchema,
  alipay: alipayConfigSchema,
  wechatPay: wechatPayConfigSchema,
  sellix: sellixConfigSchema,
  sell: sellConfigSchema,
  giftCard: giftCardConfigSchema,
});

// AI 配置 Schema
export const aiConfigSchema = z.object({
  provider: z.enum(['openai', 'deepseek', 'gemini', 'anthropic']),
  model: z.string().min(1, '请选择模型'),
  apiKey: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().min(100).max(8000).default(2000),
  enableImageGeneration: z.boolean(),
  defaultImageStyle: z.enum(['professional', 'modern', 'minimalist', 'illustrated']),
});

// 用户编辑 Schema
export const userEditSchema = z.object({
  name: z.string()
    .min(1, '姓名不能为空')
    .max(50, '姓名不能超过50个字符'),
  email: z.string()
    .min(1, '邮箱不能为空')
    .email('请输入有效的邮箱地址'),
  role: z.enum(['super_admin', 'admin', 'editor', 'viewer', 'user']),
  status: z.enum(['active', 'inactive', 'banned']),
});

// 关键词 API 配置 Schema
export const keywordApiConfigSchema = z.object({
  name: z.string().min(1, '配置名称不能为空'),
  provider: z.enum(['openai', 'dataforseo', 'serpapi', 'semrush', 'ahrefs', 'google_ads']),
  apiKey: z.string().min(1, 'API Key 不能为空'),
  apiSecret: z.string().optional(),
  baseUrl: z.string().url('请输入有效的URL').optional(),
  rateLimitPerDay: z.number().min(1).max(100000).default(1000),
  monthlyBudget: z.number().min(0).optional(),
  description: z.string().optional(),
  isActive: z.boolean(),
  isDefault: z.boolean(),
  priority: z.number().min(1).max(1000).default(100),
});

// 文章编辑 Schema
export const postEditSchema = z.object({
  slug: z.string()
    .min(1, 'Slug 不能为空')
    .regex(/^[a-z0-9-]+$/, 'Slug 只能包含小写字母、数字和横线'),
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200个字符'),
  summary: z.string().max(500, '摘要不能超过500个字符').optional(),
  content: z.string().min(1, '内容不能为空'),
  categoryId: z.string().optional(),
  coverImage: z.string().url('请输入有效的图片URL').optional(),
  keywords: z.array(z.string()).max(10, '关键词不能超过10个'),
  status: z.enum(['draft', 'published', 'archived']),
  isFeatured: z.boolean(),
  metaTitle: z.string().max(60, 'Meta标题不能超过60个字符').optional(),
  metaDescription: z.string().max(160, 'Meta描述不能超过160个字符').optional(),
});

// 系统设置 Schema
export const systemSettingsSchema = z.object({
  // 邮件配置
  smtpHost: z.string().optional(),
  smtpPort: z.number().min(1).max(65535).optional(),
  smtpUser: z.string().optional(),
  smtpPass: z.string().optional(),
  smtpSecure: z.boolean(),
  
  // 文件上传
  maxFileSize: z.number().min(1).max(100), // MB
  allowedFileTypes: z.array(z.string()),
  
  // 安全设置
  enableRegistration: z.boolean(),
  requireEmailVerification: z.boolean(),
  maxLoginAttempts: z.number().min(1).max(10),
  sessionTimeout: z.number().min(5).max(1440), // 分钟
  enableChatbot: z.boolean(),
  enableAnalytics: z.boolean(),
  
  // SEO 设置 - 中文
  siteTitle: z.string().max(60).optional(),
  siteDescription: z.string().max(160).optional(),
  
  // SEO 设置 - 英文
  siteTitleEn: z.string().max(60).optional(),
  siteDescriptionEn: z.string().max(160).optional(),
  
  enableSitemap: z.boolean(),
  enableRobots: z.boolean(),
});

// 类型导出
type SiteConfig = z.infer<typeof siteConfigSchema>;
type AppearanceConfig = z.infer<typeof appearanceSchema>;
type FeatureFlags = z.infer<typeof featureFlagsSchema>;
type PaymentConfig = z.infer<typeof paymentConfigSchema>;
type AIConfig = z.infer<typeof aiConfigSchema>;
type UserEdit = z.infer<typeof userEditSchema>;
type KeywordApiConfig = z.infer<typeof keywordApiConfigSchema>;
type PostEdit = z.infer<typeof postEditSchema>;
type SystemSettings = z.infer<typeof systemSettingsSchema>;
type SellixConfig = z.infer<typeof sellixConfigSchema>;
type SellConfig = z.infer<typeof sellConfigSchema>;
type GiftCardConfig = z.infer<typeof giftCardConfigSchema>;

export type {
  SiteConfig,
  AppearanceConfig,
  FeatureFlags,
  PaymentConfig,
  AIConfig,
  UserEdit,
  KeywordApiConfig,
  PostEdit,
  SystemSettings,
  SellixConfig,
  SellConfig,
  GiftCardConfig,
};
