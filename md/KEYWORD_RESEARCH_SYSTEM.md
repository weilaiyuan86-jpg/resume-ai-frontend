# 关键词研究与 SEO 分析系统

## 系统概述

基于 AI 的关键词研究系统，支持自动发现关键词、长尾词生成、竞争分析，并可配置多个关键词研究 API 源（无需代码更改）。

## 架构设计

### 1. 后端服务

```
backend/src/services/keyword/index.js    # 关键词研究服务核心
backend/src/api/keyword/index.js         # 关键词研究 API 路由
backend/src/api/admin/index.js           # 管理后台 API（含关键词配置）
```

#### 关键词服务特性
- **多 API 适配器模式**：类似 AI 服务，支持多种关键词 API 源
- **自动降级**：优先使用专业 API，失败时降级到 OpenAI
- **加密存储**：API Key 使用 AES-256-GCM 加密
- **缓存机制**：24小时缓存避免重复请求
- **使用统计**：记录请求数、成功率、成本

### 2. 前端组件

```
src/hooks/useKeywords.ts                      # 关键词研究 Hook
src/components/admin/KeywordResearchPanel.tsx # 关键词研究面板
src/pages/admin/KeywordSettings.tsx           # API 配置管理页面
src/components/AIArticleGenerator.tsx         # 集成关键词研究的 AI 生成器
```

## 功能特性

### 1. 关键词研究 API

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/keywords/research` | POST | 关键词研究，发现相关关键词 |
| `/api/keywords/long-tail` | POST | 生成长尾关键词 |
| `/api/keywords/analyze` | POST | 分析关键词竞争度 |
| `/api/keywords/search` | GET | 搜索已有关键词 |
| `/api/keywords/configs` | GET/POST | 获取/保存 API 配置 |
| `/api/keywords/stats` | GET | 获取统计数据 |
| `/api/admin/keyword-configs` | GET/POST/DELETE | 管理后台配置接口 |
| `/api/admin/keyword-stats` | GET | 管理后台统计接口 |

### 2. 支持的 API 提供商

- **OpenAI** (默认)：使用 GPT 模型生成关键词
- **DataForSEO**：专业 SEO 数据 API
- **SerpAPI**：Google 搜索结果 API
- **SEMrush**：专业 SEO 工具 API（预留）
- **Ahrefs**：知名 SEO 分析 API（预留）
- **Google Ads**：Google 广告关键词规划师（预留）

### 3. 数据模型

#### keyword_api_configs - API 配置表
```sql
- id, name, provider, api_key, api_secret
- base_url, config_json
- rate_limit_per_day, monthly_budget, current_usage
- is_active, is_default, priority
- total_requests, success_rate, last_used_at
```

#### keywords - 关键词库表
```sql
- keyword, language, country
- search_volume, cpc, competition, competition_level
- trend_12m, trend_direction
- difficulty_score, opportunity_score
- intent (informational/transactional/navigational)
```

#### keyword_research_logs - 研究日志表
```sql
- api_config_id, query_type, query_params
- response_data, keywords_found, cost_usd
- response_time_ms, status
```

## 配置管理

### 添加新 API 配置（无需代码更改）

1. 访问 `/admin/keywords` 管理页面
2. 点击"添加配置"
3. 选择提供商、填写 API Key
4. 设置优先级和限制
5. 保存后系统自动生效

### 优先级配置

- 数字越小优先级越高（1 > 10 > 100）
- 系统按优先级选择可用的 API
- 如果当前 API 失败，自动尝试下一个

## UI 集成

### AI 文章生成器右侧关键词面板

```tsx
// 自动显示在文章生成表单右侧
<KeywordResearchPanel
  onKeywordSelect={handleKeywordSelect}
  selectedKeywords={selectedKeywords}
  initialKeyword={topic}
/>
```

功能：
- 输入核心词自动研究相关关键词
- 显示搜索量、竞争度、搜索意图
- 推荐高搜索量低竞争的关键词
- 一键添加关键词到文章
- 生成长尾词列表
- 查看竞争分析报告

## 使用流程

1. **打开 AI 文章生成器** → 右侧自动显示关键词研究面板
2. **输入核心关键词** → 点击搜索图标或按回车
3. **查看研究结果** → 浏览推荐词、搜索量、竞争度
4. **点击添加关键词** → 自动填充到关键词输入框
5. **生成长尾词** → 获取更多细分关键词
6. **继续文章生成** → 基于研究的关键词生成 SEO 优化文章

## 数据库迁移

```sql
-- 已存在于 backend/src/database/migrations/003_keyword_research.sql
-- 运行迁移：
psql -d your_database -f backend/src/database/migrations/003_keyword_research.sql
```

## 环境变量

```env
# 关键词 API 加密密钥
KEYWORD_API_ENCRYPTION_KEY=your-secure-32-char-key

# 或共用配置加密密钥
CONFIG_ENCRYPTION_KEY=your-secure-32-char-key
```

## 后续扩展

1. **专业 API 适配器**：实现 SEMrush/Ahrefs 的具体 API 调用
2. **关键词排名追踪**：定时检查关键词排名变化
3. **竞争对手分析**：输入竞争对手 URL 分析其关键词
4. **内容差距分析**：对比目标网站与自己网站的关键词覆盖
