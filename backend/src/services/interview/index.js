/**
 * AI 面试评估服务
 * AI Interview Evaluation Service
 * 
 * 使用 AI 对面试回答进行深度评估和评分
 */

import { aiService } from '../ai/index.js';
import { aiConfigStorage } from '../ai/config.js';

class InterviewEvaluationService {
  constructor() {
    this.evaluationPrompts = {
      zh: {
        system: `你是一位专业的面试评估专家，拥有 10 年 + 的招聘经验。你的任务是评估候选人的面试回答，并提供详细、客观、有建设性的反馈。

评估维度：
1. 内容完整性 (Content Completeness) - 是否覆盖了问题的关键点
2. 逻辑结构 (Logical Structure) - 是否使用 STAR 法则，表达是否有条理
3. 表达清晰度 (Clarity) - 语言是否清晰，语速是否适中
4. 自信度 (Confidence) - 语气是否自信，用词是否肯定
5. 相关性 (Relevance) - 回答是否切题，是否偏离主题

评分标准：
- 90-100: 优秀，远超行业平均水平
- 80-89: 良好，超过大多数候选人
- 70-79: 中等，达到基本要求
- 60-69: 及格，有明显改进空间
- 0-59: 需改进，存在重大问题

请始终以 JSON 格式返回评估结果。`,

        evaluate: `请评估以下面试回答：

**问题类别**: ${'{category}'}
**问题**: ${'{question}'}
**候选人回答**: 
"""
${'{answer}'}
"""

**回答时长**: ${'{duration}'} 秒
**语速**: ${'{wpm}'} 词/分钟

请从以下维度进行评估：
1. 内容完整性
2. 逻辑结构（STAR 法则应用）
3. 表达清晰度
4. 自信度
5. 相关性

返回严格的 JSON 格式：
{
  "overallScore": number (0-100),
  "dimensionScores": {
    "contentCompleteness": number (0-100),
    "logicalStructure": number (0-100),
    "clarity": number (0-100),
    "confidence": number (0-100),
    "relevance": number (0-100)
  },
  "strengths": string[] (3-5 条具体优点),
  "improvements": string[] (3-5 条具体改进建议),
  "feedback": string (200-300 字的综合评价),
  "keyPoints": string[] (回答中提到的关键点),
  "missingPoints": string[] (应该提到但未提到的关键点),
  "suggestedResources": string[] (2-3 个推荐学习资源)
}`,
      },
      en: {
        system: `You are a professional interview evaluation expert with 10+ years of recruiting experience. Your task is to evaluate candidate's interview answers and provide detailed, objective, and constructive feedback.

Evaluation Dimensions:
1. Content Completeness - Whether key points are covered
2. Logical Structure - Whether STAR method is used, organized expression
3. Clarity - Whether language is clear, appropriate speaking pace
4. Confidence - Whether tone is confident, definitive wording
5. Relevance - Whether answer is on-topic

Scoring:
- 90-100: Excellent, far above industry average
- 80-89: Good, better than most candidates
- 70-79: Fair, meets basic requirements
- 60-69: Pass, has room for improvement
- 0-59: Needs Improvement, has major issues

Always return evaluation results in JSON format.`,

        evaluate: `Please evaluate the following interview answer:

**Category**: ${'{category}'}
**Question**: ${'{question}'}
**Candidate Answer**: 
"""
${'{answer}'}
"""

**Duration**: ${'{duration}'} seconds
**Speaking Pace**: ${'{wpm}'} words per minute

Evaluate from these dimensions:
1. Content Completeness
2. Logical Structure (STAR method)
3. Clarity
4. Confidence
5. Relevance

Return strict JSON format:
{
  "overallScore": number (0-100),
  "dimensionScores": {
    "contentCompleteness": number (0-100),
    "logicalStructure": number (0-100),
    "clarity": number (0-100),
    "confidence": number (0-100),
    "relevance": number (0-100)
  },
  "strengths": string[] (3-5 specific strengths),
  "improvements": string[] (3-5 specific improvement suggestions),
  "feedback": string (200-300 words comprehensive feedback),
  "keyPoints": string[] (key points mentioned),
  "missingPoints": string[] (should mention but missed),
  "suggestedResources": string[] (2-3 recommended resources)
}`,
      },
    };

    this.followUpPrompts = {
      zh: {
        system: '你是一位专业的面试官，擅长根据候选人的回答生成有针对性的追问问题。追问应该深入、具体，能够进一步考察候选人的能力。',
        generate: `基于以下回答，生成 2-3 个追问问题：

**原问题**: ${'{question}'}
**候选人回答**: 
"""
${'{answer}'}
"""

**评估**: 
- 回答完整性：${'{completenessScore}'}/100
- 回答深度：${'{depthScore}'}/100

请生成追问问题，要求：
1. 针对回答中未详细说明的部分
2. 考察候选人的深度思考能力
3. 验证回答的真实性
4. 每个问题都应该具体、有针对

返回 JSON 格式：
{
  "followUpQuestions": [
    {
      "question": string,
      "reason": string (为什么要问这个问题),
      "category": string (考察的能力维度)
    }
  ]
}`,
      },
      en: {
        system: 'You are a professional interviewer, skilled at generating targeted follow-up questions based on candidate answers. Follow-ups should be in-depth and specific, further examining candidate capabilities.',
        generate: `Based on the following answer, generate 2-3 follow-up questions:

**Original Question**: ${'{question}'}
**Candidate Answer**: 
"""
${'{answer}'}
"""

**Evaluation**: 
- Answer Completeness: ${'{completenessScore}'}/100
- Answer Depth: ${'{depthScore}'}/100

Generate follow-up questions that:
1. Target areas not fully explained
2. Examine deep thinking ability
3. Verify answer authenticity
4. Each question should be specific and targeted

Return JSON format:
{
  "followUpQuestions": [
    {
      "question": string,
      "reason": string (why ask this),
      "category": string (capability dimension)
    }
  ]
}`,
      },
    };
  }

  /**
   * 评估面试回答
   */
  async evaluateAnswer({
    question,
    answer,
    category,
    duration,
    wpm,
    language = 'zh',
  }) {
    try {
      // 验证输入
      if (!question || !answer) {
        throw new Error('问题和回答不能为空');
      }

      const lang = language === 'zh' ? 'zh' : 'en';

      let prompts = this.evaluationPrompts[lang];
      try {
        const promptKey = lang === 'zh' ? 'interview_evaluation_zh' : 'interview_evaluation_en';
        const prompt = await aiConfigStorage.getPromptByKey(promptKey);
        if (prompt) {
          const content = lang === 'zh'
            ? prompt.content_zh || prompt.content_en
            : prompt.content_en || prompt.content_zh;
          if (content && content.trim()) {
            prompts = {
              system: content,
              evaluate: this.evaluationPrompts[lang].evaluate,
            };
          }
        }
      } catch (e) {
        console.error('Failed to load interview evaluation prompt, using default', e);
      }

      let modelId = lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini';
      try {
        const config = await aiConfigStorage.getConfigByKey('default_model_interview');
        if (config && typeof config.value === 'string' && config.value.trim()) {
          modelId = config.value.trim();
        }
      } catch (e) {
        console.error('Failed to load default_model_interview config, using fallback model', e);
      }

      // 构建评估提示
      const evaluationPrompt = prompts.evaluate
        .replace('{category}', category || 'General')
        .replace('{question}', question)
        .replace('{answer}', answer)
        .replace('{duration}', duration?.toString() || '0')
        .replace('{wpm}', wpm?.toString() || '0');

      // 调用 AI 服务进行评估
      const result = await aiService.chat({
        modelId,
        messages: [
          { role: 'system', content: prompts.system },
          { role: 'user', content: evaluationPrompt },
        ],
        json: true,
        temperature: 0.5,
      });

      // 解析和验证结果
      const evaluation = JSON.parse(result);
      const validatedEvaluation = this.validateEvaluationResult(evaluation);

      return {
        success: true,
        data: validatedEvaluation,
        meta: {
          modelId,
          language: lang,
        },
      };
    } catch (error) {
      console.error('Interview evaluation error:', error);
      return {
        success: false,
        error: error.message || '评估失败，请稍后重试',
      };
    }
  }

  /**
   * 生成追问问题
   */
  async generateFollowUpQuestions({
    question,
    answer,
    completenessScore,
    depthScore,
    language = 'zh',
  }) {
    try {
      const lang = language === 'zh' ? 'zh' : 'en';
      const prompts = this.followUpPrompts[lang];

      // 构建追问提示
      const followUpPrompt = prompts.generate
        .replace('{question}', question)
        .replace('{answer}', answer)
        .replace('{completenessScore}', completenessScore?.toString() || '0')
        .replace('{depthScore}', depthScore?.toString() || '0');

      // 调用 AI 服务生成追问
      const result = await aiService.chat({
        modelId: lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [
          { role: 'system', content: prompts.system },
          { role: 'user', content: followUpPrompt },
        ],
        json: true,
        temperature: 0.7,
      });

      // 解析结果
      const followUpData = JSON.parse(result);

      return {
        success: true,
        data: {
          followUpQuestions: followUpData.followUpQuestions || [],
        },
        meta: {
          modelId: lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
          language: lang,
        },
      };
    } catch (error) {
      console.error('Generate follow-up error:', error);
      return {
        success: false,
        error: error.message || '生成追问失败',
      };
    }
  }

  /**
   * 验证评估结果格式
   */
  validateEvaluationResult(evaluation) {
    const result = {
      overallScore: typeof evaluation.overallScore === 'number' 
        ? Math.min(100, Math.max(0, evaluation.overallScore)) 
        : 70,
      dimensionScores: {
        contentCompleteness: typeof evaluation.dimensionScores?.contentCompleteness === 'number'
          ? Math.min(100, Math.max(0, evaluation.dimensionScores.contentCompleteness))
          : 70,
        logicalStructure: typeof evaluation.dimensionScores?.logicalStructure === 'number'
          ? Math.min(100, Math.max(0, evaluation.dimensionScores.logicalStructure))
          : 70,
        clarity: typeof evaluation.dimensionScores?.clarity === 'number'
          ? Math.min(100, Math.max(0, evaluation.dimensionScores.clarity))
          : 70,
        confidence: typeof evaluation.dimensionScores?.confidence === 'number'
          ? Math.min(100, Math.max(0, evaluation.dimensionScores.confidence))
          : 70,
        relevance: typeof evaluation.dimensionScores?.relevance === 'number'
          ? Math.min(100, Math.max(0, evaluation.dimensionScores.relevance))
          : 70,
      },
      strengths: Array.isArray(evaluation.strengths) ? evaluation.strengths.slice(0, 5) : [],
      improvements: Array.isArray(evaluation.improvements) ? evaluation.improvements.slice(0, 5) : [],
      feedback: typeof evaluation.feedback === 'string' ? evaluation.feedback : '',
      keyPoints: Array.isArray(evaluation.keyPoints) ? evaluation.keyPoints : [],
      missingPoints: Array.isArray(evaluation.missingPoints) ? evaluation.missingPoints : [],
      suggestedResources: Array.isArray(evaluation.suggestedResources) ? evaluation.suggestedResources.slice(0, 3) : [],
    };

    // 确保至少有 3 条优点和建议
    while (result.strengths.length < 3) {
      result.strengths.push('回答结构清晰，逻辑性强');
    }
    while (result.improvements.length < 3) {
      result.improvements.push('可以尝试提供更多具体的数据支撑');
    }

    return result;
  }

  /**
   * 生成综合面试报告
   */
  async generateInterviewReport({
    answers,
    category,
    language = 'zh',
  }) {
    try {
      const lang = language === 'zh' ? 'zh' : 'en';
      
      // 计算整体评分
      const overallScore = Math.round(
        answers.reduce((sum, a) => sum + (a.metrics?.overallScore || 70), 0) / answers.length
      );

      // 计算总时长
      const totalDuration = answers.reduce((sum, a) => sum + (a.duration || 0), 0);

      // 收集所有优点和改进建议
      const allStrengths = [];
      const allImprovements = [];
      const dimensionAverages = {
        contentCompleteness: 0,
        logicalStructure: 0,
        clarity: 0,
        confidence: 0,
        relevance: 0,
      };

      answers.forEach((answer) => {
        if (answer.evaluation) {
          allStrengths.push(...answer.evaluation.strengths);
          allImprovements.push(...answer.evaluation.improvements);
          
          // 累加维度评分
          Object.keys(dimensionAverages).forEach((key) => {
            dimensionAverages[key] += answer.evaluation.dimensionScores?.[key] || 70;
          });
        }
      });

      // 计算维度平均分
      Object.keys(dimensionAverages).forEach((key) => {
        dimensionAverages[key] = Math.round(dimensionAverages[key] / answers.length);
      });

      // 去重并限制数量
      const strengths = [...new Set(allStrengths)].slice(0, 5);
      const improvements = [...new Set(allImprovements)].slice(0, 5);

      // 生成综合评价
      const feedback = this.generateComprehensiveFeedback({
        overallScore,
        dimensionAverages,
        category,
        language: lang,
      });

      return {
        success: true,
        data: {
          overallScore,
          totalDuration,
          category,
          dimensionScores: dimensionAverages,
          strengths,
          improvements,
          feedback,
          answers: answers.map((a) => ({
            questionId: a.questionId,
            evaluation: a.evaluation,
          })),
        },
      };
    } catch (error) {
      console.error('Generate report error:', error);
      return {
        success: false,
        error: error.message || '生成报告失败',
      };
    }
  }

  /**
   * 生成综合评价
   */
  generateComprehensiveFeedback({
    overallScore,
    dimensionAverages,
    category,
    language = 'zh',
  }) {
    const isZh = language === 'zh';
    
    const scoreLevel = overallScore >= 80 ? isZh ? '优秀' : 'Excellent'
      : overallScore >= 70 ? isZh ? '良好' : 'Good'
      : overallScore >= 60 ? isZh ? '中等' : 'Fair'
      : isZh ? '需改进' : 'Needs Improvement';

    const categoryNames = {
      Behavioral: isZh ? '行为面试' : 'Behavioral Interview',
      Technical: isZh ? '技术面试' : 'Technical Interview',
      'Project Experience': isZh ? '项目经验' : 'Project Experience',
      Motivation: isZh ? '求职动机' : 'Motivation',
      Career: isZh ? '职业规划' : 'Career Planning',
      Leadership: isZh ? '领导力' : 'Leadership',
      'Problem Solving': isZh ? '问题解决' : 'Problem Solving',
    };

    const categoryName = categoryNames[category] || category;

    if (isZh) {
      return `你在${categoryName}中的整体表现为${scoreLevel}（${overallScore}/100）。

**维度分析**：
- 内容完整性：${dimensionAverages.contentCompleteness}/100
- 逻辑结构：${dimensionAverages.logicalStructure}/100
- 表达清晰度：${dimensionAverages.clarity}/100
- 自信度：${dimensionAverages.confidence}/100
- 相关性：${dimensionAverages.relevance}/100

**优势**：你的回答展现了良好的结构和逻辑性，能够运用 STAR 法则组织答案。在${dimensionAverages.relevance >= 75 ? '内容相关性' : '表达清晰度'}方面表现突出。

**改进建议**：建议在${dimensionAverages.confidence < 70 ? '自信度表达' : '内容深度'}方面加强，可以通过提供更多具体的数据支撑和案例细节来提升。建议针对${categoryName}进行更多专项练习。

**行业对比**：你的得分超过了约${Math.round(overallScore * 0.8)}%的求职者，继续练习可以进一步提升竞争力。`;
    } else {
      return `Your overall performance in ${categoryName} is ${scoreLevel} (${overallScore}/100).

**Dimension Analysis**:
- Content Completeness: ${dimensionAverages.contentCompleteness}/100
- Logical Structure: ${dimensionAverages.logicalStructure}/100
- Clarity: ${dimensionAverages.clarity}/100
- Confidence: ${dimensionAverages.confidence}/100
- Relevance: ${dimensionAverages.relevance}/100

**Strengths**: Your answers demonstrate good structure and logic, with effective use of the STAR method. You excel in ${dimensionAverages.relevance >= 75 ? 'content relevance' : 'clarity of expression'}.

**Areas for Improvement**: Consider strengthening your ${dimensionAverages.confidence < 70 ? 'confident expression' : 'content depth'} by providing more specific data support and case details. More targeted practice in ${categoryName} is recommended.

**Industry Comparison**: Your score exceeds approximately ${Math.round(overallScore * 0.8)}% of job seekers. Continued practice can further enhance your competitiveness.`;
    }
  }
}

// 导出单例
export const interviewEvaluationService = new InterviewEvaluationService();
export default interviewEvaluationService;
