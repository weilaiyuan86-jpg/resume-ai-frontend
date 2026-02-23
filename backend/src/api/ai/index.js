/**
 * AI 相关 API 路由（重构版 - 支持多模型）
 * AI API Routes - Multi-Model Support
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validateRequest.js';
import { aiService } from '../../services/ai/index.js';
import { getRecommendedModel, getEnabledModels } from '../../config/ai.js';
import { aiConfigStorage } from '../../services/ai/config.js';
import NodeCache from 'node-cache';
import { optionalAuth } from '../../middleware/auth.js';
import { recordAtsCheck } from '../../services/userStatsMemory.js';

const router = Router();

// 初始化 AI 服务
aiService.initialize();

// 响应缓存（1小时）
const responseCache = new NodeCache({ stdTTL: 3600, checkperiod: 120 });

// ============ 验证 Schema ============

const atsCheckSchema = z.object({
  resumeText: z.string().min(50, 'Resume content must be at least 50 characters').max(50000, 'Resume content cannot exceed 50000 characters'),
  jobDescription: z.string().max(20000, 'Job description cannot exceed 20000 characters').optional(),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(), // 可选：指定模型
});

const polishSchema = z.object({
  content: z.string().min(10, '内容至少需要 10 个字符').max(10000, '内容不能超过 10000 字符'),
  type: z.enum(['summary', 'experience', 'skills', 'project']),
  tone: z.enum(['professional', 'casual', 'technical']).default('professional'),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(),
});

const interviewQuestionSchema = z.object({
  jobTitle: z.string().min(2, '请输入职位名称').max(100, '职位名称过长'),
  jobDescription: z.string().max(10000, '职位描述不能超过 10000 字符').optional(),
  questionType: z.enum(['behavioral', 'technical', 'situational']).default('behavioral'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(),
});

const coverLetterSchema = z.object({
  resumeText: z.string().min(50, '简历内容至少需要 50 个字符').max(50000, '简历内容不能超过 50000 字符'),
  jobDescription: z.string().min(50, '职位描述至少需要 50 个字符').max(20000, '职位描述不能超过 20000 字符'),
  companyName: z.string().min(2, '请输入公司名称').max(100, '公司名称过长'),
  tone: z.enum(['formal', 'enthusiastic', 'professional']).default('professional'),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(),
});

const chatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string().min(1, '消息内容不能为空').max(10000, '消息内容不能超过 10000 字符'),
  })).max(50, '消息数量不能超过 50 条'),
  context: z.string().max(1000, '上下文不能超过 1000 字符').optional(),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(),
});

const blogGenerateSchema = z.object({
  topic: z.string().min(5, '主题至少需要 5 个字符').max(200, '主题不能超过 200 字符'),
  keywords: z.array(z.string()).max(10, '关键词不能超过 10 个').optional(),
  style: z.enum(['professional', 'casual', 'tutorial', 'story']).default('professional'),
  language: z.enum(['zh', 'en']).default('zh'),
  modelId: z.string().optional(),
});

// ============ 辅助函数 ============

/**
 * 生成缓存 key
 */
function generateCacheKey(path, body) {
  const { modelId, ...rest } = body;
  return `${path}:${JSON.stringify(rest)}`;
}

/**
 * 统一成功响应
 */
function successResponse(data, meta = {}) {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };
}

/**
 * 统一错误响应
 */
function errorResponse(code, message, statusCode = 500) {
  return {
    success: false,
    error: {
      code,
      message,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };
}

// ============ 路由 ============

/**
 * 获取可用的 AI 模型列表（用户端）
 * GET /api/ai/models
 */
router.get('/models', async (req, res) => {
  try {
    const { feature } = req.query;
    
    // 从配置存储获取启用的模型
    const allModels = await aiConfigStorage.getAllModels();
    const enabledModels = allModels.filter(m => m.is_enabled);
    
    // 如果指定了功能，获取推荐模型并排序
    let models = enabledModels;
    if (feature) {
      const defaultModelKey = `default_model_${feature}`;
      const defaultConfig = await aiConfigStorage.getConfigByKey(defaultModelKey);
      const defaultModelId = defaultConfig?.value;
      
      // 添加推荐标记
      models = enabledModels.map(m => ({
        id: m.model_id,
        name: m.name,
        provider: m.provider,
        description: m.description,
        cost_per_1k_input: m.cost_per_1k_input,
        cost_per_1k_output: m.cost_per_1k_output,
        supports_stream: m.supports_stream,
        supports_json: m.supports_json,
        max_tokens: m.max_tokens,
        recommended: m.model_id === defaultModelId,
        cost_hint: m.cost_per_1k_input < 0.0005 ? 'low' : m.cost_per_1k_input < 0.005 ? 'medium' : 'high',
      }));
      
      // 推荐模型排前面
      models.sort((a, b) => {
        if (a.recommended && !b.recommended) return -1;
        if (!a.recommended && b.recommended) return 1;
        return a.cost_per_1k_input - b.cost_per_1k_input;
      });
    }
    
    res.json(successResponse({
      models,
      total: models.length,
      feature,
    }));
  } catch (error) {
    console.error('Get models error:', error);
    res.status(500).json(errorResponse('GET_MODELS_ERROR', '获取模型列表失败'));
  }
});

/**
 * 获取 AI 服务健康状态
 * GET /api/ai/health
 */
router.get('/health', (req, res) => {
  try {
    const health = aiService.getHealthStatus();
    res.json(successResponse(health));
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json(errorResponse('HEALTH_CHECK_ERROR', '健康检查失败'));
  }
});

/**
 * ATS 简历检测
 * POST /api/ai/ats-check
 */
router.post('/ats-check', optionalAuth, validateBody(atsCheckSchema), async (req, res) => {
  try {
    const { resumeText, jobDescription, language, modelId } = req.body;

    // 检查缓存
    const cacheKey = generateCacheKey('/ats-check', req.body);
    const cached = responseCache.get(cacheKey);
    if (cached) {
      return res.json(successResponse({ ...cached, cached: true }));
    }

    // 自动选择模型
    const selectedModel = modelId || getRecommendedModel('ats', language);

    const result = await aiService.checkATS({
      resumeText,
      jobDescription,
      language,
      modelId: selectedModel,
    });

    const data = {
      id: `ats_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      ...result,
      modelUsed: selectedModel,
      createdAt: new Date().toISOString(),
    };

    // 缓存结果
    responseCache.set(cacheKey, data);

    res.json(successResponse(data));

    if (req.user?.userId) {
      recordAtsCheck(req.user.userId);
    }
  } catch (error) {
    console.error('ATS check error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    if (error.message?.includes('not available')) {
      return res.status(503).json(errorResponse('AI_NOT_AVAILABLE', 'AI 服务暂不可用，请检查配置', 503));
    }
    
    res.status(500).json(errorResponse('ATS_CHECK_ERROR', error.message || 'ATS 检测失败'));
  }
});

/**
 * AI 润色内容
 * POST /api/ai/polish
 */
router.post('/polish', validateBody(polishSchema), async (req, res) => {
  try {
    const { content, type, tone, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('polish', language);

    const result = await aiService.polishContent({
      content,
      type,
      tone,
      language,
      modelId: selectedModel,
    });

    res.json(successResponse({
      ...result,
      modelUsed: selectedModel,
    }));
  } catch (error) {
    console.error('Polish error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    
    res.status(500).json(errorResponse('POLISH_ERROR', error.message || '内容润色失败'));
  }
});

/**
 * 生成面试问题
 * POST /api/ai/interview-question
 */
router.post('/interview-question', validateBody(interviewQuestionSchema), async (req, res) => {
  try {
    const { jobTitle, jobDescription, questionType, difficulty, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('interview', language);

    const result = await aiService.generateInterviewQuestion({
      jobTitle,
      jobDescription,
      questionType,
      difficulty,
      language,
      modelId: selectedModel,
    });

    res.json(successResponse({
      ...result,
      modelUsed: selectedModel,
    }));
  } catch (error) {
    console.error('Interview question error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    if (error.message?.includes('JSON')) {
      return res.status(500).json(errorResponse('AI_PARSE_ERROR', 'AI 响应解析失败', 500));
    }
    
    res.status(500).json(errorResponse('INTERVIEW_ERROR', error.message || '生成面试问题失败'));
  }
});

/**
 * 生成求职信
 * POST /api/ai/cover-letter
 */
router.post('/cover-letter', validateBody(coverLetterSchema), async (req, res) => {
  try {
    const { resumeText, jobDescription, companyName, tone, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('coverLetter', language);

    const result = await aiService.generateCoverLetter({
      resumeText,
      jobDescription,
      companyName,
      tone,
      language,
      modelId: selectedModel,
    });

    res.json(successResponse({
      ...result,
      modelUsed: selectedModel,
    }));
  } catch (error) {
    console.error('Cover letter error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    
    res.status(500).json(errorResponse('COVER_LETTER_ERROR', error.message || '生成求职信失败'));
  }
});

/**
 * AI 聊天接口
 * POST /api/ai/chat
 */
router.post('/chat', validateBody(chatSchema), async (req, res) => {
  try {
    const { messages, context, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('chat', language);

    const result = await aiService.chatWithAI({
      messages,
      context,
      language,
      modelId: selectedModel,
    });

    res.json(successResponse({
      ...result,
      modelUsed: selectedModel,
    }));
  } catch (error) {
    console.error('Chat error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    
    res.status(500).json(errorResponse('CHAT_ERROR', error.message || 'AI 聊天失败'));
  }
});

/**
 * AI 聊天流式接口
 * POST /api/ai/chat-stream
 */
router.post('/chat-stream', validateBody(chatSchema), async (req, res) => {
  try {
    const { messages, context, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('chat', language);
    const modelConfig = aiService.getAvailableModels().find(m => m.id === selectedModel);

    // 设置 SSE 头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Model-Used', selectedModel);

    // 发送开始事件
    res.write(`event: start\ndata: ${JSON.stringify({ model: selectedModel })}\n\n`);

    const systemContent = context || (language === 'en' ? 'General career consultation' : '一般求职咨询');
    const fullMessages = [
      { role: 'system', content: `You are a professional career assistant. Context: ${systemContent}` },
      ...messages,
    ];

    let fullContent = '';

    // 流式生成
    for await (const chunk of aiService.stream({
      modelId: selectedModel,
      messages: fullMessages,
    })) {
      fullContent += chunk;
      res.write(`event: chunk\ndata: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    // 发送完成事件
    res.write(`event: done\ndata: ${JSON.stringify({ 
      fullContent,
      modelUsed: selectedModel,
      provider: modelConfig?.provider,
    })}\n\n`);

    res.end();
  } catch (error) {
    console.error('Chat stream error:', error);
    
    res.write(`event: error\ndata: ${JSON.stringify({ 
      error: error.message || 'Stream failed' 
    })}\n\n`);
    res.end();
  }
});

/**
 * 生成博客文章
 * POST /api/ai/blog-generate
 */
router.post('/blog-generate', validateBody(blogGenerateSchema), async (req, res) => {
  try {
    const { topic, keywords, style, language, modelId } = req.body;

    const selectedModel = modelId || getRecommendedModel('blog', language);

    const result = await aiService.generateBlog({
      topic,
      keywords,
      style,
      language,
      modelId: selectedModel,
    });

    res.json(successResponse({
      ...result,
      modelUsed: selectedModel,
    }));
  } catch (error) {
    console.error('Blog generate error:', error);
    
    if (error.message?.includes('timeout')) {
      return res.status(504).json(errorResponse('AI_TIMEOUT', 'AI 服务响应超时，请稍后重试', 504));
    }
    
    res.status(500).json(errorResponse('BLOG_GENERATE_ERROR', error.message || '生成博客失败'));
  }
});

/**
 * 清除缓存（管理接口）
 * POST /api/ai/clear-cache
 */
router.post('/clear-cache', (req, res) => {
  try {
    const count = responseCache.keys().length;
    responseCache.flushAll();
    res.json(successResponse({ cleared: count }));
  } catch (error) {
    console.error('Clear cache error:', error);
    res.status(500).json(errorResponse('CLEAR_CACHE_ERROR', '清除缓存失败'));
  }
});

export { router as aiRouter };
