/**
 * 价格管理服务
 */
import { query } from '../database/db.js';

class PricingService {
  /**
   * 获取公共价格列表
   */
  async getPublicPlans(region = 'CN', locale = 'zh-CN') {
    const result = await query(
      `SELECT id, code, name, description, price, currency, billing_cycle, 
              plan_type, features, limitations, is_popular, is_promotional, 
              original_price, promotional_ends_at, sort_order
       FROM pricing_plans 
       WHERE region = $1 
       AND locale = $2 
       AND is_active = true 
       AND (deleted_at IS NULL OR deleted_at > NOW())
       ORDER BY sort_order ASC, price ASC`,
      [region, locale]
    );
    
    return result.rows.map(this.formatPlan);
  }

  /**
   * 获取管理后台价格列表（支持分页）
   */
  async getAdminPlans(filters = {}) {
    const { page = 1, limit = 20, region, isActive, search } = filters;
    const conditions = ['(deleted_at IS NULL OR deleted_at > NOW())'];
    const values = [];
    let paramIndex = 1;

    if (region) {
      conditions.push(`region = $${paramIndex++}`);
      values.push(region);
    }
    if (isActive !== undefined && isActive !== '') {
      conditions.push(`is_active = $${paramIndex++}`);
      values.push(isActive === 'true' || isActive === true);
    }
    if (search) {
      conditions.push(`(name ILIKE $${paramIndex} OR code ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');
    
    // 查询总数
    const countResult = await query(
      `SELECT COUNT(*) FROM pricing_plans WHERE ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);

    // 查询数据
    const offset = (page - 1) * limit;
    const result = await query(
      `SELECT * FROM pricing_plans 
       WHERE ${whereClause}
       ORDER BY sort_order ASC, created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, limit, offset]
    );

    return {
      items: result.rows.map(this.formatPlan),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 获取单个价格方案
   */
  async getPlanById(id) {
    const result = await query(
      'SELECT * FROM pricing_plans WHERE id = $1 AND (deleted_at IS NULL OR deleted_at > NOW())',
      [id]
    );
    
    if (result.rows.length === 0) {
      throw new Error('价格方案不存在');
    }
    
    return this.formatPlan(result.rows[0]);
  }

  /**
   * 通过代码获取价格方案
   */
  async getPlanByCode(code) {
    const result = await query(
      `SELECT * FROM pricing_plans 
       WHERE code = $1 
       AND is_active = true 
       AND (deleted_at IS NULL OR deleted_at > NOW())`,
      [code]
    );
    
    if (result.rows.length === 0) {
      throw new Error('价格方案不存在');
    }
    
    return this.formatPlan(result.rows[0]);
  }

  /**
   * 创建价格方案
   */
  async createPlan(data) {
    // 检查code是否已存在
    const existing = await query(
      'SELECT id FROM pricing_plans WHERE code = $1',
      [data.code]
    );
    
    if (existing.rows.length > 0) {
      throw new Error('价格方案代码已存在');
    }
    
    const result = await query(
      `INSERT INTO pricing_plans 
       (code, name, description, price, currency, billing_cycle, 
        region, locale, plan_type, features, limitations, entitlements,
        stripe_price_id, stripe_product_id, sort_order, is_popular,
        is_promotional, original_price, promotional_ends_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
       RETURNING *`,
      [
        data.code,
        data.name,
        data.description || '',
        data.price,
        data.currency || 'CNY',
        data.billingCycle || 'one_time',
        data.region || 'CN',
        data.locale || 'zh-CN',
        data.planType || 'pro',
        JSON.stringify(data.features || []),
        JSON.stringify(data.limitations || {}),
        JSON.stringify(data.entitlements || {}),
        data.stripePriceId || null,
        data.stripeProductId || null,
        data.sortOrder || 0,
        data.isPopular || false,
        data.isPromotional || false,
        data.originalPrice || null,
        data.promotionalEndsAt || null,
      ]
    );
    
    return this.formatPlan(result.rows[0]);
  }

  /**
   * 更新价格方案
   */
  async updatePlan(id, data) {
    const plan = await this.getPlanById(id);
    
    const fields = [];
    const values = [];
    let paramIndex = 1;
    
    const fieldMapping = {
      name: 'name',
      description: 'description',
      price: 'price',
      currency: 'currency',
      billingCycle: 'billing_cycle',
      planType: 'plan_type',
      stripePriceId: 'stripe_price_id',
      stripeProductId: 'stripe_product_id',
      sortOrder: 'sort_order',
      isPopular: 'is_popular',
      isActive: 'is_active',
      isPromotional: 'is_promotional',
      originalPrice: 'original_price',
      promotionalEndsAt: 'promotional_ends_at',
    };
    
    for (const [key, dbField] of Object.entries(fieldMapping)) {
      if (data[key] !== undefined) {
        fields.push(`${dbField} = $${paramIndex++}`);
        values.push(data[key]);
      }
    }
    
    // JSONB 字段需要特殊处理
    if (data.features !== undefined) {
      fields.push(`features = $${paramIndex++}`);
      values.push(JSON.stringify(data.features));
    }
    if (data.limitations !== undefined) {
      fields.push(`limitations = $${paramIndex++}`);
      values.push(JSON.stringify(data.limitations));
    }
    if (data.entitlements !== undefined) {
      fields.push(`entitlements = $${paramIndex++}`);
      values.push(JSON.stringify(data.entitlements));
    }
    if (data.metadata !== undefined) {
      fields.push(`metadata = $${paramIndex++}`);
      values.push(JSON.stringify(data.metadata));
    }
    
    if (fields.length === 0) {
      return plan;
    }
    
    values.push(id);
    
    const result = await query(
      `UPDATE pricing_plans SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    
    return this.formatPlan(result.rows[0]);
  }

  /**
   * 删除价格方案（软删除）
   */
  async deletePlan(id) {
    await query(
      'UPDATE pricing_plans SET deleted_at = NOW(), is_active = false WHERE id = $1',
      [id]
    );
    return { success: true };
  }

  /**
   * 切换启用状态
   */
  async toggleActive(id, isActive) {
    const result = await query(
      'UPDATE pricing_plans SET is_active = $1 WHERE id = $2 RETURNING is_active',
      [isActive, id]
    );
    return { isActive: result.rows[0].is_active };
  }

  /**
   * 复制价格方案
   */
  async clonePlan(id) {
    const plan = await this.getPlanById(id);
    
    const newCode = `${plan.code}_copy_${Date.now()}`;
    const newName = `${plan.name} (复制)`;
    
    const result = await query(
      `INSERT INTO pricing_plans 
       (code, name, description, price, currency, billing_cycle, 
        region, locale, plan_type, features, limitations, entitlements,
        stripe_price_id, stripe_product_id, sort_order, is_active, is_popular)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, false, false)
       RETURNING *`,
      [
        newCode,
        newName,
        plan.description,
        plan.price,
        plan.currency,
        plan.billingCycle,
        plan.region,
        plan.locale,
        plan.planType,
        JSON.stringify(plan.features),
        JSON.stringify(plan.limitations),
        JSON.stringify(plan.entitlements),
        plan.stripePriceId,
        plan.stripeProductId,
        plan.sortOrder,
      ]
    );
    
    return this.formatPlan(result.rows[0]);
  }

  /**
   * 格式化价格方案数据
   */
  formatPlan(row) {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      price: parseFloat(row.price),
      currency: row.currency,
      billingCycle: row.billing_cycle,
      planType: row.plan_type,
      region: row.region,
      locale: row.locale,
      features: row.features || [],
      limitations: row.limitations || {},
      entitlements: row.entitlements || {},
      stripePriceId: row.stripe_price_id,
      stripeProductId: row.stripe_product_id,
      isActive: row.is_active,
      isPopular: row.is_popular,
      isPromotional: row.is_promotional,
      originalPrice: row.original_price ? parseFloat(row.original_price) : null,
      promotionalEndsAt: row.promotional_ends_at,
      sortOrder: row.sort_order,
      metadata: row.metadata || {},
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const pricingService = new PricingService();
export default pricingService;
