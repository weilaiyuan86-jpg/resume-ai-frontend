/**
 * AI 模型配置
 * AI Models Configuration
 */

/**
 * 支持的 AI 模型列表
 */
export const AI_MODELS = {
  // OpenAI 模型
  'gpt-4o': {
    provider: 'openai',
    name: 'GPT-4o',
    modelId: 'gpt-4o',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'OpenAI 最强多模态模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.005, output: 0.015 },
    enabled: true,
  },
  'gpt-4o-mini': {
    provider: 'openai',
    name: 'GPT-4o Mini',
    modelId: 'gpt-4o-mini',
    maxTokens: 4096,
    temperature: 0.3,
    description: 'OpenAI 轻量级模型，性价比高',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00015, output: 0.0006 },
    enabled: true,
  },
  'gpt-3.5-turbo': {
    provider: 'openai',
    name: 'GPT-3.5 Turbo',
    modelId: 'gpt-3.5-turbo',
    maxTokens: 4096,
    temperature: 0.3,
    description: 'OpenAI 经济型模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.0005, output: 0.0015 },
    enabled: true,
  },

  // DeepSeek 模型
  'deepseek-chat': {
    provider: 'deepseek',
    name: 'DeepSeek Chat',
    modelId: 'deepseek-chat',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'DeepSeek 对话模型，中文能力强',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00014, output: 0.00028 },
    enabled: true,
  },
  'deepseek-coder': {
    provider: 'deepseek',
    name: 'DeepSeek Coder',
    modelId: 'deepseek-coder',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'DeepSeek 代码专用模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00014, output: 0.00028 },
    enabled: true,
  },
  'deepseek-reasoner': {
    provider: 'deepseek',
    name: 'DeepSeek R1',
    modelId: 'deepseek-reasoner',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'DeepSeek 推理模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00055, output: 0.00219 },
    enabled: true,
  },

  // Google Gemini 模型
  'gemini-2.0-flash': {
    provider: 'gemini',
    name: 'Gemini 2.0 Flash',
    modelId: 'gemini-2.0-flash',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'Google 轻量级快速模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.000075, output: 0.0003 },
    enabled: true,
  },
  'gemini-1.5-pro': {
    provider: 'gemini',
    name: 'Gemini 1.5 Pro',
    modelId: 'gemini-1.5-pro',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'Google 专业级模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00125, output: 0.005 },
    enabled: true,
  },

  // Anthropic Claude 模型
  'claude-3-5-sonnet': {
    provider: 'anthropic',
    name: 'Claude 3.5 Sonnet',
    modelId: 'claude-3-5-sonnet-20241022',
    maxTokens: 8192,
    temperature: 0.3,
    description: 'Anthropic 平衡型模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.003, output: 0.015 },
    enabled: true,
  },
  'claude-3-haiku': {
    provider: 'anthropic',
    name: 'Claude 3 Haiku',
    modelId: 'claude-3-haiku-20240307',
    maxTokens: 4096,
    temperature: 0.3,
    description: 'Anthropic 快速经济型模型',
    supportsJson: true,
    supportsStreaming: true,
    costPer1K: { input: 0.00025, output: 0.00125 },
    enabled: true,
  },
};

/**
 * 默认模型配置
 */
export const DEFAULT_MODELS = {
  ats: 'gpt-4o-mini',      // ATS 检测默认模型
  polish: 'deepseek-chat',  // 简历润色默认模型（中文场景）
  interview: 'gpt-4o-mini', // 面试问题默认模型
  coverLetter: 'deepseek-chat', // 求职信默认模型
  chat: 'gpt-4o-mini',      // 客服聊天默认模型
  blog: 'deepseek-chat',    // 博客生成默认模型
};

/**
 * 根据场景获取推荐模型
 */
export function getRecommendedModel(scenario, language = 'zh') {
  // 中文场景优先使用 DeepSeek
  if (language === 'zh') {
    const chineseModels = {
      ats: 'deepseek-chat',
      polish: 'deepseek-chat',
      coverLetter: 'deepseek-chat',
      blog: 'deepseek-chat',
      chat: 'deepseek-chat',
      interview: 'deepseek-chat',
    };
    return chineseModels[scenario] || DEFAULT_MODELS[scenario] || 'gpt-4o-mini';
  }
  
  // 英文场景使用默认模型
  return DEFAULT_MODELS[scenario] || 'gpt-4o-mini';
}

/**
 * 获取启用的模型列表
 */
export function getEnabledModels() {
  return Object.entries(AI_MODELS)
    .filter(([_, config]) => config.enabled)
    .map(([id, config]) => ({
      id,
      ...config,
    }));
}

/**
 * 获取模型配置
 */
export function getModelConfig(modelId) {
  return AI_MODELS[modelId] || AI_MODELS[DEFAULT_MODELS.chat];
}

/**
 * 检查模型是否支持 JSON 输出
 */
export function supportsJson(modelId) {
  const config = getModelConfig(modelId);
  return config.supportsJson ?? true;
}

/**
 * 检查模型是否支持流式输出
 */
export function supportsStreaming(modelId) {
  const config = getModelConfig(modelId);
  return config.supportsStreaming ?? true;
}
