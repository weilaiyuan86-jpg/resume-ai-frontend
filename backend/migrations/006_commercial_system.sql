-- =====================================================
-- 商业化系统数据库迁移脚本
-- 包含: 价格管理、订单系统、会员权益
-- =====================================================

-- =====================================================
-- 1. 价格方案表 (pricing_plans)
-- =====================================================
CREATE TABLE IF NOT EXISTS pricing_plans (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  
  -- 价格配置
  price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'CNY',
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'one_time',
  
  -- 地区配置
  region VARCHAR(10) NOT NULL DEFAULT 'CN',
  locale VARCHAR(10) NOT NULL DEFAULT 'zh-CN',
  
  -- 会员等级
  plan_type VARCHAR(20) NOT NULL DEFAULT 'pro',
  
  -- 权益配置 (JSONB灵活配置)
  entitlements JSONB DEFAULT '{}',
  features JSONB DEFAULT '[]',
  limitations JSONB DEFAULT '{}',
  
  -- Stripe配置
  stripe_price_id VARCHAR(100),
  stripe_product_id VARCHAR(100),
  
  -- 促销配置
  is_promotional BOOLEAN DEFAULT false,
  original_price DECIMAL(10,2),
  promotional_ends_at TIMESTAMP,
  
  -- 状态管理
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  is_popular BOOLEAN DEFAULT false,
  
  -- 元数据
  metadata JSONB DEFAULT '{}',
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_pricing_plans_region ON pricing_plans(region);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_locale ON pricing_plans(locale);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_active ON pricing_plans(is_active);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_type ON pricing_plans(plan_type);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_stripe ON pricing_plans(stripe_price_id);
CREATE INDEX IF NOT EXISTS idx_pricing_plans_sort ON pricing_plans(sort_order);

-- =====================================================
-- 2. 订单表 (orders)
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_no VARCHAR(50) UNIQUE NOT NULL,
  
  -- 用户信息
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  
  -- 价格方案信息
  plan_id INTEGER REFERENCES pricing_plans(id) ON DELETE SET NULL,
  plan_code VARCHAR(50),
  plan_name VARCHAR(100),
  
  -- 支付信息
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  payment_method VARCHAR(20),
  payment_status VARCHAR(20) DEFAULT 'pending',
  
  -- Stripe相关
  stripe_session_id VARCHAR(255),
  stripe_payment_intent_id VARCHAR(255),
  stripe_invoice_id VARCHAR(255),
  
  -- 订阅信息
  is_subscription BOOLEAN DEFAULT false,
  subscription_id INTEGER,
  
  -- 退款信息
  refund_amount DECIMAL(10,2),
  refund_reason TEXT,
  refunded_at TIMESTAMP,
  
  -- 订单元数据
  metadata JSONB DEFAULT '{}',
  client_ip VARCHAR(45),
  user_agent TEXT,
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP,
  expires_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_stripe_session ON orders(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_no ON orders(order_no);

-- =====================================================
-- 3. 订阅表 (subscriptions)
-- =====================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  
  -- 订阅信息
  stripe_subscription_id VARCHAR(255) UNIQUE,
  status VARCHAR(20) DEFAULT 'active',
  
  -- 价格方案
  plan_id INTEGER REFERENCES pricing_plans(id) ON DELETE SET NULL,
  
  -- 计费信息
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancel_at_period_end BOOLEAN DEFAULT false,
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  canceled_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- =====================================================
-- 4. 用户权益表 (user_entitlements)
-- =====================================================
CREATE TABLE IF NOT EXISTS user_entitlements (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  
  -- 会员等级
  plan_type VARCHAR(20) DEFAULT 'free',
  plan_expires_at TIMESTAMP,
  
  -- 权益配置
  entitlements JSONB DEFAULT '{}',
  
  -- 使用额度
  usage_quota JSONB DEFAULT '{}',
  usage_current JSONB DEFAULT '{}',
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_user_entitlements_user ON user_entitlements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_entitlements_plan ON user_entitlements(plan_type);
CREATE INDEX IF NOT EXISTS idx_user_entitlements_expires ON user_entitlements(plan_expires_at);

-- =====================================================
-- 5. 使用记录表 (usage_records)
-- =====================================================
CREATE TABLE IF NOT EXISTS usage_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  
  -- 使用信息
  feature_key VARCHAR(50) NOT NULL,
  usage_type VARCHAR(20) NOT NULL DEFAULT 'usage',
  
  -- 数量
  quantity INTEGER DEFAULT 1,
  
  -- 关联信息
  metadata JSONB DEFAULT '{}',
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  usage_period VARCHAR(7) -- 格式: 2024-02
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_usage_records_user ON usage_records(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_records_feature ON usage_records(feature_key);
CREATE INDEX IF NOT EXISTS idx_usage_records_period ON usage_records(usage_period);
CREATE INDEX IF NOT EXISTS idx_usage_records_created ON usage_records(created_at DESC);

-- =====================================================
-- 6. 迁移现有用户数据
-- =====================================================

-- 为用户创建默认权益记录
INSERT INTO user_entitlements (user_id, plan_type, entitlements, usage_quota, usage_current)
SELECT 
  u.id,
  COALESCE(u.plan, 'free'),
  CASE 
    WHEN u.plan = 'pro' THEN '{"ats_check": {"limit": -1, "period": "monthly"}, "ai_rewrite": {"limit": -1, "period": "monthly"}, "resume_storage": {"limit": -1, "period": "never"}, "template_access": {"limit": -1, "period": "never"}, "ai_interview": {"limit": 5, "period": "monthly"}, "career_consulting": {"limit": 0, "period": "monthly"}}'::jsonb
    WHEN u.plan = 'career' THEN '{"ats_check": {"limit": -1, "period": "monthly"}, "ai_rewrite": {"limit": -1, "period": "monthly"}, "resume_storage": {"limit": -1, "period": "never"}, "template_access": {"limit": -1, "period": "never"}, "ai_interview": {"limit": -1, "period": "monthly"}, "career_consulting": {"limit": 2, "period": "monthly"}}'::jsonb
    ELSE '{"ats_check": {"limit": 3, "period": "monthly"}, "ai_rewrite": {"limit": 1, "period": "monthly"}, "resume_storage": {"limit": 3, "period": "never"}, "template_access": {"limit": 0, "period": "never"}, "ai_interview": {"limit": 0, "period": "monthly"}, "career_consulting": {"limit": 0, "period": "monthly"}}'::jsonb
  END,
  '{}'::jsonb,
  '{}'::jsonb
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM user_entitlements ue WHERE ue.user_id = u.id
);

-- =====================================================
-- 7. 创建更新触发器
-- =====================================================

-- 更新时间戳触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 为各表添加更新触发器
DROP TRIGGER IF EXISTS update_pricing_plans_updated_at ON pricing_plans;
CREATE TRIGGER update_pricing_plans_updated_at
  BEFORE UPDATE ON pricing_plans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_entitlements_updated_at ON user_entitlements;
CREATE TRIGGER update_user_entitlements_updated_at
  BEFORE UPDATE ON user_entitlements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 8. 初始化默认价格方案
-- =====================================================

-- 中文版价格方案
INSERT INTO pricing_plans (code, name, description, price, currency, billing_cycle, region, locale, plan_type, features, entitlements, is_popular, sort_order)
VALUES 
  ('cn_pro', '专业版', '解锁全部AI功能，无限次简历检测和润色', 49.00, 'CNY', 'one_time', 'CN', 'zh-CN', 'pro', 
   '[{"name": "无限次ATS检测", "included": true}, {"name": "无限次AI润色", "included": true}, {"name": "高级简历模板", "included": true}, {"name": "AI模拟面试5次/月", "included": true}]'::jsonb,
   '{"ats_check": -1, "ai_rewrite": -1, "template_access": -1, "ai_interview": 5, "career_consulting": 0}'::jsonb,
   true, 10)
ON CONFLICT (code) DO NOTHING;

INSERT INTO pricing_plans (code, name, description, price, currency, billing_cycle, region, locale, plan_type, features, entitlements, sort_order)
VALUES 
  ('cn_career', '求职加速版', '包含专业版全部功能 + 1对1职业咨询', 199.00, 'CNY', 'one_time', 'CN', 'zh-CN', 'career',
   '[{"name": "专业版全部功能", "included": true}, {"name": "1对1职业咨询2次/月", "included": true}, {"name": "优先客服支持", "included": true}]'::jsonb,
   '{"ats_check": -1, "ai_rewrite": -1, "template_access": -1, "ai_interview": -1, "career_consulting": 2}'::jsonb,
   20)
ON CONFLICT (code) DO NOTHING;

-- 英文版价格方案
INSERT INTO pricing_plans (code, name, description, price, currency, billing_cycle, region, locale, plan_type, features, entitlements, is_popular, sort_order)
VALUES 
  ('us_pro', 'Pro Plan', 'Unlock all AI features with unlimited resume checks and rewrites', 9.00, 'USD', 'one_time', 'US', 'en-US', 'pro',
   '[{"name": "Unlimited ATS Checks", "included": true}, {"name": "Unlimited AI Rewrites", "included": true}, {"name": "Premium Templates", "included": true}, {"name": "AI Interview 5/month", "included": true}]'::jsonb,
   '{"ats_check": -1, "ai_rewrite": -1, "template_access": -1, "ai_interview": 5, "career_consulting": 0}'::jsonb,
   true, 10)
ON CONFLICT (code) DO NOTHING;

INSERT INTO pricing_plans (code, name, description, price, currency, billing_cycle, region, locale, plan_type, features, entitlements, sort_order)
VALUES 
  ('us_career', 'Career Accelerator', 'All Pro features + 1-on-1 career consulting', 29.00, 'USD', 'one_time', 'US', 'en-US', 'career',
   '[{"name": "All Pro Features", "included": true}, {"name": "1-on-1 Consulting 2/month", "included": true}, {"name": "Priority Support", "included": true}]'::jsonb,
   '{"ats_check": -1, "ai_rewrite": -1, "template_access": -1, "ai_interview": -1, "career_consulting": 2}'::jsonb,
   20)
ON CONFLICT (code) DO NOTHING;

-- 免费版（不显示在定价页，但用于权益系统）
INSERT INTO pricing_plans (code, name, description, price, currency, billing_cycle, region, locale, plan_type, features, entitlements, is_active, sort_order)
VALUES 
  ('cn_free', '免费版', '基础功能体验', 0, 'CNY', 'one_time', 'CN', 'zh-CN', 'free',
   '[{"name": "基础ATS检测", "included": true}, {"name": "AI润色1次", "included": true}]'::jsonb,
   '{"ats_check": 3, "ai_rewrite": 1, "template_access": 0, "ai_interview": 0, "career_consulting": 0}'::jsonb,
   false, 0),
  ('us_free', 'Free Plan', 'Basic features', 0, 'USD', 'one_time', 'US', 'en-US', 'free',
   '[{"name": "Basic ATS Check", "included": true}, {"name": "AI Rewrite 1 time", "included": true}]'::jsonb,
   '{"ats_check": 3, "ai_rewrite": 1, "template_access": 0, "ai_interview": 0, "career_consulting": 0}'::jsonb,
   false, 0)
ON CONFLICT (code) DO NOTHING;

COMMIT;
