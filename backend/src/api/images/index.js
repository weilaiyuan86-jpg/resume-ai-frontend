/**
 * AI 图片生成 API 路由
 * AI Image Generation API Routes
 */

import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import { imageService } from '../../services/image/index.js';

const router = Router();

/**
 * @route POST /api/images/generate
 * @desc 生成文章配图
 * @access Private (Admin)
 */
router.post('/generate', requireAdmin, async (req, res) => {
  try {
    const { title, keywords, category, style, size, quality, language } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        error: '请提供文章标题',
      });
    }

    const result = await imageService.generateArticleImage(title, keywords, category, {
      style,
      size,
      quality,
      language,
    });

    res.json(result);
  } catch (error) {
    console.error('Image generation API error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/images/generate-batch
 * @desc 批量生成文章配图
 * @access Private (Admin)
 */
router.post('/generate-batch', requireAdmin, async (req, res) => {
  try {
    const { title, keywords, category, count = 3 } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        error: '请提供文章标题',
      });
    }

    const result = await imageService.generateArticleImages({ title, keywords, category }, count);

    res.json(result);
  } catch (error) {
    console.error('Batch image generation API error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/images
 * @desc 获取生成的图片列表
 * @access Private (Admin)
 */
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    
    const result = await imageService.getGeneratedImages({
      page: parseInt(page),
      limit: parseInt(limit),
      category,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Get images API error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route DELETE /api/images/:id
 * @desc 删除生成的图片
 * @access Private (Admin)
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    await imageService.deleteImage(id);

    res.json({
      success: true,
      message: '图片已删除',
    });
  } catch (error) {
    console.error('Delete image API error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
