/**
 * 关键词研究服务
 * Keyword Research Service
 * 
 * 支持多 API 源配置：SEMrush, Ahrefs, Google Ads, DataForSEO, SerpAPI, OpenAI
 */

import { query } from '../../database/index.js';
import { aiService } from '../ai/index.js';
import crypto from 'crypto';

// 加密/解密 API Key
const ENCRYPTION_KEY = process.env.KEYWORD_API_ENCRYPTION_KEY || process.env.CONFIG_ENCRYPTION_KEY || 'default-key-32-chars-long!!!!!';

function encrypt(text) {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
}

function decrypt(encryptedData) {
  if (!encryptedData) return '';
  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 3) return encryptedData;
    const [ivHex, authTagHex, encrypted] = parts;
    const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decrypt error:', error);
    return encryptedData;
  }
}

/**
 * 关键词研究服务类
 */
class KeywordResearchService {
  constructor() {
    this.cache = new Map();
    this.cacheTTL = 24 * 60 * 60 * 1000;
    this.useMemory = !process.env.DATABASE_URL;
    this.memoryConfigs = [];
    this.memoryKeywords = [];
  }

  /**
   * 获取活跃的 API 配置
   */
  async getActiveConfig(provider = null) {
    if (this.useMemory) {
      const list = this.memoryConfigs.filter(
        (c) => c.is_active && (!provider || c.provider === provider)
      );
      if (!list.length) {
        return null;
      }
      list.sort((a, b) => {
        const pa = typeof a.priority === 'number' ? a.priority : 100;
        const pb = typeof b.priority === 'number' ? b.priority : 100;
        return pa - pb;
      });
      return list[0];
    }
    let sql = 'SELECT * FROM keyword_api_configs WHERE is_active = true';
    const params = [];
    
    if (provider) {
      sql += ' AND provider = $1';
      params.push(provider);
    }
    
    sql += ' ORDER BY priority ASC, total_requests ASC LIMIT 1';
    
    const result = await query(sql, params);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const config = result.rows[0];
    config.api_key = decrypt(config.api_key);
    if (config.api_secret) {
      config.api_secret = decrypt(config.api_secret);
    }
    
    return config;
  }

  /**
   * 获取所有 API 配置
   */
  async getAllConfigs() {
    if (this.useMemory) {
      return this.memoryConfigs;
    }
    const result = await query(
      'SELECT id, name, provider, is_active, is_default, priority, rate_limit_per_day, current_usage, total_requests, success_rate, last_used_at, description, created_at FROM keyword_api_configs ORDER BY priority'
    );
    return result.rows;
  }

  /**
   * 保存 API 配置
   */
  async saveConfig(configData, userId) {
    const { id, name, provider, api_key, api_secret, base_url, config_json, rate_limit_per_day, monthly_budget, description, is_active, is_default, priority } = configData;
    
    if (this.useMemory) {
      let config = null;
      if (id) {
        const index = this.memoryConfigs.findIndex((c) => c.id === id);
        if (index !== -1) {
          config = {
            ...this.memoryConfigs[index],
            ...configData,
          };
          this.memoryConfigs[index] = config;
        }
      }
      if (!config) {
        config = {
          id: id || `mem_${Date.now()}_${Math.random().toString(16).slice(2)}`,
          name,
          provider,
          api_key,
          api_secret,
          base_url,
          config_json: config_json || {},
          rate_limit_per_day,
          monthly_budget,
          description,
          is_active: typeof is_active === 'boolean' ? is_active : true,
          is_default: typeof is_default === 'boolean' ? is_default : false,
          priority: typeof priority === 'number' ? priority : 100,
          current_usage: 0,
          total_requests: 0,
          success_rate: 100,
          last_used_at: null,
          created_at: new Date().toISOString(),
        };
        this.memoryConfigs.push(config);
      }
      if (config.is_default) {
        this.memoryConfigs = this.memoryConfigs.map((c) =>
          c.id === config.id ? config : { ...c, is_default: false }
        );
      }
      return config;
    }
    
    const encryptedKey = api_key ? encrypt(api_key) : '';
    const encryptedSecret = api_secret ? encrypt(api_secret) : '';
    
    if (is_default) {
      await query('UPDATE keyword_api_configs SET is_default = false WHERE is_default = true');
    }
    
    if (id) {
      const result = await query(
        `UPDATE keyword_api_configs 
         SET name = $1, provider = $2, api_key = $3, api_secret = $4, base_url = $5, 
             config_json = $6, rate_limit_per_day = $7, monthly_budget = $8, 
             description = $9, is_active = $10, is_default = $11, priority = $12, updated_at = NOW()
         WHERE id = $13
         RETURNING *`,
        [name, provider, encryptedKey, encryptedSecret, base_url, JSON.stringify(config_json || {}), rate_limit_per_day, monthly_budget, description, is_active, is_default, priority, id]
      );
      return result.rows[0];
    } else {
      // 创建
      const result = await query(
        `INSERT INTO keyword_api_configs 
         (name, provider, api_key, api_secret, base_url, config_json, rate_limit_per_day, monthly_budget, description, is_active, is_default, priority, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING *`,
        [name, provider, encryptedKey, encryptedSecret, base_url, JSON.stringify(config_json || {}), rate_limit_per_day, monthly_budget, description, is_active, is_default, priority, userId]
      );
      return result.rows[0];
    }
  }

  /**
   * 删除 API 配置
   */
  async deleteConfig(id) {
    if (this.useMemory) {
      this.memoryConfigs = this.memoryConfigs.filter((c) => c.id !== id);
      return { success: true };
    }
    await query('DELETE FROM keyword_api_configs WHERE id = $1', [id]);
    return { success: true };
  }

  /**
   * 关键词研究 - 主入口
   */
  async researchKeywords(seedKeyword, options = {}) {
    const { language = 'zh', country = 'us', limit = 50 } = options;
    const existing = await this.getExistingKeywords(seedKeyword, language, country);
    if (existing.length >= limit) {
      return { success: true, data: existing, source: 'cache' };
    }
    const config = await this.getActiveConfig();
    if (!config) {
      return await this.researchWithOpenAI(seedKeyword, language, country, limit);
    }
    try {
      let result;
      switch (config.provider) {
        case 'openai':
          result = await this.researchWithOpenAI(seedKeyword, language, country, limit);
          break;
        case 'google_ads':
          result = await this.researchWithGoogleAds(config, seedKeyword, language, country, limit);
          break;
        case 'dataforseo':
          result = await this.researchWithDataForSEO(config, seedKeyword, language, country, limit);
          break;
        case 'google_suggest':
          result = await this.researchWithGoogleSuggest(seedKeyword, language, country, limit);
          break;
        default:
          result = await this.researchWithOpenAI(seedKeyword, language, country, limit);
      }
      await this.logUsage(config.id, 'research', { seedKeyword, language, country }, result);
      return result;
    } catch (error) {
      console.error('Keyword research error:', error);
      return await this.researchWithOpenAI(seedKeyword, language, country, limit);
    }
  }

  /**
   * 使用 OpenAI 进行关键词研究
   */
  async researchWithOpenAI(seedKeyword, language, country, limit) {
    const prompt = language === 'zh' 
      ? `请为「${seedKeyword}」生成 ${limit} 个相关的 SEO 关键词。

要求：
1. 包含核心词、长尾词、问题型关键词
2. 考虑用户搜索意图
3. 每个关键词给出预估搜索量（high/medium/low）和竞争度（high/medium/low）
4. 标注关键词类型：informational、transactional、navigational

返回 JSON 格式：
[{
  "keyword": "关键词",
  "search_volume": "high",
  "competition": "medium",
  "intent": "informational",
  "type": "core"
}]`
      : `Please generate ${limit} SEO keywords for "${seedKeyword}".

Requirements:
1. Include core, long-tail, and question-based keywords
2. Consider user search intent
3. Provide estimated search volume and competition
4. Label keyword intent

Return JSON format.`;

    try {
      const content = await aiService.chat({
        modelId: language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        json: true,
        temperature: 0.7,
      });

      const keywords = JSON.parse(content);

      await this.saveKeywords(keywords.map(k => ({
        ...k,
        keyword: k.keyword,
        language,
        country,
        search_volume: this.volumeTextToNumber(k.search_volume),
        competition: this.competitionTextToNumber(k.competition),
        intent: k.intent,
      })));

      const saved = await this.getExistingKeywords(seedKeyword, language, country);

      return {
        success: true,
        data: saved,
        source: 'openai',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async researchWithGoogleAds(config, seedKeyword, language, country, limit) {
    const baseResult = await this.researchWithOpenAI(seedKeyword, language, country, limit);
    if (!baseResult.success) {
      return baseResult;
    }
    return {
      ...baseResult,
      source: 'google_ads_simulated',
      provider: 'google_ads',
      meta: {
        providerConfigId: config.id,
        country,
        language,
      },
    };
  }

  async researchWithDataForSEO(config, seedKeyword, language, country, limit) {
    const credentialsRaw = config.api_key || '';
    const parts = credentialsRaw.split(':');
    if (parts.length < 2) {
      return await this.researchWithOpenAI(seedKeyword, language, country, limit);
    }
    const login = parts[0];
    const password = parts.slice(1).join(':');
    const auth = Buffer.from(`${login}:${password}`).toString('base64');
    const locationName = country === 'cn' ? 'China' : 'United States';
    const languageName = language === 'zh' ? 'Chinese (Simplified)' : 'English';
    const body = [
      {
        location_name: locationName,
        language_name: languageName,
        keywords: [seedKeyword],
        limit,
      },
    ];
    try {
      const response = await fetch('https://api.dataforseo.com/v3/keywords_data/google_ads/keywords_for_keywords/live', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        return await this.researchWithOpenAI(seedKeyword, language, country, limit);
      }
      const data = await response.json();
      const tasks = data.tasks || [];
      const results = tasks[0]?.result || [];
      const items = results[0]?.items || [];
      const keywords = items.map((item) => ({
        keyword: item.keyword,
        search_volume: item.search_volume || 0,
        competition: item.competition || 0,
        intent: 'informational',
        type: 'core',
      }));
      await this.saveKeywords(
        keywords.map((k) => ({
          ...k,
          language,
          country,
          search_volume: typeof k.search_volume === 'number' ? k.search_volume : this.volumeTextToNumber('medium'),
          competition: typeof k.competition === 'number' ? k.competition : this.competitionTextToNumber('medium'),
        })),
      );
      const saved = await this.getExistingKeywords(seedKeyword, language, country);
      return {
        success: true,
        data: saved,
        source: 'dataforseo',
      };
    } catch (error) {
      return await this.researchWithOpenAI(seedKeyword, language, country, limit);
    }
  }

  async researchWithGoogleSuggest(seedKeyword, language, country, limit) {
    const hl = language === 'zh' ? 'zh-CN' : 'en';
    const gl = country === 'cn' ? 'CN' : 'US';
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(
      hl,
    )}&gl=${encodeURIComponent(gl)}&q=${encodeURIComponent(seedKeyword)}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        return await this.researchWithOpenAI(seedKeyword, language, country, limit);
      }
      const json = await response.json();
      const suggestions = Array.isArray(json[1]) ? json[1] : [];
      const sliced = suggestions.slice(0, limit);
      const keywords = sliced.map((kw, index) => {
        let volumeLabel = 'low';
        if (index < 5) {
          volumeLabel = 'high';
        } else if (index < 10) {
          volumeLabel = 'medium';
        }
        return {
          keyword: kw,
          search_volume: this.volumeTextToNumber(volumeLabel),
          competition: this.competitionTextToNumber('medium'),
          intent: 'informational',
          type: index === 0 ? 'core' : 'long_tail',
        };
      });
      await this.saveKeywords(
        keywords.map((k) => ({
          ...k,
          language,
          country,
        })),
      );
      const saved = await this.getExistingKeywords(seedKeyword, language, country);
      return {
        success: true,
        data: saved,
        source: 'google_suggest',
      };
    } catch (error) {
      return await this.researchWithOpenAI(seedKeyword, language, country, limit);
    }
  }

  /**
   * 获取已有关键词
   */
  async getExistingKeywords(seedKeyword, language, country) {
    if (this.useMemory) {
      const lower = seedKeyword.toLowerCase();
      return this.memoryKeywords.filter((k) => {
        if (k.language !== language || k.country !== country) return false;
        if (k.is_active === false) return false;
        const kw = String(k.keyword || '').toLowerCase();
        return kw.includes(lower) || kw.startsWith(lower);
      });
    }
    const result = await query(
      `SELECT * FROM keywords 
       WHERE (keyword ILIKE $1 OR keyword ILIKE $2) 
       AND language = $3 AND country = $4
       AND is_active = true
       ORDER BY search_volume DESC
       LIMIT 100`,
      [`%${seedKeyword}%`, `${seedKeyword}%`, language, country]
    );
    return result.rows;
  }

  /**
   * 保存关键词到数据库
   */
  async saveKeywords(keywords) {
    if (this.useMemory) {
      for (const kw of keywords) {
        const index = this.memoryKeywords.findIndex(
          (k) =>
            k.keyword === kw.keyword &&
            k.language === kw.language &&
            k.country === kw.country
        );
        const item = {
          ...kw,
          is_active: true,
        };
        if (index === -1) {
          this.memoryKeywords.push(item);
        } else {
          this.memoryKeywords[index] = item;
        }
      }
      return;
    }
    for (const kw of keywords) {
      await query(
        `INSERT INTO keywords (keyword, language, country, search_volume, competition, intent, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true)
         ON CONFLICT (keyword, language, country) DO UPDATE SET
         search_volume = EXCLUDED.search_volume,
         competition = EXCLUDED.competition,
         last_updated_at = NOW()`,
        [kw.keyword, kw.language, kw.country, kw.search_volume, kw.competition, kw.intent]
      );
    }
  }

  /**
   * 生成长尾词
   */
  async generateLongTailKeywords(parentKeyword, count = 30, language = 'zh') {
    const prompt = language === 'zh'
      ? `基于核心词「${parentKeyword}」，生成 ${count} 个长尾关键词。

长尾词特点：
1. 3-6 个词组成
2. 更具体的搜索意图
3. 包含问题词（如何、什么、为什么、哪里）
4. 包含场景词（教程、指南、工具、2024等）

返回 JSON：["长尾词1", "长尾词2", ...]`
      : `Generate ${count} long-tail keywords based on "${parentKeyword}".

Characteristics:
1. 3-6 words
2. Specific search intent
3. Include question words
4. Include context words

Return JSON: ["long tail 1", "long tail 2", ...]`;

    try {
      const content = await aiService.chat({
        modelId: language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        json: true,
        temperature: 0.8,
      });
      
      return {
        success: true,
        data: JSON.parse(content),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 分析关键词竞争度
   */
  async analyzeCompetition(keyword, language = 'zh') {
    const prompt = language === 'zh'
      ? `分析关键词「${keyword}」的 SEO 竞争度。

返回 JSON：{
  "difficulty_score": 65,
  "opportunity_score": 70,
  "competition_level": "high",
  "analysis": "分析说明"
}`
      : `Analyze SEO competition for "${keyword}".

Return JSON with difficulty_score, opportunity_score, competition_level, analysis`;

    try {
      const content = await aiService.chat({
        modelId: language === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        json: true,
        temperature: 0.5,
      });
      return {
        success: true,
        data: JSON.parse(content),
      };
    } catch (error) {
      const baseScore = Math.min(Math.max(keyword.length * 5, 10), 90);
      const difficulty_score = baseScore;
      const opportunity_score = 100 - baseScore;
      let competition_level = 'medium';
      if (difficulty_score < 40) {
        competition_level = 'low';
      } else if (difficulty_score > 70) {
        competition_level = 'high';
      }
      const analysis =
        language === 'zh'
          ? `根据关键词长度和通用 SEO 经验估算：当前关键词的排名难度为 ${difficulty_score} 分，机会分为 ${opportunity_score} 分。可以结合长尾词和细分场景优化内容结构，提升转化。`
          : `Based on keyword length and general SEO heuristics: estimated difficulty is ${difficulty_score} and opportunity is ${opportunity_score}. Consider targeting long-tail variations and specific scenarios to improve ranking and conversions.`;
      return {
        success: true,
        data: {
          difficulty_score,
          opportunity_score,
          competition_level,
          analysis,
        },
      };
    }
  }

  /**
   * 记录 API 使用日志
   */
  async logUsage(configId, queryType, params, result) {
    if (this.useMemory) {
      const index = this.memoryConfigs.findIndex((c) => c.id === configId);
      if (index !== -1) {
        const cfg = this.memoryConfigs[index];
        const prevTotal = cfg.total_requests || 0;
        const nextTotal = prevTotal + 1;
        const prevSuccessRate =
          typeof cfg.success_rate === 'number' ? cfg.success_rate : 100;
        const successScore = result.success ? 100 : 0;
        const nextSuccessRate = Math.round(
          (prevSuccessRate * prevTotal + successScore) / nextTotal
        );
        this.memoryConfigs[index] = {
          ...cfg,
          total_requests: nextTotal,
          current_usage: (cfg.current_usage || 0) + 1,
          success_rate: nextSuccessRate,
          last_used_at: new Date().toISOString(),
        };
      }
      return;
    }
    await query(
      `INSERT INTO keyword_research_logs 
       (api_config_id, query_type, query_params, keywords_found, status)
       VALUES ($1, $2, $3, $4, $5)`,
      [configId, queryType, JSON.stringify(params), result.data?.length || 0, result.success ? 'success' : 'error']
    );
    
    // 更新配置统计
    await query(
      `UPDATE keyword_api_configs 
       SET total_requests = total_requests + 1, last_used_at = NOW()
       WHERE id = $1`,
      [configId]
    );
  }

  async getKeywordGroups() {
    if (this.useMemory) {
      return [];
    }
    const result = await query(
      `SELECT g.id,
              g.name,
              g.description,
              g.target_language,
              g.target_country,
              g.target_category,
              g.strategy_type,
              g.priority,
              g.created_at,
              g.updated_at,
              COUNT(gi.keyword_id) AS keyword_count,
              array_agg(k.keyword ORDER BY k.keyword) AS keywords
       FROM keyword_groups g
       LEFT JOIN keyword_group_items gi ON gi.group_id = g.id
       LEFT JOIN keywords k ON k.id = gi.keyword_id
       GROUP BY g.id
       ORDER BY g.priority ASC, g.created_at DESC`
    );
    return result.rows;
  }

  async saveKeywordGroup(group, userId) {
    if (this.useMemory) {
      return {
        ...group,
        id: group.id || `memory-${Date.now()}`,
      };
    }
    const {
      id,
      name,
      description = null,
      target_language = 'zh',
      target_country = 'us',
      target_category = null,
      strategy_type = null,
      priority = 100,
    } = group || {};

    if (!name) {
      throw new Error('分组名称不能为空');
    }

    if (id) {
      const result = await query(
        `UPDATE keyword_groups
         SET name = $1,
             description = $2,
             target_language = $3,
             target_country = $4,
             target_category = $5,
             strategy_type = $6,
             priority = $7,
             updated_at = NOW()
         WHERE id = $8
         RETURNING *`,
        [
          name,
          description,
          target_language,
          target_country,
          target_category,
          strategy_type,
          priority,
          id,
        ]
      );
      return result.rows[0];
    }

    const result = await query(
      `INSERT INTO keyword_groups
         (name, description, target_language, target_country, target_category, strategy_type, priority, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        name,
        description,
        target_language,
        target_country,
        target_category,
        strategy_type,
        priority,
        userId || null,
      ]
    );
    return result.rows[0];
  }

  async addKeywordToGroup(groupId, keywordId, options = {}) {
    if (this.useMemory) {
      return {
        group_id: groupId,
        keyword_id: keywordId,
      };
    }
    const { isPrimary = false, targetRank = null, notes = null } = options;
    const result = await query(
      `INSERT INTO keyword_group_items (group_id, keyword_id, is_primary, target_rank, notes)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (group_id, keyword_id) DO UPDATE
         SET is_primary = EXCLUDED.is_primary,
             target_rank = EXCLUDED.target_rank,
             notes = EXCLUDED.notes
       RETURNING *`,
      [groupId, keywordId, isPrimary, targetRank, notes]
    );
    return result.rows[0];
  }

  async removeKeywordFromGroup(groupId, keywordId) {
    if (this.useMemory) {
      return;
    }
    await query(
      `DELETE FROM keyword_group_items WHERE group_id = $1 AND keyword_id = $2`,
      [groupId, keywordId]
    );
  }

  /**
   * 辅助方法：搜索量文本转数字
   */
  volumeTextToNumber(text) {
    const map = { high: 10000, medium: 1000, low: 100 };
    return map[text] || 0;
  }

  /**
   * 辅助方法：竞争度文本转数字
   */
  competitionTextToNumber(text) {
    const map = { high: 0.8, medium: 0.5, low: 0.2 };
    return map[text] || 0.5;
  }
}

// 导出单例
export const keywordService = new KeywordResearchService();
export default keywordService;
