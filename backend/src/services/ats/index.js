/**
 * ATS 分析服务
 * ATS Analysis Service
 * 
 * 使用 AI 进行真实的简历 ATS 兼容性分析
 * 提示词从数据库配置读取，可在后台编辑
 */

import { query } from '../../database/db.js';
import { aiService } from '../ai/index.js';
import { aiConfigStorage } from '../ai/config.js';

class ATSAnalysisService {
  constructor() {
    // 默认提示词模板（当数据库配置不可用时的后备）
    this.defaultPrompts = {
      zh: {
        system: `你是一位专业的 ATS（求职者追踪系统）专家和职业顾问。你的任务是分析简历与职位描述的匹配度，并提供可执行的优化建议。

分析维度：
1. 格式与布局（Format & Layout）- 检查是否使用 ATS 友好的格式
2. 关键词匹配（Keywords）- 检查是否包含职位描述中的关键技能
3. 内容完整性（Content）- 检查必要信息是否完整
4. 可读性（Readability）- 检查内容是否清晰易读

评分标准：
- 90-100: 优秀，极大概率通过 ATS 筛选
- 75-89: 良好，需要小幅优化
- 60-74: 中等，需要明显改进
- 40-59: 较差，需要大量修改
- 0-39: 不合格，建议重写

请始终以 JSON 格式返回分析结果。`,

        analysis: `请分析以下简历的 ATS 兼容性。

简历内容：
---
{resumeContent}
---

{jobDescriptionSection}

{jobTitleSection}
{companySection}

请从以下维度进行分析：
1. 格式与布局兼容性
2. 关键词匹配度（如有职位描述）
3. 内容完整性
4. 可读性

返回严格的 JSON 格式：
{
  "score": number (0-100),
  "categories": [
    {
      "id": "format",
      "name": "格式与布局",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "keywords", 
      "name": "关键词匹配",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "content",
      "name": "内容完整性",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "readability",
      "name": "可读性",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    }
  ],
  "keywords": {
    "matched": string[],
    "missing": string[]
  },
  "readability": {
    "grade": string,
    "wordCount": number,
    "sentenceCount": number
  },
  "summary": string,
  "topIssues": [
    {
      "priority": "high|medium|low",
      "issue": string,
      "suggestion": string
    }
  ]
}`,
      },
      en: {
        system: `You are an expert ATS (Applicant Tracking System) consultant and career advisor. Analyze resume ATS compatibility and provide actionable recommendations.

Analysis Dimensions:
1. Format & Layout - ATS-friendly formatting
2. Keywords - Match with job description skills
3. Content - Completeness of essential information
4. Readability - Clear and scannable content

Scoring:
- 90-100: Excellent, highly likely to pass ATS
- 75-89: Good, minor improvements needed
- 60-74: Fair, significant improvements needed
- 40-59: Poor, major revisions required
- 0-39: Fail, recommend rewrite

Always return results in JSON format.`,

        analysis: `Please analyze the following resume for ATS compatibility.

Resume Content:
---
{resumeContent}
---

{jobDescriptionSection}

{jobTitleSection}
{companySection}

Analyze from these dimensions:
1. Format & Layout compatibility
2. Keyword matching (if job description provided)
3. Content completeness
4. Readability

Return strict JSON format:
{
  "score": number (0-100),
  "categories": [
    {
      "id": "format",
      "name": "Format & Layout",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "keywords",
      "name": "Keywords",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "content",
      "name": "Content",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    },
    {
      "id": "readability",
      "name": "Readability",
      "score": number (0-100),
      "status": "good|warning|error",
      "suggestions": string[]
    }
  ],
  "keywords": {
    "matched": string[],
    "missing": string[]
  },
  "readability": {
    "grade": string,
    "wordCount": number,
    "sentenceCount": number
  },
  "summary": string,
  "topIssues": [
    {
      "priority": "high|medium|low",
      "issue": string,
      "suggestion": string
    }
  ]
}`,
      },
    };
  }

  /**
   * 从数据库获取 ATS 提示词配置
   */
  async getAtsPrompt(language = 'zh') {
    try {
      const prompt = await aiConfigStorage.getPromptByKey('ats');
      
      if (prompt && prompt.is_active) {
        return {
          system: language === 'zh' ? prompt.content_zh : (prompt.content_en || prompt.content_zh),
          analysis: this.defaultPrompts[language]?.analysis || this.defaultPrompts.zh.analysis,
          fromDb: true,
        };
      }
      
      // 数据库配置不可用时，使用默认提示词
      return {
        system: this.defaultPrompts[language]?.system || this.defaultPrompts.zh.system,
        analysis: this.defaultPrompts[language]?.analysis || this.defaultPrompts.zh.analysis,
        fromDb: false,
      };
    } catch (error) {
      console.error('Get ATS prompt error:', error);
      return {
        system: this.defaultPrompts[language]?.system || this.defaultPrompts.zh.system,
        analysis: this.defaultPrompts[language]?.analysis || this.defaultPrompts.zh.analysis,
        fromDb: false,
      };
    }
  }

  /**
   * 分析简历的 ATS 兼容性
   */
  async analyzeResume({
    resumeContent,
    jobDescription = '',
    jobTitle = '',
    company = '',
    keywords = [],
    language = 'zh',
  }) {
    try {
      // 验证输入
      if (!resumeContent || resumeContent.trim().length < 50) {
        throw new Error('简历内容过短，无法进行分析');
      }

      const lang = language === 'zh' ? 'zh' : 'en';
      
      // 从数据库获取提示词配置
      const promptConfig = await this.getAtsPrompt(lang);
      
      // 构建职位相关信息段落
      const jobDescriptionSection = jobDescription 
        ? `职位描述：
---
${jobDescription}
---` 
        : '';
      
      const jobTitleSection = jobTitle ? `目标职位：${jobTitle}` : '';
      const companySection = company ? `目标公司：${company}` : '';

      // 构建分析提示
      let analysisPrompt = promptConfig.analysis
        .replace('{resumeContent}', resumeContent)
        .replace('{jobDescriptionSection}', jobDescriptionSection)
        .replace('{jobTitleSection}', jobTitleSection)
        .replace('{companySection}', companySection);

      // 如果有指定关键词，添加到提示中
      if (keywords.length > 0) {
        analysisPrompt += `\n\n目标关键词列表：${keywords.join(', ')}`;
      }

      // 调用 AI 服务进行分析
      const result = await aiService.chat({
        modelId: lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [
          { role: 'system', content: promptConfig.system },
          { role: 'user', content: analysisPrompt },
        ],
        json: true,
        temperature: 0.5,
      });

      // 解析和验证结果
      const analysis = JSON.parse(result);

      // 确保结果格式正确
      const validatedAnalysis = this.validateAnalysisResult(analysis);

      return {
        success: true,
        data: validatedAnalysis,
        meta: {
          modelId: lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
          latencyMs: 0, // 由调用方记录
          language: lang,
          promptFromDb: promptConfig.fromDb,
        },
      };
    } catch (error) {
      console.error('ATS analysis error:', error);
      return {
        success: false,
        error: error.message || '分析失败，请稍后重试',
      };
    }
  }

  /**
   * 验证分析结果格式
   */
  validateAnalysisResult(analysis) {
    const result = {
      score: typeof analysis.score === 'number' ? Math.min(100, Math.max(0, analysis.score)) : 65,
      categories: [],
      keywords: {
        matched: Array.isArray(analysis.keywords?.matched) ? analysis.keywords.matched : [],
        missing: Array.isArray(analysis.keywords?.missing) ? analysis.keywords.missing : [],
      },
      readability: {
        grade: analysis.readability?.grade || 'College Graduate',
        wordCount: typeof analysis.readability?.wordCount === 'number' ? analysis.readability.wordCount : 0,
        sentenceCount: typeof analysis.readability?.sentenceCount === 'number' ? analysis.readability.sentenceCount : 0,
      },
      summary: analysis.summary || '分析完成',
      topIssues: Array.isArray(analysis.topIssues) ? analysis.topIssues : [],
    };

    // 验证分类
    const requiredCategories = ['format', 'keywords', 'content', 'readability'];
    const defaultCategories = {
      format: { name: '格式与布局', suggestions: ['使用标准字体如 Arial 或 Calibri', '避免使用表格和复杂布局', '确保页边距至少 0.5 英寸'] },
      keywords: { name: '关键词匹配', suggestions: ['在技能部分明确列出技术栈', '在工作经历中使用行业术语', '参考职位描述调整用词'] },
      content: { name: '内容完整性', suggestions: ['确保联系信息完整', '工作经历包含量化成果', '教育背景详细准确'] },
      readability: { name: '可读性', suggestions: ['使用项目符号提高可读性', '每段控制在 2-3 行', '使用动词开头的句子'] },
    };

    for (const catId of requiredCategories) {
      const apiCategory = analysis.categories?.find(c => c.id === catId);
      
      if (apiCategory) {
        result.categories.push({
          id: catId,
          name: apiCategory.name || defaultCategories[catId].name,
          score: typeof apiCategory.score === 'number' ? Math.min(100, Math.max(0, apiCategory.score)) : 70,
          status: ['good', 'warning', 'error'].includes(apiCategory.status) ? apiCategory.status : 'warning',
          suggestions: Array.isArray(apiCategory.suggestions) ? apiCategory.suggestions : defaultCategories[catId].suggestions,
        });
      } else {
        // 使用默认分类
        result.categories.push({
          id: catId,
          name: defaultCategories[catId].name,
          score: 70,
          status: 'warning',
          suggestions: defaultCategories[catId].suggestions,
        });
      }
    }

    return result;
  }

  /**
   * 保存分析历史
   */
  async saveAnalysis({ userId, anonymousId, fileName, jobTitle, score, result }) {
    try {
      const insertResult = await query(
        `INSERT INTO ats_analysis_history
         (user_id, anonymous_id, file_name, job_title, score, result, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         RETURNING id`,
        [userId || null, anonymousId || null, fileName || '', jobTitle || '', score, JSON.stringify(result)]
      );

      return {
        success: true,
        id: insertResult.rows[0].id,
      };
    } catch (error) {
      console.error('Save ATS analysis error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 获取分析历史
   */
  async getAnalysisHistory({ userId, anonymousId, limit = 10 }) {
    try {
      const result = await query(
        `SELECT id, file_name, job_title, score, result, created_at
         FROM ats_analysis_history
         WHERE (user_id = $1 OR anonymous_id = $1)
         ORDER BY created_at DESC
         LIMIT $2`,
        [userId || anonymousId, limit]
      );

      return {
        success: true,
        history: result.rows.map(row => ({
          id: row.id,
          fileName: row.file_name,
          jobTitle: row.job_title,
          score: row.score,
          result: typeof row.result === 'string' ? JSON.parse(row.result) : row.result,
          createdAt: row.created_at,
        })),
      };
    } catch (error) {
      console.error('Get ATS history error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 获取行业基准分数
   */
  async getIndustryBenchmarks(jobTitle = '', industry = '') {
    try {
      // 从数据库中获取行业平均分
      const result = await query(
        `SELECT 
          AVG(score) as avg_score,
          PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY score) as p25,
          PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY score) as p75,
          COUNT(*) as sample_size
         FROM ats_analysis_history
         WHERE job_title ILIKE $1
         AND created_at > NOW() - INTERVAL '90 days'`,
        [`%${jobTitle}%`]
      );

      const row = result.rows[0];
      
      return {
        success: true,
        benchmarks: {
          average: row.avg_score ? Math.round(parseFloat(row.avg_score)) : 65,
          percentile25: row.p25 ? Math.round(parseFloat(row.p25)) : 55,
          percentile75: row.p75 ? Math.round(parseFloat(row.p75)) : 78,
          sampleSize: row.sample_size ? parseInt(row.sample_size, 10) : 0,
          jobTitle: jobTitle || 'General',
        },
      };
    } catch (error) {
      console.error('Get benchmarks error:', error);
      // 返回默认基准
      return {
        success: true,
        benchmarks: {
          average: 65,
          percentile25: 55,
          percentile75: 78,
          sampleSize: 0,
          jobTitle: jobTitle || 'General',
        },
      };
    }
  }
}

// 导出单例
export const atsAnalysisService = new ATSAnalysisService();
export default atsAnalysisService;
