/**
 * AI 面试历史 API
 * AI Interview History API
 */

import express from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/index.js';

const router = express.Router();

// 所有路由需要登录
router.use(requireAuth);

/**
 * POST /api/interview/history/save
 * 保存面试会话
 */
router.post('/history/save', async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      category,
      mode = 'practice',
      overallScore,
      totalDuration,
      questionsCount,
      completed = true,
      metadata = {},
    } = req.body;

    // 创建会话
    const sessionResult = await query(
      `INSERT INTO interview_sessions
       (user_id, category, mode, overall_score, total_duration, questions_count, completed, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [userId, category, mode, overallScore, totalDuration, questionsCount, completed, JSON.stringify(metadata)]
    );

    const session = sessionResult.rows[0];

    res.json({
      success: true,
      data: {
        sessionId: session.id,
        overallScore: session.overall_score,
      },
    });
  } catch (error) {
    console.error('Save interview session error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '保存面试记录失败',
    });
  }
});

/**
 * POST /api/interview/history/answers
 * 保存面试回答
 */
router.post('/history/answers', async (req, res) => {
  try {
    const {
      sessionId,
      answers,
    } = req.body;

    if (!sessionId || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        error: 'sessionId 和 answers 是必填项',
      });
    }

    // 批量插入回答
    const insertPromises = answers.map(async (answer) => {
      await query(
        `INSERT INTO interview_answers
         (session_id, question_id, question_text, answer_text, duration, wpm, metrics, evaluation, follow_up_questions)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          sessionId,
          answer.questionId,
          answer.question,
          answer.answerText || '',
          answer.duration || 0,
          answer.wpm || 0,
          JSON.stringify(answer.metrics || {}),
          JSON.stringify(answer.evaluation || {}),
          JSON.stringify(answer.followUpQuestions || []),
        ]
      );
    });

    await Promise.all(insertPromises);

    res.json({
      success: true,
      message: '回答已保存',
    });
  } catch (error) {
    console.error('Save interview answers error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '保存回答失败',
    });
  }
});

/**
 * GET /api/interview/history
 * 获取面试历史
 */
router.get('/history', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { limit = 20, category, mode } = req.query;

    let sql = `
      SELECT 
        s.id,
        s.category,
        s.mode,
        s.overall_score,
        s.total_duration,
        s.questions_count,
        s.completed,
        s.created_at,
        s.metadata
      FROM interview_sessions s
      WHERE s.user_id = $1
    `;
    
    const params = [userId];
    let paramIndex = 2;

    if (category) {
      sql += ` AND s.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (mode) {
      sql += ` AND s.mode = $${paramIndex}`;
      params.push(mode);
      paramIndex++;
    }

    sql += ` ORDER BY s.created_at DESC LIMIT $${paramIndex}`;
    params.push(parseInt(String(limit), 10) || 20);

    const result = await query(sql, params);

    const sessions = result.rows.map((row) => ({
      id: row.id,
      category: row.category,
      mode: row.mode,
      overallScore: row.overall_score,
      totalDuration: row.total_duration,
      questionsCount: row.questions_count,
      completed: row.completed,
      createdAt: row.created_at,
      metadata: row.metadata,
    }));

    res.json({
      success: true,
      data: {
        sessions,
        total: sessions.length,
      },
    });
  } catch (error) {
    console.error('Get interview history error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取面试历史失败',
    });
  }
});

/**
 * GET /api/interview/history/:sessionId
 * 获取单次面试详情
 */
router.get('/history/:sessionId', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { sessionId } = req.params;

    // 获取会话信息
    const sessionResult = await query(
      `SELECT * FROM interview_sessions
       WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: '面试记录不存在',
      });
    }

    const session = sessionResult.rows[0];

    // 获取回答详情
    const answersResult = await query(
      `SELECT * FROM interview_answers
       WHERE session_id = $1
       ORDER BY created_at ASC`,
      [sessionId]
    );

    const answers = answersResult.rows.map((row) => ({
      id: row.id,
      questionId: row.question_id,
      question: row.question_text,
      answerText: row.answer_text,
      duration: row.duration,
      wpm: row.wpm,
      metrics: row.metrics,
      evaluation: row.evaluation,
      followUpQuestions: row.follow_up_questions,
    }));

    res.json({
      success: true,
      data: {
        session: {
          id: session.id,
          category: session.category,
          mode: session.mode,
          overallScore: session.overall_score,
          totalDuration: session.total_duration,
          questionsCount: session.questions_count,
          completed: session.completed,
          createdAt: session.created_at,
          metadata: session.metadata,
        },
        answers,
      },
    });
  } catch (error) {
    console.error('Get interview detail error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取面试详情失败',
    });
  }
});

/**
 * GET /api/interview/stats
 * 获取面试统计
 */
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user?.id;

    // 总体统计
    const statsResult = await query(
      `SELECT 
        COUNT(*) as total_sessions,
        AVG(overall_score) as avg_score,
        MAX(overall_score) as best_score,
        SUM(total_duration) as total_duration,
        COUNT(CASE WHEN completed = true THEN 1 END) as completed_sessions
       FROM interview_sessions
       WHERE user_id = $1`,
      [userId]
    );

    const stats = statsResult.rows[0];

    // 按类别统计
    const categoryStatsResult = await query(
      `SELECT 
        category,
        COUNT(*) as count,
        AVG(overall_score) as avg_score
       FROM interview_sessions
       WHERE user_id = $1
       GROUP BY category
       ORDER BY count DESC`,
      [userId]
    );

    const categoryStats = categoryStatsResult.rows.map((row) => ({
      category: row.category,
      count: parseInt(row.count, 10),
      avgScore: parseFloat(row.avg_score) || 0,
    }));

    // 最近 7 天趋势
    const trendResult = await query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        AVG(overall_score) as avg_score
       FROM interview_sessions
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [userId]
    );

    const trend = trendResult.rows.map((row) => ({
      date: row.date,
      count: parseInt(row.count, 10),
      avgScore: parseFloat(row.avg_score) || 0,
    }));

    res.json({
      success: true,
      data: {
        overall: {
          totalSessions: parseInt(stats.total_sessions, 10) || 0,
          avgScore: parseFloat(stats.avg_score) || 0,
          bestScore: stats.best_score || 0,
          totalDuration: stats.total_duration || 0,
          completedSessions: parseInt(stats.completed_sessions, 10) || 0,
        },
        byCategory: categoryStats,
        trend,
      },
    });
  } catch (error) {
    console.error('Get interview stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取统计数据失败',
    });
  }
});

/**
 * DELETE /api/interview/history/:sessionId
 * 删除面试记录
 */
router.delete('/history/:sessionId', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { sessionId } = req.params;

    // 删除会话（级联删除回答）
    await query(
      `DELETE FROM interview_sessions
       WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    res.json({
      success: true,
      message: '记录已删除',
    });
  } catch (error) {
    console.error('Delete interview session error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '删除记录失败',
    });
  }
});

export default router;
