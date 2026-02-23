-- 关键词研究系统数据库迁移
-- Migration: 003_keyword_research

-- 1. 关键词 API 配置表（支持多接口源）
CREATE TABLE IF NOT EXISTS keyword_api_configs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL,           -- 配置名称：如"SEMrush主账号"
  provider        VARCHAR(50) NOT NULL,            -- 提供商：semrush, ahrefs, google_ads, dataforseo, serpapi, openai
  api_key         TEXT NOT NULL,                   -- API Key（加密存储）
  api_secret      TEXT,                            -- API Secret（如需要）
  base_url        VARCHAR(500),                    -- 自定义 API 地址
  
  -- 配置参数（JSON 格式，存储额外配置）
  config_json     JSONB DEFAULT '{}',
  
  -- 限流配置
  rate_limit_per_day INTEGER DEFAULT 1000,         -- 每日限制请求数
  rate_limit_per_minute INTEGER DEFAULT 10,        -- 每分钟限制请求数
  
  -- 成本和额度
  monthly_budget  DECIMAL(10, 2),                  -- 月度预算
  current_usage   DECIMAL(10, 2) DEFAULT 0,        -- 当前使用金额
  
  -- 状态
  is_active       BOOLEAN DEFAULT true,
  is_default      BOOLEAN DEFAULT false,           -- 是否为默认配置
  priority        INTEGER DEFAULT 100,             -- 优先级（数字越小越优先）
  
  -- 统计
  total_requests  INTEGER DEFAULT 0,
  success_rate    DECIMAL(5, 2) DEFAULT 100.00,    -- 成功率
  last_used_at    TIMESTAMPTZ,
  
  -- 元数据
  description     TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID
);

-- 2. 关键词库表
CREATE TABLE IF NOT EXISTS keywords (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword         VARCHAR(500) NOT NULL,
  language        VARCHAR(10) DEFAULT 'zh',        -- zh, en
  country         VARCHAR(10) DEFAULT 'us',        -- us, cn, uk, ca 等
  
  -- 搜索数据（来自 API）
  search_volume   INTEGER,                         -- 月搜索量
  cpc             DECIMAL(10, 2),                  -- 每次点击费用
  competition     DECIMAL(3, 2),                   -- 竞争度 0-1
  competition_level VARCHAR(20),                   -- low, medium, high
  
  -- 趋势数据
  trend_12m       JSONB,                           -- 12个月趋势数据
  trend_direction VARCHAR(20),                     -- up, down, stable
  
  -- 相关数据
  difficulty_score INTEGER,                        -- SEO 难度分数 0-100
  opportunity_score INTEGER,                       -- 机会分数 0-100
  
  -- 来源
  source_api_id   UUID REFERENCES keyword_api_configs(id),
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- 状态
  is_active       BOOLEAN DEFAULT true,
  is_monitored    BOOLEAN DEFAULT false,           -- 是否持续监控
  
  -- 分类标签
  category        VARCHAR(100),
  tags            TEXT[],
  intent          VARCHAR(50),                     -- informational, transactional, navigational
  
  -- 唯一约束
  UNIQUE(keyword, language, country),
  
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 长尾词表
CREATE TABLE IF NOT EXISTS long_tail_keywords (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_keyword_id UUID REFERENCES keywords(id) ON DELETE CASCADE,
  keyword         VARCHAR(500) NOT NULL,
  
  -- 搜索数据
  search_volume   INTEGER,
  cpc             DECIMAL(10, 2),
  competition     DECIMAL(3, 2),
  difficulty_score INTEGER,
  
  -- 特征
  word_count      INTEGER,                         -- 词数
  is_question     BOOLEAN DEFAULT false,           -- 是否是问题型关键词
  has_location    BOOLEAN DEFAULT false,           -- 是否包含地理位置
  
  -- 推荐度
  relevance_score DECIMAL(3, 2),                   -- 相关度分数
  recommendation_score INTEGER,                    -- 推荐分数
  
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 关键词组（用于批量管理和文章生成）
CREATE TABLE IF NOT EXISTS keyword_groups (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(200) NOT NULL,
  description     TEXT,
  
  -- SEO 目标
  target_language VARCHAR(10) DEFAULT 'zh',
  target_country  VARCHAR(10) DEFAULT 'us',
  target_category VARCHAR(100),
  
  -- 策略
  strategy_type   VARCHAR(50),                     -- informational, commercial, brand
  priority        INTEGER DEFAULT 100,
  
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID
);

-- 5. 关键词组关联表
CREATE TABLE IF NOT EXISTS keyword_group_items (
  group_id        UUID REFERENCES keyword_groups(id) ON DELETE CASCADE,
  keyword_id      UUID REFERENCES keywords(id) ON DELETE CASCADE,
  
  -- 在组中的配置
  is_primary      BOOLEAN DEFAULT false,           -- 是否主推关键词
  target_rank     INTEGER,                         -- 目标排名
  notes           TEXT,
  
  added_at        TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (group_id, keyword_id)
);

-- 6. 关键词研究历史记录
CREATE TABLE IF NOT EXISTS keyword_research_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_config_id   UUID REFERENCES keyword_api_configs(id),
  
  -- 请求信息
  query_type      VARCHAR(50),                     -- research, volume, difficulty, suggestions
  query_params    JSONB,                           -- 查询参数
  
  -- 响应信息
  response_data   JSONB,                           -- 响应数据（可存储部分或摘要）
  keywords_found  INTEGER,                         -- 发现的关键词数量
  
  -- 成本和性能
  cost_usd        DECIMAL(10, 4),                  -- 本次请求成本
  response_time_ms INTEGER,                        -- 响应时间
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'success',   -- success, error, timeout
  error_message   TEXT,
  
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 竞争对手关键词分析
CREATE TABLE IF NOT EXISTS competitor_keywords (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competitor_url  VARCHAR(500) NOT NULL,
  keyword_id      UUID REFERENCES keywords(id),
  
  -- 排名数据
  rank_position   INTEGER,
  estimated_traffic INTEGER,                       -- 预估流量
  
  -- 页面信息
  page_title      VARCHAR(300),
  page_url        VARCHAR(500),
  
  analyzed_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_keywords_keyword ON keywords(keyword);
CREATE INDEX IF NOT EXISTS idx_keywords_language ON keywords(language);
CREATE INDEX IF NOT EXISTS idx_keywords_competition ON keywords(competition);
CREATE INDEX IF NOT EXISTS idx_keywords_volume ON keywords(search_volume);
CREATE INDEX IF NOT EXISTS idx_keywords_difficulty ON keywords(difficulty_score);
CREATE INDEX IF NOT EXISTS idx_long_tail_parent ON long_tail_keywords(parent_keyword_id);
CREATE INDEX IF NOT EXISTS idx_keyword_groups_name ON keyword_groups(name);
CREATE INDEX IF NOT EXISTS idx_research_logs_api ON keyword_research_logs(api_config_id);
CREATE INDEX IF NOT EXISTS idx_research_logs_created ON keyword_research_logs(created_at);

-- 插入默认 API 配置示例
INSERT INTO keyword_api_configs (name, provider, api_key, description, is_active, config_json) VALUES
('OpenAI 关键词生成', 'openai', '', '使用 OpenAI 生成关键词建议', true, '{"model": "gpt-4o-mini"}'),
('DataForSEO', 'dataforseo', '', 'DataForSEO API 关键词数据', false, '{"endpoint": "keywords_data"}'),
('SerpAPI', 'serpapi', '', 'Google 搜索结果 API', false, '{"engine": "google"}')
ON CONFLICT DO NOTHING;

-- 插入示例关键词组
INSERT INTO keyword_groups (name, description, target_language, target_category, strategy_type) VALUES
('求职简历优化', '与简历优化相关的核心关键词', 'zh', 'resume', 'informational'),
('面试技巧', '面试准备和技巧相关关键词', 'zh', 'interview', 'informational'),
('签证移民', 'OPT、H1B、绿卡相关关键词', 'zh', 'visa', 'informational')
ON CONFLICT DO NOTHING;

-- 更新时间戳触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_keyword_api_configs_updated_at ON keyword_api_configs;
CREATE TRIGGER update_keyword_api_configs_updated_at
  BEFORE UPDATE ON keyword_api_configs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_keywords_updated_at ON keywords;
CREATE TRIGGER update_keywords_updated_at
  BEFORE UPDATE ON keywords
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_keyword_groups_updated_at ON keyword_groups;
CREATE TRIGGER update_keyword_groups_updated_at
  BEFORE UPDATE ON keyword_groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
