-- 双语会员权益系统 Migration
-- Bilingual Membership Entitlements System

-- ============================================
-- 1. 用户语言偏好支持
-- ============================================

-- 添加用户语言偏好字段到 users 表
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) DEFAULT 'zh';

-- 添加语言字段到 user_entitlements 表
ALTER TABLE user_entitlements ADD COLUMN IF NOT EXISTS language VARCHAR(10) DEFAULT 'zh';

-- ============================================
-- 2. 中文权益定义表
-- ============================================

CREATE TABLE IF NOT EXISTS entitlement_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  unit VARCHAR(50) DEFAULT '次',
  reset_period VARCHAR(50) DEFAULT 'monthly',
  category VARCHAR(50) DEFAULT 'resume', -- resume, interview, job_search, external
  is_external BOOLEAN DEFAULT FALSE,     -- 是否为第三方对接功能
  coming_soon BOOLEAN DEFAULT FALSE,     -- 是否即将上线
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. 中文套餐权益表
-- ============================================

CREATE TABLE IF NOT EXISTS plan_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_type VARCHAR(50) NOT NULL,        -- free, pro, career
  entitlement_key VARCHAR(100) NOT NULL,
  limit_value INTEGER DEFAULT 0,         -- -1 表示无限
  period VARCHAR(50) DEFAULT 'monthly',  -- monthly, quarterly, yearly, never
  note TEXT,                             -- 备注（如"第三方对接中"）
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plan_type, entitlement_key)
);

-- ============================================
-- 4. 英文权益定义表
-- ============================================

CREATE TABLE IF NOT EXISTS entitlement_definitions_en (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  unit VARCHAR(50) DEFAULT 'times',
  reset_period VARCHAR(50) DEFAULT 'monthly',
  category VARCHAR(50) DEFAULT 'resume',
  is_external BOOLEAN DEFAULT FALSE,
  coming_soon BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. 英文套餐权益表
-- ============================================

CREATE TABLE IF NOT EXISTS plan_entitlements_en (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_type VARCHAR(50) NOT NULL,
  entitlement_key VARCHAR(100) NOT NULL,
  limit_value INTEGER DEFAULT 0,
  period VARCHAR(50) DEFAULT 'monthly',
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plan_type, entitlement_key)
);

-- ============================================
-- 6. 创建索引
-- ============================================

-- 中文表索引
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_key ON entitlement_definitions(key);
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_category ON entitlement_definitions(category);
CREATE INDEX IF NOT EXISTS idx_plan_entitlements_plan_type ON plan_entitlements(plan_type);

-- 英文表索引
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_en_key ON entitlement_definitions_en(key);
CREATE INDEX IF NOT EXISTS idx_entitlement_definitions_en_category ON entitlement_definitions_en(category);
CREATE INDEX IF NOT EXISTS idx_plan_entitlements_en_plan_type ON plan_entitlements_en(plan_type);

-- 用户表索引
CREATE INDEX IF NOT EXISTS idx_user_entitlements_language ON user_entitlements(language);
CREATE INDEX IF NOT EXISTS idx_users_preferred_language ON users(preferred_language);

-- ============================================
-- 7. 创建触发器更新时间
-- ============================================

-- 检查是否存在更新函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 中文表触发器
DROP TRIGGER IF EXISTS update_entitlement_definitions_updated_at ON entitlement_definitions;
CREATE TRIGGER update_entitlement_definitions_updated_at
  BEFORE UPDATE ON entitlement_definitions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_plan_entitlements_updated_at ON plan_entitlements;
CREATE TRIGGER update_plan_entitlements_updated_at
  BEFORE UPDATE ON plan_entitlements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 英文表触发器
DROP TRIGGER IF EXISTS update_entitlement_definitions_en_updated_at ON entitlement_definitions_en;
CREATE TRIGGER update_entitlement_definitions_en_updated_at
  BEFORE UPDATE ON entitlement_definitions_en
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_plan_entitlements_en_updated_at ON plan_entitlements_en;
CREATE TRIGGER update_plan_entitlements_en_updated_at
  BEFORE UPDATE ON plan_entitlements_en
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 8. 插入默认中文权益定义
-- ============================================

INSERT INTO entitlement_definitions (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES
  -- 简历工具
  ('ats_check', 'ATS简历检测', 'AI深度分析简历与岗位匹配度，识别关键词缺口', '次', 'monthly', 'resume', false, false),
  ('ai_polish', 'AI智能润色', '基于STAR法则优化简历描述，提升专业性', '次', 'monthly', 'resume', false, false),
  ('ai_generation', 'AI简历生成', '从零生成完整简历，支持多岗位智能适配', '次', 'monthly', 'resume', false, false),
  ('resume_storage', '简历存储', '云端保存简历版本，支持历史版本管理', '份', 'never', 'resume', false, false),
  ('resume_export', '简历导出', '导出PDF/Word格式简历，支持ATS友好格式', '次', 'monthly', 'resume', false, false),
  ('template_access', '高级模板', '使用专业设计简历模板，覆盖15+行业', 'boolean', 'never', 'resume', false, false),
  ('keyword_analysis', '关键词分析', '深度分析岗位JD关键词，提供匹配度报告', 'boolean', 'never', 'resume', false, false),
  
  -- 面试工具
  ('ai_interview', 'AI模拟面试', '基于目标岗位的智能面试练习', '次', 'monthly', 'interview', false, false),
  ('interview_analysis', '面试表现分析', 'AI分析面试回答质量，提供改进建议', '次', 'monthly', 'interview', false, false),
  
  -- 求职管理
  ('job_tracking', '求职追踪', '管理求职进度，追踪投递状态和面试安排', '个', 'never', 'job_search', false, false),
  ('cover_letter', '求职信生成', 'AI生成针对性求职信(Cover Letter)', '次', 'monthly', 'job_search', false, false),
  ('salary_insights', '薪资洞察', '查看岗位薪资数据和市场趋势分析', '次', 'monthly', 'job_search', false, false),
  
  -- 外部服务（即将上线）
  ('career_consulting', '职业咨询', '1对1职业咨询服务，专业顾问指导（即将上线）', '次', 'monthly', 'external', true, true),
  ('resume_review_human', '人工简历精修', '专家深度修改简历（即将上线）', '次', 'monthly', 'external', true, true),
  ('mock_interview_live', '真人模拟面试', '与行业专家1v1模拟面试（即将上线）', '次', 'monthly', 'external', true, true),
  ('career_coach', '1对1求职教练', '专属求职教练全程指导（即将上线）', '次', 'monthly', 'external', true, true),
  ('job_referral', '岗位内推', '优先匹配内推机会（即将上线）', 'boolean', 'never', 'external', true, true)
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  unit = EXCLUDED.unit,
  reset_period = EXCLUDED.reset_period,
  category = EXCLUDED.category,
  is_external = EXCLUDED.is_external,
  coming_soon = EXCLUDED.coming_soon,
  updated_at = NOW();

-- ============================================
-- 9. 插入默认中文套餐权益配置
-- ============================================

-- Free Plan
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('free', 'ats_check', 5, 'monthly', NULL),
  ('free', 'ai_polish', 3, 'monthly', NULL),
  ('free', 'ai_generation', 1, 'monthly', NULL),
  ('free', 'resume_storage', 3, 'never', NULL),
  ('free', 'resume_export', 1, 'monthly', NULL),
  ('free', 'template_access', 5, 'never', NULL),
  ('free', 'keyword_analysis', 3, 'monthly', NULL),
  ('free', 'ai_interview', 1, 'monthly', NULL),
  ('free', 'interview_analysis', 0, 'monthly', NULL),
  ('free', 'job_tracking', 3, 'never', NULL),
  ('free', 'cover_letter', 0, 'monthly', NULL),
  ('free', 'salary_insights', 1, 'monthly', NULL),
  ('free', 'career_consulting', 0, 'monthly', NULL),
  ('free', 'resume_review_human', 0, 'monthly', NULL),
  ('free', 'mock_interview_live', 0, 'monthly', NULL),
  ('free', 'career_coach', 0, 'monthly', NULL),
  ('free', 'job_referral', 0, 'never', NULL)
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  updated_at = NOW();

-- Pro Plan
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('pro', 'ats_check', -1, 'monthly', NULL),
  ('pro', 'ai_polish', -1, 'monthly', NULL),
  ('pro', 'ai_generation', 10, 'monthly', NULL),
  ('pro', 'resume_storage', 20, 'never', NULL),
  ('pro', 'resume_export', -1, 'monthly', NULL),
  ('pro', 'template_access', -1, 'never', NULL),
  ('pro', 'keyword_analysis', -1, 'never', NULL),
  ('pro', 'ai_interview', 10, 'monthly', NULL),
  ('pro', 'interview_analysis', 5, 'monthly', NULL),
  ('pro', 'job_tracking', 20, 'never', NULL),
  ('pro', 'cover_letter', 5, 'monthly', NULL),
  ('pro', 'salary_insights', 10, 'monthly', NULL),
  ('pro', 'career_consulting', 0, 'monthly', NULL),
  ('pro', 'resume_review_human', 0, 'monthly', NULL),
  ('pro', 'mock_interview_live', 0, 'monthly', NULL),
  ('pro', 'career_coach', 0, 'monthly', NULL),
  ('pro', 'job_referral', 0, 'never', NULL)
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  updated_at = NOW();

-- Career Plan
INSERT INTO plan_entitlements (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('career', 'ats_check', -1, 'monthly', NULL),
  ('career', 'ai_polish', -1, 'monthly', NULL),
  ('career', 'ai_generation', -1, 'monthly', NULL),
  ('career', 'resume_storage', -1, 'never', NULL),
  ('career', 'resume_export', -1, 'monthly', NULL),
  ('career', 'template_access', -1, 'never', NULL),
  ('career', 'keyword_analysis', -1, 'never', NULL),
  ('career', 'ai_interview', -1, 'monthly', NULL),
  ('career', 'interview_analysis', -1, 'monthly', NULL),
  ('career', 'job_tracking', -1, 'never', NULL),
  ('career', 'cover_letter', -1, 'monthly', NULL),
  ('career', 'salary_insights', -1, 'monthly', NULL),
  ('career', 'career_consulting', 1, 'monthly', '第三方对接中'),
  ('career', 'resume_review_human', 1, 'monthly', '第三方对接中'),
  ('career', 'mock_interview_live', 1, 'quarterly', '第三方对接中'),
  ('career', 'career_coach', 1, 'quarterly', '第三方对接中'),
  ('career', 'job_referral', -1, 'never', '第三方对接中')
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  note = EXCLUDED.note,
  updated_at = NOW();

-- ============================================
-- 10. 插入默认英文权益定义
-- ============================================

INSERT INTO entitlement_definitions_en (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES
  -- Resume Tools
  ('ats_check', 'ATS Resume Check', 'AI-powered resume analysis against job descriptions', 'times', 'monthly', 'resume', false, false),
  ('ai_polish', 'AI Resume Polish', 'Optimize resume content using STAR method', 'times', 'monthly', 'resume', false, false),
  ('ai_generation', 'AI Resume Generator', 'Generate complete resume from scratch', 'times', 'monthly', 'resume', false, false),
  ('resume_storage', 'Resume Storage', 'Cloud storage for resume versions', 'resumes', 'never', 'resume', false, false),
  ('resume_export', 'Resume Export', 'Export to PDF/Word with ATS-friendly formatting', 'times', 'monthly', 'resume', false, false),
  ('template_access', 'Premium Templates', 'Access all professional resume templates', 'boolean', 'never', 'resume', false, false),
  ('keyword_analysis', 'Keyword Analysis', 'Deep analysis of job description keywords', 'boolean', 'never', 'resume', false, false),
  ('linkedin_optimizer', 'LinkedIn Optimizer', 'Optimize LinkedIn profile for visibility', 'times', 'monthly', 'resume', false, false),
  
  -- Interview Tools
  ('ai_interview', 'AI Mock Interview', 'AI-powered interview practice', 'times', 'monthly', 'interview', false, false),
  ('interview_analysis', 'Interview Analysis', 'AI analysis of responses', 'times', 'monthly', 'interview', false, false),
  
  -- Job Search
  ('job_tracking', 'Job Application Tracker', 'Track applications and interviews', 'count', 'never', 'job_search', false, false),
  ('cover_letter', 'Cover Letter Generator', 'AI-generated cover letters', 'times', 'monthly', 'job_search', false, false),
  ('salary_insights', 'Salary Insights', 'Salary data and market trends', 'times', 'monthly', 'job_search', false, false),
  
  -- External Services
  ('career_consulting', 'Career Consulting', '1-on-1 consulting (Coming Soon)', 'sessions', 'monthly', 'external', true, true),
  ('resume_review_human', 'Expert Resume Review', 'Expert review (Coming Soon)', 'times', 'monthly', 'external', true, true),
  ('mock_interview_live', 'Live Mock Interview', 'Practice with experts (Coming Soon)', 'times', 'monthly', 'external', true, true),
  ('career_coach', '1-on-1 Career Coach', 'Personalized guidance (Coming Soon)', 'times', 'monthly', 'external', true, true),
  ('job_referral', 'Job Referral Network', 'Referral opportunities (Coming Soon)', 'boolean', 'never', 'external', true, true)
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  unit = EXCLUDED.unit,
  reset_period = EXCLUDED.reset_period,
  category = EXCLUDED.category,
  is_external = EXCLUDED.is_external,
  coming_soon = EXCLUDED.coming_soon,
  updated_at = NOW();

-- ============================================
-- 11. 插入默认英文套餐权益配置
-- ============================================

-- Free Plan
INSERT INTO plan_entitlements_en (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('free', 'ats_check', 10, 'monthly', NULL),
  ('free', 'ai_polish', 5, 'monthly', NULL),
  ('free', 'ai_generation', 3, 'monthly', NULL),
  ('free', 'resume_storage', 5, 'never', NULL),
  ('free', 'resume_export', 3, 'monthly', NULL),
  ('free', 'template_access', 10, 'never', NULL),
  ('free', 'keyword_analysis', 5, 'monthly', NULL),
  ('free', 'linkedin_optimizer', 1, 'monthly', NULL),
  ('free', 'ai_interview', 2, 'monthly', NULL),
  ('free', 'interview_analysis', 1, 'monthly', NULL),
  ('free', 'job_tracking', 5, 'never', NULL),
  ('free', 'cover_letter', 1, 'monthly', NULL),
  ('free', 'salary_insights', 3, 'monthly', NULL),
  ('free', 'career_consulting', 0, 'monthly', NULL),
  ('free', 'resume_review_human', 0, 'monthly', NULL),
  ('free', 'mock_interview_live', 0, 'monthly', NULL),
  ('free', 'career_coach', 0, 'monthly', NULL),
  ('free', 'job_referral', 0, 'never', NULL)
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  updated_at = NOW();

-- Pro Plan
INSERT INTO plan_entitlements_en (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('pro', 'ats_check', -1, 'monthly', NULL),
  ('pro', 'ai_polish', -1, 'monthly', NULL),
  ('pro', 'ai_generation', 20, 'monthly', NULL),
  ('pro', 'resume_storage', -1, 'never', NULL),
  ('pro', 'resume_export', -1, 'monthly', NULL),
  ('pro', 'template_access', -1, 'never', NULL),
  ('pro', 'keyword_analysis', -1, 'never', NULL),
  ('pro', 'linkedin_optimizer', 5, 'monthly', NULL),
  ('pro', 'ai_interview', 20, 'monthly', NULL),
  ('pro', 'interview_analysis', 10, 'monthly', NULL),
  ('pro', 'job_tracking', 50, 'never', NULL),
  ('pro', 'cover_letter', 10, 'monthly', NULL),
  ('pro', 'salary_insights', -1, 'monthly', NULL),
  ('pro', 'career_consulting', 0, 'monthly', NULL),
  ('pro', 'resume_review_human', 0, 'monthly', NULL),
  ('pro', 'mock_interview_live', 0, 'monthly', NULL),
  ('pro', 'career_coach', 0, 'monthly', NULL),
  ('pro', 'job_referral', 0, 'never', NULL)
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  updated_at = NOW();

-- Career Plan
INSERT INTO plan_entitlements_en (plan_type, entitlement_key, limit_value, period, note) VALUES
  ('career', 'ats_check', -1, 'monthly', NULL),
  ('career', 'ai_polish', -1, 'monthly', NULL),
  ('career', 'ai_generation', -1, 'monthly', NULL),
  ('career', 'resume_storage', -1, 'never', NULL),
  ('career', 'resume_export', -1, 'monthly', NULL),
  ('career', 'template_access', -1, 'never', NULL),
  ('career', 'keyword_analysis', -1, 'never', NULL),
  ('career', 'linkedin_optimizer', -1, 'monthly', NULL),
  ('career', 'ai_interview', -1, 'monthly', NULL),
  ('career', 'interview_analysis', -1, 'monthly', NULL),
  ('career', 'job_tracking', -1, 'never', NULL),
  ('career', 'cover_letter', -1, 'monthly', NULL),
  ('career', 'salary_insights', -1, 'monthly', NULL),
  ('career', 'career_consulting', 2, 'monthly', 'External partner integration pending'),
  ('career', 'resume_review_human', 2, 'monthly', 'External partner integration pending'),
  ('career', 'mock_interview_live', 1, 'monthly', 'External partner integration pending'),
  ('career', 'career_coach', 1, 'monthly', 'External partner integration pending'),
  ('career', 'job_referral', -1, 'never', 'External partner integration pending')
ON CONFLICT (plan_type, entitlement_key) DO UPDATE SET
  limit_value = EXCLUDED.limit_value,
  period = EXCLUDED.period,
  note = EXCLUDED.note,
  updated_at = NOW();

-- ============================================
-- Migration 完成
-- ============================================
