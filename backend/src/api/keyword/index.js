/**
 * 关键词研究 API 路由
 * Keyword Research API Routes
 */
import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import keywordService from '../../services/keyword/index.js';

const router = Router();

/**
 * @route POST /api/keywords/research
 * @desc 关键词研究 - 发现相关关键词
 * @access Private (Admin)
 */
router.post('/research', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { keyword, language = 'zh', country = 'us', limit = 50 } = req.body;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        error: '请提供关键词',
      });
    }

    const result = await keywordService.researchKeywords(keyword, {
      language,
      country,
      limit,
    });

    res.json(result);
  } catch (error) {
    console.error('Keyword research error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/keywords/long-tail
 * @desc 生成长尾关键词
 * @access Private (Admin)
 */
router.post('/long-tail', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { keyword, count = 30, language = 'zh' } = req.body;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        error: '请提供关键词',
      });
    }

    const result = await keywordService.generateLongTailKeywords(keyword, count, language);
    res.json(result);
  } catch (error) {
    console.error('Long-tail generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/keywords/analyze
 * @desc 分析关键词竞争度
 * @access Private (Admin)
 */
router.post('/analyze', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { keyword, language = 'zh' } = req.body;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        error: '请提供关键词',
      });
    }

    const result = await keywordService.analyzeCompetition(keyword, language);
    res.json(result);
  } catch (error) {
    console.error('Keyword analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/keywords/search
 * @desc 搜索关键词
 * @access Private (Admin)
 */
router.get('/search', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { q, language = 'zh', country = 'us' } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: '请提供搜索词',
      });
    }

    const result = await keywordService.getExistingKeywords(q, language, country);
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Keyword search error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/keywords/configs
 * @desc 获取所有 API 配置
 * @access Private (Admin)
 */
router.get('/configs', requireAuth, requireAdmin, async (req, res) => {
  try {
    const configs = await keywordService.getAllConfigs();
    res.json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Get configs error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/keywords/configs
 * @desc 保存 API 配置
 * @access Private (Admin)
 */
router.post('/configs', requireAuth, requireAdmin, async (req, res) => {
  try {
    const userId = req.user?.id;
    const config = await keywordService.saveConfig(req.body, userId);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Save config error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route DELETE /api/keywords/configs/:id
 * @desc 删除 API 配置
 * @access Private (Admin)
 */
router.delete('/configs/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await keywordService.deleteConfig(id);
    res.json({
      success: true,
    });
  } catch (error) {
    console.error('Delete config error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/keywords/stats
 * @desc 获取关键词研究统计
 * @access Private (Admin)
 */
router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { query } = await import('../../database/index.js');

    const [totalKeywords, highVolume, byIntent, recentResearch] = await Promise.all([
      query('SELECT COUNT(*) as count FROM keywords'),
      query('SELECT COUNT(*) as count FROM keywords WHERE search_volume >= 1000'),
      query(`SELECT intent, COUNT(*) as count FROM keywords
             WHERE intent IS NOT NULL
             GROUP BY intent
             ORDER BY count DESC`),
      query(`SELECT DATE(created_at) as date, COUNT(*) as count
             FROM keyword_research_logs
             WHERE created_at >= NOW() - INTERVAL '7 days'
             GROUP BY DATE(created_at)
             ORDER BY date`),
    ]);

    res.json({
      success: true,
      data: {
        totalKeywords: parseInt(totalKeywords.rows[0]?.count || '0', 10),
        highVolume: parseInt(highVolume.rows[0]?.count || '0', 10),
        byIntent: byIntent.rows,
        recentResearch: recentResearch.rows,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/keywords/groups
 * @desc 获取关键词分组列表
 * @access Private (Admin)
 */
router.get('/groups', requireAuth, requireAdmin, async (req, res) => {
  try {
    const groups = await keywordService.getKeywordGroups();
    res.json({
      success: true,
      data: groups,
    });
  } catch (error) {
    console.error('Get keyword groups error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/keywords/groups
 * @desc 新建或更新关键词分组
 * @access Private (Admin)
 */
router.post('/groups', requireAuth, requireAdmin, async (req, res) => {
  try {
    const userId = req.user?.id;
    const group = await keywordService.saveKeywordGroup(req.body, userId);
    res.json({
      success: true,
      data: group,
    });
  } catch (error) {
    console.error('Save keyword group error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route POST /api/keywords/groups/:groupId/items
 * @desc 将关键词加入分组
 * @access Private (Admin)
 */
router.post('/groups/:groupId/items', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { keywordId, isPrimary, targetRank, notes } = req.body || {};
    if (!keywordId) {
      return res.status(400).json({
        success: false,
        error: '缺少关键词 ID',
      });
    }
    const item = await keywordService.addKeywordToGroup(groupId, keywordId, {
      isPrimary,
      targetRank,
      notes,
    });
    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error('Add keyword to group error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route DELETE /api/keywords/groups/:groupId/items/:keywordId
 * @desc 将关键词从分组移除
 * @access Private (Admin)
 */
router.delete('/groups/:groupId/items/:keywordId', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { groupId, keywordId } = req.params;
    await keywordService.removeKeywordFromGroup(groupId, keywordId);
    res.json({
      success: true,
    });
  } catch (error) {
    console.error('Remove keyword from group error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
