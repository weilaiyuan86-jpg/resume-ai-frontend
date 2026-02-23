-- 会员体系优化数据库迁移
-- 创建时间：2026-02-22
-- 说明：增强权益系统、支持动态定价、订阅模式

-- ============ 1. 增强 user_entitlements 表 ============

-- 添加自定义权益字段
ALTER TABLE user_entitlements 
ADD COLUMN IF NOT EXISTS custom_entitlements JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS bonus_quota JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS last_reset_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false;

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_user_entitlements_reset ON user_entitlements(last_reset_at);
CREATE INDEX IF NOT EXISTS idx_user_entitlements_renew ON user_entitlements(auto_renew);

-- ============ 2. 创建权益调整历史表 ============

CREATE TABLE IF NOT EXISTS entitlement_adjustments (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  feature_key VARCHAR(100) NOT NULL,
  adjustment_type VARCHAR(20) NOT NULL CHECK (adjustment_type IN ('bonus', 'penalty', 'custom', 'promo', 'compensation')),
  amount INTEGER NOT NULL,
  previous_limit INTEGER,
  new_limit INTEGER,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES app_users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_entitlement_adjustments_user ON entitlement_adjustments(user_id);
CREATE INDEX idx_entitlement_adjustments_feature ON entitlement_adjustments(feature_key);
CREATE INDEX idx_entitlement_adjustments_type ON entitlement_adjustments(adjustment_type);
CREATE INDEX idx_entitlement_adjustments_expires ON entitlement_adjustments(expires_at);

-- 添加注释
COMMENT ON TABLE entitlement_adjustments IS '权益调整历史表';
COMMENT ON COLUMN entitlement_adjustments.adjustment_type IS '调整类型：bonus-奖励，penalty-惩罚，custom-自定义，promo-促销，compensation-补偿';

-- ============ 3. 增强 pricing_plans 表 ============

ALTER TABLE pricing_plans 
ADD COLUMN IF NOT EXISTS test_group VARCHAR(50) DEFAULT 'A',
ADD COLUMN IF NOT EXISTS target_audience VARCHAR(50),
ADD COLUMN IF NOT EXISTS promo_code VARCHAR(50),
ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS trial_days INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS setup_fee DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS cancel_policy VARCHAR(20) DEFAULT 'anytime',
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_pricing_plans_test_group ON pricing_plans(test_group);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_audience ON pricing_plans(target_audience);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_promo ON pricing_plans(promo_code);

-- ============ 4. 创建价格历史表 ============

CREATE TABLE IF NOT EXISTS pricing_history (
  id SERIAL PRIMARY KEY,
  plan_id INTEGER REFERENCES pricing_plans(id) ON DELETE CASCADE,
  old_price DECIMAL(10,2),
  new_price DECIMAL(10,2),
  old_yearly_price DECIMAL(10,2),
  new_yearly_price DECIMAL(10,2),
  changed_by UUID REFERENCES app_users(id),
  changed_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT,
  metadata JSONB DEFAULT '{}'
);

-- 添加索引
CREATE INDEX idx_pricing_history_plan ON pricing_history(plan_id);
CREATE INDEX idx_pricing_history_changed_at ON pricing_history(changed_at);

-- 添加注释
COMMENT ON TABLE pricing_history IS '价格变更历史表';

-- ============ 5. 创建订阅表 ============

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  plan_id INTEGER REFERENCES pricing_plans(id) ON DELETE SET NULL,
  stripe_subscription_id VARCHAR(255) UNIQUE,
  stripe_customer_id VARCHAR(255),
  stripe_price_id VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'past_due', 'unpaid', 'canceled', 'trialing')),
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
  current_period_start TIMESTAMPTZ DEFAULT NOW(),
  current_period_end TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  cancel_reason TEXT,
  quantity INTEGER DEFAULT 1,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_plan ON subscriptions(plan_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_period_end ON subscriptions(current_period_end);

-- 添加注释
COMMENT ON TABLE subscriptions IS '用户订阅表';
COMMENT ON COLUMN subscriptions.status IS '订阅状态：active-活跃，paused-暂停，past_due-逾期，unpaid-未付，canceled-已取消，trialing-试用中';

-- ============ 6. 创建订阅历史表 ============

CREATE TABLE IF NOT EXISTS subscription_events (
  id SERIAL PRIMARY KEY,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL,
  event_data JSONB,
  stripe_event_id VARCHAR(255),
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_subscription_events_subscription ON subscription_events(subscription_id);
CREATE INDEX idx_subscription_events_type ON subscription_events(event_type);
CREATE INDEX idx_subscription_events_stripe ON subscription_events(stripe_event_id);
CREATE INDEX idx_subscription_events_processed ON subscription_events(processed);

-- 添加注释
COMMENT ON TABLE subscription_events IS '订阅事件历史表';

-- ============ 7. 创建优惠券表 ============

CREATE TABLE IF NOT EXISTS coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'trial')),
  discount_value DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  trial_days INTEGER DEFAULT 0,
  applicable_plans TEXT[], -- 适用的套餐代码
  min_purchase_amount DECIMAL(10,2) DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER DEFAULT 0,
  per_user_limit INTEGER DEFAULT 1,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_active ON coupons(is_active);
CREATE INDEX idx_coupons_expires ON coupons(expires_at);

-- 添加注释
COMMENT ON TABLE coupons IS '优惠券表';
COMMENT ON COLUMN coupons.discount_type IS '折扣类型：percentage-百分比，fixed-固定金额，trial-试用';

-- ============ 8. 创建用户优惠券表 ============

CREATE TABLE IF NOT EXISTS user_coupons (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  coupon_id INTEGER REFERENCES coupons(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'used', 'expired')),
  used_at TIMESTAMPTZ,
  order_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, coupon_id)
);

-- 添加索引
CREATE INDEX idx_user_coupons_user ON user_coupons(user_id);
CREATE INDEX idx_user_coupons_status ON user_coupons(status);

-- 添加注释
COMMENT ON TABLE user_coupons IS '用户优惠券表';

-- ============ 9. 创建 A/B 测试分组表 ============

CREATE TABLE IF NOT EXISTS ab_test_groups (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  test_name VARCHAR(100) NOT NULL,
  group_name VARCHAR(50) NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}',
  UNIQUE(user_id, test_name)
);

-- 添加索引
CREATE INDEX idx_ab_test_groups_user ON ab_test_groups(user_id);
CREATE INDEX idx_ab_test_groups_test ON ab_test_groups(test_name);
CREATE INDEX idx_ab_test_groups_group ON ab_test_groups(group_name);

-- 添加注释
COMMENT ON TABLE ab_test_groups IS 'A/B 测试分组表';

-- ============ 10. 创建支付方法表 ============

CREATE TABLE IF NOT EXISTS payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  stripe_payment_method_id VARCHAR(255) UNIQUE,
  type VARCHAR(50) NOT NULL, -- 'card', 'alipay', 'wechat', etc.
  brand VARCHAR(50),
  last4 VARCHAR(10),
  exp_month INTEGER,
  exp_year INTEGER,
  is_default BOOLEAN DEFAULT false,
  billing_details JSONB,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_payment_methods_user ON payment_methods(user_id);
CREATE INDEX idx_payment_methods_default ON payment_methods(is_default);
CREATE INDEX idx_payment_methods_type ON payment_methods(type);

-- 添加注释
COMMENT ON TABLE payment_methods IS '用户支付方式表';

-- ============ 11. 更新触发器 ============

-- user_entitlements 更新触发器
CREATE OR REPLACE FUNCTION update_user_entitlements_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_entitlements_updated_at ON user_entitlements;
CREATE TRIGGER update_user_entitlements_updated_at
  BEFORE UPDATE ON user_entitlements
  FOR EACH ROW
  EXECUTE FUNCTION update_user_entitlements_updated_at();

-- subscriptions 更新触发器
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_entitlements_updated_at();

-- payment_methods 更新触发器
DROP TRIGGER IF EXISTS update_payment_methods_updated_at ON payment_methods;
CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON payment_methods
  FOR EACH ROW
  EXECUTE FUNCTION update_user_entitlements_updated_at();

-- ============ 12. 插入示例数据 ============

-- 示例优惠券
INSERT INTO coupons (code, name, description, discount_type, discount_value, applicable_plans, max_uses, starts_at, expires_at, is_active) VALUES
('WELCOME10', '新用户优惠', '新用户首次购买享 9 折', 'percentage', 10.00, ARRAY['pro', 'career'], 1000, NOW(), NOW() + INTERVAL '90 days', true),
('NEWYEAR2026', '新年优惠', '2026 新年特别优惠', 'fixed', 20.00, ARRAY['pro'], 500, NOW(), '2026-12-31', true),
('TRY7DAYS', '7 天试用', '7 天免费试用专业版', 'trial', 0, ARRAY['pro'], 1000, NOW(), '2026-12-31', true)
ON CONFLICT (code) DO NOTHING;

-- ============ 13. 创建视图 ============

-- 用户订阅概览视图
CREATE OR REPLACE VIEW user_subscriptions_overview AS
SELECT 
  s.id,
  s.user_id,
  s.plan_id,
  pp.code as plan_code,
  pp.name as plan_name,
  s.status,
  s.billing_cycle,
  s.current_period_start,
  s.current_period_end,
  s.trial_end,
  s.canceled_at,
  CASE 
    WHEN s.trial_end > NOW() THEN 'trialing'
    WHEN s.current_period_end < NOW() AND s.status != 'canceled' THEN 'expired'
    ELSE s.status
  END as effective_status,
  CASE 
    WHEN s.current_period_end <= NOW() THEN true
    ELSE false
  END as needs_renewal
FROM subscriptions s
LEFT JOIN pricing_plans pp ON s.plan_id = pp.id;

-- 用户权益汇总视图
CREATE OR REPLACE VIEW user_entitlements_summary AS
SELECT 
  ue.user_id,
  ue.plan_type,
  ue.plan_expires_at,
  ue.entitlements,
  ue.custom_entitlements,
  ue.bonus_quota,
  ue.auto_renew,
  CASE 
    WHEN ue.plan_expires_at < NOW() THEN 'expired'
    WHEN ue.plan_expires_at IS NULL THEN 'lifetime'
    ELSE 'active'
  END as plan_status,
  CASE 
    WHEN ue.plan_expires_at <= NOW() + INTERVAL '7 days' THEN true
    ELSE false
  END as needs_renewal
FROM user_entitlements ue;

-- 优惠券使用统计视图
CREATE OR REPLACE VIEW coupon_usage_stats AS
SELECT 
  c.id,
  c.code,
  c.name,
  c.discount_type,
  c.discount_value,
  c.max_uses,
  c.used_count,
  c.is_active,
  c.expires_at,
  COUNT(uc.id) as total_issued,
  COUNT(uc.id) FILTER (WHERE uc.status = 'used') as total_used,
  COUNT(uc.id) FILTER (WHERE uc.status = 'available') as available,
  COALESCE(
    SUM(CASE WHEN uc.status = 'used' THEN 1 ELSE 0 END) * 1.0 / NULLIF(c.max_uses, 0) * 100,
    0
  ) as usage_rate
FROM coupons c
LEFT JOIN user_coupons uc ON c.id = uc.coupon_id
GROUP BY c.id, c.code, c.name, c.discount_type, c.discount_value, c.max_uses, c.used_count, c.is_active, c.expires_at;

-- ============ 14. 创建函数 ============

-- 检查优惠券是否可用
CREATE OR REPLACE FUNCTION is_coupon_available(
  p_coupon_code VARCHAR,
  p_user_id UUID
) RETURNS TABLE (
  available BOOLEAN,
  reason TEXT,
  coupon_id INTEGER
) AS $$
DECLARE
  v_coupon RECORD;
  v_user_usage INTEGER;
BEGIN
  -- 获取优惠券信息
  SELECT * INTO v_coupon
  FROM coupons
  WHERE code = p_coupon_code AND is_active = true;
  
  -- 检查优惠券是否存在
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, '优惠券不存在', NULL::INTEGER;
    RETURN;
  END IF;
  
  -- 检查是否开始
  IF v_coupon.starts_at > NOW() THEN
    RETURN QUERY SELECT false, '优惠券尚未开始', v_coupon.id;
    RETURN;
  END IF;
  
  -- 检查是否过期
  IF v_coupon.expires_at < NOW() THEN
    RETURN QUERY SELECT false, '优惠券已过期', v_coupon.id;
    RETURN;
  END IF;
  
  -- 检查使用次数
  IF v_coupon.max_uses IS NOT NULL AND v_coupon.used_count >= v_coupon.max_uses THEN
    RETURN QUERY SELECT false, '优惠券已用完', v_coupon.id;
    RETURN;
  END IF;
  
  -- 检查用户已使用次数
  SELECT COUNT(*) INTO v_user_usage
  FROM user_coupons uc
  WHERE uc.user_id = p_user_id AND uc.coupon_id = v_coupon.id;
  
  IF v_user_usage >= v_coupon.per_user_limit THEN
    RETURN QUERY SELECT false, '您已达到该优惠券的使用上限', v_coupon.id;
    RETURN;
  END IF;
  
  -- 检查用户是否有可用的优惠券
  SELECT COUNT(*) INTO v_user_usage
  FROM user_coupons uc
  WHERE uc.user_id = p_user_id AND uc.coupon_id = v_coupon.id AND uc.status = 'available';
  
  IF v_user_usage > 0 THEN
    RETURN QUERY SELECT true, '优惠券可用', v_coupon.id;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT true, '优惠券可用', v_coupon.id;
END;
$$ LANGUAGE plpgsql;

-- 自动分配 A/B 测试分组
CREATE OR REPLACE FUNCTION assign_ab_test_group(
  p_user_id UUID,
  p_test_name VARCHAR
) RETURNS VARCHAR AS $$
DECLARE
  v_group VARCHAR;
  v_existing RECORD;
BEGIN
  -- 检查是否已有分组
  SELECT * INTO v_existing
  FROM ab_test_groups
  WHERE user_id = p_user_id AND test_name = p_test_name;
  
  IF FOUND THEN
    RETURN v_existing.group_name;
  END IF;
  
  -- 随机分配分组（50/50）
  IF random() < 0.5 THEN
    v_group := 'A';
  ELSE
    v_group := 'B';
  END IF;
  
  -- 保存分组
  INSERT INTO ab_test_groups (user_id, test_name, group_name)
  VALUES (p_user_id, p_test_name, v_group);
  
  RETURN v_group;
END;
$$ LANGUAGE plpgsql;

-- ============ 15. 权限设置 ============

-- 授予应用用户权限
GRANT SELECT, INSERT, UPDATE ON entitlement_adjustments TO app_user;
GRANT SELECT, INSERT, UPDATE ON subscriptions TO app_user;
GRANT SELECT, INSERT, UPDATE ON payment_methods TO app_user;
GRANT SELECT ON coupons TO app_user;
GRANT SELECT, INSERT, UPDATE ON user_coupons TO app_user;
GRANT SELECT, INSERT ON ab_test_groups TO app_user;

-- 只授予管理员删除权限
GRANT DELETE ON entitlement_adjustments TO admin;
GRANT DELETE ON subscriptions TO admin;
GRANT DELETE ON payment_methods TO admin;
GRANT ALL ON coupons TO admin;
GRANT DELETE ON user_coupons TO admin;
GRANT DELETE ON ab_test_groups TO admin;

-- ============ 完成提示 ============

DO $$
BEGIN
  RAISE NOTICE '会员体系优化数据库迁移完成！';
  RAISE NOTICE '新增表：entitlement_adjustments, pricing_history, subscriptions, subscription_events, coupons, user_coupons, ab_test_groups, payment_methods';
  RAISE NOTICE '增强表：user_entitlements, pricing_plans';
  RAISE NOTICE '新增视图：user_subscriptions_overview, user_entitlements_summary, coupon_usage_stats';
  RAISE NOTICE '新增函数：is_coupon_available, assign_ab_test_group';
END $$;
