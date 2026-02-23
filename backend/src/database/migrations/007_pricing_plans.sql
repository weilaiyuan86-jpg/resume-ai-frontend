-- 套餐定价方案表扩展
-- 扩展现有 pricing_plans 表，支持 Admin 管理

-- ============================================
-- 1. 检查并扩展现有 pricing_plans 表
-- ============================================

-- 添加 Admin 需要的额外字段（如果不存在）
DO $$ 
BEGIN
  -- 添加月付价格字段（如果还没有）
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='monthly_price') THEN
    ALTER TABLE pricing_plans ADD COLUMN monthly_price INTEGER;
  END IF;

  -- 添加年付价格字段
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='yearly_price') THEN
    ALTER TABLE pricing_plans ADD COLUMN yearly_price INTEGER;
  END IF;

  -- 添加年付折扣字段
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='yearly_discount') THEN
    ALTER TABLE pricing_plans ADD COLUMN yearly_discount INTEGER DEFAULT 0;
  END IF;

  -- 添加副标题字段
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='subtitle') THEN
    ALTER TABLE pricing_plans ADD COLUMN subtitle VARCHAR(500);
  END IF;

  -- 添加 feature_tags 字段（如果还没有）
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='feature_tags') THEN
    ALTER TABLE pricing_plans ADD COLUMN feature_tags JSONB DEFAULT '[]';
  END IF;

  -- 添加 lang 字段（简化 locale）
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
    WHERE table_name='pricing_plans' AND column_name='lang') THEN
    ALTER TABLE pricing_plans ADD COLUMN lang VARCHAR(10);
    -- 从 locale 同步数据
    UPDATE pricing_plans SET lang = CASE 
      WHEN locale LIKE 'zh%' THEN 'zh'
      WHEN locale LIKE 'en%' THEN 'en'
      ELSE 'zh'
    END;
  END IF;
END $$;

-- ============================================
-- 2. 更新现有数据的价格格式
-- ============================================

-- 如果是从旧系统迁移，设置默认的月付/年付价格
UPDATE pricing_plans 
SET 
  monthly_price = CASE 
    WHEN billing_cycle = 'monthly' THEN (price * 100)::INTEGER
    WHEN billing_cycle = 'yearly' THEN (price * 100 / 12)::INTEGER
    ELSE (price * 100)::INTEGER
  END,
  yearly_price = CASE 
    WHEN billing_cycle = 'yearly' THEN (price * 100)::INTEGER
    ELSE (price * 100 * 10)::INTEGER  -- 默认年付为月付*10
  END
WHERE monthly_price IS NULL;

-- ============================================
-- 3. 插入默认中文定价方案（如果不存在）
-- ============================================

-- Pro 方案 (中文)
INSERT INTO pricing_plans (
  code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
  currency, billing_cycle, region, locale, lang, plan_type,
  features, feature_tags, is_active, is_popular, sort_order
) VALUES (
  'pro_monthly_cn',
  '专业版',
  '适合积极求职的专业人士',
  '无限次 ATS 简历检测、AI 润色，每月10次简历生成',
  29.00, 2900, 19900, 43,
  'CNY', 'monthly', 'CN', 'zh-CN', 'zh', 'pro',
  '[
    "无限次 ATS 简历检测",
    "无限次 AI 智能润色",
    "每月10次 AI 简历生成",
    "20份简历存储",
    "全部30+专业模板",
    "每月10次AI模拟面试",
    "求职信生成",
    "薪资洞察数据"
  ]'::jsonb,
  '["推荐", "性价比最高"]'::jsonb,
  true, true, 2
)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  monthly_price = EXCLUDED.monthly_price,
  yearly_price = EXCLUDED.yearly_price,
  yearly_discount = EXCLUDED.yearly_discount,
  features = EXCLUDED.features,
  feature_tags = EXCLUDED.feature_tags,
  is_active = EXCLUDED.is_active,
  is_popular = EXCLUDED.is_popular,
  updated_at = NOW();

-- Career 方案 (中文)
INSERT INTO pricing_plans (
  code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
  currency, billing_cycle, region, locale, lang, plan_type,
  features, feature_tags, is_active, is_popular, sort_order
) VALUES (
  'career_monthly_cn',
  '求职加速版',
  'VIP服务，助你快速斩获Offer',
  '全部功能无限使用，包含人工职业咨询服务',
  99.00, 9900, 69900, 41,
  'CNY', 'monthly', 'CN', 'zh-CN', 'zh', 'career',
  '[
    "全部专业版功能无限使用",
    "无限次AI模拟面试+分析",
    "1对1职业咨询（每月1次）",
    "人工简历精修（每月1次）",
    "真人模拟面试（每季1次）",
    "优先内推机会",
    "专属求职教练",
    "微信1对1客服支持"
  ]'::jsonb,
  '["VIP", "人工服务"]'::jsonb,
  true, false, 3
)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  monthly_price = EXCLUDED.monthly_price,
  yearly_price = EXCLUDED.yearly_price,
  yearly_discount = EXCLUDED.yearly_discount,
  features = EXCLUDED.features,
  feature_tags = EXCLUDED.feature_tags,
  is_active = EXCLUDED.is_active,
  is_popular = EXCLUDED.is_popular,
  updated_at = NOW();

-- ============================================
-- 4. 插入默认英文定价方案（如果不存在）
-- ============================================

-- Pro 方案 (英文)
INSERT INTO pricing_plans (
  code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
  currency, billing_cycle, region, locale, lang, plan_type,
  features, feature_tags, is_active, is_popular, sort_order
) VALUES (
  'pro_monthly_en',
  'Pro',
  'For active job seekers',
  'Unlimited ATS checks and AI polish, 20 resume generations per month',
  9.90, 990, 7900, 33,
  'USD', 'monthly', 'US', 'en-US', 'en', 'pro',
  '[
    "Unlimited ATS resume checks",
    "Unlimited AI polish",
    "20 AI resume generations per month",
    "Unlimited resume storage",
    "All 50+ premium templates",
    "20 AI mock interviews per month",
    "Cover letter generator",
    "Salary insights & analytics",
    "LinkedIn optimization"
  ]'::jsonb,
  '["Recommended", "Best Value"]'::jsonb,
  true, true, 2
)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  monthly_price = EXCLUDED.monthly_price,
  yearly_price = EXCLUDED.yearly_price,
  yearly_discount = EXCLUDED.yearly_discount,
  features = EXCLUDED.features,
  feature_tags = EXCLUDED.feature_tags,
  is_active = EXCLUDED.is_active,
  is_popular = EXCLUDED.is_popular,
  updated_at = NOW();

-- Career 方案 (英文)
INSERT INTO pricing_plans (
  code, name, subtitle, description, price, monthly_price, yearly_price, yearly_discount,
  currency, billing_cycle, region, locale, lang, plan_type,
  features, feature_tags, is_active, is_popular, sort_order
) VALUES (
  'career_monthly_en',
  'Career Accelerator',
  'VIP service to land your dream job faster',
  'All features unlimited with human career consulting services',
  29.00, 2900, 24900, 28,
  'USD', 'monthly', 'US', 'en-US', 'en', 'career',
  '[
    "All Pro features unlimited",
    "Unlimited AI interviews + analysis",
    "1-on-1 career consulting (2x/month)",
    "Expert resume review (2x/month)",
    "Live mock interview (1x/month)",
    "Priority referral access",
    "Dedicated career coach",
    "Priority Slack/Discord support"
  ]'::jsonb,
  '["VIP", "Human Services"]'::jsonb,
  true, false, 3
)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  monthly_price = EXCLUDED.monthly_price,
  yearly_price = EXCLUDED.yearly_price,
  yearly_discount = EXCLUDED.yearly_discount,
  features = EXCLUDED.features,
  feature_tags = EXCLUDED.feature_tags,
  is_active = EXCLUDED.is_active,
  is_popular = EXCLUDED.is_popular,
  updated_at = NOW();

-- ============================================
-- 5. 创建/更新视图方便查询
-- ============================================

DROP VIEW IF EXISTS pricing_plans_admin_view;
CREATE VIEW pricing_plans_admin_view AS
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
  region,
  locale,
  lang,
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
ORDER BY lang, sort_order, price;

-- ============================================
-- Migration 完成
-- ============================================
