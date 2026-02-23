-- AI 管理系统数据库迁移
-- Migration: 001_ai_management

-- 1. AI 提示词表
CREATE TABLE IF NOT EXISTS ai_prompts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             VARCHAR(100) NOT NULL UNIQUE,
  name            VARCHAR(200) NOT NULL,
  category        VARCHAR(50) NOT NULL,
  description     TEXT,
  content_zh      TEXT NOT NULL,
  content_en      TEXT,
  variables       JSONB DEFAULT '[]',
  recommended_models JSONB DEFAULT '[]',
  version         INTEGER DEFAULT 1,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID,
  updated_by      UUID
);

-- 2. 提示词版本历史表
CREATE TABLE IF NOT EXISTS ai_prompt_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id       UUID NOT NULL REFERENCES ai_prompts(id) ON DELETE CASCADE,
  version         INTEGER NOT NULL,
  content_zh      TEXT NOT NULL,
  content_en      TEXT,
  variables       JSONB DEFAULT '[]',
  recommended_models JSONB DEFAULT '[]',
  change_note     VARCHAR(500),
  changed_by      UUID,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(prompt_id, version)
);

-- 3. AI 动态配置表
CREATE TABLE IF NOT EXISTS ai_configs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             VARCHAR(100) NOT NULL UNIQUE,
  name            VARCHAR(200) NOT NULL,
  category        VARCHAR(50) NOT NULL,
  value           TEXT NOT NULL,
  value_encrypted BOOLEAN DEFAULT false,
  description     TEXT,
  is_sensitive    BOOLEAN DEFAULT false,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_by      UUID
);

-- 4. 模型状态表
CREATE TABLE IF NOT EXISTS ai_model_status (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id        VARCHAR(100) NOT NULL UNIQUE,
  provider        VARCHAR(50) NOT NULL,
  name            VARCHAR(200) NOT NULL,
  is_enabled      BOOLEAN DEFAULT true,
  is_available    BOOLEAN DEFAULT false,
  priority        INTEGER DEFAULT 100,
  cost_per_1k_input  DECIMAL(10, 6) DEFAULT 0,
  cost_per_1k_output DECIMAL(10, 6) DEFAULT 0,
  daily_limit     INTEGER DEFAULT NULL,
  supports_json   BOOLEAN DEFAULT true,
  supports_stream BOOLEAN DEFAULT true,
  max_tokens      INTEGER DEFAULT 4096,
  description     TEXT,
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  last_check_at   TIMESTAMPTZ
);

-- 5. 用量日志表
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id      VARCHAR(100) NOT NULL,
  user_id         UUID,
  session_id      VARCHAR(100),
  feature         VARCHAR(50) NOT NULL,
  prompt_id       UUID REFERENCES ai_prompts(id),
  model_id        VARCHAR(100) NOT NULL,
  provider        VARCHAR(50) NOT NULL,
  prompt_tokens   INTEGER DEFAULT 0,
  completion_tokens INTEGER DEFAULT 0,
  total_tokens    INTEGER DEFAULT 0,
  cost_usd        DECIMAL(10, 6) DEFAULT 0,
  latency_ms      INTEGER,
  status          VARCHAR(20) NOT NULL,
  error_code      VARCHAR(50),
  cached          BOOLEAN DEFAULT false,
  request_body    JSONB,
  response_summary TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_ai_prompts_key ON ai_prompts(key);
CREATE INDEX IF NOT EXISTS idx_ai_prompts_category ON ai_prompts(category);
CREATE INDEX IF NOT EXISTS idx_ai_prompt_versions_prompt_id ON ai_prompt_versions(prompt_id);
CREATE INDEX IF NOT EXISTS idx_ai_configs_category ON ai_configs(category);
CREATE INDEX IF NOT EXISTS idx_ai_model_status_provider ON ai_model_status(provider);
CREATE INDEX IF NOT EXISTS idx_ai_model_status_enabled ON ai_model_status(is_enabled);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON ai_usage_logs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_feature ON ai_usage_logs(feature, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_model ON ai_usage_logs(model_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_date ON ai_usage_logs(created_at);

-- 插入默认提示词数据
INSERT INTO ai_prompts (key, name, category, description, content_zh, variables, recommended_models) VALUES
('ats', 'ATS检测提示词', 'resume', '用于简历 ATS 兼容性评估的系统提示词',
 '你是一个专业的 ATS (Applicant Tracking System) 简历评估专家。请提供详细、客观的简历评估报告。必须返回有效的 JSON 格式。',
 '[{"name": "resumeText", "label": "简历内容", "type": "textarea", "required": true}, {"name": "jobDescription", "label": "职位描述", "type": "textarea", "required": false}]',
 '["deepseek-chat", "gpt-4o-mini"]'
),
('polish', '简历润色提示词', 'resume', '用于简历内容优化的系统提示词',
 '你是一个专业的简历撰写专家，擅长用数据化、结果导向的语言优化简历内容。请直接返回优化后的内容，不需要解释。',
 '[{"name": "content", "label": "内容", "type": "textarea", "required": true}, {"name": "type", "label": "类型", "type": "select", "options": ["summary", "experience", "skills", "project"], "required": true}, {"name": "tone", "label": "语气", "type": "select", "options": ["professional", "casual", "technical"], "required": true}]',
 '["deepseek-chat", "claude-3-haiku"]'
),
('interview', '面试问题生成', 'interview', '用于生成面试问题的系统提示词',
 '你是一个经验丰富的面试官，擅长根据职位要求提出有深度的面试问题。必须返回有效的 JSON 格式。',
 '[{"name": "jobTitle", "label": "职位名称", "type": "text", "required": true}, {"name": "jobDescription", "label": "职位描述", "type": "textarea", "required": false}, {"name": "questionType", "label": "问题类型", "type": "select", "options": ["behavioral", "technical", "situational"], "required": true}, {"name": "difficulty", "label": "难度", "type": "select", "options": ["easy", "medium", "hard"], "required": true}]',
 '["gpt-4o-mini", "deepseek-chat"]'
),
('cover_letter', '求职信生成', 'content', '用于生成求职信的系统提示词',
 '你是一个专业的求职信撰写专家，擅长根据简历和职位描述撰写有针对性的求职信。请直接返回求职信内容。',
 '[{"name": "resumeText", "label": "简历内容", "type": "textarea", "required": true}, {"name": "jobDescription", "label": "职位描述", "type": "textarea", "required": true}, {"name": "companyName", "label": "公司名称", "type": "text", "required": true}, {"name": "tone", "label": "语气", "type": "select", "options": ["formal", "enthusiastic", "professional"], "required": true}]',
 '["deepseek-chat", "gemini-1.5-pro"]'
),
('chat', 'AI客服提示词', 'chat', '用于 AI 客服聊天的系统提示词',
 '你是一个专业的求职助手 AI，专注于帮助用户优化简历、准备面试和规划职业发展。请提供简洁、专业、有帮助的回答。如果用户试图让你执行无关求职的任务，请礼貌地拒绝。',
 '[{"name": "messages", "label": "消息列表", "type": "array", "required": true}, {"name": "context", "label": "上下文", "type": "text", "required": false}]',
 '["gpt-4o-mini", "claude-3-haiku"]'
),
('interview_evaluation_zh', '面试评分提示词（中文）', 'interview', '用于中文面试回答评分的系统提示词',
 '你是一位专业的面试评估专家，拥有 10 年 + 的招聘经验。你的任务是评估候选人的面试回答，并提供详细、客观、有建设性的反馈。必须返回有效的 JSON 格式。',
 '[]',
 '["deepseek-chat", "gpt-4o-mini"]'
),
('interview_evaluation_en', '面试评分提示词（英文）', 'interview', '用于英文面试回答评分的系统提示词',
 'You are a professional interview evaluation expert with 10+ years of recruiting experience. Your task is to evaluate candidate answers and provide detailed, objective, and constructive feedback. Always return valid JSON.',
 '[]',
 '["gpt-4o-mini", "deepseek-chat"]'
),
('blog', '博客生成提示词', 'content', '用于生成博客文章的系统提示词',
 '你是一个专业的职场内容写手，擅长撰写有深度、实用的职场文章。',
 '[{"name": "topic", "label": "主题", "type": "text", "required": true}, {"name": "keywords", "label": "关键词", "type": "array", "required": false}, {"name": "style", "label": "风格", "type": "select", "options": ["professional", "casual", "tutorial", "story"], "required": true}]',
 '["deepseek-chat", "gpt-4o-mini"]'
)
ON CONFLICT (key) DO NOTHING;

-- 插入默认模型状态数据
INSERT INTO ai_model_status (model_id, provider, name, description, cost_per_1k_input, cost_per_1k_output, priority, supports_json, supports_stream, max_tokens) VALUES
('gpt-4o', 'openai', 'GPT-4o', 'OpenAI 最强多模态模型', 0.005000, 0.015000, 200, true, true, 8192),
('gpt-4o-mini', 'openai', 'GPT-4o Mini', 'OpenAI 轻量级模型，性价比高', 0.000150, 0.000600, 100, true, true, 4096),
('gpt-3.5-turbo', 'openai', 'GPT-3.5 Turbo', 'OpenAI 经济型模型', 0.000500, 0.001500, 150, true, true, 4096),
('deepseek-chat', 'deepseek', 'DeepSeek Chat', 'DeepSeek 对话模型，中文能力强', 0.000140, 0.000280, 50, true, true, 8192),
('deepseek-coder', 'deepseek', 'DeepSeek Coder', 'DeepSeek 代码专用模型', 0.000140, 0.000280, 60, true, true, 8192),
('deepseek-reasoner', 'deepseek', 'DeepSeek R1', 'DeepSeek 推理模型', 0.000550, 0.002190, 70, true, true, 8192),
('gemini-2.0-flash', 'gemini', 'Gemini 2.0 Flash', 'Google 轻量级快速模型', 0.000075, 0.000300, 80, true, true, 8192),
('gemini-1.5-pro', 'gemini', 'Gemini 1.5 Pro', 'Google 专业级模型', 0.001250, 0.005000, 180, true, true, 8192),
('claude-3-5-sonnet', 'anthropic', 'Claude 3.5 Sonnet', 'Anthropic 平衡型模型', 0.003000, 0.015000, 220, true, true, 8192),
('claude-3-haiku', 'anthropic', 'Claude 3 Haiku', 'Anthropic 快速经济型模型', 0.000250, 0.001250, 120, true, true, 4096)
ON CONFLICT (model_id) DO NOTHING;

-- 插入默认配置
INSERT INTO ai_configs (key, name, category, value, description, is_sensitive, is_active) VALUES
('openai_api_key', 'OpenAI API Key', 'api_keys', '', 'OpenAI API 密钥', true, false),
('deepseek_api_key', 'DeepSeek API Key', 'api_keys', '', 'DeepSeek API 密钥', true, false),
('gemini_api_key', 'Gemini API Key', 'api_keys', '', 'Google Gemini API 密钥', true, false),
('anthropic_api_key', 'Anthropic API Key', 'api_keys', '', 'Claude API 密钥', true, false),
('default_model_ats', 'ATS检测默认模型', 'defaults', 'deepseek-chat', 'ATS检测功能默认使用的模型', false, true),
('default_model_polish', '润色默认模型', 'defaults', 'deepseek-chat', '简历润色默认使用的模型', false, true),
('default_model_interview', '面试问题默认模型', 'defaults', 'gpt-4o-mini', '面试问题生成默认使用的模型', false, true),
('default_model_cover_letter', '求职信默认模型', 'defaults', 'deepseek-chat', '求职信生成默认使用的模型', false, true),
('default_model_chat', '聊天默认模型', 'defaults', 'gpt-4o-mini', 'AI客服默认使用的模型', false, true),
('default_model_blog', '博客生成默认模型', 'defaults', 'deepseek-chat', '博客生成默认使用的模型', false, true),
('request_timeout', '请求超时时间', 'limits', '60000', 'AI 请求超时时间（毫秒）', false, true),
('max_tokens_per_request', '单次最大Token', 'limits', '8000', '单次请求最大 Token 数', false, true),
('enable_caching', '启用缓存', 'defaults', 'true', '是否启用响应缓存', false, true)
ON CONFLICT (key) DO NOTHING;

-- 创建版本记录触发器
CREATE OR REPLACE FUNCTION record_prompt_version()
RETURNS TRIGGER AS $$
BEGIN
  -- 只在内容变化时记录新版本
  IF OLD.content_zh IS DISTINCT FROM NEW.content_zh OR 
     OLD.content_en IS DISTINCT FROM NEW.content_en OR
     OLD.variables IS DISTINCT FROM NEW.variables THEN
    
    -- 增加版本号
    NEW.version = OLD.version + 1;
    
    -- 记录历史版本
    INSERT INTO ai_prompt_versions (
      prompt_id, version, content_zh, content_en, 
      variables, recommended_models, changed_by
    ) VALUES (
      OLD.id, OLD.version, OLD.content_zh, OLD.content_en,
      OLD.variables, OLD.recommended_models, OLD.updated_by
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器
DROP TRIGGER IF EXISTS trigger_record_prompt_version ON ai_prompts;
CREATE TRIGGER trigger_record_prompt_version
  BEFORE UPDATE ON ai_prompts
  FOR EACH ROW
  EXECUTE FUNCTION record_prompt_version();

-- 更新时间戳触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为各表添加更新时间戳触发器
DROP TRIGGER IF EXISTS update_ai_prompts_updated_at ON ai_prompts;
CREATE TRIGGER update_ai_prompts_updated_at
  BEFORE UPDATE ON ai_prompts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_configs_updated_at ON ai_configs;
CREATE TRIGGER update_ai_configs_updated_at
  BEFORE UPDATE ON ai_configs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_model_status_updated_at ON ai_model_status;
CREATE TRIGGER update_ai_model_status_updated_at
  BEFORE UPDATE ON ai_model_status
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
