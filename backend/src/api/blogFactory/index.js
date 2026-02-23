import { Router } from 'express';
import { z } from 'zod';
import { OpenAI } from 'openai';
import { validateBody } from '../../middleware/validateRequest.js';

let openai = null;

const getOpenAIClient = () => {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'sk-placeholder-key-for-development') {
      throw new Error('OpenAI API key is not configured');
    }
    openai = new OpenAI({ apiKey });
  }
  return openai;
};

const router = Router();

const tasks = [];

const createTaskSchema = z.object({
  mainKeyword: z.string().min(3).max(200),
  language: z.enum(['zh', 'en']).default('zh'),
  type: z.enum(['review', 'comparison', 'tutorial', 'faq']).default('review'),
  geo: z.string().max(50).optional(),
  targetSlug: z.string().max(200).optional(),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
});

const updateTaskSchema = z.object({
  mainKeyword: z.string().min(3).max(200).optional(),
  language: z.enum(['zh', 'en']).optional(),
  type: z.enum(['review', 'comparison', 'tutorial', 'faq']).optional(),
  geo: z.string().max(50).optional().nullable(),
  targetSlug: z.string().max(200).optional().nullable(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  status: z
    .enum([
      'pending_outline',
      'outlined',
      'outline_confirmed',
      'drafted',
      'published',
    ])
    .optional(),
});

const generateDraftSchema = z.object({
  language: z.enum(['zh', 'en']).default('zh'),
  mainKeyword: z.string().min(3).max(200),
  articleType: z.enum(['review', 'comparison', 'tutorial', 'faq']).default('review'),
  persona: z.string().max(100).optional(),
  bannedWords: z.array(z.string().min(1).max(50)).max(50).optional(),
});

function buildBlogPrompt(input) {
  const { language, mainKeyword, articleType, persona, bannedWords } = input;

  const basePersona =
    persona ||
    (language === 'en'
      ? 'a senior recruiter in the US tech industry'
      : '一位在美国科技行业有多年经验的招聘负责人');

  const banned =
    bannedWords && bannedWords.length
      ? bannedWords.join(', ')
      : language === 'en'
        ? 'delve, comprehensive, leverage, cutting-edge, ultimately, in conclusion'
        : '综上所述, 总结来说, 总而言之';

  const typeTextMap =
    language === 'en'
      ? {
          review: 'in-depth review with pros, cons and concrete examples',
          comparison: 'detailed comparison between different options with clear recommendations',
          tutorial: 'step-by-step tutorial with checklists and examples',
          faq: 'FAQ-style article that answers the most common questions',
        }
      : {
          review: '深度评测文章，需要写清优点、缺点和适用人群，并给出具体示例',
          comparison: '对比型文章，需要在多种方案之间进行横向比较并给出明确推荐',
          tutorial: '教程型文章，需要拆解为步骤，并附带清单和示例',
          faq: 'FAQ 问答型文章，需要围绕常见问题给出清晰回答',
        };

  if (language === 'en') {
    return `
You are ${basePersona}. 
Write a long-form blog article in natural, conversational American English.

Requirements:
- Main keyword: "${mainKeyword}"
- Article type: ${typeTextMap[articleType]}
- Tone: practical, specific, experience-based
- Do NOT use these words or phrases: ${banned}
- Include 2-3 short first-person experience snippets (e.g. "In my years of recruiting...")
- Avoid generic AI phrases and avoid repeating the same sentence patterns.

Output JSON with this shape:
{
  "title": string,
  "seoTitle": string,
  "seoDescription": string,
  "excerpt": string,
  "content": string,
  "category": string,
  "tags": string[],
  "keywords": string[]
}
`;
  }

  return `
你是${basePersona}。
请用自然、地道的中文写一篇长篇博客文章。

要求：
- 核心关键词："${mainKeyword}"
- 文章类型：${typeTextMap[articleType]}
- 语气：实用、具体、有亲身经验
- 禁止使用以下词汇或句式：${banned}
- 在文章中自然插入 2-3 段第一人称经验片段（例如：“我在帮候选人改简历的这些年里……”）
- 避免模板化、AI 味道很重的套话，也避免句式高度重复。

请严格按以下 JSON 结构输出：
{
  "title": string,
  "seoTitle": string,
  "seoDescription": string,
  "excerpt": string,
  "content": string,
  "category": string,
  "tags": string[],
  "keywords": string[]
}
`;
}

router.get('/tasks', (req, res) => {
  const { status, language } = req.query;

  let result = [...tasks];

  if (typeof status === 'string' && status) {
    result = result.filter((t) => t.status === status);
  }

  if (typeof language === 'string' && language) {
    result = result.filter((t) => t.language === language);
  }

  res.json({
    success: true,
    data: result,
  });
});

router.post('/tasks', validateBody(createTaskSchema), (req, res) => {
  const { mainKeyword, language, type, geo, targetSlug, priority } = req.body;

  const now = new Date().toISOString();
  const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const task = {
    id,
    mainKeyword,
    language,
    type,
    geo: geo || null,
    targetSlug: targetSlug || null,
    priority,
    status: 'pending_outline',
    createdAt: now,
    updatedAt: now,
  };

  tasks.unshift(task);

  res.status(201).json({
    success: true,
    data: task,
  });
});

router.put(
  '/tasks/:id',
  validateBody(updateTaskSchema),
  (req, res) => {
    const { id } = req.params;
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Task not found',
        },
      });
    }

    const next = {
      ...tasks[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    tasks[index] = next;

    res.json({
      success: true,
      data: next,
    });
  },
);

router.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Task not found',
      },
    });
  }

  tasks.splice(index, 1);

  res.json({
    success: true,
  });
});

router.post(
  '/generate-draft',
  validateBody(generateDraftSchema),
  async (req, res, next) => {
    try {
      const { language, mainKeyword, articleType, persona, bannedWords } =
        req.body;

      const prompt = buildBlogPrompt({
        language,
        mainKeyword,
        articleType,
        persona,
        bannedWords,
      });

      const completion = await getOpenAIClient().chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              language === 'en'
                ? 'You are a professional content writer focused on US job search, resumes and career growth. Always return valid JSON.'
                : '你是一名专注美国求职、简历和职业发展的专业内容创作者。务必返回有效的 JSON。',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from OpenAI');
      }

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (error) {
        const fallback = content.replace(/```json|```/g, '').trim();
        parsed = JSON.parse(fallback);
      }

      const now = new Date().toISOString();

      res.json({
        success: true,
        data: {
          draft: {
            id: `draft_${Date.now()}`,
            taskId: null,
            outlineId: undefined,
            language,
            persona: persona || null,
            bannedWords: bannedWords || [],
            contentRaw: null,
            contentHumanized: parsed.content || '',
            metrics: null,
            status: 'draft_only',
            createdAt: now,
            updatedAt: now,
          },
          article: {
            id: `blog_${Date.now()}`,
            slug: '',
            title: parsed.title || mainKeyword,
            excerpt: parsed.excerpt || '',
            content: parsed.content || '',
            category: parsed.category || 'career',
            tags: Array.isArray(parsed.tags) ? parsed.tags : [],
            author: language === 'en' ? 'EvalShare Team' : 'EvalShare内容团队',
            status: 'draft',
            publishDate: now,
            updatedAt: now,
            views: 0,
            featured: false,
            seoTitle: parsed.seoTitle || '',
            seoDescription: parsed.seoDescription || '',
            keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
            coverImage: undefined,
            readTimeMinutes: undefined,
            language,
          },
        },
      });
    } catch (error) {
      if (error.message === 'Empty response from OpenAI') {
        return res.status(503).json({
          success: false,
          error: {
            code: 'AI_PROCESSING_FAILED',
            message: 'AI 内容生成失败，请稍后重试',
          },
        });
      }
      if (error.message.includes('Unexpected token')) {
        return res.status(500).json({
          success: false,
          error: {
            code: 'AI_PARSE_ERROR',
            message: 'AI 响应解析失败',
          },
        });
      }
      next(error);
    }
  },
);

export { router as blogFactoryRouter };
