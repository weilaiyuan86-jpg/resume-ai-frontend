/**
 * AI 管理后台 API
 * AI Admin API Routes
 */

import { Router } from 'express';
import { aiConfigStorage } from '../../services/ai/config.js';
import { z } from 'zod';

const router = Router();

// ============ 验证 Schema ============

const updatePromptSchema = z.object({
  content_zh: z.string().min(1, '中文提示词不能为空'),
  content_en: z.string().optional(),
  variables: z.array(z.object({
    name: z.string(),
    label: z.string(),
    type: z.string(),
    required: z.boolean().optional(),
    options: z.array(z.string()).optional(),
  })).optional(),
  recommended_models: z.array(z.string()).optional(),
  is_active: z.boolean().optional(),
  change_note: z.string().min(1, '变更说明不能为空'),
});

const rollbackSchema = z.object({
  version: z.number().int().positive('版本号必须是正整数'),
});

const updateModelSchema = z.object({
  is_enabled: z.boolean().optional(),
  priority: z.number().int().optional(),
  daily_limit: z.number().int().nullable().optional(),
  cost_per_1k_input: z.number().optional(),
  cost_per_1k_output: z.number().optional(),
});

const updateConfigSchema = z.object({
  value: z.string(),
  is_active: z.boolean().optional(),
});

// ============ 提示词管理 ============

// 获取所有提示词
router.get('/prompts', async (req, res) => {
  try {
    const prompts = await aiConfigStorage.getAllPrompts();
    res.json({
      success: true,
      data: prompts,
    });
  } catch (error) {
    console.error('Get prompts error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_PROMPTS_ERROR', message: '获取提示词列表失败' },
    });
  }
});

// 获取单个提示词
router.get('/prompts/:id', async (req, res) => {
  try {
    const prompt = await aiConfigStorage.getPromptById(req.params.id);
    if (!prompt) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROMPT_NOT_FOUND', message: '提示词不存在' },
      });
    }
    res.json({
      success: true,
      data: prompt,
    });
  } catch (error) {
    console.error('Get prompt error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_PROMPT_ERROR', message: '获取提示词失败' },
    });
  }
});

// 更新提示词
router.put('/prompts/:id', async (req, res) => {
  try {
    const validation = updatePromptSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'VALIDATION_ERROR', 
          message: '参数验证失败',
          details: validation.error.errors,
        },
      });
    }

    const { change_note, ...updateData } = validation.data;
    const userId = req.user?.id || 'admin';

    const updated = await aiConfigStorage.updatePrompt(req.params.id, {
      ...updateData,
      change_note,
    }, userId);

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROMPT_NOT_FOUND', message: '提示词不存在' },
      });
    }

    res.json({
      success: true,
      data: updated,
      message: '提示词已更新，新版本已创建',
    });
  } catch (error) {
    console.error('Update prompt error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_PROMPT_ERROR', message: '更新提示词失败' },
    });
  }
});

// 获取提示词版本历史
router.get('/prompts/:id/versions', async (req, res) => {
  try {
    const versions = await aiConfigStorage.getPromptVersions(req.params.id);
    res.json({
      success: true,
      data: versions,
    });
  } catch (error) {
    console.error('Get prompt versions error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_VERSIONS_ERROR', message: '获取版本历史失败' },
    });
  }
});

// 回滚提示词到指定版本
router.post('/prompts/:id/rollback', async (req, res) => {
  try {
    const validation = rollbackSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'VALIDATION_ERROR', 
          message: '参数验证失败',
          details: validation.error.errors,
        },
      });
    }

    const userId = req.user?.id || 'admin';
    const { version } = validation.data;

    const rolledBack = await aiConfigStorage.rollbackPrompt(req.params.id, version, userId);

    if (!rolledBack) {
      return res.status(404).json({
        success: false,
        error: { code: 'ROLLBACK_FAILED', message: '回滚失败，可能版本不存在' },
      });
    }

    res.json({
      success: true,
      data: rolledBack,
      message: `已回滚到版本 ${version}`,
    });
  } catch (error) {
    console.error('Rollback prompt error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'ROLLBACK_ERROR', message: '回滚提示词失败' },
    });
  }
});

// ============ 模型管理 ============

// 获取所有模型
router.get('/models', async (req, res) => {
  try {
    const models = await aiConfigStorage.getAllModels();
    res.json({
      success: true,
      data: models,
    });
  } catch (error) {
    console.error('Get models error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_MODELS_ERROR', message: '获取模型列表失败' },
    });
  }
});

// 更新模型配置
router.put('/models/:id', async (req, res) => {
  try {
    const validation = updateModelSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'VALIDATION_ERROR', 
          message: '参数验证失败',
          details: validation.error.errors,
        },
      });
    }

    const updated = await aiConfigStorage.updateModel(req.params.id, validation.data);

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'MODEL_NOT_FOUND', message: '模型不存在' },
      });
    }

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error('Update model error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_MODEL_ERROR', message: '更新模型配置失败' },
    });
  }
});

// 测试模型可用性
router.post('/models/:id/test', async (req, res) => {
  try {
    const model = await aiConfigStorage.getModelById(req.params.id);
    if (!model) {
      return res.status(404).json({
        success: false,
        error: { code: 'MODEL_NOT_FOUND', message: '模型不存在' },
      });
    }

    // TODO: 实现实际的模型测试逻辑
    // 这里简化处理，返回模拟结果
    res.json({
      success: true,
      data: {
        model_id: model.model_id,
        provider: model.provider,
        available: model.is_enabled, // 简化：启用即认为可用
        latency_ms: null,
        tested_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Test model error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'TEST_MODEL_ERROR', message: '测试模型失败' },
    });
  }
});

// ============ 配置管理 ============

// 获取所有配置
router.get('/configs', async (req, res) => {
  try {
    const configs = await aiConfigStorage.getAllConfigs();
    res.json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Get configs error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_CONFIGS_ERROR', message: '获取配置列表失败' },
    });
  }
});

// 更新配置
router.put('/configs/:key', async (req, res) => {
  try {
    const validation = updateConfigSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'VALIDATION_ERROR', 
          message: '参数验证失败',
          details: validation.error.errors,
        },
      });
    }

    const userId = req.user?.id || 'admin';
    const { value, is_active } = validation.data;

    const updated = await aiConfigStorage.updateConfig(req.params.key, value, userId);

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'CONFIG_NOT_FOUND', message: '配置项不存在' },
      });
    }

    res.json({
      success: true,
      data: updated,
      message: '配置已更新',
    });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_CONFIG_ERROR', message: '更新配置失败' },
    });
  }
});

// 批量更新配置
router.put('/configs/batch', async (req, res) => {
  try {
    const { configs } = req.body;
    if (!Array.isArray(configs)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'configs 必须是数组' },
      });
    }

    const userId = req.user?.id || 'admin';
    const results = [];

    for (const { key, value } of configs) {
      const updated = await aiConfigStorage.updateConfig(key, value, userId);
      if (updated) {
        results.push(updated);
      }
    }

    res.json({
      success: true,
      data: results,
      message: `已更新 ${results.length} 个配置`,
    });
  } catch (error) {
    console.error('Batch update configs error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'BATCH_UPDATE_ERROR', message: '批量更新配置失败' },
    });
  }
});

// ============ 用量统计 ============

// 获取用量看板数据
router.get('/usage/dashboard', async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 获取统计数据
    const [todayStats, weekStats, monthStats] = await Promise.all([
      aiConfigStorage.getUsageStats(today.toISOString(), now.toISOString()),
      aiConfigStorage.getUsageStats(weekAgo.toISOString(), now.toISOString()),
      aiConfigStorage.getUsageStats(monthAgo.toISOString(), now.toISOString()),
    ]);

    res.json({
      success: true,
      data: {
        today: todayStats,
        this_week: weekStats,
        this_month: monthStats,
      },
    });
  } catch (error) {
    console.error('Get usage dashboard error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_DASHBOARD_ERROR', message: '获取用量看板失败' },
    });
  }
});

// 获取用量日志
router.get('/usage/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = await aiConfigStorage.getRecentLogs(limit);
    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Get usage logs error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_LOGS_ERROR', message: '获取用量日志失败' },
    });
  }
});

// 获取详细统计
router.get('/usage/stats', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const start = start_date || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const end = end_date || new Date().toISOString();

    const stats = await aiConfigStorage.getUsageStats(start, end);
    res.json({
      success: true,
      data: stats,
      meta: { start_date: start, end_date: end },
    });
  } catch (error) {
    console.error('Get usage stats error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'GET_STATS_ERROR', message: '获取用量统计失败' },
    });
  }
});

export { router as aiAdminRouter };
