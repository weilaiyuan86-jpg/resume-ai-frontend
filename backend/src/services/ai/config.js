/**
 * AI 配置管理服务
 * AI Configuration Management Service
 * 
 * 支持内存存储（开发）和 PostgreSQL（生产）
 */

import crypto from 'crypto';
import { getPool, query } from '../../database/index.js';

// 加密密钥（应该从环境变量获取）
const ENCRYPTION_KEY = process.env.CONFIG_ENCRYPTION_KEY || 'default-key-32-chars-long!!!!!'; // 必须是 32 字节

/**
 * 加密文本
 */
function encrypt(text) {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
}

/**
 * 解密文本
 */
function decrypt(encryptedData) {
  if (!encryptedData) return '';
  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 3) return encryptedData; // 未加密的数据
    
    const [ivHex, authTagHex, encrypted] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decrypt error:', error);
    return encryptedData;
  }
}

// ============ 内存存储（开发环境）============

class MemoryStorage {
  constructor() {
    this.configs = new Map();
    this.prompts = new Map();
    this.models = new Map();
    this.usageLogs = [];
    this.promptVersions = new Map(); // promptId -> versions[]
    
    // 初始化默认数据
    this._initDefaults();
  }

  _initDefaults() {
    // 默认提示词
    const defaultPrompts = [
      {
        id: 'prompt-ats',
        key: 'ats',
        name: 'ATS检测提示词',
        category: 'resume',
        description: '用于简历 ATS 兼容性评估的系统提示词',
        content_zh: '你是一个专业的 ATS (Applicant Tracking System) 简历评估专家。请提供详细、客观的简历评估报告。必须返回有效的 JSON 格式。',
        content_en: 'You are a professional ATS resume evaluation expert. Please provide detailed and objective resume assessment report. Must return valid JSON format.',
        variables: [
          { name: 'resumeText', label: '简历内容', type: 'textarea', required: true },
          { name: 'jobDescription', label: '职位描述', type: 'textarea', required: false }
        ],
        recommended_models: ['deepseek-chat', 'gpt-4o-mini'],
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'prompt-polish',
        key: 'polish',
        name: '简历润色提示词',
        category: 'resume',
        description: '用于简历内容优化的系统提示词',
        content_zh: '你是一个专业的简历撰写专家，擅长用数据化、结果导向的语言优化简历内容。请直接返回优化后的内容，不需要解释。',
        content_en: 'You are a professional resume writer. Please return optimized content directly without explanation.',
        variables: [
          { name: 'content', label: '内容', type: 'textarea', required: true },
          { name: 'type', label: '类型', type: 'select', options: ['summary', 'experience', 'skills', 'project'], required: true },
          { name: 'tone', label: '语气', type: 'select', options: ['professional', 'casual', 'technical'], required: true }
        ],
        recommended_models: ['deepseek-chat', 'claude-3-haiku'],
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'prompt-interview',
        key: 'interview',
        name: '面试问题生成',
        category: 'interview',
        description: '用于生成面试问题的系统提示词',
        content_zh: '你是一个经验丰富的面试官，擅长根据职位要求提出有深度的面试问题。必须返回有效的 JSON 格式。',
        variables: [
          { name: 'jobTitle', label: '职位名称', type: 'text', required: true },
          { name: 'jobDescription', label: '职位描述', type: 'textarea', required: false },
          { name: 'questionType', label: '问题类型', type: 'select', options: ['behavioral', 'technical', 'situational'], required: true },
          { name: 'difficulty', label: '难度', type: 'select', options: ['easy', 'medium', 'hard'], required: true }
        ],
        recommended_models: ['gpt-4o-mini', 'deepseek-chat'],
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'prompt-cover-letter',
        key: 'cover_letter',
        name: '求职信生成',
        category: 'content',
        description: '用于生成求职信的系统提示词',
        content_zh: '你是一个专业的求职信撰写专家，擅长根据简历和职位描述撰写有针对性的求职信。请直接返回求职信内容。',
        variables: [
          { name: 'resumeText', label: '简历内容', type: 'textarea', required: true },
          { name: 'jobDescription', label: '职位描述', type: 'textarea', required: true },
          { name: 'companyName', label: '公司名称', type: 'text', required: true },
          { name: 'tone', label: '语气', type: 'select', options: ['formal', 'enthusiastic', 'professional'], required: true }
        ],
        recommended_models: ['deepseek-chat', 'gemini-1.5-pro'],
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'prompt-chat',
        key: 'chat',
        name: 'AI客服提示词',
        category: 'chat',
        description: '用于 AI 客服聊天的系统提示词',
        content_zh: '你是一个专业的求职助手 AI，专注于帮助用户优化简历、准备面试和规划职业发展。请提供简洁、专业、有帮助的回答。',
        variables: [
          { name: 'messages', label: '消息列表', type: 'array', required: true },
          { name: 'context', label: '上下文', type: 'text', required: false }
        ],
        recommended_models: ['gpt-4o-mini', 'claude-3-haiku'],
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    defaultPrompts.forEach(p => this.prompts.set(p.id, p));

    // 默认模型配置
    const defaultModels = [
      { id: 'model-1', model_id: 'gpt-4o', provider: 'openai', name: 'GPT-4o', description: 'OpenAI 最强多模态模型', cost_per_1k_input: 0.005, cost_per_1k_output: 0.015, priority: 200, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 8192 },
      { id: 'model-2', model_id: 'gpt-4o-mini', provider: 'openai', name: 'GPT-4o Mini', description: 'OpenAI 轻量级模型', cost_per_1k_input: 0.00015, cost_per_1k_output: 0.0006, priority: 100, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 4096 },
      { id: 'model-3', model_id: 'deepseek-chat', provider: 'deepseek', name: 'DeepSeek Chat', description: 'DeepSeek 对话模型，中文能力强', cost_per_1k_input: 0.00014, cost_per_1k_output: 0.00028, priority: 50, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 8192 },
      { id: 'model-4', model_id: 'deepseek-coder', provider: 'deepseek', name: 'DeepSeek Coder', description: 'DeepSeek 代码专用模型', cost_per_1k_input: 0.00014, cost_per_1k_output: 0.00028, priority: 60, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 8192 },
      { id: 'model-5', model_id: 'gemini-2.0-flash', provider: 'gemini', name: 'Gemini 2.0 Flash', description: 'Google 轻量级快速模型', cost_per_1k_input: 0.000075, cost_per_1k_output: 0.0003, priority: 80, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 8192 },
      { id: 'model-6', model_id: 'claude-3-5-sonnet', provider: 'anthropic', name: 'Claude 3.5 Sonnet', description: 'Anthropic 平衡型模型', cost_per_1k_input: 0.003, cost_per_1k_output: 0.015, priority: 220, is_enabled: true, is_available: false, supports_json: true, supports_stream: true, max_tokens: 8192 },
    ];

    defaultModels.forEach(m => this.models.set(m.id, m));

    // 默认配置
    const defaultConfigs = [
      { id: 'cfg-1', key: 'openai_api_key', name: 'OpenAI API Key', category: 'api_keys', value: '', value_encrypted: true, description: 'OpenAI API 密钥', is_sensitive: true, is_active: false },
      { id: 'cfg-2', key: 'deepseek_api_key', name: 'DeepSeek API Key', category: 'api_keys', value: '', value_encrypted: true, description: 'DeepSeek API 密钥', is_sensitive: true, is_active: false },
      { id: 'cfg-3', key: 'gemini_api_key', name: 'Gemini API Key', category: 'api_keys', value: '', value_encrypted: true, description: 'Google Gemini API 密钥', is_sensitive: true, is_active: false },
      { id: 'cfg-4', key: 'anthropic_api_key', name: 'Anthropic API Key', category: 'api_keys', value: '', value_encrypted: true, description: 'Claude API 密钥', is_sensitive: true, is_active: false },
      { id: 'cfg-5', key: 'default_model_ats', name: 'ATS检测默认模型', category: 'defaults', value: 'deepseek-chat', value_encrypted: false, description: 'ATS检测功能默认使用的模型', is_sensitive: false, is_active: true },
      { id: 'cfg-6', key: 'default_model_polish', name: '润色默认模型', category: 'defaults', value: 'deepseek-chat', value_encrypted: false, description: '简历润色默认使用的模型', is_sensitive: false, is_active: true },
      { id: 'cfg-7', key: 'default_model_interview', name: '面试问题默认模型', category: 'defaults', value: 'gpt-4o-mini', value_encrypted: false, description: '面试问题和评分默认使用的模型', is_sensitive: false, is_active: true },
      { id: 'cfg-8', key: 'default_model_chat', name: '聊天默认模型', category: 'defaults', value: 'gpt-4o-mini', value_encrypted: false, description: 'AI客服默认使用的模型', is_sensitive: false, is_active: true },
      { id: 'cfg-9', key: 'request_timeout', name: '请求超时时间', category: 'limits', value: '60000', value_encrypted: false, description: 'AI 请求超时时间（毫秒）', is_sensitive: false, is_active: true },
      { id: 'cfg-10', key: 'enable_caching', name: '启用缓存', category: 'defaults', value: 'true', value_encrypted: false, description: '是否启用响应缓存', is_sensitive: false, is_active: true },
    ];

    defaultConfigs.forEach(c => this.configs.set(c.key, c));
  }

  // ============ Prompts ============
  async getAllPrompts() {
    return Array.from(this.prompts.values());
  }

  async getPromptById(id) {
    return this.prompts.get(id);
  }

  async getPromptByKey(key) {
    return Array.from(this.prompts.values()).find(p => p.key === key);
  }

  async updatePrompt(id, data, userId) {
    const prompt = this.prompts.get(id);
    if (!prompt) return null;

    // 保存旧版本
    const oldVersion = {
      id: `ver-${Date.now()}`,
      prompt_id: id,
      version: prompt.version,
      content_zh: prompt.content_zh,
      content_en: prompt.content_en,
      variables: [...prompt.variables],
      recommended_models: [...prompt.recommended_models],
      change_note: data.change_note || '更新提示词',
      changed_by: userId,
      created_at: new Date().toISOString(),
    };

    if (!this.promptVersions.has(id)) {
      this.promptVersions.set(id, []);
    }
    this.promptVersions.get(id).push(oldVersion);

    // 更新提示词
    const updated = {
      ...prompt,
      ...data,
      version: prompt.version + 1,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    };
    this.prompts.set(id, updated);
    return updated;
  }

  async getPromptVersions(promptId) {
    return this.promptVersions.get(promptId) || [];
  }

  async rollbackPrompt(id, version, userId) {
    const prompt = this.prompts.get(id);
    if (!prompt) return null;

    const versions = this.promptVersions.get(id) || [];
    const targetVersion = versions.find(v => v.version === version);
    if (!targetVersion) return null;

    // 保存当前版本到历史
    const currentVersion = {
      id: `ver-${Date.now()}`,
      prompt_id: id,
      version: prompt.version,
      content_zh: prompt.content_zh,
      content_en: prompt.content_en,
      variables: [...prompt.variables],
      recommended_models: [...prompt.recommended_models],
      change_note: `回滚到版本 ${version}`,
      changed_by: userId,
      created_at: new Date().toISOString(),
    };
    versions.push(currentVersion);

    // 回滚到目标版本
    const updated = {
      ...prompt,
      content_zh: targetVersion.content_zh,
      content_en: targetVersion.content_en,
      variables: [...targetVersion.variables],
      recommended_models: [...targetVersion.recommended_models],
      version: prompt.version + 1,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    };
    this.prompts.set(id, updated);
    return updated;
  }

  // ============ Models ============
  async getAllModels() {
    return Array.from(this.models.values());
  }

  async getModelById(id) {
    return this.models.get(id);
  }

  async updateModel(id, data) {
    const model = this.models.get(id);
    if (!model) return null;
    const updated = { ...model, ...data, updated_at: new Date().toISOString() };
    this.models.set(id, updated);
    return updated;
  }

  // ============ Configs ============
  async getAllConfigs() {
    return Array.from(this.configs.values()).map(c => ({
      ...c,
      value: c.value_encrypted && c.value ? '********' : c.value,
    }));
  }

  async getConfigByKey(key) {
    const config = this.configs.get(key);
    if (!config) return null;
    return {
      ...config,
      value: config.value_encrypted && config.value ? decrypt(config.value) : config.value,
    };
  }

  async updateConfig(key, value, userId) {
    const config = this.configs.get(key);
    if (!config) return null;

    const actualValue = config.value_encrypted ? encrypt(value) : value;
    const updated = {
      ...config,
      value: actualValue,
      is_active: !!value, // 如果有值则激活
      updated_at: new Date().toISOString(),
      updated_by: userId,
    };
    this.configs.set(key, updated);
    return { ...updated, value: config.value_encrypted ? '********' : value };
  }

  // ============ Usage Logs ============
  async logUsage(data) {
    const log = {
      id: `log-${Date.now()}`,
      ...data,
      created_at: new Date().toISOString(),
    };
    this.usageLogs.push(log);
    // 只保留最近 1000 条
    if (this.usageLogs.length > 1000) {
      this.usageLogs = this.usageLogs.slice(-1000);
    }
    return log;
  }

  async getUsageStats(startDate, endDate) {
    const logs = this.usageLogs.filter(log => {
      const date = new Date(log.created_at);
      return date >= new Date(startDate) && date <= new Date(endDate);
    });

    const stats = {
      total_requests: logs.length,
      total_tokens: logs.reduce((sum, log) => sum + (log.total_tokens || 0), 0),
      total_cost: logs.reduce((sum, log) => sum + (log.cost_usd || 0), 0),
      by_model: {},
      by_feature: {},
      by_status: {},
    };

    for (const log of logs) {
      // 按模型统计
      if (!stats.by_model[log.model_id]) {
        stats.by_model[log.model_id] = { requests: 0, tokens: 0, cost: 0 };
      }
      stats.by_model[log.model_id].requests++;
      stats.by_model[log.model_id].tokens += log.total_tokens || 0;
      stats.by_model[log.model_id].cost += log.cost_usd || 0;

      // 按功能统计
      if (!stats.by_feature[log.feature]) {
        stats.by_feature[log.feature] = { requests: 0, tokens: 0, cost: 0 };
      }
      stats.by_feature[log.feature].requests++;
      stats.by_feature[log.feature].tokens += log.total_tokens || 0;
      stats.by_feature[log.feature].cost += log.cost_usd || 0;

      // 按状态统计
      stats.by_status[log.status] = (stats.by_status[log.status] || 0) + 1;
    }

    return stats;
  }

  async getRecentLogs(limit = 50) {
    return this.usageLogs.slice(-limit).reverse();
  }
}

// 单例实例
const memoryStorage = new MemoryStorage();

// ============ 数据库存储（生产环境）============

class DatabaseStorage {
  // Prompts
  async getAllPrompts() {
    const result = await query('SELECT * FROM ai_prompts ORDER BY category, name');
    return result.rows;
  }

  async getPromptById(id) {
    const result = await query('SELECT * FROM ai_prompts WHERE id = $1', [id]);
    return result.rows[0];
  }

  async getPromptByKey(key) {
    const result = await query('SELECT * FROM ai_prompts WHERE key = $1', [key]);
    return result.rows[0];
  }

  async updatePrompt(id, data, userId) {
    const result = await query(
      `UPDATE ai_prompts 
       SET content_zh = $1, content_en = $2, variables = $3, 
           recommended_models = $4, is_active = $5, updated_by = $6
       WHERE id = $7
       RETURNING *`,
      [data.content_zh, data.content_en, JSON.stringify(data.variables), 
       JSON.stringify(data.recommended_models), data.is_active, userId, id]
    );
    return result.rows[0];
  }

  async getPromptVersions(promptId) {
    const result = await query(
      'SELECT * FROM ai_prompt_versions WHERE prompt_id = $1 ORDER BY version DESC',
      [promptId]
    );
    return result.rows;
  }

  async rollbackPrompt(id, version, userId) {
    // 获取目标版本
    const versionResult = await query(
      'SELECT * FROM ai_prompt_versions WHERE prompt_id = $1 AND version = $2',
      [id, version]
    );
    if (!versionResult.rows[0]) return null;

    const target = versionResult.rows[0];

    // 更新提示词（触发器会自动记录当前版本）
    const result = await query(
      `UPDATE ai_prompts 
       SET content_zh = $1, content_en = $2, variables = $3, 
           recommended_models = $4, updated_by = $5
       WHERE id = $6
       RETURNING *`,
      [target.content_zh, target.content_en, target.variables, 
       target.recommended_models, userId, id]
    );
    return result.rows[0];
  }

  // Models
  async getAllModels() {
    const result = await query('SELECT * FROM ai_model_status ORDER BY priority');
    return result.rows;
  }

  async getModelById(id) {
    const result = await query('SELECT * FROM ai_model_status WHERE id = $1', [id]);
    return result.rows[0];
  }

  async updateModel(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }
    values.push(id);

    const result = await query(
      `UPDATE ai_model_status SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  // Configs
  async getAllConfigs() {
    const result = await query('SELECT * FROM ai_configs ORDER BY category, name');
    return result.rows.map(c => ({
      ...c,
      value: c.value_encrypted && c.value ? '********' : c.value,
    }));
  }

  async getConfigByKey(key) {
    const result = await query('SELECT * FROM ai_configs WHERE key = $1', [key]);
    if (!result.rows[0]) return null;
    const config = result.rows[0];
    return {
      ...config,
      value: config.value_encrypted && config.value ? decrypt(config.value) : config.value,
    };
  }

  async updateConfig(key, value, userId) {
    const configResult = await query('SELECT * FROM ai_configs WHERE key = $1', [key]);
    if (!configResult.rows[0]) return null;

    const config = configResult.rows[0];
    const actualValue = config.value_encrypted ? encrypt(value) : value;

    const result = await query(
      `UPDATE ai_configs 
       SET value = $1, is_active = $2, updated_by = $3, updated_at = NOW()
       WHERE key = $4
       RETURNING *`,
      [actualValue, !!value, userId, key]
    );
    return { ...result.rows[0], value: config.value_encrypted ? '********' : value };
  }

  // Usage Logs
  async logUsage(data) {
    const result = await query(
      `INSERT INTO ai_usage_logs 
       (request_id, user_id, session_id, feature, prompt_id, model_id, provider,
        prompt_tokens, completion_tokens, total_tokens, cost_usd, latency_ms,
        status, error_code, cached, request_body, response_summary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING *`,
      [data.request_id, data.user_id, data.session_id, data.feature, data.prompt_id,
       data.model_id, data.provider, data.prompt_tokens, data.completion_tokens,
       data.total_tokens, data.cost_usd, data.latency_ms, data.status, data.error_code,
       data.cached, data.request_body, data.response_summary]
    );
    return result.rows[0];
  }

  async getUsageStats(startDate, endDate) {
    const result = await query(
      `SELECT 
         COUNT(*) as total_requests,
         SUM(total_tokens) as total_tokens,
         SUM(cost_usd) as total_cost,
         model_id,
         feature,
         status
       FROM ai_usage_logs
       WHERE created_at >= $1 AND created_at <= $2
       GROUP BY model_id, feature, status`,
      [startDate, endDate]
    );
    // 处理统计数据...
    return result.rows;
  }

  async getRecentLogs(limit = 50) {
    const result = await query(
      `SELECT * FROM ai_usage_logs 
       ORDER BY created_at DESC 
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
}

const dbStorage = new DatabaseStorage();

// ============ 导出统一的存储接口 ============

function getStorage() {
  const pool = getPool();
  return pool ? dbStorage : memoryStorage;
}

export const aiConfigStorage = {
  // Prompts
  getAllPrompts: () => getStorage().getAllPrompts(),
  getPromptById: (id) => getStorage().getPromptById(id),
  getPromptByKey: (key) => getStorage().getPromptByKey(key),
  updatePrompt: (id, data, userId) => getStorage().updatePrompt(id, data, userId),
  getPromptVersions: (promptId) => getStorage().getPromptVersions(promptId),
  rollbackPrompt: (id, version, userId) => getStorage().rollbackPrompt(id, version, userId),

  // Models
  getAllModels: () => getStorage().getAllModels(),
  getModelById: (id) => getStorage().getModelById(id),
  updateModel: (id, data) => getStorage().updateModel(id, data),

  // Configs
  getAllConfigs: () => getStorage().getAllConfigs(),
  getConfigByKey: (key) => getStorage().getConfigByKey(key),
  updateConfig: (key, value, userId) => getStorage().updateConfig(key, value, userId),

  // Usage
  logUsage: (data) => getStorage().logUsage(data),
  getUsageStats: (startDate, endDate) => getStorage().getUsageStats(startDate, endDate),
  getRecentLogs: (limit) => getStorage().getRecentLogs(limit),
};

export default aiConfigStorage;
