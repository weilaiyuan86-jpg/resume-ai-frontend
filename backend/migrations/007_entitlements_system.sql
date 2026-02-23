-- 会员权益系统数据库迁移
-- Migration: 007_entitlements_system

-- 1. 权益定义表
CREATE TABLE IF NOT EXISTS entitlement_definitions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             VARCHAR(100) NOT NULL UNIQUE,
  name            VARCHAR(200) NOT NULL,
  name_en         VARCHAR(200),
  description     TEXT,
  description_en  TEXT,
  unit            VARCHAR(50) DEFAULT '次',
  unit_en         VARCHAR(50) DEFAULT 'times',
  reset_period    VARCHAR(20) DEFAULT 'monthly', -- monthly, yearly, never
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 套餐权益配置表
CREATE TABLE IF NOT EXISTS plan_entitlements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_type       VARCHAR(50) NOT NULL, -- free, pro, career
  entitlement_key VARCHAR(100) NOT NULL REFERENCES entitlement_definitions(key) ON DELETE CASCADE,
  limit_value     INTEGER DEFAULT 0, -- -1 表示无限制，0 表示不可用，正整数表示限制次数
  period          VARCHAR(20) DEFAULT 'monthly',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plan_type, entitlement_key)
);

-- 3. 用户权益表（已存在的表，增加注释）
-- user_entitlements 表在 006_commercial_system.sql 中已创建

-- 4. 使用记录表（已存在的表，增加注释）
-- usage_records 表在 006_commercial_system.sql 中已创建

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_key ON entitlement_definitions(key);
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_active ON entitlement_definitions(is_active);
CREATE INDEX IF NOT EXISTS idx_plan_entitlements_plan ON plan_entitlements(plan_type);
CREATE INDEX IF NOT EXISTS idx_plan_entitlements_key ON plan_entitlements(entitlement_key);

-- 插入默认权益定义
INSERT INTO entitlement_definitions (key, name, name_en, description, description_en, unit, unit_en, reset_period) VALUES
('ats_check', 'ATS 简历检测', 'ATS Resume Check', '检测简历 ATS 兼容性，获取优化建议', 'Check resume ATS compatibility and get optimization suggestions', '次', 'times', 'monthly'),
('ai_rewrite', 'AI 智能润色', 'AI Smart Rewrite', 'AI 辅助优化简历内容', 'AI-assisted resume content optimization', '次', 'times', 'monthly'),
('resume_storage', '简历存储', 'Resume Storage', '可保存的简历数量', 'Number of resumes you can save', '份', 'resumes', 'never'),
('template_access', '高级模板', 'Premium Templates', '访问高级简历模板', 'Access premium resume templates', '个', 'templates', 'never'),
('ai_interview', 'AI 模拟面试', 'AI Mock Interview', 'AI 模拟面试练习', 'AI mock interview practice', '次', 'times', 'monthly'),
('career_consulting', '职业咨询', 'Career Consulting', '1 对 1 职业咨询服务', '1-on-1 career consulting service', '次', 'sessions', 'monthly')
ON CONFLICT (key) DO NOTHING;

-- 插入默认套餐配置
-- 免费版配置
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period) VALUES
('free', 'ats_check', 3, 'monthly'),
('free', 'ai_rewrite', 1, 'monthly'),
('free', 'resume_storage', 3, 'never'),
('free', 'template_access', 0, 'never'),
('free', 'ai_interview', 0, 'monthly'),
('free', 'career_consulting', 0, 'monthly')
ON CONFLICT (plan_type, entitlement_key) DO NOTHING;

-- 专业版配置
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period) VALUES
('pro', 'ats_check', -1, 'monthly'),
('pro', 'ai_rewrite', -1, 'monthly'),
('pro', 'resume_storage', -1, 'never'),
('pro', 'template_access', -1, 'never'),
('pro', 'ai_interview', 5, 'monthly'),
('pro', 'career_consulting', 0, 'monthly')
ON CONFLICT (plan_type, entitlement_key) DO NOTHING;

-- 求职加速版配置
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period) VALUES
('career', 'ats_check', -1, 'monthly'),
('career', 'ai_rewrite', -1, 'monthly'),
('career', 'resume_storage', -1, 'never'),
('career', 'template_access', -1, 'never'),
('career', 'ai_interview', -1, 'monthly'),
('career', 'career_consulting', 2, 'monthly')
ON CONFLICT (plan_type, entitlement_key) DO NOTHING;

-- 添加注释
COMMENT ON TABLE entitlement_definitions IS '会员权益定义表';
COMMENT ON COLUMN entitlement_definitions.key IS '权益唯一标识符';
COMMENT ON COLUMN entitlement_definitions.reset_period IS '重置周期：monthly(每月), yearly(每年), never(永久)';
COMMENT ON TABLE plan_entitlements IS '套餐权益配置表';
COMMENT ON COLUMN plan_entitlements.limit_value IS '限制值：-1=无限制，0=不可用，正整数=限制次数';
