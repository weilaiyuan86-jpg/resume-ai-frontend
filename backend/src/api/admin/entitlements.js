/**
 * 会员权益管理后台 API
 * Admin Entitlements Management API
 * 支持中英文两套独立配置的动态管理
 */

import express from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/index.js';
import {
  getFullEntitlementConfig,
  getEntitlementDefinitions,
  getPlanEntitlements,
  PLAN_LABELS,
  PLAN_PRICING,
  ENTITLEMENT_DEFINITIONS_ZH,
  ENTITLEMENT_DEFINITIONS_EN,
  PLAN_ENTITLEMENTS_ZH,
  PLAN_ENTITLEMENTS_EN,
} from '../../constants/entitlements.js';
import { entitlementService } from '../../services/entitlementService.js';

const router = express.Router();

// 所有路由需要管理员权限
router.use(requireAuth);

// 管理员权限检查中间件
const requireAdmin = async (req, res, next) => {
  const userRole = req.user?.role;
  if (!userRole || !['super_admin', 'admin'].includes(userRole)) {
    return res.status(403).json({
      success: false,
      message: '需要管理员权限',
    });
  }
  next();
};

// 超级管理员权限检查中间件
const requireSuperAdmin = async (req, res, next) => {
  const userRole = req.user?.role;
  if (userRole !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: '需要超级管理员权限',
    });
  }
  next();
};

router.use(requireAdmin);

/**
 * 获取数据库中的权益定义（带fallback到代码默认配置）
 */
async function getDbEntitlementDefinitions(lang = 'zh') {
  const tableName = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
  const defaultDefs = lang === 'en' ? ENTITLEMENT_DEFINITIONS_EN : ENTITLEMENT_DEFINITIONS_ZH;
  
  try {
    const result = await query(
      `SELECT key, name, description, unit, reset_period as "resetPeriod", 
              category, is_external as "external", coming_soon as "comingSoon"
       FROM ${tableName}
       ORDER BY category, key`
    );
    
    if (result.rows.length > 0) {
      const dbDefs = {};
      for (const row of result.rows) {
        dbDefs[row.key] = {
          key: row.key,
          name: row.name,
          description: row.description,
          unit: row.unit,
          resetPeriod: row.resetPeriod,
          category: row.category,
          external: row.external,
          comingSoon: row.comingSoon,
        };
      }
      return dbDefs;
    }
  } catch (error) {
    console.log(`数据库表 ${tableName} 不存在或查询失败，使用默认配置`);
  }
  
  return defaultDefs;
}

/**
 * 获取数据库中的套餐配置（带fallback到代码默认配置）
 */
async function getDbPlanEntitlements(lang = 'zh') {
  const tableName = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';
  const defaultPlans = lang === 'en' ? PLAN_ENTITLEMENTS_EN : PLAN_ENTITLEMENTS_ZH;
  
  try {
    const result = await query(
      `SELECT plan_type, entitlement_key, limit_value, period, note
       FROM ${tableName}`
    );
    
    if (result.rows.length > 0) {
      const plans = { free: {}, pro: {}, career: {} };
      for (const row of result.rows) {
        if (plans[row.plan_type]) {
          plans[row.plan_type][row.entitlement_key] = {
            limit: row.limit_value,
            period: row.period,
            note: row.note,
          };
        }
      }
      return plans;
    }
  } catch (error) {
    console.log(`数据库表 ${tableName} 不存在或查询失败，使用默认配置`);
  }
  
  return defaultPlans;
}

/**
 * GET /api/admin/entitlements/config
 * 获取完整的权益配置（优先从数据库读取）
 * Query: ?lang=zh|en 可选，不传返回两套
 */
router.get('/config', async (req, res) => {
  try {
    const { lang } = req.query;

    if (lang === 'zh' || lang === 'en') {
      const definitions = Object.values(await getDbEntitlementDefinitions(lang));
      const plansConfig = await getDbPlanEntitlements(lang);
      
      const plans = [
        { planType: 'free', entitlements: plansConfig.free },
        { planType: 'pro', entitlements: plansConfig.pro },
        { planType: 'career', entitlements: plansConfig.career },
      ];

      return res.json({
        success: true,
        data: { lang, definitions, plans, labels: PLAN_LABELS[lang] },
      });
    }

    const [zhDefs, zhPlans, enDefs, enPlans] = await Promise.all([
      getDbEntitlementDefinitions('zh'),
      getDbPlanEntitlements('zh'),
      getDbEntitlementDefinitions('en'),
      getDbPlanEntitlements('en'),
    ]);

    res.json({
      success: true,
      data: {
        zh: {
          definitions: Object.values(zhDefs),
          plans: [
            { planType: 'free', entitlements: zhPlans.free },
            { planType: 'pro', entitlements: zhPlans.pro },
            { planType: 'career', entitlements: zhPlans.career },
          ],
          labels: PLAN_LABELS.zh,
        },
        en: {
          definitions: Object.values(enDefs),
          plans: [
            { planType: 'free', entitlements: enPlans.free },
            { planType: 'pro', entitlements: enPlans.pro },
            { planType: 'career', entitlements: enPlans.career },
          ],
          labels: PLAN_LABELS.en,
        },
      },
    });
  } catch (error) {
    console.error('Get entitlements config error:', error);
    const fullConfig = getFullEntitlementConfig();
    res.json({
      success: true,
      data: {
        zh: { definitions: Object.values(fullConfig.zh.definitions), plans: Object.values(fullConfig.zh.plans), labels: PLAN_LABELS.zh },
        en: { definitions: Object.values(fullConfig.en.definitions), plans: Object.values(fullConfig.en.plans), labels: PLAN_LABELS.en },
      },
    });
  }
});

/**
 * ==================== 定价管理 API ====================
 * 使用现有的 pricing_plans 表结构
 */

/**
 * GET /api/admin/entitlements/pricing
 * 获取定价方案（使用现有 pricing_plans 表）
 * Query: ?lang=zh|en
 */
router.get('/pricing', async (req, res) => {
  try {
    const { lang } = req.query;

    let sql = `
      SELECT 
        id,
        code,
        name,
        subtitle,
        description,
        price,
        monthly_price,
        yearly_price,
        yearly_discount,
        currency,
        billing_cycle,
        plan_type,
        features,
        feature_tags,
        stripe_price_id,
        is_active,
        is_popular,
        sort_order,
        created_at,
        updated_at
      FROM pricing_plans
      WHERE deleted_at IS NULL
      AND plan_type != 'free'
    `;
    
    const params = [];
    if (lang) {
      sql += ' AND (lang = $1 OR locale LIKE $2)';
      params.push(lang, `${lang}%`);
    }
    
    sql += ' ORDER BY sort_order ASC, price ASC';

    const result = await query(sql, params);

    // 格式化数据
    const formatted = result.rows.map(row => ({
      id: row.id,
      code: row.code,
      name: row.name,
      subtitle: row.subtitle || '',
      description: row.description || '',
      price: parseFloat(row.price),
      monthly_price: row.monthly_price,
      monthly_price_decimal: row.monthly_price ? row.monthly_price / 100 : parseFloat(row.price),
      yearly_price: row.yearly_price,
      yearly_price_decimal: row.yearly_price ? row.yearly_price / 100 : null,
      yearly_discount: row.yearly_discount || 0,
      currency: row.currency,
      billing_cycle: row.billing_cycle,
      plan_type: row.plan_type,
      features: row.features || [],
      feature_tags: row.feature_tags || [],
      stripe_price_id: row.stripe_price_id,
      is_active: row.is_active,
      is_popular: row.is_popular,
      sort_order: row.sort_order,
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('Get pricing error:', error);
    res.status(500).json({ success: false, message: error.message || '获取定价方案失败' });
  }
});

/**
 * POST /api/admin/entitlements/pricing
 * 保存定价方案（使用现有 pricing_plans 表）
 */
router.post('/pricing', async (req, res) => {
  try {
    const {
      id,
      code,
      name,
      subtitle = '',
      description = '',
      price,
      monthly_price,
      yearly_price,
      yearly_discount = 0,
      currency,
      billing_cycle = 'monthly',
      region = 'CN',
      locale = 'zh-CN',
      lang = 'zh',
      plan_type = 'pro',
      features = [],
      feature_tags = [],
      stripe_price_id = null,
      is_active = true,
      is_popular = false,
      sort_order = 0,
    } = req.body;

    if (!code || !name) {
      return res.status(400).json({ success: false, message: 'code 和 name 是必填项' });
    }

    // 计算 price 字段（用于兼容现有系统）
    const computedPrice = price || (monthly_price ? monthly_price / 100 : 0);

    const result = await query(
      `INSERT INTO pricing_plans 
       (code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
        currency, billing_cycle, region, locale, lang, plan_type, features, feature_tags,
        stripe_price_id, is_active, is_popular, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
       ON CONFLICT (code) DO UPDATE
       SET name = $2, subtitle = $3, description = $4, price = $5, monthly_price = $6, yearly_price = $7, yearly_discount = $8,
           currency = $9, billing_cycle = $10, region = $11, locale = $12, lang = $13, plan_type = $14,
           features = $15, feature_tags = $16, stripe_price_id = $17, is_active = $18, is_popular = $19, sort_order = $20,
           updated_at = NOW()
       RETURNING *`,
      [
        code, name, subtitle, description, computedPrice, monthly_price, yearly_price, yearly_discount,
        currency, billing_cycle, region, locale, lang, plan_type,
        JSON.stringify(features), JSON.stringify(feature_tags),
        stripe_price_id, is_active, is_popular, sort_order,
      ]
    );

    res.json({ success: true, message: '定价方案已保存', data: result.rows[0] });
  } catch (error) {
    console.error('Save pricing error:', error);
    res.status(500).json({ success: false, message: error.message || '保存定价方案失败' });
  }
});

/**
 * DELETE /api/admin/entitlements/pricing/:id
 * 删除定价方案（软删除）
 */
router.delete('/pricing/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await query(
      'UPDATE pricing_plans SET deleted_at = NOW(), is_active = false WHERE id = $1',
      [id]
    );

    res.json({ success: true, message: '定价方案已删除' });
  } catch (error) {
    console.error('Delete pricing error:', error);
    res.status(500).json({ success: false, message: error.message || '删除定价方案失败' });
  }
});

/**
 * POST /api/admin/entitlements/pricing/sync-defaults
 * 同步默认定价方案到数据库
 * Body: { lang: 'zh'|'en' }
 */
router.post('/pricing/sync-defaults', async (req, res) => {
  try {
    const { lang } = req.body;

    if (!lang || !['zh', 'en'].includes(lang)) {
      return res.status(400).json({ success: false, message: '请指定语言 (zh 或 en)' });
    }

    const defaultPricing = {
      zh: [
        {
          code: 'pro_monthly_cn',
          name: '专业版',
          subtitle: '适合积极求职的专业人士',
          description: '无限次 ATS 简历检测、AI 润色，每月10次简历生成',
          monthly_price: 2900,
          yearly_price: 19900,
          yearly_discount: 43,
          currency: 'CNY',
          billing_cycle: 'monthly',
          region: 'CN',
          locale: 'zh-CN',
          lang: 'zh',
          plan_type: 'pro',
          features: [
            '无限次 ATS 简历检测',
            '无限次 AI 智能润色',
            '每月10次 AI 简历生成',
            '20份简历存储',
            '全部30+专业模板',
            '每月10次AI模拟面试',
            '求职信生成',
            '薪资洞察数据',
          ],
          feature_tags: ['推荐', '性价比最高'],
          is_popular: true,
          sort_order: 2,
        },
        {
          code: 'career_monthly_cn',
          name: '求职加速版',
          subtitle: 'VIP服务，助你快速斩获Offer',
          description: '全部功能无限使用，包含人工职业咨询服务',
          monthly_price: 9900,
          yearly_price: 69900,
          yearly_discount: 41,
          currency: 'CNY',
          billing_cycle: 'monthly',
          region: 'CN',
          locale: 'zh-CN',
          lang: 'zh',
          plan_type: 'career',
          features: [
            '全部专业版功能无限使用',
            '无限次AI模拟面试+分析',
            '1对1职业咨询（每月1次）',
            '人工简历精修（每月1次）',
            '真人模拟面试（每季1次）',
            '优先内推机会',
            '专属求职教练',
            '微信1对1客服支持',
          ],
          feature_tags: ['VIP', '人工服务'],
          is_popular: false,
          sort_order: 3,
        },
      ],
      en: [
        {
          code: 'pro_monthly_en',
          name: 'Pro',
          subtitle: 'For active job seekers',
          description: 'Unlimited ATS checks and AI polish, 20 resume generations per month',
          monthly_price: 990,
          yearly_price: 7900,
          yearly_discount: 33,
          currency: 'USD',
          billing_cycle: 'monthly',
          region: 'US',
          locale: 'en-US',
          lang: 'en',
          plan_type: 'pro',
          features: [
            'Unlimited ATS resume checks',
            'Unlimited AI polish',
            '20 AI resume generations per month',
            'Unlimited resume storage',
            'All 50+ premium templates',
            '20 AI mock interviews per month',
            'Cover letter generator',
            'Salary insights & analytics',
            'LinkedIn optimization',
          ],
          feature_tags: ['Recommended', 'Best Value'],
          is_popular: true,
          sort_order: 2,
        },
        {
          code: 'career_monthly_en',
          name: 'Career Accelerator',
          subtitle: 'VIP service to land your dream job faster',
          description: 'All features unlimited with human career consulting services',
          monthly_price: 2900,
          yearly_price: 24900,
          yearly_discount: 28,
          currency: 'USD',
          billing_cycle: 'monthly',
          region: 'US',
          locale: 'en-US',
          lang: 'en',
          plan_type: 'career',
          features: [
            'All Pro features unlimited',
            'Unlimited AI interviews + analysis',
            '1-on-1 career consulting (2x/month)',
            'Expert resume review (2x/month)',
            'Live mock interview (1x/month)',
            'Priority referral access',
            'Dedicated career coach',
            'Priority Slack/Discord support',
          ],
          feature_tags: ['VIP', 'Human Services'],
          is_popular: false,
          sort_order: 3,
        },
      ],
    };

    const plans = defaultPricing[lang];
    let inserted = 0;
    let updated = 0;

    for (const plan of plans) {
      const computedPrice = plan.monthly_price / 100;
      
      const result = await query(
        `INSERT INTO pricing_plans 
         (code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
          currency, billing_cycle, region, locale, lang, plan_type, features, feature_tags,
          is_active, is_popular, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, true, $17, $18)
         ON CONFLICT (code) DO UPDATE
         SET name = $2, subtitle = $3, description = $4, price = $5, monthly_price = $6, yearly_price = $7, yearly_discount = $8,
             currency = $9, billing_cycle = $10, region = $11, locale = $12, lang = $13, plan_type = $14,
             features = $15, feature_tags = $16, is_popular = $17, sort_order = $18, updated_at = NOW()
         RETURNING *`,
        [
          plan.code, plan.name, plan.subtitle, plan.description, computedPrice,
          plan.monthly_price, plan.yearly_price, plan.yearly_discount,
          plan.currency, plan.billing_cycle, plan.region, plan.locale, plan.lang, plan.plan_type,
          JSON.stringify(plan.features), JSON.stringify(plan.feature_tags),
          plan.is_popular, plan.sort_order,
        ]
      );
      
      if (result.rows[0].created_at === result.rows[0].updated_at) {
        inserted++;
      } else {
        updated++;
      }
    }

    res.json({ success: true, message: `同步完成：新增 ${inserted} 个，更新 ${updated} 个定价方案`, data: { inserted, updated } });
  } catch (error) {
    console.error('Sync pricing defaults error:', error);
    res.status(500).json({ success: false, message: error.message || '同步默认定价失败' });
  }
});

/**
 * ==================== 权益定义管理 API ====================
 */

router.post('/definitions', async (req, res) => {
  try {
    const { lang, definition } = req.body;
    if (!lang || !['zh', 'en'].includes(lang)) {
      return res.status(400).json({ success: false, message: '请指定语言 (zh 或 en)' });
    }

    const { key, name, description, unit, resetPeriod = 'monthly', category = 'resume', external = false, comingSoon = false } = definition;
    if (!key || !name) {
      return res.status(400).json({ success: false, message: 'Key 和名称是必填项' });
    }

    const tableName = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
    
    try {
      const existing = await query(`SELECT id FROM ${tableName} WHERE key = $1`, [key]);
      let result;
      if (existing.rows.length > 0) {
        result = await query(
          `UPDATE ${tableName} SET name = $1, description = $2, unit = $3, reset_period = $4, category = $5, is_external = $6, coming_soon = $7, updated_at = NOW() WHERE key = $8 RETURNING *`,
          [name, description, unit, resetPeriod, category, external, comingSoon, key]
        );
      } else {
        result = await query(
          `INSERT INTO ${tableName} (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
          [key, name, description, unit, resetPeriod, category, external, comingSoon]
        );
      }
      return res.json({ success: true, message: existing.rows.length > 0 ? '权益定义已更新' : '权益定义已创建', data: result.rows[0] });
    } catch (dbError) {
      return res.status(500).json({ success: false, message: '数据库操作失败', error: dbError.message });
    }
  } catch (error) {
    console.error('Save definition error:', error);
    res.status(500).json({ success: false, message: error.message || '保存权益定义失败' });
  }
});

router.delete('/definitions/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const { lang = 'zh' } = req.query;
    const tableName = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
    const planTableName = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';

    await query(`DELETE FROM ${tableName} WHERE key = $1`, [key]);
    await query(`DELETE FROM ${planTableName} WHERE entitlement_key = $1`, [key]);

    res.json({ success: true, message: '权益定义已删除' });
  } catch (error) {
    console.error('Delete definition error:', error);
    res.status(500).json({ success: false, message: error.message || '删除权益定义失败' });
  }
});

router.post('/plans/bulk-update', async (req, res) => {
  try {
    const { lang, planType, entitlements } = req.body;
    if (!lang || !['zh', 'en'].includes(lang)) {
      return res.status(400).json({ success: false, message: '请指定语言 (zh 或 en)' });
    }
    if (!planType || !['free', 'pro', 'career'].includes(planType)) {
      return res.status(400).json({ success: false, message: '无效的套餐类型' });
    }

    const tableName = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';
    let updated = 0;

    for (const [key, config] of Object.entries(entitlements)) {
      const { limit, period = 'monthly', note } = config;
      await query(
        `INSERT INTO ${tableName} (plan_type, entitlement_key, limit_value, period, note) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET limit_value = $3, period = $4, note = $5, updated_at = NOW()`,
        [planType, key, limit, period, note || null]
      );
      updated++;
    }

    res.json({ success: true, message: `批量更新成功，共更新 ${updated} 个权益配置`, data: { updated } });
  } catch (error) {
    console.error('Bulk update plan entitlements error:', error);
    res.status(500).json({ success: false, message: error.message || '批量更新套餐权益配置失败' });
  }
});

router.post('/reset-to-default', async (req, res) => {
  try {
    const { lang, confirm } = req.body;
    if (!confirm) {
      return res.status(400).json({ success: false, message: '请设置 confirm: true 确认重置' });
    }
    if (!lang || !['zh', 'en'].includes(lang)) {
      return res.status(400).json({ success: false, message: '请指定语言 (zh 或 en)' });
    }

    const definitions = Object.values(getEntitlementDefinitions(lang));
    const plans = getPlanEntitlements(lang);
    
    const defTableName = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
    const planTableName = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';

    await query(`DELETE FROM ${defTableName}`);
    await query(`DELETE FROM ${planTableName}`);

    let defCount = 0;
    for (const def of definitions) {
      await query(
        `INSERT INTO ${defTableName} (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [def.key, def.name, def.description, def.unit, def.resetPeriod, def.category || 'resume', def.external || false, def.comingSoon || false]
      );
      defCount++;
    }

    let planCount = 0;
    for (const [planType, entitlements] of Object.entries(plans)) {
      for (const [key, config] of Object.entries(entitlements)) {
        await query(
          `INSERT INTO ${planTableName} (plan_type, entitlement_key, limit_value, period, note) VALUES ($1, $2, $3, $4, $5)`,
          [planType, key, config.limit, config.period, config.note || null]
        );
        planCount++;
      }
    }

    res.json({ success: true, message: `重置成功：${lang} 语言配置已恢复为预设值`, data: { definitionsInserted: defCount, planConfigsInserted: planCount } });
  } catch (error) {
    console.error('Reset to default error:', error);
    res.status(500).json({ success: false, message: error.message || '重置失败' });
  }
});

router.post('/sync', async (req, res) => {
  try {
    const { lang } = req.body;
    if (!lang || !['zh', 'en'].includes(lang)) {
      return res.status(400).json({ success: false, message: '请指定语言 (zh 或 en)' });
    }

    const definitions = Object.values(getEntitlementDefinitions(lang));
    const plans = getPlanEntitlements(lang);
    
    const defTableName = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
    const planTableName = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';
    
    let defInserted = 0, defUpdated = 0, planInserted = 0, planUpdated = 0;

    for (const def of definitions) {
      try {
        const existing = await query(`SELECT id FROM ${defTableName} WHERE key = $1`, [def.key]);
        if (existing.rows.length > 0) {
          await query(
            `UPDATE ${defTableName} SET name = $1, description = $2, unit = $3, reset_period = $4, category = $5, is_external = $6, coming_soon = $7 WHERE key = $8`,
            [def.name, def.description, def.unit, def.resetPeriod, def.category || 'resume', def.external || false, def.comingSoon || false, def.key]
          );
          defUpdated++;
        } else {
          await query(
            `INSERT INTO ${defTableName} (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [def.key, def.name, def.description, def.unit, def.resetPeriod, def.category || 'resume', def.external || false, def.comingSoon || false]
          );
          defInserted++;
        }
      } catch (error) {
        console.error(`同步权益 ${def.key} 失败:`, error);
      }
    }

    for (const [planType, entitlements] of Object.entries(plans)) {
      for (const [key, config] of Object.entries(entitlements)) {
        try {
          const existing = await query(`SELECT id FROM ${planTableName} WHERE plan_type = $1 AND entitlement_key = $2`, [planType, key]);
          if (existing.rows.length > 0) {
            await query(
              `UPDATE ${planTableName} SET limit_value = $1, period = $2, note = $3, updated_at = NOW() WHERE plan_type = $4 AND entitlement_key = $5`,
              [config.limit, config.period, config.note || null, planType, key]
            );
            planUpdated++;
          } else {
            await query(
              `INSERT INTO ${planTableName} (plan_type, entitlement_key, limit_value, period, note) VALUES ($1, $2, $3, $4, $5)`,
              [planType, key, config.limit, config.period, config.note || null]
            );
            planInserted++;
          }
        } catch (error) {
          console.error(`同步套餐配置 ${planType}.${key} 失败:`, error);
        }
      }
    }

    res.json({ success: true, message: `同步完成：新增权益定义 ${defInserted} 个，更新 ${defUpdated} 个；新增套餐配置 ${planInserted} 个，更新 ${planUpdated} 个`, data: { definitions: { inserted: defInserted, updated: defUpdated }, planConfigs: { inserted: planInserted, updated: planUpdated } } });
  } catch (error) {
    console.error('Sync entitlements error:', error);
    res.status(500).json({ success: false, message: error.message || '同步失败' });
  }
});

/**
 * 一键同步所有预设数据（定价+权益定义+套餐配置）
 * POST /api/admin/entitlements/seed-all
 */
router.post('/seed-all', async (req, res) => {
  try {
    const results = {
      zh: { pricing: 0, definitions: 0, plans: 0 },
      en: { pricing: 0, definitions: 0, plans: 0 },
    };

    // 同步中文数据
    for (const lang of ['zh', 'en']) {
      // 1. 同步定价方案
      const pricingData = lang === 'zh' ? [
        {
          code: 'pro_monthly_cn', name: '专业版', subtitle: '适合积极求职的专业人士',
          description: '无限次 ATS 简历检测、AI 润色，每月10次简历生成',
          monthly_price: 2900, yearly_price: 19900, yearly_discount: 43,
          currency: 'CNY', billing_cycle: 'monthly', region: 'CN', locale: 'zh-CN',
          lang: 'zh', plan_type: 'pro',
          features: ['无限次 ATS 简历检测', '无限次 AI 智能润色', '每月10次 AI 简历生成', '20份简历存储', '全部30+专业模板', '每月10次AI模拟面试', '求职信生成', '薪资洞察数据'],
          feature_tags: ['推荐', '性价比最高'], is_popular: true, sort_order: 2,
        },
        {
          code: 'career_monthly_cn', name: '求职加速版', subtitle: 'VIP服务，助你快速斩获Offer',
          description: '全部功能无限使用，包含人工职业咨询服务',
          monthly_price: 9900, yearly_price: 69900, yearly_discount: 41,
          currency: 'CNY', billing_cycle: 'monthly', region: 'CN', locale: 'zh-CN',
          lang: 'zh', plan_type: 'career',
          features: ['全部专业版功能无限使用', '无限次AI模拟面试+分析', '1对1职业咨询（每月1次）', '人工简历精修（每月1次）', '真人模拟面试（每季1次）', '优先内推机会', '专属求职教练', '微信1对1客服支持'],
          feature_tags: ['VIP', '人工服务'], is_popular: false, sort_order: 3,
        },
      ] : [
        {
          code: 'pro_monthly_en', name: 'Pro', subtitle: 'For active job seekers',
          description: 'Unlimited ATS checks and AI polish, 20 resume generations per month',
          monthly_price: 990, yearly_price: 7900, yearly_discount: 33,
          currency: 'USD', billing_cycle: 'monthly', region: 'US', locale: 'en-US',
          lang: 'en', plan_type: 'pro',
          features: ['Unlimited ATS resume checks', 'Unlimited AI polish', '20 AI resume generations per month', 'Unlimited resume storage', 'All 50+ premium templates', '20 AI mock interviews per month', 'Cover letter generator', 'Salary insights & analytics', 'LinkedIn optimization'],
          feature_tags: ['Recommended', 'Best Value'], is_popular: true, sort_order: 2,
        },
        {
          code: 'career_monthly_en', name: 'Career', subtitle: 'VIP services to accelerate your job search',
          description: 'Unlimited everything plus human career coaching',
          monthly_price: 2900, yearly_price: 24900, yearly_discount: 28,
          currency: 'USD', billing_cycle: 'monthly', region: 'US', locale: 'en-US',
          lang: 'en', plan_type: 'career',
          features: ['All Pro features unlimited', 'Unlimited AI mock interviews', '1-on-1 career coaching (monthly)', 'Expert resume review (monthly)', 'Live mock interview (quarterly)', 'Priority referral access', 'Dedicated career coach', 'Priority support'],
          feature_tags: ['VIP', 'Human Service'], is_popular: false, sort_order: 3,
        },
      ];

      for (const plan of pricingData) {
        const existing = await query('SELECT id FROM pricing_plans WHERE code = $1', [plan.code]);
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO pricing_plans (code, name, subtitle, description, monthly_price, yearly_price, yearly_discount, currency, billing_cycle, region, locale, lang, plan_type, features, feature_tags, is_popular, sort_order, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, true)`,
            [plan.code, plan.name, plan.subtitle, plan.description, plan.monthly_price, plan.yearly_price, plan.yearly_discount, plan.currency, plan.billing_cycle, plan.region, plan.locale, plan.lang, plan.plan_type, plan.features, plan.feature_tags, plan.is_popular, plan.sort_order]
          );
          results[lang].pricing++;
        }
      }

      // 2. 同步权益定义
      const definitions = lang === 'zh' ? [
        { key: 'ats_check', name: 'ATS简历检测', description: '检测简历在ATS系统中的兼容性', unit: '次', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_polish', name: 'AI智能润色', description: 'AI优化简历内容表述', unit: '次', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_generate', name: 'AI简历生成', description: '根据JD生成完整简历', unit: '次', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'resume_storage', name: '简历存储数量', description: '可保存的简历版本数', unit: '份', resetPeriod: 'never', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_interview', name: 'AI模拟面试', description: 'AI模拟面试练习', unit: '次', resetPeriod: 'monthly', category: 'interview', external: false, comingSoon: false },
        { key: 'cover_letter', name: '求职信生成', description: '根据简历生成求职信', unit: '次', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'salary_insights', name: '薪资洞察', description: '查看职位薪资数据', unit: '次', resetPeriod: 'monthly', category: 'tools', external: false, comingSoon: false },
        { key: 'linkedin_optimizer', name: 'LinkedIn优化', description: '优化LinkedIn个人资料', unit: '次', resetPeriod: 'monthly', category: 'tools', external: false, comingSoon: false },
        { key: 'career_coaching', name: '职业咨询', description: '1对1职业咨询服务', unit: '次', resetPeriod: 'monthly', category: 'service', external: true, comingSoon: false },
        { key: 'resume_review', name: '简历精修', description: '专家人工简历修改', unit: '次', resetPeriod: 'monthly', category: 'service', external: true, comingSoon: false },
        { key: 'mock_interview_live', name: '真人模拟面试', description: '与真人进行模拟面试', unit: '次', resetPeriod: 'quarterly', category: 'service', external: true, comingSoon: false },
      ] : [
        { key: 'ats_check', name: 'ATS Resume Check', description: 'Check resume ATS compatibility', unit: 'times', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_polish', name: 'AI Polish', description: 'AI-powered resume content optimization', unit: 'times', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_generate', name: 'AI Resume Generate', description: 'Generate complete resume from JD', unit: 'times', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'resume_storage', name: 'Resume Storage', description: 'Number of resume versions you can save', unit: 'resumes', resetPeriod: 'never', category: 'resume', external: false, comingSoon: false },
        { key: 'ai_interview', name: 'AI Mock Interview', description: 'AI-powered interview practice', unit: 'times', resetPeriod: 'monthly', category: 'interview', external: false, comingSoon: false },
        { key: 'cover_letter', name: 'Cover Letter', description: 'Generate cover letter from resume', unit: 'times', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false },
        { key: 'salary_insights', name: 'Salary Insights', description: 'View job salary data', unit: 'times', resetPeriod: 'monthly', category: 'tools', external: false, comingSoon: false },
        { key: 'linkedin_optimizer', name: 'LinkedIn Optimizer', description: 'Optimize LinkedIn profile', unit: 'times', resetPeriod: 'monthly', category: 'tools', external: false, comingSoon: false },
        { key: 'career_coaching', name: 'Career Coaching', description: '1-on-1 career coaching session', unit: 'times', resetPeriod: 'monthly', category: 'service', external: true, comingSoon: false },
        { key: 'resume_review', name: 'Resume Review', description: 'Expert resume review and editing', unit: 'times', resetPeriod: 'monthly', category: 'service', external: true, comingSoon: false },
        { key: 'mock_interview_live', name: 'Live Mock Interview', description: 'Practice interview with real person', unit: 'times', resetPeriod: 'quarterly', category: 'service', external: true, comingSoon: false },
      ];

      const defTable = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
      for (const def of definitions) {
        const existing = await query(`SELECT key FROM ${defTable} WHERE key = $1`, [def.key]);
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO ${defTable} (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [def.key, def.name, def.description, def.unit, def.resetPeriod, def.category, def.external, def.comingSoon]
          );
          results[lang].definitions++;
        }
      }

      // 3. 同步套餐权益配置
      const planConfigs = lang === 'zh' ? {
        free: { ats_check: { limit: 10, period: 'monthly' }, ai_polish: { limit: 5, period: 'monthly' }, ai_generate: { limit: 3, period: 'monthly' }, resume_storage: { limit: 5, period: 'never' }, ai_interview: { limit: 2, period: 'monthly' }, cover_letter: { limit: 0, period: 'monthly' }, salary_insights: { limit: 3, period: 'monthly' }, linkedin_optimizer: { limit: 1, period: 'monthly' } },
        pro: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: 20, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: 20, period: 'monthly' }, cover_letter: { limit: 10, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: 5, period: 'monthly' } },
        career: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: -1, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: -1, period: 'monthly' }, cover_letter: { limit: -1, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: -1, period: 'monthly' }, career_coaching: { limit: 1, period: 'monthly' }, resume_review: { limit: 1, period: 'monthly' }, mock_interview_live: { limit: 1, period: 'quarterly' } },
      } : {
        free: { ats_check: { limit: 10, period: 'monthly' }, ai_polish: { limit: 5, period: 'monthly' }, ai_generate: { limit: 3, period: 'monthly' }, resume_storage: { limit: 5, period: 'never' }, ai_interview: { limit: 2, period: 'monthly' }, cover_letter: { limit: 0, period: 'monthly' }, salary_insights: { limit: 3, period: 'monthly' }, linkedin_optimizer: { limit: 1, period: 'monthly' } },
        pro: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: 20, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: 20, period: 'monthly' }, cover_letter: { limit: 10, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: 5, period: 'monthly' } },
        career: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: -1, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: -1, period: 'monthly' }, cover_letter: { limit: -1, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: -1, period: 'monthly' }, career_coaching: { limit: 1, period: 'monthly' }, resume_review: { limit: 1, period: 'monthly' }, mock_interview_live: { limit: 1, period: 'quarterly' } },
      };

      const planTable = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';
      for (const [planType, entitlements] of Object.entries(planConfigs)) {
        for (const [key, config] of Object.entries(entitlements)) {
          const existing = await query(`SELECT id FROM ${planTable} WHERE plan_type = $1 AND entitlement_key = $2`, [planType, key]);
          if (existing.rows.length === 0) {
            await query(
              `INSERT INTO ${planTable} (plan_type, entitlement_key, limit_value, period) VALUES ($1, $2, $3, $4)`,
              [planType, key, config.limit, config.period]
            );
            results[lang].plans++;
          }
        }
      }
    }

    res.json({
      success: true,
      message: `预设数据同步完成：中文(定价${results.zh.pricing}, 权益${results.zh.definitions}, 套餐${results.zh.plans}), 英文(定价${results.en.pricing}, 权益${results.en.definitions}, 套餐${results.en.plans})`,
      data: results,
    });
  } catch (error) {
    console.error('Seed all entitlements error:', error);
    res.status(500).json({ success: false, message: error.message || '同步失败' });
  }
});

/**
 * ==================== 用户权益管理 API ====================
 */

/**
 * GET /api/admin/entitlements/user/:userId
 * 获取指定用户的权益详情
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { lang = 'zh' } = req.query;

    // 获取用户基本信息
    const userResult = await query(
      'SELECT id, name, email, role, created_at FROM app_users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    const user = userResult.rows[0];

    // 获取用户权益
    const entitlements = await entitlementService.getUserEntitlements(userId, lang);

    // 获取使用记录统计（可选，表可能不存在）
    let usageMap = {};
    try {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      const usageResult = await query(
        `SELECT feature_key, SUM(quantity) as total
         FROM usage_records
         WHERE user_id = $1 AND usage_period = $2
         GROUP BY feature_key`,
        [userId, currentMonth]
      );

      for (const row of usageResult.rows) {
        usageMap[row.feature_key] = parseInt(row.total, 10);
      }
    } catch (usageError) {
      console.log('使用记录查询失败（表可能不存在）:', usageError.message);
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.created_at,
        },
        entitlements,
        currentMonthUsage: usageMap,
      },
    });
  } catch (error) {
    console.error('Get user entitlements error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取用户权益失败',
    });
  }
});

/**
 * POST /api/admin/entitlements/user/:userId/upgrade-plan
 * 为用户升级/降级套餐
 */
router.post('/user/:userId/upgrade-plan', requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { planType, expiresAt, reason, lang = 'zh' } = req.body;

    if (!planType || !['free', 'pro', 'career'].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: '无效的套餐类型',
      });
    }

    // 验证用户存在
    const userResult = await query(
      'SELECT id, name, email FROM app_users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    const user = userResult.rows[0];

    // 执行套餐升级
    const result = await entitlementService.upgradeUserPlan(
      userId,
      planType,
      expiresAt || null,
      lang
    );

    // 记录操作日志（可选，表可能不存在）
    try {
      await query(
        `INSERT INTO admin_operation_logs 
         (admin_id, operation_type, target_user_id, details, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [
          req.user.id,
          'upgrade_plan',
          userId,
          JSON.stringify({
            planType,
            expiresAt,
            reason: reason || '管理员手动调整',
          }),
        ]
      );
    } catch (logError) {
      console.log('操作日志记录失败（表可能不存在）:', logError.message);
    }

    res.json({
      success: true,
      message: `已将 ${user.name || user.email} 的套餐调整为 ${PLAN_LABELS[lang]?.[planType] || planType}`,
      data: result,
    });
  } catch (error) {
    console.error('Upgrade user plan error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '调整套餐失败',
    });
  }
});

/**
 * POST /api/admin/entitlements/user/:userId/adjust
 * 单独调整用户某项权益额度
 */
router.post('/user/:userId/adjust', requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { 
      adjustments,       // [{ key: 'ats_check', limit: 100, period: 'monthly' }]
      expiresAt,         // 可选：调整过期时间
      reason,            // 调整原因
      lang = 'zh' 
    } = req.body;

    if (!Array.isArray(adjustments) || adjustments.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供有效的权益调整列表',
      });
    }

    // 验证用户存在
    const userResult = await query(
      'SELECT id, name, email FROM app_users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    const user = userResult.rows[0];

    // 获取当前权益
    const currentEntitlements = await entitlementService.getUserEntitlements(userId, lang);
    const currentPlanType = currentEntitlements.planType;
    
    // 构建新的权益配置
    const newEntitlements = { ...currentEntitlements.entitlements };
    
    for (const adj of adjustments) {
      if (!adj.key || typeof adj.limit !== 'number') {
        continue;
      }
      
      if (newEntitlements[adj.key]) {
        newEntitlements[adj.key] = {
          ...newEntitlements[adj.key],
          limit: adj.limit,
          period: adj.period || newEntitlements[adj.key].period || 'monthly',
        };
      } else {
        // 如果权益不存在，添加新权益
        newEntitlements[adj.key] = {
          limit: adj.limit,
          period: adj.period || 'monthly',
        };
      }
    }

    // 更新用户权益
    await query(
      `UPDATE user_entitlements 
       SET entitlements = $1,
           plan_expires_at = COALESCE($2, plan_expires_at),
           updated_at = NOW()
       WHERE user_id = $3`,
      [JSON.stringify(newEntitlements), expiresAt || null, userId]
    );

    // 记录操作日志（可选，表可能不存在）
    try {
      await query(
        `INSERT INTO admin_operation_logs 
         (admin_id, operation_type, target_user_id, details, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [
          req.user.id,
          'adjust_entitlements',
          userId,
          JSON.stringify({
            adjustments,
            expiresAt,
            reason: reason || '管理员手动调整权益',
          }),
        ]
      );
    } catch (logError) {
      console.log('操作日志记录失败（表可能不存在）:', logError.message);
    }

    // 获取更新后的权益
    const updatedEntitlements = await entitlementService.getUserEntitlements(userId, lang);

    res.json({
      success: true,
      message: `已调整 ${user.name || user.email} 的权益配置`,
      data: updatedEntitlements,
    });
  } catch (error) {
    console.error('Adjust user entitlements error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '调整权益失败',
    });
  }
});

/**
 * POST /api/admin/entitlements/user/:userId/add-bonus
 * 为用户添加奖励额度（临时增加）
 */
router.post('/user/:userId/add-bonus', requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { 
      bonus,             // { ats_check: 10, ai_polish: 5 }
      expiresAt,         // 奖励过期时间
      reason,            // 奖励原因
      lang = 'zh'
    } = req.body;

    if (!bonus || typeof bonus !== 'object' || Object.keys(bonus).length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供有效的奖励额度',
      });
    }

    // 验证用户存在
    const userResult = await query(
      'SELECT id, name, email FROM app_users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    const user = userResult.rows[0];

    // 获取当前权益
    const currentEntitlements = await entitlementService.getUserEntitlements(userId, lang);
    const newEntitlements = { ...currentEntitlements.entitlements };

    // 应用奖励额度
    for (const [key, additionalLimit] of Object.entries(bonus)) {
      if (typeof additionalLimit !== 'number') continue;
      
      if (newEntitlements[key]) {
        const currentLimit = newEntitlements[key].limit;
        // -1 表示无限，不需要增加
        if (currentLimit !== -1) {
          newEntitlements[key] = {
            ...newEntitlements[key],
            limit: currentLimit + additionalLimit,
            bonus: (newEntitlements[key].bonus || 0) + additionalLimit,
            bonusExpiresAt: expiresAt || null,
          };
        }
      }
    }

    // 更新用户权益
    await query(
      `UPDATE user_entitlements 
       SET entitlements = $1,
           updated_at = NOW()
       WHERE user_id = $2`,
      [JSON.stringify(newEntitlements), userId]
    );

    // 记录操作日志（可选，表可能不存在）
    try {
      await query(
        `INSERT INTO admin_operation_logs 
         (admin_id, operation_type, target_user_id, details, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [
          req.user.id,
          'add_bonus',
          userId,
          JSON.stringify({
            bonus,
            expiresAt,
            reason: reason || '管理员发放奖励',
          }),
        ]
      );
    } catch (logError) {
      console.log('操作日志记录失败（表可能不存在）:', logError.message);
    }

    // 获取更新后的权益
    const updatedEntitlements = await entitlementService.getUserEntitlements(userId, lang);

    res.json({
      success: true,
      message: `已为 ${user.name || user.email} 添加奖励额度`,
      data: updatedEntitlements,
    });
  } catch (error) {
    console.error('Add bonus error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '添加奖励失败',
    });
  }
});

/**
 * GET /api/admin/entitlements/user/:userId/operation-logs
 * 获取用户权益操作日志
 */
router.get('/user/:userId/operation-logs', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    // 检查表是否存在
    const tableCheck = await query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'admin_operation_logs'
      )`
    );
    
    if (!tableCheck.rows[0].exists) {
      return res.json({
        success: true,
        data: [],
        message: '操作日志表尚未创建',
      });
    }

    const result = await query(
      `SELECT 
         l.id,
         l.operation_type,
         l.details,
         l.created_at,
         u.name as admin_name,
         u.email as admin_email
       FROM admin_operation_logs l
       LEFT JOIN app_users u ON l.admin_id = u.id
       WHERE l.target_user_id = $1
       ORDER BY l.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, parseInt(limit), parseInt(offset)]
    );

    const logs = result.rows.map(row => ({
      id: row.id,
      operationType: row.operation_type,
      details: typeof row.details === 'string' ? JSON.parse(row.details) : row.details,
      createdAt: row.created_at,
      admin: {
        name: row.admin_name,
        email: row.admin_email,
      },
    }));

    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Get operation logs error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '获取操作日志失败',
    });
  }
});

export default router;
