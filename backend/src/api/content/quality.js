/**
 * 内容质量 API
 * Content Quality Management API
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';
import { aiService } from '../../services/ai/index.js';

const router = Router();

/**
 * 获取内容质量统计
 * GET /api/content/quality/stats
 */
router.get('/stats', requireAuth, async (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权访问'
        }
      });
    }

    // 获取统计数据
    const statsResult = await query(`
      SELECT 
        COUNT(*) as total_posts,
        AVG(quality_score) as avg_quality_score,
        AVG(seo_score) as avg_seo_score,
        COUNT(CASE WHEN quality_score < 70 THEN 1 END) as low_quality_count,
        COUNT(CASE WHEN status = 'published' THEN 1 END) as published_count
      FROM blog_posts
      WHERE status IN ('published', 'draft', 'scheduled')
    `);

    const stats = statsResult.rows[0];

    // 获取表现最佳的文章
    const topPerformersResult = await query(`
      SELECT id, title, slug, quality_score, views, likes
      FROM blog_posts
      WHERE status = 'published'
      ORDER BY quality_score DESC, views DESC
      LIMIT 5
    `);

    // 获取需要改进的文章
    const needsImprovementResult = await query(`
      SELECT id, title, slug, quality_score, seo_score
      FROM blog_posts
      WHERE status = 'published' AND quality_score < 70
      ORDER BY quality_score ASC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        totalPosts: parseInt(stats.total_posts),
        averageQualityScore: parseFloat(stats.avg_quality_score) || 0,
        averageSeoScore: parseFloat(stats.avg_seo_score) || 0,
        postsWithIssues: parseInt(stats.low_quality_count),
        topPerformers: topPerformersResult.rows.map(row => ({
          ...row,
          qualityScore: parseInt(row.quality_score),
          views: parseInt(row.views),
          likes: parseInt(row.likes)
        })),
        needsImprovement: needsImprovementResult.rows.map(row => ({
          ...row,
          qualityScore: parseInt(row.quality_score),
          seoScore: parseInt(row.seo_score)
        }))
      }
    });
  } catch (error) {
    console.error('获取内容质量统计失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取统计数据失败'
      }
    });
  }
});

/**
 * 获取内容质量列表
 * GET /api/content/quality/list
 */
router.get('/list', requireAuth, async (req, res) => {
  try {
    const { status, minScore, maxScore, search, limit = 50, offset = 0 } = req.query;

    // 构建查询条件
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (status) {
      whereClause += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (minScore) {
      whereClause += ` AND quality_score >= $${paramIndex}`;
      params.push(minScore);
      paramIndex++;
    }

    if (maxScore) {
      whereClause += ` AND quality_score <= $${paramIndex}`;
      params.push(maxScore);
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (title ILIKE $${paramIndex} OR slug ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const result = await query(`
      SELECT 
        id, title, slug, status, quality_score, seo_score,
        word_count, read_time_minutes, views, likes, shares,
        publish_date, updated_at
      FROM blog_posts
      ${whereClause}
      ORDER BY updated_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    // 获取每篇文章的问题
    const postsWithIssues = await Promise.all(
      result.rows.map(async (post) => {
        const issuesResult = await query(`
          SELECT type, message, suggestion
          FROM content_quality_issues
          WHERE post_id = $1
          ORDER BY created_at DESC
        `, [post.id]);

        return {
          ...post,
          qualityScore: parseInt(post.quality_score),
          seoScore: parseInt(post.seo_score),
          wordCount: parseInt(post.word_count),
          readTimeMinutes: parseInt(post.read_time_minutes),
          views: parseInt(post.views),
          likes: parseInt(post.likes),
          shares: parseInt(post.shares),
          issues: issuesResult.rows.map(row => ({
            type: row.type,
            message: row.message,
            suggestion: row.suggestion
          }))
        };
      })
    );

    res.json({
      success: true,
      data: postsWithIssues,
      pagination: {
        total: result.rows.length,
        limit: parseInt(String(limit)),
        offset: parseInt(String(offset))
      }
    });
  } catch (error) {
    console.error('获取内容质量列表失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取列表失败'
      }
    });
  }
});

/**
 * AI 优化内容
 * POST /api/content/quality/optimize/:id
 */
router.post('/optimize/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    // 检查管理员权限
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权访问'
        }
      });
    }

    // 获取文章内容
    const postResult = await query(
      'SELECT title, content, excerpt, keywords FROM blog_posts WHERE id = $1',
      [id]
    );

    if (postResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '文章不存在'
        }
      });
    }

    const post = postResult.rows[0];

    // 调用 AI 服务进行优化
    const optimizationResult = await aiService.optimizeContentQuality({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      keywords: post.keywords || []
    });

    // 更新文章质量评分
    await query(
      `UPDATE blog_posts 
       SET quality_score = $1, 
           seo_score = $2,
           updated_at = NOW()
       WHERE id = $3`,
      [optimizationResult.qualityScore, optimizationResult.seoScore, id]
    );

    // 保存问题建议
    if (optimizationResult.issues && optimizationResult.issues.length > 0) {
      // 清除旧问题
      await query('DELETE FROM content_quality_issues WHERE post_id = $1', [id]);

      // 插入新问题
      for (const issue of optimizationResult.issues) {
        await query(
          `INSERT INTO content_quality_issues (post_id, type, message, suggestion)
           VALUES ($1, $2, $3, $4)`,
          [id, issue.type, issue.message, issue.suggestion || null]
        );
      }
    }

    res.json({
      success: true,
      data: {
        postId: id,
        qualityScore: optimizationResult.qualityScore,
        seoScore: optimizationResult.seoScore,
        issuesCount: optimizationResult.issues.length
      },
      message: '内容优化完成'
    });
  } catch (error) {
    console.error('AI 优化内容失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '优化失败'
      }
    });
  }
});

/**
 * 批量更新质量评分
 * POST /api/content/quality/batch-update
 */
router.post('/batch-update', requireAuth, async (req, res) => {
  try {
    const { postIds } = req.body;

    if (!Array.isArray(postIds) || postIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '请提供文章 ID 列表'
        }
      });
    }

    const results = [];

    for (const postId of postIds) {
      try {
        const postResult = await query(
          'SELECT title, content, excerpt, keywords FROM blog_posts WHERE id = $1',
          [postId]
        );

        if (postResult.rows.length === 0) continue;

        const post = postResult.rows[0];
        const optimizationResult = await aiService.optimizeContentQuality({
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          keywords: post.keywords || []
        });

        await query(
          `UPDATE blog_posts 
           SET quality_score = $1, 
               seo_score = $2,
               updated_at = NOW()
           WHERE id = $3`,
          [optimizationResult.qualityScore, optimizationResult.seoScore, postId]
        );

        results.push({
          postId,
          qualityScore: optimizationResult.qualityScore,
          seoScore: optimizationResult.seoScore
        });
      } catch (error) {
        console.error(`处理文章 ${postId} 失败:`, error);
      }
    }

    res.json({
      success: true,
      data: {
        processed: results.length,
        results
      },
      message: `已更新 ${results.length} 篇文章的质量评分`
    });
  } catch (error) {
    console.error('批量更新质量评分失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '批量更新失败'
      }
    });
  }
});

export const qualityRouter = router;
export default router;
