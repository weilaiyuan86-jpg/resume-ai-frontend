/**
 * 内容管理后台 API（含 AI 生成功能）
 * Admin Content API with AI Generation
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validateRequest.js';
import { query } from '../../database/index.js';
import { generateArticle, generateMultilingualArticle, generateTitleIdeas } from '../../services/ai/contentGenerator.js';
import { imageService } from '../../services/image/index.js';

const router = Router();

// 生成文章 Schema
const generateArticleSchema = z.object({
  topic: z.string().min(1, '主题不能为空'),
  keywords: z.array(z.string()).min(1, '至少需要一个关键词'),
  category_id: z.string().optional(),
  language: z.enum(['zh', 'en', 'both']).default('zh'),
  tone: z.enum(['professional', 'casual', 'technical']).default('professional'),
  auto_publish: z.boolean().default(false),
  generate_images: z.boolean().default(true),
});

// 生成标题建议 Schema
const generateTitlesSchema = z.object({
  topic: z.string().min(1, '主题不能为空'),
  count: z.number().min(1).max(20).default(10),
  language: z.enum(['zh', 'en']).default('zh'),
});

// ============ AI 文章生成 ============

// 生成标题建议
router.post('/generate-titles', validateBody(generateTitlesSchema), async (req, res) => {
  try {
    const { topic, count, language } = req.body;
    
    const result = await generateTitleIdeas(topic, count, language);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: { code: 'GENERATE_ERROR', message: result.error },
      });
    }
    
    res.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error('Generate titles error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GENERATE_ERROR', message: '生成标题失败' },
    });
  }
});

// AI 生成文章
router.post('/generate', validateBody(generateArticleSchema), async (req, res) => {
  try {
    const {
      topic,
      keywords,
      category_id,
      language,
      tone,
      auto_publish,
      generate_images,
    } = req.body;

    // 获取分类信息
    let categoryName = '';
    if (category_id) {
      const catResult = await query('SELECT name_zh FROM blog_categories WHERE id = $1', [category_id]);
      if (catResult.rows.length > 0) {
        categoryName = catResult.rows[0].name_zh;
      }
    }

    let result;

    if (language === 'both') {
      // 生成双语版本
      result = await generateMultilingualArticle({
        topic,
        keywords_zh: keywords,
        keywords_en: keywords.map(k => k),
        category: categoryName,
        tone,
      });
    } else {
      // 单语言版本
      result = await generateArticle({
        topic,
        keywords,
        category: categoryName,
        language,
        tone,
      });
    }

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: { code: 'GENERATE_ERROR', message: result.error },
      });
    }

    // 生成 AI 配图
    let generatedImages = [];
    if (generate_images) {
      try {
        const articleData = language === 'both' ? result.data.zh : result.data;
        const imageResult = await imageService.generateArticleImages({
          title: articleData.title,
          keywords: keywords,
          category: categoryName,
        }, 3);
        
        if (imageResult.success) {
          generatedImages = imageResult.images;
        }
      } catch (imgError) {
        console.error('Image generation error:', imgError);
        // 图片生成失败不影响文章生成
      }
    }
    
    // 将生成的图片添加到结果中
    if (generatedImages.length > 0) {
      if (language === 'both') {
        result.data.zh.images = generatedImages;
        result.data.en.images = generatedImages;
      } else {
        result.data.images = generatedImages;
      }
    }

    // 如果启用自动发布，直接保存到数据库
    if (auto_publish) {
      const articleData = language === 'both' ? result.data.zh : result.data;
      const articleDataEn = language === 'both' ? result.data.en : null;

      const dbResult = await query(
        `INSERT INTO blog_posts 
         (slug, title_zh, title_en, summary_zh, summary_en, content_zh, content_en,
          cover_image, category_id, keywords, status, published_at, is_featured,
          meta_title_zh, meta_title_en, meta_desc_zh, meta_desc_en)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
         RETURNING *`,
        [
          articleData.slug,
          articleData.title,
          articleDataEn?.title || null,
          articleData.summary || articleData.content?.substring(0, 200),
          articleDataEn?.summary || null,
          articleData.content,
          articleDataEn?.content || null,
          generatedImages.length > 0 ? generatedImages[0].url : null,
          category_id || null,
          articleData.keywords,
          'published',
          new Date(),
          false,
          articleData.meta_title,
          articleDataEn?.meta_title || null,
          articleData.meta_description,
          articleDataEn?.meta_description || null,
        ]
      );

      res.json({
        success: true,
        data: {
          article: dbResult.rows[0],
          generated: result.data,
          published: true,
        },
        message: '文章已生成并自动发布',
      });
    } else {
      // 返回生成的内容，等待用户确认
      res.json({
        success: true,
        data: result.data,
        published: false,
        message: '文章生成成功，请审核后发布',
      });
    }
  } catch (error) {
    console.error('Generate article error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GENERATE_ERROR', message: error.message || '生成文章失败' },
    });
  }
});

// 获取 AI 生成配置
router.get('/ai-config', async (req, res) => {
  try {
    // 从数据库获取 AI 生成相关的配置
    const result = await query(
      "SELECT * FROM ai_configs WHERE category = 'content_generation' OR key LIKE 'default_model_%'"
    );
    
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get AI config error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_CONFIG_ERROR', message: '获取配置失败' },
    });
  }
});

// 保存 AI 生成提示词模板
router.post('/ai-prompts', async (req, res) => {
  try {
    const { key, name, content, language } = req.body;
    
    const result = await query(
      `INSERT INTO ai_prompts (key, name, category, content_zh, content_en, is_active)
       VALUES ($1, $2, 'content_generation', $3, $4, true)
       ON CONFLICT (key) DO UPDATE SET
       content_zh = EXCLUDED.content_zh,
       content_en = EXCLUDED.content_en,
       updated_at = NOW()
       RETURNING *`,
      [key, name, content, language === 'en' ? content : null]
    );
    
    res.json({
      success: true,
      data: result.rows[0],
      message: '提示词模板已保存',
    });
  } catch (error) {
    console.error('Save prompt error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SAVE_ERROR', message: '保存提示词失败' },
    });
  }
});

// 获取提示词模板列表
router.get('/ai-prompts', async (req, res) => {
  try {
    const result = await query(
      "SELECT * FROM ai_prompts WHERE category = 'content_generation' AND is_active = true"
    );
    
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get prompts error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_ERROR', message: '获取提示词失败' },
    });
  }
});

// AI 生成图片
router.post('/generate-image', async (req, res) => {
  try {
    const { title, keywords, category, style } = req.body;
    
    const result = await imageService.generateArticleImage(title, keywords, category, { style });
    
    if (result.success) {
      res.json({
        success: true,
        data: result,
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Generate image error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GENERATE_ERROR', message: '生成图片失败' },
    });
  }
});

// ============ 模板文件上传 ============

import path from 'path';
import fs from 'fs/promises';

const TEMPLATE_UPLOAD_DIR = process.env.TEMPLATE_UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads', 'templates');

// 确保上传目录存在
async function ensureTemplateUploadDir() {
  try {
    await fs.mkdir(TEMPLATE_UPLOAD_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create template upload directory:', error);
  }
}

// 模板文件上传
router.post('/templates/upload', async (req, res) => {
  try {
    await ensureTemplateUploadDir();
    
    if (!req.files || !req.files.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_FILE', message: '没有上传文件' },
      });
    }

    const file = req.files.file;
    const uploadType = req.body.type || 'template'; // 'template' or 'thumbnail'
    
    // 验证文件类型
    const allowedMimeTypes = uploadType === 'template' 
      ? ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/pdf', 'application/msword']
      : ['image/jpeg', 'image/png', 'image/webp'];
    
    const allowedExtensions = uploadType === 'template'
      ? ['.docx', '.pdf', '.doc']
      : ['.jpg', '.jpeg', '.png', '.webp'];
    
    const fileExtension = path.extname(file.name).toLowerCase();
    
    if (!allowedExtensions.includes(fileExtension)) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'INVALID_FILE_TYPE', 
          message: `不支持的文件类型: ${fileExtension}。允许的格式: ${allowedExtensions.join(', ')}` 
        },
      });
    }

    // 验证文件大小 (缩略图限制 5MB, 模板文件限制 10MB)
    const maxSize = uploadType === 'template' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'FILE_TOO_LARGE', 
          message: `文件过大，最大允许 ${uploadType === 'template' ? '10MB' : '5MB'}` 
        },
      });
    }

    // 生成文件名
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const safeFilename = `${uploadType}_${timestamp}_${randomStr}${fileExtension}`;
    const uploadPath = path.join(TEMPLATE_UPLOAD_DIR, safeFilename);

    // 保存文件
    await file.mv(uploadPath);

    // 返回文件URL
    const fileUrl = `/uploads/templates/${safeFilename}`;
    
    res.json({
      success: true,
      data: {
        url: fileUrl,
        filename: safeFilename,
        originalName: file.name,
        size: file.size,
        type: uploadType,
      },
      message: '文件上传成功',
    });
  } catch (error) {
    console.error('Template upload error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPLOAD_ERROR', message: '文件上传失败: ' + error.message },
    });
  }
});

// 删除模板文件
router.delete('/templates/file', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_URL', message: '未提供文件URL' },
      });
    }

    // 提取文件名
    const filename = path.basename(url);
    const filePath = path.join(TEMPLATE_UPLOAD_DIR, filename);

    try {
      await fs.unlink(filePath);
    } catch (err) {
      // 文件不存在也返回成功
      if (err.code !== 'ENOENT') {
        throw err;
      }
    }

    res.json({
      success: true,
      message: '文件删除成功',
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_ERROR', message: '文件删除失败' },
    });
  }
});

// 同步预设模板
router.post('/templates/seed', async (req, res) => {
  try {
    const DEFAULT_TEMPLATES = [
      {
        slug: 'modern-tech-pro',
        name_zh: '现代技术专业版',
        name_en: 'Modern Tech Pro',
        description_zh: '专为软件工程师、数据科学家设计的现代简洁模板。单栏布局，清晰的信息层级，完美适配ATS系统解析。突出技能矩阵和项目经验，让技术背景一目了然。',
        description_en: 'Modern clean template designed for software engineers and data scientists. Single-column layout with clear information hierarchy, perfectly optimized for ATS parsing. Highlights skills matrix and project experience.',
        thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=560&fit=crop',
        category: 'tech',
        tags: ['ATS-Optimized', 'Skills Matrix', 'Project Focus'],
        ats_score: 98,
        ats_notes: '单栏布局确保ATS最佳解析；技能矩阵设计便于关键词匹配；项目描述区域突出技术栈和量化成果',
        color_scheme: 'blue',
        font_family: 'modern',
        layout_type: 'single',
        is_featured: true,
        is_premium: false,
        status: 'active',
      },
      {
        slug: 'classic-finance-pro',
        name_zh: '经典金融专业版',
        name_en: 'Classic Finance Pro',
        description_zh: '专为金融、咨询、法律行业设计的经典正式模板。传统时间线布局，强调工作经历和教育背景。深色调配色展现专业稳重形象。',
        description_en: 'Classic formal template designed for finance, consulting, and legal industries. Traditional timeline layout emphasizing work experience and education.',
        thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=560&fit=crop',
        category: 'business',
        tags: ['ATS-Optimized', 'Professional', 'Finance Focus'],
        ats_score: 97,
        ats_notes: '标准字体确保跨平台兼容性；传统布局HR最熟悉；证书和资质展示区域突出',
        color_scheme: 'black',
        font_family: 'classic',
        layout_type: 'single',
        is_featured: true,
        is_premium: false,
        status: 'active',
      },
      {
        slug: 'minimal-creative-portfolio',
        name_zh: '极简创意作品集版',
        name_en: 'Minimal Creative Portfolio',
        description_zh: '专为设计师、产品经理、市场营销人员打造的极简风格模板。大量留白让内容呼吸，精选的项目展示区域可以链接到作品集。',
        description_en: 'Minimalist template for designers, product managers, and marketers. Generous white space lets content breathe, with curated project showcase areas.',
        thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=560&fit=crop',
        category: 'creative',
        tags: ['ATS-Friendly', 'Portfolio Link', 'Clean Design'],
        ats_score: 95,
        ats_notes: '纯文本设计确保ATS完全可读；作品集链接区域清晰标注；技能标签云设计便于扫描',
        color_scheme: 'gray',
        font_family: 'modern',
        layout_type: 'single',
        is_featured: false,
        is_premium: false,
        status: 'active',
      },
      {
        slug: 'elegant-business-executive',
        name_zh: '优雅商务高管版',
        name_en: 'Elegant Business Executive',
        description_zh: '专为C-level高管、总监、VP级别设计的优雅模板。精致的细节处理，高级配色方案，展现领导力与战略视野。',
        description_en: 'Elegant template designed for C-level executives, directors, and VPs. Refined details with premium color scheme showcasing leadership and strategic vision.',
        thumbnail: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=560&fit=crop',
        category: 'business',
        tags: ['Executive Level', 'Leadership Focus', 'ATS-Optimized'],
        ats_score: 96,
        ats_notes: '管理规模量化展示；业绩数据突出区域；战略项目描述框架',
        color_scheme: 'navy',
        font_family: 'elegant',
        layout_type: 'single',
        is_featured: true,
        is_premium: true,
        status: 'active',
      },
      {
        slug: 'entry-level-graduate',
        name_zh: '应届生入门级潜力版',
        name_en: 'Entry Level Graduate',
        description_zh: '专为应届毕业生和零经验求职者设计的模板。教育背景优先展示，突出实习经历、课程项目和可迁移技能。',
        description_en: 'Template designed for new graduates and entry-level job seekers. Education section prioritized, highlighting internships, course projects, and transferable skills.',
        thumbnail: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=560&fit=crop',
        category: 'entry',
        tags: ['New Graduate', 'Internship Focus', 'Skills First'],
        ats_score: 97,
        ats_notes: '教育背景区域突出；实习经历描述指导；课程项目成果量化',
        color_scheme: 'green',
        font_family: 'modern',
        layout_type: 'single',
        is_featured: true,
        is_premium: false,
        status: 'active',
      },
    ];

    let inserted = 0;
    let skipped = 0;

    for (const template of DEFAULT_TEMPLATES) {
      const checkResult = await query(
        'SELECT id FROM resume_templates WHERE slug = $1',
        [template.slug]
      );

      if (checkResult.rows.length > 0) {
        skipped++;
        continue;
      }

      await query(
        `INSERT INTO resume_templates (
          slug, name_zh, name_en, description_zh, description_en,
          thumbnail, category, tags, ats_score, ats_notes,
          color_scheme, font_family, layout_type,
          is_featured, is_premium, status, download_count, use_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, 0, 0)`,
        [
          template.slug, template.name_zh, template.name_en,
          template.description_zh, template.description_en,
          template.thumbnail, template.category, template.tags,
          template.ats_score, template.ats_notes,
          template.color_scheme, template.font_family, template.layout_type,
          template.is_featured, template.is_premium, template.status,
        ]
      );
      inserted++;
    }

    const countResult = await query('SELECT COUNT(*) FROM resume_templates');
    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: { inserted, skipped, total },
      message: `同步完成：新增 ${inserted} 个，跳过 ${skipped} 个已存在，总计 ${total} 个模板`,
    });
  } catch (error) {
    console.error('Seed templates error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SEED_ERROR', message: '同步预设模板失败' },
    });
  }
});

export { router as adminContentRouter };
