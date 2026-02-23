/**
 * 内容管理 API 路由
 * Content Management API Routes
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validateRequest.js';
import { query } from '../../database/index.js';
import { qualityRouter } from './quality.js';

const router = Router();

// 注册内容质量路由
router.use('/quality', qualityRouter);

// ============ 验证 Schema ============

const createPostSchema = z.object({
  slug: z.string().min(1, 'Slug不能为空'),
  title_zh: z.string().min(1, '中文标题不能为空'),
  title_en: z.string().optional(),
  summary_zh: z.string().optional(),
  summary_en: z.string().optional(),
  content_zh: z.string().min(1, '中文内容不能为空'),
  content_en: z.string().optional(),
  cover_image: z.string().optional(),
  category_id: z.string().uuid().optional(),
  author_name: z.string().optional(),
  author_avatar: z.string().optional(),
  author_bio: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().optional(),
});

const updatePostSchema = createPostSchema.partial();

const createTemplateSchema = z.object({
  slug: z.string().min(1, 'Slug不能为空'),
  name_zh: z.string().min(1, '中文名称不能为空'),
  name_en: z.string().optional(),
  description_zh: z.string().optional(),
  description_en: z.string().optional(),
  thumbnail: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  ats_score: z.number().min(0).max(100).optional(),
  color_scheme: z.string().optional(),
  layout_type: z.string().optional(),
  is_premium: z.boolean().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

const updateTemplateSchema = createTemplateSchema.partial();

const createCommentSchema = z.object({
  postId: z.string().uuid(),
  content: z.string().min(1).max(2000),
  authorName: z.string().min(1).max(100).optional(),
});

// ============ 博客分类 API ============

// 获取所有分类
router.get('/categories', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM blog_categories WHERE is_active = true ORDER BY sort_order'
    );
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_CATEGORIES_ERROR', message: '获取分类失败' },
    });
  }
});

// ============ 博客文章 API ============

// 获取文章列表（前端 + 后台）
router.get('/posts', async (req, res) => {
  try {
    const { 
      category, 
      tag, 
      search,
      status = 'published',
      page = 1, 
      limit = 10 
    } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let sql = `
      SELECT p.*, c.name_zh as category_name, c.name_en as category_name_en
      FROM blog_posts p
      LEFT JOIN blog_categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    // status:
    // - 默认 published：只返回已发布文章（前台列表）
    // - draft/archived：按状态过滤
    // - all：不加状态条件（后台管理查看全部）
    if (status && status !== 'all') {
      sql += ` AND p.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (category) {
      sql += ` AND c.slug = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (tag) {
      sql += ` AND $${paramIndex} = ANY(p.keywords)`;
      params.push(tag);
      paramIndex++;
    }
    
    if (search) {
      sql += ` AND (p.title_zh ILIKE $${paramIndex} OR p.content_zh ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    sql += ` ORDER BY p.is_featured DESC, p.published_at DESC`;
    sql += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);
    
    const result = await query(sql, params);
    
    // 获取总数
    let countSql = 'SELECT COUNT(*) FROM blog_posts p LEFT JOIN blog_categories c ON p.category_id = c.id WHERE 1=1';
    const countParams = [];
    let countIndex = 1;
    
    if (status && status !== 'all') {
      countSql += ` AND p.status = $${countIndex}`;
      countParams.push(status);
      countIndex++;
    }
    if (category) {
      countSql += ` AND c.slug = $${countIndex}`;
      countParams.push(category);
      countIndex++;
    }
    if (tag) {
      countSql += ` AND $${countIndex} = ANY(p.keywords)`;
      countParams.push(tag);
      countIndex++;
    }
    if (search) {
      countSql += ` AND (p.title_zh ILIKE $${countIndex} OR p.content_zh ILIKE $${countIndex})`;
      countParams.push(`%${search}%`);
    }
    
    const countResult = await query(countSql, countParams);
    const total = parseInt(countResult.rows[0].count);
    
    res.json({
      success: true,
      data: {
        posts: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_POSTS_ERROR', message: '获取文章列表失败' },
    });
  }
});

// 获取单篇文章
router.get('/posts/:slug', async (req, res) => {
  try {
    // 增加浏览量
    await query(
      'UPDATE blog_posts SET view_count = view_count + 1 WHERE slug = $1',
      [req.params.slug]
    );
    
    const result = await query(
      `SELECT p.*, c.name_zh as category_name, c.name_en as category_name_en
       FROM blog_posts p
       LEFT JOIN blog_categories c ON p.category_id = c.id
       WHERE p.slug = $1`,
      [req.params.slug]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: '文章不存在' },
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_POST_ERROR', message: '获取文章失败' },
    });
  }
});

router.get('/posts/:slug/comments', async (req, res) => {
  try {
    const slug = req.params.slug;
    const postResult = await query(
      'SELECT id FROM blog_posts WHERE slug = $1 AND status = $2',
      [slug, 'published']
    );
    if (postResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: '文章不存在' },
      });
    }
    const postId = postResult.rows[0].id;
    const commentsResult = await query(
      `SELECT id, author_name, content, created_at
       FROM blog_comments
       WHERE post_id = $1 AND is_approved = TRUE
       ORDER BY created_at DESC
       LIMIT 100`,
      [postId]
    );
    res.json({
      success: true,
      data: commentsResult.rows,
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_COMMENTS_ERROR', message: '获取评论失败' },
    });
  }
});

router.post('/posts/:slug/comments', validateBody(createCommentSchema), async (req, res) => {
  try {
    const slug = req.params.slug;
    const { postId, content, authorName } = req.body;
    const postResult = await query(
      'SELECT id FROM blog_posts WHERE slug = $1 AND id = $2 AND status = $3',
      [slug, postId, 'published']
    );
    if (postResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: '文章不存在' },
      });
    }
    const userId = req.user ? req.user.id : null;
    const name = authorName || (req.user && req.user.name) || '匿名用户';
    const result = await query(
      `INSERT INTO blog_comments (post_id, user_id, author_name, content, is_approved)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id, author_name, content, created_at`,
      [postResult.rows[0].id, userId, name, content]
    );
    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: '评论已提交',
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_COMMENT_ERROR', message: '提交评论失败' },
    });
  }
});

// 创建文章（管理后台）
router.post('/posts', validateBody(createPostSchema), async (req, res) => {
  try {
    const data = req.body;
    const result = await query(
      `INSERT INTO blog_posts 
       (slug, title_zh, title_en, summary_zh, summary_en, content_zh, content_en,
        cover_image, category_id, author_name, author_avatar, author_bio,
        keywords, status, is_featured, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [
        data.slug, data.title_zh, data.title_en, data.summary_zh, data.summary_en,
        data.content_zh, data.content_en, data.cover_image, data.category_id,
        data.author_name, data.author_avatar, data.author_bio,
        data.keywords, data.status, data.is_featured,
        data.status === 'published' ? new Date() : null,
      ]
    );
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '文章创建成功',
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_POST_ERROR', message: '创建文章失败' },
    });
  }
});

// 更新文章（管理后台）
router.put('/posts/:id', validateBody(updatePostSchema), async (req, res) => {
  try {
    const data = req.body;
    const fields = [];
    const values = [];
    let idx = 1;
    
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx}`);
        values.push(value);
        idx++;
      }
    }
    
    // 如果发布状态变为 published，设置 published_at
    if (data.status === 'published') {
      fields.push(`published_at = $${idx}`);
      values.push(new Date());
      idx++;
    }
    
    values.push(req.params.id);
    
    const result = await query(
      `UPDATE blog_posts SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: '文章不存在' },
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '文章更新成功',
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_POST_ERROR', message: '更新文章失败' },
    });
  }
});

// 删除文章（管理后台）
router.delete('/posts/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM blog_posts WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: '文章不存在' },
      });
    }
    
    res.json({
      success: true,
      message: '文章删除成功',
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_POST_ERROR', message: '删除文章失败' },
    });
  }
});

// ============ 模板 API ============

// 获取模板列表
router.get('/templates', async (req, res) => {
  try {
    const { category, status = 'active', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let sql = 'SELECT * FROM resume_templates WHERE 1=1';
    const params = [];
    let paramIndex = 1;
    
    if (status) {
      sql += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (category) {
      sql += ` AND category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    sql += ` ORDER BY is_featured DESC, download_count DESC`;
    sql += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);
    
    const result = await query(sql, params);
    
    // 获取总数
    let countSql = 'SELECT COUNT(*) FROM resume_templates WHERE 1=1';
    const countParams = [];
    let countIndex = 1;
    
    if (status) {
      countSql += ` AND status = $${countIndex}`;
      countParams.push(status);
      countIndex++;
    }
    if (category) {
      countSql += ` AND category = $${countIndex}`;
      countParams.push(category);
    }
    
    const countResult = await query(countSql, countParams);
    const total = parseInt(countResult.rows[0].count);
    
    res.json({
      success: true,
      data: {
        templates: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_TEMPLATES_ERROR', message: '获取模板列表失败' },
    });
  }
});

// 获取单个模板
router.get('/templates/:slug', async (req, res) => {
  try {
    // 增加下载计数
    await query(
      'UPDATE resume_templates SET download_count = download_count + 1 WHERE slug = $1',
      [req.params.slug]
    );
    
    const result = await query(
      'SELECT * FROM resume_templates WHERE slug = $1',
      [req.params.slug]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: '模板不存在' },
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_TEMPLATE_ERROR', message: '获取模板失败' },
    });
  }
});

// 创建模板（管理后台）
router.post('/templates', validateBody(createTemplateSchema), async (req, res) => {
  try {
    const data = req.body;
    const result = await query(
      `INSERT INTO resume_templates 
       (slug, name_zh, name_en, description_zh, description_en, thumbnail,
        category, tags, ats_score, color_scheme, layout_type, is_premium, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        data.slug, data.name_zh, data.name_en, data.description_zh, data.description_en,
        data.thumbnail, data.category, data.tags, data.ats_score,
        data.color_scheme, data.layout_type, data.is_premium, data.status,
      ]
    );
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '模板创建成功',
    });
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_TEMPLATE_ERROR', message: '创建模板失败' },
    });
  }
});

// 更新模板（管理后台）
router.put('/templates/:id', validateBody(updateTemplateSchema), async (req, res) => {
  try {
    const data = req.body;
    const fields = [];
    const values = [];
    let idx = 1;
    
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx}`);
        values.push(value);
        idx++;
      }
    }
    
    values.push(req.params.id);
    
    const result = await query(
      `UPDATE resume_templates SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: '模板不存在' },
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '模板更新成功',
    });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_TEMPLATE_ERROR', message: '更新模板失败' },
    });
  }
});

// 删除模板（管理后台）
router.delete('/templates/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM resume_templates WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: '模板不存在' },
      });
    }
    
    res.json({
      success: true,
      message: '模板删除成功',
    });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_TEMPLATE_ERROR', message: '删除模板失败' },
    });
  }
});

// ============ 热门话题 API ============

router.get('/hot-topics', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM hot_topics WHERE is_active = true ORDER BY sort_order, search_count DESC'
    );
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get hot topics error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_HOT_TOPICS_ERROR', message: '获取热门话题失败' },
    });
  }
});

// ============ 统计 API ============

router.get('/stats', async (req, res) => {
  try {
    const [postsResult, templatesResult, viewsResult] = await Promise.all([
      query("SELECT COUNT(*) FROM blog_posts WHERE status = 'published'"),
      query("SELECT COUNT(*) FROM resume_templates WHERE status = 'active'"),
      query('SELECT SUM(view_count) FROM blog_posts'),
    ]);
    
    res.json({
      success: true,
      data: {
        totalPosts: parseInt(postsResult.rows[0].count),
        totalTemplates: parseInt(templatesResult.rows[0].count),
        totalViews: parseInt(viewsResult.rows[0].sum) || 0,
      },
    });
  } catch (error) {
    console.error('Get content stats error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_STATS_ERROR', message: '获取统计数据失败' },
    });
  }
});

export { router as contentRouter };
