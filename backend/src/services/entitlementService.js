/**
 * 会员权益服务
 * 支持中英文两套独立配置
 */
import { query } from '../database/db.js';
import {
  getEntitlementDefinitions,
  getPlanEntitlements,
  PLAN_ENTITLEMENTS,
  ENTITLEMENT_DEFINITIONS,
} from '../constants/entitlements.js';

class EntitlementService {
  /**
   * 获取或创建用户权益
   * @param {string} userId - 用户ID
   * @param {string} lang - 语言 'zh' 或 'en'，默认 'zh'
   */
  async getUserEntitlements(userId, lang = 'zh') {
    // 获取用户偏好语言（如果未指定）
    if (!lang) {
      try {
        const userResult = await query(
          'SELECT preferred_language FROM users WHERE id = $1',
          [userId]
        );
        lang = userResult.rows[0]?.preferred_language || 'zh';
      } catch {
        lang = 'zh';
      }
    }

    const planEntitlements = getPlanEntitlements(lang);

    let result = await query(
      'SELECT * FROM user_entitlements WHERE user_id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      // 创建默认免费权益
      result = await query(
        `INSERT INTO user_entitlements 
         (user_id, plan_type, entitlements, usage_quota, usage_current, language)
         VALUES ($1, 'free', $2, $3, $4, $5)
         RETURNING *`,
        [
          userId,
          JSON.stringify(planEntitlements.free),
          JSON.stringify({}),
          JSON.stringify({}),
          lang,
        ]
      );
    }
    
    const record = result.rows[0];
    
    // 管理员特殊处理（从 app_users 中读取角色，保持与认证系统一致）
    try {
      const userResult = await query(
        'SELECT role FROM app_users WHERE id = $1',
        [userId]
      );
      const role = userResult.rows[0]?.role;
      
      if (role === 'admin' || role === 'super_admin') {
        const adminRecord = {
          ...record,
          plan_type: 'career',
          entitlements: planEntitlements.career,
        };
        return this.formatEntitlements(adminRecord, lang);
      }
    } catch {
      // 忽略错误
    }
    
    // 检查套餐是否过期
    if (record.plan_expires_at && new Date(record.plan_expires_at) < new Date()) {
      await this.downgradeToFree(userId, lang);
      return this.getUserEntitlements(userId, lang);
    }
    
    return this.formatEntitlements(record, lang);
  }

  /**
   * 检查是否可以使用某功能
   * @param {string} userId - 用户ID
   * @param {string} featureKey - 功能标识
   * @param {string} lang - 语言
   */
  async checkEntitlement(userId, featureKey, lang = 'zh') {
    const userEntitlements = await this.getUserEntitlements(userId, lang);
    const entitlementConfig = userEntitlements.entitlements[featureKey];
    const definitions = getEntitlementDefinitions(lang);
    const definition = definitions[featureKey];
    
    if (!entitlementConfig || !definition) {
      return {
        allowed: false,
        reason: lang === 'en' ? 'This feature is not included in your plan' : '该功能不在您的套餐范围内',
        currentUsage: 0,
        limit: 0,
        remaining: 0,
        featureName: definition?.name || featureKey,
      };
    }
    
    // 布尔型权益（如 template_access）
    if (definition.unit === 'boolean') {
      const allowed = entitlementConfig.limit > 0;
      return {
        allowed,
        reason: allowed ? undefined : (lang === 'en' ? 'Upgrade your plan to access this feature' : '需要升级套餐以使用此功能'),
        currentUsage: allowed ? 1 : 0,
        limit: 1,
        remaining: allowed ? 1 : 0,
        featureName: definition.name,
        unlimited: false,
      };
    }
    
    // 无限使用
    if (entitlementConfig.limit === -1) {
      return {
        allowed: true,
        currentUsage: 0,
        limit: -1,
        remaining: -1,
        featureName: definition.name,
        unlimited: true,
      };
    }
    
    // 获取当前使用量
    const currentUsage = await this.getCurrentUsage(userId, featureKey, entitlementConfig.period);
    const remaining = entitlementConfig.limit - currentUsage;
    
    return {
      allowed: remaining > 0,
      reason: remaining <= 0 
        ? (lang === 'en' 
            ? `Your monthly ${definition.name} quota has been used up` 
            : `本月${definition.name}次数已用完`)
        : undefined,
      currentUsage,
      limit: entitlementConfig.limit,
      remaining: Math.max(0, remaining),
      featureName: definition.name,
      unlimited: false,
    };
  }

  /**
   * 批量检查多个功能权限
   */
  async checkMultipleEntitlements(userId, featureKeys, lang = 'zh') {
    const results = {};
    for (const key of featureKeys) {
      results[key] = await this.checkEntitlement(userId, key, lang);
    }
    return results;
  }

  /**
   * 记录使用
   */
  async recordUsage(userId, featureKey, quantity = 1, metadata = {}, lang = 'zh') {
    const definitions = getEntitlementDefinitions(lang);
    const definition = definitions[featureKey];
    if (!definition) {
      throw new Error(`Unknown feature: ${featureKey}`);
    }
    
    // 先检查是否可以使用
    const check = await this.checkEntitlement(userId, featureKey, lang);
    if (!check.allowed) {
      throw new Error(check.reason || '无权使用该功能');
    }
    
    // 记录使用
    const now = new Date();
    const usagePeriod = definition.resetPeriod === 'monthly' 
      ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      : 'total';
    
    await query(
      `INSERT INTO usage_records 
       (user_id, feature_key, usage_type, quantity, metadata, usage_period)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, featureKey, 'usage', quantity, JSON.stringify(metadata), usagePeriod]
    );
    
    // 更新用户权益表的当前使用量缓存
    await this.updateCurrentUsage(userId, featureKey);
    
    return {
      success: true,
      featureKey,
      quantity,
      remaining: check.unlimited ? -1 : check.remaining - quantity,
    };
  }

  /**
   * 升级用户权益
   * @param {string} userId - 用户ID
   * @param {string} planType - 套餐类型
   * @param {string} expiresAt - 过期时间
   * @param {string} lang - 语言
   */
  async upgradeUserPlan(userId, planType, expiresAt = null, lang = 'zh') {
    const planEntitlements = getPlanEntitlements(lang);
    const entitlements = planEntitlements[planType];
    
    if (!entitlements) {
      throw new Error(`Unknown plan type: ${planType}`);
    }
    
    // 检查是否已存在记录
    const existing = await query(
      'SELECT id FROM user_entitlements WHERE user_id = $1',
      [userId]
    );
    
    if (existing.rows.length > 0) {
      // 更新现有记录
      await query(
        `UPDATE user_entitlements 
         SET plan_type = $1,
             plan_expires_at = $2,
             entitlements = $3,
             usage_current = '{}',
             language = $4,
             updated_at = NOW()
         WHERE user_id = $5`,
        [planType, expiresAt, JSON.stringify(entitlements), lang, userId]
      );
    } else {
      // 创建新记录
      await query(
        `INSERT INTO user_entitlements 
         (user_id, plan_type, plan_expires_at, entitlements, usage_quota, usage_current, language)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, planType, expiresAt, JSON.stringify(entitlements), JSON.stringify({}), JSON.stringify({}), lang]
      );
    }
    
    return this.getUserEntitlements(userId, lang);
  }

  /**
   * 降级到免费版
   */
  async downgradeToFree(userId, lang = 'zh') {
    return this.upgradeUserPlan(userId, 'free', null, lang);
  }

  /**
   * 获取当前使用量
   */
  async getCurrentUsage(userId, featureKey, period) {
    const now = new Date();
    
    if (period === 'monthly') {
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const result = await query(
        `SELECT COALESCE(SUM(quantity), 0) as total
         FROM usage_records
         WHERE user_id = $1 
         AND feature_key = $2
         AND usage_period = $3`,
        [userId, featureKey, currentMonth]
      );
      return parseInt(result.rows[0].total);
    } else {
      // 总计
      const result = await query(
        `SELECT COALESCE(SUM(quantity), 0) as total
         FROM usage_records
         WHERE user_id = $1 
         AND feature_key = $2`,
        [userId, featureKey]
      );
      return parseInt(result.rows[0].total);
    }
  }

  /**
   * 更新当前使用量缓存
   */
  async updateCurrentUsage(userId, featureKey) {
    // 获取本月使用量
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const result = await query(
      `SELECT COALESCE(SUM(quantity), 0) as total
       FROM usage_records
       WHERE user_id = $1 
       AND feature_key = $2
       AND usage_period = $3`,
      [userId, featureKey, currentMonth]
    );
    
    const currentUsage = parseInt(result.rows[0].total);
    
    // 更新缓存
    await query(
      `UPDATE user_entitlements
       SET usage_current = jsonb_set(
         COALESCE(usage_current, '{}'),
         array[$1],
         to_jsonb($2::int)
       ),
       updated_at = NOW()
       WHERE user_id = $3`,
      [featureKey, currentUsage, userId]
    );
  }

  /**
   * 格式化权益数据
   * @param {Object} record - 数据库记录
   * @param {string} lang - 语言
   */
  formatEntitlements(record, lang = 'zh') {
    const definitions = getEntitlementDefinitions(lang);
    
    return {
      userId: record.user_id,
      planType: record.plan_type,
      planExpiresAt: record.plan_expires_at,
      language: record.language || lang,
      entitlements: record.entitlements,
      usageCurrent: record.usage_current || {},
      definitions,
    };
  }

  /**
   * 切换用户语言设置
   * @param {string} userId - 用户ID
   * @param {string} lang - 新语言
   */
  async switchLanguage(userId, lang) {
    // 获取当前权益
    const currentEntitlements = await this.getUserEntitlements(userId);
    const planType = currentEntitlements.planType;
    
    // 获取新语言的权益配置
    const planEntitlements = getPlanEntitlements(lang);
    const newEntitlements = planEntitlements[planType];
    
    // 更新数据库
    await query(
      `UPDATE user_entitlements
       SET entitlements = $1,
           language = $2,
           updated_at = NOW()
       WHERE user_id = $3`,
      [JSON.stringify(newEntitlements), lang, userId]
    );
    
    return this.getUserEntitlements(userId, lang);
  }
}

export const entitlementService = new EntitlementService();
