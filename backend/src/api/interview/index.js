/**
 * AI 面试评估 API
 * AI Interview Evaluation API
 */

import express from 'express';
import { optionalAuth } from '../../middleware/auth.js';
import { interviewEvaluationService } from '../../services/interview/index.js';
import { query } from '../../database/db.js';
import { transaction } from '../../database/index.js';
import { aiService } from '../../services/ai/index.js';
import { aiConfigStorage } from '../../services/ai/config.js';
import { entitlementService } from '../../services/entitlementService.js';

const router = express.Router();

/**
 * POST /api/interview/evaluate
 * 评估单个面试回答
 */
router.post('/evaluate', optionalAuth, async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      question,
      answer,
      category,
      duration,
      wpm,
      language = 'zh',
    } = req.body;

    // 验证输入
    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        error: '问题和回答不能为空',
      });
    }

    const userId = req.user?.id;
    
    // 检查用户权益（登录用户）
    if (userId) {
      const entitlement = await entitlementService.checkEntitlement(userId, 'ai_interview');
      
      if (!entitlement.allowed && entitlement.limit !== -1) {
        return res.status(403).json({
          success: false,
          error: 'AI 面试次数已用完',
          upgradeRequired: true,
          featureName: entitlement.featureName,
          currentUsage: entitlement.currentUsage,
          limit: entitlement.limit,
        });
      }
    }

    // 执行评估
    const evaluationResult = await interviewEvaluationService.evaluateAnswer({
      question,
      answer,
      category,
      duration,
      wpm,
      language,
    });

    if (!evaluationResult.success) {
      return res.status(500).json({
        success: false,
        error: evaluationResult.error,
      });
    }

    // 记录使用量（登录用户）
    if (userId) {
      await entitlementService.recordUsage(userId, 'ai_interview', 1);
    }

    // 添加元数据
    evaluationResult.meta = {
      ...evaluationResult.meta,
      latencyMs: Date.now() - startTime,
    };

    res.json({
      success: true,
      data: evaluationResult.data,
      meta: evaluationResult.meta,
    });
  } catch (error) {
    console.error('Interview evaluate error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '评估失败，请稍后重试',
    });
  }
});

/**
 * POST /api/interview/report
 * 生成综合面试报告
 */
router.post('/report', optionalAuth, async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      answers,
      category,
      language = 'zh',
    } = req.body;

    // 验证输入
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        error: '回答列表不能为空',
      });
    }

    // 生成报告
    const reportResult = await interviewEvaluationService.generateInterviewReport({
      answers,
      category,
      language,
    });

    if (!reportResult.success) {
      return res.status(500).json({
        success: false,
        error: reportResult.error,
      });
    }

    // 添加元数据
    reportResult.meta = {
      latencyMs: Date.now() - startTime,
      answersCount: answers.length,
    };

    res.json({
      success: true,
      data: reportResult.data,
      meta: reportResult.meta,
    });
  } catch (error) {
    console.error('Interview report error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '生成报告失败',
    });
  }
});

/**
 * POST /api/interview/follow-up
 * 生成追问问题
 */
router.post('/follow-up', optionalAuth, async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      question,
      answer,
      completenessScore,
      depthScore,
      language = 'zh',
    } = req.body;

    // 验证输入
    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        error: '问题和回答不能为空',
      });
    }

    // 生成追问
    const followUpResult = await interviewEvaluationService.generateFollowUpQuestions({
      question,
      answer,
      completenessScore,
      depthScore,
      language,
    });

    if (!followUpResult.success) {
      return res.status(500).json({
        success: false,
        error: followUpResult.error,
      });
    }

    // 添加元数据
    followUpResult.meta = {
      latencyMs: Date.now() - startTime,
      questionsCount: followUpResult.data.followUpQuestions.length,
    };

    res.json({
      success: true,
      data: followUpResult.data,
      meta: followUpResult.meta,
    });
  } catch (error) {
    console.error('Follow-up questions error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '生成追问失败',
    });
  }
});

/**
 * GET /api/interview/questions
 * 获取面试题库（可按分类和难度过滤）
 */
router.get('/questions', optionalAuth, async (req, res) => {
  try {
    const { category, difficulty, limit = 50, jobTitle, company, setId } = req.query;

    if (setId) {
      const sql = `
        SELECT q.id,
               q.question_zh,
               q.question_en,
               q.category,
               q.difficulty,
               q.tags,
               q.job_title,
               q.company
        FROM interview_question_set_items si
        JOIN interview_questions q ON q.id = si.question_id
        JOIN interview_question_sets s ON s.id = si.set_id
        WHERE s.id = $1
          AND s.is_active = true
          AND q.is_active = true
        ORDER BY si.sort_order ASC, q.created_at DESC
        LIMIT $2
      `;

      const limitValue =
        Number(limit) > 0 && Number(limit) <= 200 ? Number(limit) : 50;
      const result = await query(sql, [setId, limitValue]);

      return res.json({
        success: true,
        data: result.rows.map((row) => ({
          id: row.id,
          question: row.question_zh,
          questionEn: row.question_en,
          category: row.category,
          difficulty: row.difficulty,
          hints: [],
          sampleAnswer: null,
          tags: row.tags || [],
          jobTitle: row.job_title || null,
          company: row.company || null,
        })),
      });
    }

    const values = [];
    const conditions = ['is_active = true'];

    if (category) {
      conditions.push('category = $' + (values.length + 1));
      values.push(category);
    }

    if (difficulty) {
      conditions.push('difficulty = $' + (values.length + 1));
      values.push(difficulty);
    }

    if (jobTitle) {
      conditions.push('job_title = $' + (values.length + 1));
      values.push(jobTitle);
    }

    if (company) {
      conditions.push('company = $' + (values.length + 1));
      values.push(company);
    }

    values.push(
      Number(limit) > 0 && Number(limit) <= 200 ? Number(limit) : 50,
    );

    const sql = `
      SELECT id,
             question_zh,
             question_en,
             category,
             difficulty,
             tags,
             job_title,
             company
      FROM interview_questions
      WHERE ${conditions.join(' AND ')}
      ORDER BY created_at DESC
      LIMIT $${values.length}
    `;

    const result = await query(sql, values);

    res.json({
      success: true,
      data: result.rows.map((row) => ({
        id: row.id,
        question: row.question_zh,
        questionEn: row.question_en,
        category: row.category,
        difficulty: row.difficulty,
        hints: [],
        sampleAnswer: null,
        tags: row.tags || [],
        jobTitle: row.job_title || null,
        company: row.company || null,
      })),
    });
  } catch (error) {
    console.error('Fetch interview questions error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取面试题库失败',
    });
  }
});

/**
 * POST /api/interview/questions/generate
 * 基于职位信息用 AI 生成面试问题并写入题库
 */
router.post('/questions/generate', optionalAuth, async (req, res) => {
  try {
    const {
      jobTitle,
      jobDescription,
      companyName,
      questionType,
      difficulty = 'medium',
      language = 'zh',
      count = 3,
    } = req.body || {};

    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        error: '职位名称不能为空',
      });
    }

    const selectedModel =
      (await aiConfigStorage.getConfigByKey('default_model_interview'))?.value ||
      (language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini');

    const result = await aiService.generateInterviewQuestion({
      jobTitle,
      jobDescription,
      questionType,
      difficulty,
      language,
      modelId: selectedModel,
    });

    const questions = Array.isArray(result.questions) ? result.questions : [];

    const inserted = [];
    for (const q of questions.slice(0, count)) {
      const textZh = language === 'zh' ? q.question : q.question_zh || null;
      const textEn = language === 'en' ? q.question : q.question_en || null;
      const category = q.category || questionType || 'General';
      const diff = q.difficulty || difficulty || 'medium';

      if (!textZh && !textEn) continue;

      const insertResult = await query(
        `INSERT INTO interview_questions
         (question_zh, question_en, category, difficulty, tags, source, created_by, updated_by, job_title, company)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9)
         RETURNING id, question_zh, question_en, category, difficulty, tags, job_title, company`,
        [
          textZh || textEn,
          textEn,
          category,
          diff,
          q.tags || [],
          'ai',
          req.user?.id || null,
          jobTitle || null,
          companyName || null,
        ],
      );

      inserted.push(insertResult.rows[0]);
    }

    res.json({
      success: true,
      data: {
        modelUsed: selectedModel,
        raw: result,
        questions: inserted,
      },
    });
  } catch (error) {
    console.error('Generate and save interview questions error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '生成面试问题失败',
    });
  }
});

router.get('/question-sets', optionalAuth, async (req, res) => {
  try {
    const { company, jobTitle, includeInactive } = req.query;

    const values = [];
    const conditions = ['1=1'];

    if (!includeInactive) {
      conditions.push('s.is_active = true');
    }

    if (company) {
      conditions.push('s.company = $' + (values.length + 1));
      values.push(company);
    }

    if (jobTitle) {
      conditions.push('s.job_title = $' + (values.length + 1));
      values.push(jobTitle);
    }

    const sql = `
      SELECT s.id,
             s.name,
             s.job_title,
             s.company,
             s.description,
             s.is_active,
             COALESCE(COUNT(si.question_id), 0) AS questions_count
      FROM interview_question_sets s
      LEFT JOIN interview_question_set_items si ON si.set_id = s.id
      WHERE ${conditions.join(' AND ')}
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `;

    const result = await query(sql, values);

    res.json({
      success: true,
      data: result.rows.map((row) => ({
        id: row.id,
        name: row.name,
        jobTitle: row.job_title,
        company: row.company,
        description: row.description,
        isActive: row.is_active,
        questionsCount: Number(row.questions_count) || 0,
      })),
    });
  } catch (error) {
    console.error('Fetch interview question sets error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取面试题单失败',
    });
  }
});

router.post('/question-sets', optionalAuth, async (req, res) => {
  try {
    const { name, jobTitle, company, description, questionIds } = req.body || {};

    if (!name || !Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: '题单名称和题目列表不能为空',
      });
    }

    const { set, questionsCount } = await transaction(async (client) => {
      const setResult = await client.query(
        `INSERT INTO interview_question_sets
         (name, job_title, company, description, is_active, created_by, updated_by)
         VALUES ($1, $2, $3, $4, true, $5, $5)
         RETURNING id, name, job_title, company, description, is_active`,
        [
          name,
          jobTitle || null,
          company || null,
          description || null,
          req.user?.id || null,
        ],
      );

      const insertedSet = setResult.rows[0];

      let sortOrder = 0;
      for (const qId of questionIds) {
        await client.query(
          `INSERT INTO interview_question_set_items (set_id, question_id, sort_order)
           VALUES ($1, $2, $3)
           ON CONFLICT (set_id, question_id) DO NOTHING`,
          [insertedSet.id, qId, sortOrder],
        );
        sortOrder += 1;
      }

      return {
        set: insertedSet,
        questionsCount: questionIds.length,
      };
    });

    res.json({
      success: true,
      data: {
        id: set.id,
        name: set.name,
        jobTitle: set.job_title,
        company: set.company,
        description: set.description,
        isActive: set.is_active,
        questionsCount,
      },
    });
  } catch (error) {
    console.error('Create interview question set error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '创建题单失败',
    });
  }
});

router.get('/question-sets/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const setResult = await query(
      `SELECT id, name, job_title, company, description, is_active
       FROM interview_question_sets
       WHERE id = $1`,
      [id],
    );

    if (setResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: '题单不存在',
      });
    }

    const questionsResult = await query(
      `SELECT q.id,
              q.question_zh,
              q.question_en,
              q.category,
              q.difficulty,
              q.tags,
              q.job_title,
              q.company,
              si.sort_order
       FROM interview_question_set_items si
       JOIN interview_questions q ON q.id = si.question_id
       WHERE si.set_id = $1
         AND q.is_active = true
       ORDER BY si.sort_order ASC, q.created_at DESC`,
      [id],
    );

    res.json({
      success: true,
      data: {
        set: {
          id: setResult.rows[0].id,
          name: setResult.rows[0].name,
          jobTitle: setResult.rows[0].job_title,
          company: setResult.rows[0].company,
          description: setResult.rows[0].description,
          isActive: setResult.rows[0].is_active,
        },
        questions: questionsResult.rows.map((row) => ({
          id: row.id,
          question: row.question_zh,
          questionEn: row.question_en,
          category: row.category,
          difficulty: row.difficulty,
          hints: [],
          sampleAnswer: null,
          tags: row.tags || [],
          jobTitle: row.job_title || null,
          company: row.company || null,
        })),
      },
    });
  } catch (error) {
    console.error('Get interview question set detail error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取题单详情失败',
    });
  }
});

export default router;
