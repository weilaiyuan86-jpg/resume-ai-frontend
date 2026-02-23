/**
 * AI 内容生成服务
 * AI Content Generation Service
 * 
 * 支持 SEO/GEO 优化的文章生成
 */

import { aiService } from './index.js';
import { aiConfigStorage } from './config.js';

// SEO/GEO 优化提示词模板
const SEO_PROMPT_TEMPLATES = {
  zh: {
    system: `你是一位专业的 SEO/GEO 内容优化专家。你需要创作符合以下标准的文章：

【SEO 优化要求】
1. 标题优化：包含核心关键词，长度控制在 30-60 个字符，吸引点击
2. 元描述：150-160 字符，包含关键词，有明确的行动号召
3. 结构清晰：使用 H1-H6 层级标题，包含目录
4. 关键词密度：核心关键词 1-2%，LSI 关键词自然分布
5. 内链策略：建议添加 3-5 个相关内链位置
6. 外链策略：引用权威来源，使用 nofollow 属性
7. 图片优化：每张图片需要 alt 文本建议
8. 富媒体：建议使用表格、列表、信息图
9. 移动友好：短段落（每段不超过 3-4 行）
10. E-E-A-T：体现经验(Experience)、专业性(Expertise)、权威性(Authoritativeness)、可信度(Trustworthiness)

【GEO 优化要求】
1. 实体识别：明确文章涉及的核心实体（人物、地点、概念）
2. 知识图谱：使用结构化数据标记建议
3. 语义关联：使用相关术语和概念网络
4. 用户意图：匹配搜索意图（信息型、导航型、交易型）
5. 问题解答：包含 FAQ 部分，直接回答常见问题

【输出格式】
返回 JSON 格式，包含以下字段：
{
  "title": "文章标题",
  "meta_title": "SEO 标题（60字符内）",
  "meta_description": "元描述（160字符内）",
  "outline": ["H2 标题1", "H2 标题2"],
  "content": "HTML 格式内容",
  "keywords": ["核心关键词", "长尾关键词"],
  "lsi_keywords": ["语义相关词"],
  "suggested_images": [{"description": "图片描述", "alt": "alt文本"}],
  "internal_links": ["建议内链1", "建议内链2"],
  "faq": [{"question": "问题", "answer": "答案"}],
  "schema_markup": "JSON-LD 结构化数据建议"
}`,

    article: (topic, keywords, category, tone = 'professional') => `
请创作一篇关于「${topic}」的专业文章。

【文章要求】
- 目标关键词：${keywords.join(', ')}
- 文章分类：${category}
- 语气风格：${tone === 'professional' ? '专业权威' : tone === 'casual' ? '轻松易懂' : '深度分析'}
- 字数要求：2000-3000 字
- 目标受众：北美留学生、求职者

【必须包含的章节】
1. 引言：点明问题，给出文章价值承诺
2. 目录：带锚点链接的目录
3. 正文：分 4-6 个小节，每节有 H2/H3 标题
4. 实操建议：具体可执行的步骤或清单
5. FAQ：回答 3-5 个常见问题
6. 总结：关键要点回顾和行动号召
7. CTA：引导使用相关工具或服务

【内容质量标准】
- 提供独特的见解或数据分析
- 引用最新的行业趋势或统计数据
- 使用具体的案例或场景说明
- 避免通用性的空洞建议
- 所有内容必须是中文

请返回 JSON 格式。`,
  },

  en: {
    system: `You are a professional SEO/GEO content optimization expert. Create articles that meet these standards:

【SEO Requirements】
1. Title: Include core keywords, 50-60 characters, click-worthy
2. Meta Description: 150-160 characters, include keywords, clear CTA
3. Structure: Use H1-H6 hierarchy, include table of contents
4. Keyword Density: Core keyword 1-2%, LSI keywords naturally distributed
5. Internal Links: Suggest 3-5 internal link opportunities
6. External Links: Cite authoritative sources with nofollow
7. Images: Alt text suggestions for each image
8. Rich Media: Suggest tables, lists, infographics
9. Mobile-Friendly: Short paragraphs (max 3-4 lines)
10. E-E-A-T: Demonstrate Experience, Expertise, Authoritativeness, Trustworthiness

【GEO Requirements】
1. Entity Recognition: Identify core entities (people, places, concepts)
2. Knowledge Graph: Structured data markup suggestions
3. Semantic Relations: Use related terms and concept networks
4. User Intent: Match search intent (informational, navigational, transactional)
5. Q&A: Include FAQ section with direct answers

【Output Format】
Return JSON with:
{
  "title": "Article Title",
  "meta_title": "SEO Title (under 60 chars)",
  "meta_description": "Meta Description (under 160 chars)",
  "outline": ["H2 Heading 1", "H2 Heading 2"],
  "content": "HTML formatted content",
  "keywords": ["core keyword", "long-tail keyword"],
  "lsi_keywords": ["semantic related terms"],
  "suggested_images": [{"description": "Image description", "alt": "alt text"}],
  "internal_links": ["suggested internal link 1"],
  "faq": [{"question": "Question", "answer": "Answer"}],
  "schema_markup": "JSON-LD structured data suggestion"
}`,

    article: (topic, keywords, category, tone = 'professional') => `
Please write a professional article about "${topic}".

【Requirements】
- Target Keywords: ${keywords.join(', ')}
- Category: ${category}
- Tone: ${tone}
- Word Count: 2000-3000 words
- Target Audience: International students and job seekers in North America

【Required Sections】
1. Introduction: State the problem, promise article value
2. Table of Contents: With anchor links
3. Body: 4-6 sections with H2/H3 headings
4. Actionable Advice: Specific steps or checklists
5. FAQ: Answer 3-5 common questions
6. Summary: Key takeaways and call-to-action
7. CTA: Guide to use related tools or services

【Quality Standards】
- Provide unique insights or data analysis
- Reference latest industry trends or statistics
- Use specific examples or scenarios
- Avoid generic, hollow advice
- All content must be in English

Return JSON format.`,
  },
};

/**
 * 生成 SEO 优化的文章
 */
export async function generateArticle({
  topic,
  keywords,
  category,
  language = 'zh',
  tone = 'professional',
  modelId,
}) {
  const promptTemplate = SEO_PROMPT_TEMPLATES[language];
  let systemContent = promptTemplate.system;

  try {
    const blogPrompt = await aiConfigStorage.getPromptByKey('blog');
    if (blogPrompt) {
      const content =
        language === 'zh'
          ? blogPrompt.content_zh || ''
          : blogPrompt.content_en || blogPrompt.content_zh || '';
      if (content) {
        systemContent = `${content}\n\n${promptTemplate.system}`;
      }
    }
  } catch {
  }

  const messages = [
    {
      role: 'system',
      content: systemContent,
    },
    {
      role: 'user',
      content: promptTemplate.article(topic, keywords, category, tone),
    },
  ];

  try {
    // 获取默认模型
    const defaultModel = await aiConfigStorage.getConfigByKey('default_model_blog');
    const useModelId = modelId || defaultModel?.value || (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini');

    const content = await aiService.chat({
      modelId: useModelId,
      messages,
      json: true,
      temperature: 0.4,
      maxTokens: 8000,
    });

    const result = JSON.parse(content);
    
    // 生成 slug
    result.slug = generateSlug(result.title, language);
    
    // 生成建议配图
    result.suggested_images = await generateImageSuggestions(result.title, result.keywords, language);
    
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error('Generate article error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * 生成配图建议
 */
async function generateImageSuggestions(title, keywords, language) {
  // 基于标题和关键词生成图片搜索建议
  const searchTerms = [...keywords.slice(0, 3), title.split(' ').slice(0, 3).join(' ')];
  
  return [
    {
      type: 'hero',
      description: language === 'zh' ? `文章主图：${title}` : `Hero image: ${title}`,
      search_query: searchTerms.join(' '),
      alt: title,
      unsplash_url: `https://source.unsplash.com/featured/1200x600/?${encodeURIComponent(searchTerms.join(','))}`,
    },
    {
      type: 'section',
      description: language === 'zh' ? '信息图表或示意图' : 'Infographic or diagram',
      search_query: 'infographic, professional',
      alt: language === 'zh' ? '信息图表' : 'Infographic',
    },
    {
      type: 'section',
      description: language === 'zh' ? '职场相关图片' : 'Workplace related image',
      search_query: 'office, professional, workplace',
      alt: language === 'zh' ? '职场' : 'Workplace',
    },
  ];
}

/**
 * 生成文章 slug
 */
function generateSlug(title, language) {
  // 移除特殊字符，转换为小写
  let slug = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 100);
  
  // 添加时间戳确保唯一性
  const timestamp = Date.now().toString(36);
  return `${slug}-${timestamp}`;
}

/**
 * 生成多语言文章
 */
export async function generateMultilingualArticle({
  topic,
  keywords_zh,
  keywords_en,
  category,
  tone = 'professional',
}) {
  // 先生成中文版本
  const zhResult = await generateArticle({
    topic,
    keywords: keywords_zh,
    category,
    language: 'zh',
    tone,
  });

  if (!zhResult.success) {
    return zhResult;
  }

  // 然后翻译成英文
  const enContent = await translateArticle(zhResult.data, 'en');

  return {
    success: true,
    data: {
      zh: zhResult.data,
      en: enContent,
    },
  };
}

/**
 * 翻译文章内容
 */
async function translateArticle(articleData, targetLanguage) {
  const isEn = targetLanguage === 'en';
  
  const prompt = `
请将以下文章翻译成${isEn ? '英文' : '中文'}，保持原有的 SEO 结构和格式：

原标题：${articleData.title}
原内容长度：${articleData.content?.length || 0} 字符

要求：
1. 保持所有 HTML 标签结构
2. 保持 H1-H6 标题层级
3. 保持关键词的自然分布
4. 调整元描述长度（英文150-160字符，中文80-100字符）
5. 适应目标语言的搜索习惯

请返回 JSON：
{
  "title": "翻译后的标题",
  "meta_title": "翻译后的 SEO 标题",
  "meta_description": "翻译后的元描述",
  "content": "翻译后的 HTML 内容",
  "keywords": ["翻译后的关键词"]
}`;

  try {
    const modelId = isEn ? 'gpt-4o-mini' : 'deepseek-chat';
    
    const content = await aiService.chat({
      modelId,
      messages: [{ role: 'user', content: prompt }],
      json: true,
      temperature: 0.3,
    });

    return JSON.parse(content);
  } catch (error) {
    console.error('Translation error:', error);
    return null;
  }
}

/**
 * 优化现有文章
 */
export async function optimizeArticle(articleContent, targetKeywords, language = 'zh') {
  const prompt = `
请优化以下文章，使其更符合 SEO/GEO 标准：

【原文】
${articleContent}

【目标关键词】
${targetKeywords.join(', ')}

【优化要求】
1. 改进标题，使其更具吸引力且包含关键词
2. 添加 H2/H3 子标题结构
3. 优化开头段落，快速抓住读者注意力
4. 添加 FAQ 部分
5. 优化结尾，添加明确的 CTA
6. 确保关键词自然分布

请返回优化后的完整文章内容（HTML 格式）。`;

  try {
    const modelId = language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini';
    
    const optimized = await aiService.chat({
      modelId,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    });

    return {
      success: true,
      data: optimized,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * 批量生成文章标题建议
 */
export async function generateTitleIdeas(topic, count = 10, language = 'zh') {
  const prompt = `
请为「${topic}」生成 ${count} 个有吸引力的文章标题建议。

要求：
1. 每个标题包含核心关键词
2. 使用数字、问句或强烈动词
3. 长度控制在 30-60 字符（中文）/ 50-60 字符（英文）
4. 能激发点击欲望

请返回 JSON 数组：["标题1", "标题2", ...]`;

  try {
    const modelId = language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini';
    
    const content = await aiService.chat({
      modelId,
      messages: [{ role: 'user', content: prompt }],
      json: true,
      temperature: 0.7,
    });

    return {
      success: true,
      data: JSON.parse(content),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export default {
  generateArticle,
  generateMultilingualArticle,
  optimizeArticle,
  generateTitleIdeas,
};
