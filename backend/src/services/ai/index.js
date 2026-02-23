/**
 * AI 服务统一入口
 * AI Service Main Entry
 */

import { AI_MODELS, getModelConfig } from '../../config/ai.js';
import {
  OpenAIAdapter,
  DeepSeekAdapter,
  GeminiAdapter,
  AnthropicAdapter,
} from './adapters/index.js';
import { AIPrompts } from './prompts/index.js';
import { sanitizeInput, safeJSONParse, retryWithBackoff } from './utils/index.js';

/**
 * AI 服务管理器
 */
class AIService {
  constructor() {
    this.adapters = new Map();
    this.prompts = new AIPrompts();
    this.initialized = false;
  }

  /**
   * 初始化所有可用的 AI 适配器
   */
  initialize() {
    if (this.initialized) return;

    // OpenAI
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('placeholder')) {
      try {
        this.adapters.set('openai', new OpenAIAdapter(process.env.OPENAI_API_KEY));
        console.log('✅ OpenAI adapter initialized');
      } catch (error) {
        console.warn('⚠️ OpenAI adapter failed:', error.message);
      }
    }

    // DeepSeek
    if (process.env.DEEPSEEK_API_KEY) {
      try {
        this.adapters.set('deepseek', new DeepSeekAdapter(process.env.DEEPSEEK_API_KEY));
        console.log('✅ DeepSeek adapter initialized');
      } catch (error) {
        console.warn('⚠️ DeepSeek adapter failed:', error.message);
      }
    }

    // Gemini
    if (process.env.GEMINI_API_KEY) {
      try {
        this.adapters.set('gemini', new GeminiAdapter(process.env.GEMINI_API_KEY));
        console.log('✅ Gemini adapter initialized');
      } catch (error) {
        console.warn('⚠️ Gemini adapter failed:', error.message);
      }
    }

    // Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        this.adapters.set('anthropic', new AnthropicAdapter(process.env.ANTHROPIC_API_KEY));
        console.log('✅ Anthropic adapter initialized');
      } catch (error) {
        console.warn('⚠️ Anthropic adapter failed:', error.message);
      }
    }

    this.initialized = true;

    if (this.adapters.size === 0) {
      console.warn('⚠️ No AI adapters initialized. AI features will not work.');
    }
  }

  /**
   * 获取适配器
   */
  getAdapter(provider) {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`AI provider "${provider}" is not available. Please check your API key configuration.`);
    }
    return adapter;
  }

  /**
   * 获取可用的模型列表
   */
  getAvailableModels() {
    const available = [];
    for (const [id, config] of Object.entries(AI_MODELS)) {
      if (this.adapters.has(config.provider) && config.enabled) {
        available.push({
          id,
          ...config,
        });
      }
    }
    return available;
  }

  /**
   * 获取健康状态
   */
  getHealthStatus() {
    const providers = {};
    for (const [provider, adapter] of this.adapters) {
      providers[provider] = {
        available: adapter.isAvailable(),
        name: adapter.name,
      };
    }
    return {
      initialized: this.initialized,
      providers,
      totalProviders: this.adapters.size,
    };
  }

  /**
   * 执行 AI 聊天请求（自动选择适配器）
   */
  async chat({ modelId, messages, temperature, maxTokens, json = false }) {
    const config = getModelConfig(modelId);
    const adapter = this.getAdapter(config.provider);

    return retryWithBackoff(
      () => adapter.chat({
        model: config.modelId,
        messages,
        temperature: temperature ?? config.temperature,
        maxTokens: maxTokens ?? config.maxTokens,
        json,
      }),
      { maxRetries: 2, delay: 1000 }
    );
  }

  /**
   * 流式 AI 聊天请求
   */
  async *stream({ modelId, messages, temperature, maxTokens }) {
    const config = getModelConfig(modelId);
    const adapter = this.getAdapter(config.provider);

    yield* adapter.stream({
      model: config.modelId,
      messages,
      temperature: temperature ?? config.temperature,
      maxTokens: maxTokens ?? config.maxTokens,
    });
  }

  // ============== 业务方法 ==============

  /**
   * ATS 简历检测
   */
  async checkATS({ resumeText, jobDescription, language = 'zh', modelId }) {
    const sanitizedResume = sanitizeInput(resumeText);
    const sanitizedJob = jobDescription ? sanitizeInput(jobDescription) : undefined;
    
    const prompt = this.prompts.buildAtsPrompt(sanitizedResume, sanitizedJob, language);
    const messages = [
      { role: 'system', content: this.prompts.getSystemRole('ats', language) },
      { role: 'user', content: prompt },
    ];

    const content = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages,
      json: true,
    });

    const result = safeJSONParse(content);
    return this.prompts.validateATSResult(result);
  }

  /**
   * 简历润色
   */
  async polishContent({ content, type, tone, language = 'zh', modelId }) {
    const sanitizedContent = sanitizeInput(content);
    
    const prompt = this.prompts.buildPolishPrompt(sanitizedContent, type, tone, language);
    const messages = [
      { role: 'system', content: this.prompts.getSystemRole('polish', language) },
      { role: 'user', content: prompt },
    ];

    const polished = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages,
    });

    return {
      original: content,
      polished: polished.trim(),
      improvements: this.prompts.extractImprovements(content, polished),
    };
  }

  /**
   * 生成面试问题
   */
  async generateInterviewQuestion({ jobTitle, jobDescription, questionType, difficulty, language = 'zh', modelId }) {
    const prompt = this.prompts.buildInterviewPrompt(
      sanitizeInput(jobTitle),
      jobDescription ? sanitizeInput(jobDescription) : undefined,
      questionType,
      difficulty,
      language
    );
    const messages = [
      { role: 'system', content: this.prompts.getSystemRole('interview', language) },
      { role: 'user', content: prompt },
    ];

    const content = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages,
      json: true,
    });

    return safeJSONParse(content);
  }

  /**
   * 生成求职信
   */
  async generateCoverLetter({ resumeText, jobDescription, companyName, tone, language = 'zh', modelId }) {
    const prompt = this.prompts.buildCoverLetterPrompt(
      sanitizeInput(resumeText),
      sanitizeInput(jobDescription),
      sanitizeInput(companyName),
      tone,
      language
    );
    const messages = [
      { role: 'system', content: this.prompts.getSystemRole('coverLetter', language) },
      { role: 'user', content: prompt },
    ];

    const coverLetter = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages,
    });

    return {
      coverLetter: coverLetter.trim(),
      highlights: this.prompts.extractHighlights(coverLetter),
    };
  }

  /**
   * AI 客服聊天
   */
  async chatWithAI({ messages, context, language = 'zh', modelId }) {
    const sanitizedMessages = messages.map(msg => ({
      role: msg.role,
      content: sanitizeInput(msg.content),
    }));

    const systemContent = this.prompts.buildChatSystemPrompt(context, language);

    const content = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages: [
        { role: 'system', content: systemContent },
        ...sanitizedMessages,
      ],
    });

    return {
      message: content.trim(),
    };
  }

  /**
   * 生成博客文章
   */
  async generateBlog({ topic, keywords, style, language = 'zh', modelId }) {
    const prompt = this.prompts.buildBlogPrompt(
      sanitizeInput(topic),
      keywords?.map(k => sanitizeInput(k)),
      style,
      language
    );
    const messages = [
      { role: 'system', content: this.prompts.getSystemRole('blog', language) },
      { role: 'user', content: prompt },
    ];

    const content = await this.chat({
      modelId: modelId || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini'),
      messages,
    });

    return {
      content: content.trim(),
    };
  }
}

// 导出单例
export const aiService = new AIService();
export default aiService;
