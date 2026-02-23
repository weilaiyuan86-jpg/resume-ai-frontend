# AI 管理系统架构设计

## 📋 需求分析

### 核心功能
1. **提示词管理** - 后台可修改、版本控制、回滚
2. **模型配置** - 动态配置 API Keys、启用/禁用模型
3. **用量监控** - Token 统计、成本分析、实时看板
4. **前端模型选择器** - 用户可自选模型

---

## 🏗️ 系统架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层                                     │
│  ├─ 管理后台 /admin/ai                                          │
│  │   ├─ 提示词管理页面                                           │
│  │   ├─ 模型配置页面                                             │
│  │   └─ 用量统计看板                                             │
│  └─ 用户端模型选择器                                              │
│      └─ 悬浮模型切换按钮                                          │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       后端 API 层                                │
│  ├─ /api/admin/ai/prompts       提示词 CRUD + 版本               │
│  ├─ /api/admin/ai/config        AI 配置管理                      │
│  ├─ /api/admin/ai/usage         用量统计                         │
│  ├─ /api/admin/ai/models        模型管理                         │
│  ├─ /api/ai/models              用户可用模型列表                  │
│  └─ /api/ai/*                   现有 AI 接口（增强）              │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       数据层                                     │
│  ├─ ai_prompts          提示词表（支持 JSON/History）            │
│  ├─ ai_prompt_versions  提示词版本历史                          │
│  ├─ ai_configs          动态配置表（API Keys 等）                │
│  ├─ ai_usage_logs       用量日志表                              │
│  └─ ai_model_status     模型状态表                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ 数据库模型设计

### 1. AI 提示词表 (ai_prompts)

```sql
CREATE TABLE ai_prompts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             VARCHAR(100) NOT NULL UNIQUE,     -- 提示词标识: ats, polish, interview...
  name            VARCHAR(200) NOT NULL,            -- 显示名称: "ATS检测提示词"
  category        VARCHAR(50) NOT NULL,             -- 分类: resume, interview, content, chat
  description     TEXT,                              -- 用途说明
  
  -- 提示词内容（多语言）
  content_zh      TEXT NOT NULL,                    -- 中文提示词
  content_en      TEXT,                             -- 英文提示词（可选）
  
  -- 变量定义（用于前端表单生成）
  variables       JSONB DEFAULT '[]',               -- [{name, label, type, required, default}]
  
  -- 模型推荐配置
  recommended_models JSONB DEFAULT '[]',            -- ["deepseek-chat", "gpt-4o-mini"]
  
  -- 版本控制
  version         INTEGER DEFAULT 1,                -- 当前版本号
  is_active       BOOLEAN DEFAULT true,             -- 是否启用
  
  -- 元数据
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID REFERENCES users(id),
  updated_by      UUID REFERENCES users(id)
);

-- 初始数据
INSERT INTO ai_prompts (key, name, category, content_zh, variables, recommended_models) VALUES
('ats', 'ATS检测提示词', 'resume', 
 '你是一个专业的 ATS 简历评估专家...', 
 '[{"name": "resumeText", "label": "简历内容", "type": "textarea", "required": true}]',
 '["deepseek-chat", "gpt-4o-mini"]'),

('polish', '简历润色提示词', 'resume',
 '你是一个专业的简历撰写专家...',
 '[{"name": "content", "label": "内容", "type": "textarea", "required": true}, {"name": "type", "label": "类型", "type": "select", "options": ["summary", "experience"]}]',
 '["deepseek-chat", "claude-3-haiku"]'),

('interview', '面试问题生成', 'interview',
 '你是一个经验丰富的面试官...',
 '[{"name": "jobTitle", "label": "职位名称", "type": "text", "required": true}]',
 '["gpt-4o-mini", "deepseek-chat"]'),

('cover_letter', '求职信生成', 'content',
 '你是一个专业的求职信撰写专家...',
 '[{"name": "resumeText", "label": "简历内容", "type": "textarea", "required": true}]',
 '["deepseek-chat", "gemini-1.5-pro"]'),

('chat', 'AI客服提示词', 'chat',
 '你是一个专业的求职助手 AI...',
 '[{"name": "context", "label": "上下文", "type": "text"}]',
 '["gpt-4o-mini", "claude-3-haiku"]');
```

### 2. 提示词版本历史表 (ai_prompt_versions)

```sql
CREATE TABLE ai_prompt_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id       UUID NOT NULL REFERENCES ai_prompts(id) ON DELETE CASCADE,
  version         INTEGER NOT NULL,
  
  -- 版本内容
  content_zh      TEXT NOT NULL,
  content_en      TEXT,
  variables       JSONB DEFAULT '[]',
  recommended_models JSONB DEFAULT '[]',
  
  -- 版本元数据
  change_note     VARCHAR(500),                    -- 变更说明
  changed_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(prompt_id, version)
);

-- 自动记录版本触发器
CREATE OR REPLACE FUNCTION record_prompt_version()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO ai_prompt_versions (
    prompt_id, version, content_zh, content_en, 
    variables, recommended_models, changed_by
  ) VALUES (
    NEW.id, NEW.version, NEW.content_zh, NEW.content_en,
    NEW.variables, NEW.recommended_models, NEW.updated_by
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 3. AI 动态配置表 (ai_configs)

```sql
CREATE TABLE ai_configs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             VARCHAR(100) NOT NULL UNIQUE,     -- 配置项: openai_key, default_model...
  name            VARCHAR(200) NOT NULL,            -- 显示名称
  category        VARCHAR(50) NOT NULL,             -- 分类: api_keys, defaults, limits
  
  -- 配置值（加密存储敏感信息）
  value           TEXT NOT NULL,                    -- 配置值（API Key 加密存储）
  value_encrypted BOOLEAN DEFAULT false,            -- 是否加密
  
  -- 配置说明
  description     TEXT,
  is_sensitive    BOOLEAN DEFAULT false,            -- 是否敏感（如 API Key）
  
  -- 状态
  is_active       BOOLEAN DEFAULT true,
  
  -- 元数据
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_by      UUID REFERENCES users(id)
);

-- 初始配置
INSERT INTO ai_configs (key, name, category, value, description, is_sensitive) VALUES
('openai_api_key', 'OpenAI API Key', 'api_keys', '', 'OpenAI API 密钥', true),
('deepseek_api_key', 'DeepSeek API Key', 'api_keys', '', 'DeepSeek API 密钥', true),
('gemini_api_key', 'Gemini API Key', 'api_keys', '', 'Google Gemini API 密钥', true),
('anthropic_api_key', 'Anthropic API Key', 'api_keys', '', 'Claude API 密钥', true),
('default_model_ats', 'ATS检测默认模型', 'defaults', 'deepseek-chat', 'ATS检测功能默认使用的模型', false),
('default_model_polish', '润色默认模型', 'defaults', 'deepseek-chat', '简历润色默认使用的模型', false),
('default_model_chat', '聊天默认模型', 'defaults', 'gpt-4o-mini', 'AI客服默认使用的模型', false),
('request_timeout', '请求超时时间', 'limits', '60000', 'AI 请求超时时间（毫秒）', false),
('max_tokens_per_request', '单次最大Token', 'limits', '8000', '单次请求最大 Token 数', false),
('enable_caching', '启用缓存', 'defaults', 'true', '是否启用响应缓存', false);
```

### 4. 模型状态表 (ai_model_status)

```sql
CREATE TABLE ai_model_status (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id        VARCHAR(100) NOT NULL UNIQUE,     -- 模型ID: gpt-4o-mini, deepseek-chat...
  provider        VARCHAR(50) NOT NULL,             -- 提供商: openai, deepseek, gemini...
  name            VARCHAR(200) NOT NULL,            -- 显示名称
  
  -- 状态控制
  is_enabled      BOOLEAN DEFAULT true,             -- 是否启用
  is_available    BOOLEAN DEFAULT false,            -- 当前是否可用（API检测）
  priority        INTEGER DEFAULT 100,              -- 优先级（越小越优先）
  
  -- 成本配置
  cost_per_1k_input  DECIMAL(10, 6) DEFAULT 0,      -- 每1K输入token成本($)
  cost_per_1k_output DECIMAL(10, 6) DEFAULT 0,      -- 每1K输出token成本($)
  
  -- 限制配置
  daily_limit     INTEGER DEFAULT NULL,             -- 每日限制（可选）
  
  -- 能力配置
  supports_json   BOOLEAN DEFAULT true,
  supports_stream BOOLEAN DEFAULT true,
  max_tokens      INTEGER DEFAULT 4096,
  
  -- 元数据
  description     TEXT,
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  last_check_at   TIMESTAMPTZ                       -- 最后可用性检查时间
);

-- 初始数据
INSERT INTO ai_model_status (model_id, provider, name, cost_per_1k_input, cost_per_1k_output, priority) VALUES
('gpt-4o', 'openai', 'GPT-4o', 0.005000, 0.015000, 200),
('gpt-4o-mini', 'openai', 'GPT-4o Mini', 0.000150, 0.000600, 100),
('gpt-3.5-turbo', 'openai', 'GPT-3.5 Turbo', 0.000500, 0.001500, 150),
('deepseek-chat', 'deepseek', 'DeepSeek Chat', 0.000140, 0.000280, 50),
('deepseek-coder', 'deepseek', 'DeepSeek Coder', 0.000140, 0.000280, 60),
('deepseek-reasoner', 'deepseek', 'DeepSeek R1', 0.000550, 0.002190, 70),
('gemini-2.0-flash', 'gemini', 'Gemini 2.0 Flash', 0.000075, 0.000300, 80),
('gemini-1.5-pro', 'gemini', 'Gemini 1.5 Pro', 0.001250, 0.005000, 180),
('claude-3-5-sonnet', 'anthropic', 'Claude 3.5 Sonnet', 0.003000, 0.015000, 220),
('claude-3-haiku', 'anthropic', 'Claude 3 Haiku', 0.000250, 0.001250, 120);
```

### 5. 用量日志表 (ai_usage_logs)

```sql
CREATE TABLE ai_usage_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- 请求信息
  request_id      VARCHAR(100) NOT NULL,            -- 请求ID
  user_id         UUID REFERENCES users(id),         -- 用户ID（可选）
  session_id      VARCHAR(100),                      -- 会话ID
  
  -- 功能信息
  feature         VARCHAR(50) NOT NULL,             -- 功能: ats, polish, interview, chat...
  prompt_id       UUID REFERENCES ai_prompts(id),   -- 使用的提示词
  
  -- 模型信息
  model_id        VARCHAR(100) NOT NULL,            -- 使用的模型
  provider        VARCHAR(50) NOT NULL,             -- 提供商
  
  -- Token 统计
  prompt_tokens   INTEGER DEFAULT 0,                -- 输入 token 数
  completion_tokens INTEGER DEFAULT 0,              -- 输出 token 数
  total_tokens    INTEGER DEFAULT 0,                -- 总 token 数
  
  -- 成本计算
  cost_usd        DECIMAL(10, 6) DEFAULT 0,         -- 成本（美元）
  
  -- 性能指标
  latency_ms      INTEGER,                          -- 响应时间（毫秒）
  
  -- 请求结果
  status          VARCHAR(20) NOT NULL,             -- success, error, timeout
  error_code      VARCHAR(50),                      -- 错误代码（如有）
  cached          BOOLEAN DEFAULT false,            -- 是否命中缓存
  
  -- 原始数据（可选，用于调试）
  request_body    JSONB,                            -- 请求内容（脱敏）
  response_summary TEXT,                            -- 响应摘要
  
  -- 时间戳
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 索引优化
CREATE INDEX idx_ai_usage_user ON ai_usage_logs(user_id, created_at);
CREATE INDEX idx_ai_usage_feature ON ai_usage_logs(feature, created_at);
CREATE INDEX idx_ai_usage_model ON ai_usage_logs(model_id, created_at);
CREATE INDEX idx_ai_usage_date ON ai_usage_logs(created_at);
```

---

## 🔌 后端 API 设计

### 管理后台 API

```javascript
// ===== 提示词管理 =====

// 获取所有提示词
GET /api/admin/ai/prompts
Response: {
  success: true,
  data: [{
    id, key, name, category, description,
    content_zh, content_en, variables, recommended_models,
    version, is_active, updated_at
  }]
}

// 获取单个提示词详情
GET /api/admin/ai/prompts/:id

// 更新提示词（自动创建新版本）
PUT /api/admin/ai/prompts/:id
Body: {
  content_zh: string,
  content_en?: string,
  variables?: Array,
  recommended_models?: string[],
  change_note: string,  // 变更说明（必填）
  is_active?: boolean
}

// 获取提示词版本历史
GET /api/admin/ai/prompts/:id/versions
Response: {
  data: [{
    id, version, content_zh, content_en,
    change_note, changed_by, created_at
  }]
}

// 回滚到指定版本
POST /api/admin/ai/prompts/:id/rollback
Body: { version: number }

// 预览提示词效果（测试）
POST /api/admin/ai/prompts/:id/test
Body: {
  variables: {},  // 变量值
  model_id?: string
}

// ===== 模型配置 =====

// 获取模型列表（管理后台）
GET /api/admin/ai/models
Response: {
  data: [{
    id, model_id, provider, name, is_enabled, is_available,
    cost_per_1k_input, cost_per_1k_output, priority,
    supports_json, supports_stream, daily_limit
  }]
}

// 更新模型配置
PUT /api/admin/ai/models/:id
Body: {
  is_enabled?: boolean,
  priority?: number,
  daily_limit?: number | null,
  cost_per_1k_input?: number,
  cost_per_1k_output?: number
}

// 测试模型可用性
POST /api/admin/ai/models/:id/test
Response: {
  data: {
    available: boolean,
    latency_ms: number,
    error?: string
  }
}

// ===== AI 配置管理 =====

// 获取所有配置
GET /api/admin/ai/configs
Response: {
  data: [{
    id, key, name, category, value, value_encrypted,
    description, is_sensitive, is_active
  }]
}

// 更新配置（API Keys 等）
PUT /api/admin/ai/configs/:id
Body: {
  value: string,
  is_active?: boolean
}

// 批量更新配置
PUT /api/admin/ai/configs/batch
Body: {
  configs: [{ key, value }]
}

// ===== 用量统计 =====

// 获取用量概览（今日/本周/本月）
GET /api/admin/ai/usage/dashboard
Response: {
  data: {
    today: { requests, tokens, cost_usd },
    this_week: { requests, tokens, cost_usd, trend: +12% },
    this_month: { requests, tokens, cost_usd },
    
    // 模型分布
    by_model: [{ model_id, requests, cost_usd }],
    
    // 功能分布
    by_feature: [{ feature, requests, cost_usd }],
    
    // 实时（最近1小时）
    realtime: {
      requests_per_minute: [12, 15, 8, ...],
      cost_per_hour: 0.05
    }
  }
}

// 获取详细用量列表
GET /api/admin/ai/usage/logs
Query: {
  start_date?: ISOString,
  end_date?: ISOString,
  model_id?: string,
  feature?: string,
  user_id?: string,
  status?: 'success' | 'error',
  page?: number,
  limit?: number
}

// 获取用量趋势（图表数据）
GET /api/admin/ai/usage/trends
Query: {
  period: 'day' | 'week' | 'month',
  group_by: 'model' | 'feature' | 'provider'
}
Response: {
  data: {
    labels: ['2024-01-01', '2024-01-02', ...],
    datasets: [{
      label: 'gpt-4o-mini',
      data: [100, 150, 120, ...]
    }]
  }
}

// 导出用量报表
GET /api/admin/ai/usage/export
Query: { format: 'csv' | 'xlsx', start_date, end_date }
```

### 用户端 API（增强）

```javascript
// 获取可用模型列表（用户端）
GET /api/ai/models
Query: { feature?: 'ats' | 'polish' | 'chat' }
Response: {
  data: [{
    id: "deepseek-chat",
    name: "DeepSeek Chat",
    provider: "deepseek",
    description: "中文能力强，性价比高",
    cost_hint: "low" | "medium" | "high",
    recommended: true,  // 是否推荐
    supports_stream: true
  }]
}

// 现有 AI 接口增强 - 支持 modelId 参数
POST /api/ai/ats-check
Body: {
  resumeText: string,
  jobDescription?: string,
  language: 'zh' | 'en',
  modelId?: string  // 新增：用户指定模型
}
```

---

## 🎨 前端界面设计

### 1. AI 管理后台布局

```
/admin/ai
├── /prompts                    # 提示词管理
│   ├── 列表页：分类筛选、快速编辑
│   └── 编辑页：版本对比、预览测试、回滚
├── /models                     # 模型管理
│   ├── 模型卡片：状态开关、优先级拖拽
│   └── API 配置：Key 管理、可用性测试
├── /usage                      # 用量统计
│   ├── 数据看板：今日/本周/本月
│   ├── 趋势图表：按模型/功能/时间
│   └── 明细列表：请求日志、导出报表
└── /settings                   # 全局设置
    ├── 默认模型配置
    ├── 限流设置
    └── 缓存策略
```

### 2. 用户端模型选择器

```
┌─────────────────────────────────┐
│  📝 ATS 简历检测                  │
├─────────────────────────────────┤
│                                 │
│  [简历输入区域]                  │
│                                 │
│  ┌─────────────────────────┐   │
│  │ 🤖 选择 AI 模型 ▼        │   │
│  ├─────────────────────────┤   │
│  │ ⭐ DeepSeek Chat        │   │  ← 推荐（中文场景）
│  │    中文优化 · 成本低      │   │
│  ├─────────────────────────┤   │
│  │ GPT-4o Mini             │   │
│  │    速度快 · 通用性强      │   │
│  ├─────────────────────────┤   │
│  │ Claude 3.5 Sonnet       │   │
│  │    质量高 · 适合复杂场景  │   │
│  └─────────────────────────┘   │
│                                 │
│  [开始检测]                      │
│                                 │
└─────────────────────────────────┘
```

---

## 💾 存储方案

### 敏感信息加密

```javascript
// 加密 API Keys
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.CONFIG_ENCRYPTION_KEY; // 32字节
const IV_LENGTH = 16;

function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
}

function decrypt(encryptedData) {
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    Buffer.from(ENCRYPTION_KEY),
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

---

## 🔒 权限控制

```javascript
// 路由权限
const AI_PERMISSIONS = {
  'ai.prompts.read': '查看提示词',
  'ai.prompts.write': '编辑提示词',
  'ai.prompts.rollback': '回滚提示词',
  'ai.configs.read': '查看配置',
  'ai.configs.write': '修改配置（API Keys）',
  'ai.models.manage': '管理模型',
  'ai.usage.read': '查看用量统计',
};

// 角色分配
const ROLES = {
  admin: ['ai.*'],           // 全部权限
  editor: [                   // 内容编辑
    'ai.prompts.read',
    'ai.prompts.write',
    'ai.usage.read'
  ],
  viewer: [                   // 只读
    'ai.prompts.read',
    'ai.usage.read'
  ]
};
```

---

## 📊 性能优化

1. **缓存策略**
   - 提示词缓存：Redis，5 分钟
   - 配置缓存：内存，热更新
   - 用量统计：物化视图，每小时更新

2. **异步处理**
   - 用量日志：写入消息队列，批量入库
   - 成本计算：定时任务，每小时汇总

3. **数据库优化**
   - 用量表按月分区
   - 自动归档 90 天前数据

---

## 🚀 实施建议

### 第一阶段（本周）：基础功能
1. 创建数据库表
2. 实现提示词 CRUD + 版本
3. 实现 API Key 配置

### 第二阶段（下周）：用户功能
1. 前端模型选择器
2. 用量日志记录
3. 基础统计看板

### 第三阶段（第三周）：高级功能
1. 趋势图表
2. 智能推荐
3. 告警通知

需要我先实现哪一部分代码？
