# 关键词研究与 AI 图片生成系统 - 完整方案

## ✅ 已实现功能

### 1. 后台导航菜单
- **位置**: Admin.tsx 侧边栏
- **新增菜单项**: 「关键词研究」
- **子页面**:
  - 关键词研究工具 (`/admin/keywords`)
  - API 配置管理 (`/admin/keywords/settings`)

### 2. AI 图片生成服务
- **服务文件**: `backend/src/services/image/index.js`
- **API 路由**: `backend/src/api/images/index.js`
- **功能特性**:
  - 支持 DALL-E 3 生成配图
  - 降级方案: Pollinations.ai 免费生成
  - 自动保存到本地存储
  - 图片记录到数据库

### 3. 关键词研究系统
- **服务文件**: `backend/src/services/keyword/index.js`
- **API 路由**: `backend/src/api/keyword/index.js`
- **前端 Hook**: `src/hooks/useKeywords.ts`
- **研究面板**: `src/components/admin/KeywordResearchPanel.tsx`
- **管理页面**: `src/pages/admin/KeywordResearchTool.tsx`
- **配置页面**: `src/pages/admin/KeywordSettings.tsx`

### 4. 文章生成器集成
- AI 文章生成器右侧集成关键词研究面板
- 支持从关键词面板一键添加关键词
- 自动生成 AI 配图（替代 Unsplash）

## 📁 文件结构

```
backend/
├── src/
│   ├── services/
│   │   ├── keyword/index.js       # 关键词研究服务
│   │   └── image/index.js         # AI 图片生成服务
│   ├── api/
│   │   ├── keyword/index.js       # 关键词 API
│   │   ├── images/index.js        # 图片生成 API
│   │   └── admin/
│   │       ├── index.js           # 管理后台 API（含关键词配置）
│   │       └── content.js         # 内容生成 API（集成 AI 图片）
│   └── database/migrations/
│       ├── 003_keyword_research.sql   # 关键词表
│       └── 004_image_generation.sql   # 图片表

src/
├── hooks/
│   └── useKeywords.ts             # 关键词研究 Hook
├── components/admin/
│   ├── KeywordResearchPanel.tsx   # 关键词研究面板
│   └── AIArticleGenerator.tsx     # AI 文章生成器（已集成）
└── pages/admin/
    ├── KeywordSettings.tsx        # API 配置管理
    └── KeywordResearchTool.tsx    # 关键词研究工具页
```

## 🔌 API 端点

### 关键词研究 API
| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/keywords/research` | POST | 关键词研究 |
| `/api/keywords/long-tail` | POST | 生成长尾词 |
| `/api/keywords/analyze` | POST | 竞争分析 |
| `/api/keywords/configs` | GET/POST | API 配置管理 |
| `/api/keywords/stats` | GET | 统计数据 |

### AI 图片生成 API
| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/images/generate` | POST | 生成单张配图 |
| `/api/images/generate-batch` | POST | 批量生成配图 |
| `/api/images` | GET | 获取生成历史 |
| `/api/images/:id` | DELETE | 删除图片 |

### 管理后台 API
| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/admin/keyword-configs` | GET/POST/DELETE | 关键词配置管理 |
| `/api/admin/keyword-stats` | GET | 关键词统计 |
| `/api/admin/content/generate-image` | POST | 生成文章配图 |

## 🎨 UI 组件

### 关键词研究面板 (KeywordResearchPanel)
- 核心关键词输入
- 搜索量、竞争度展示
- 搜索意图标签
- 推荐高价值关键词
- 长尾词生成
- 竞争分析报告

### 关键词研究工具页 (KeywordResearchTool)
- 完整的关键词研究界面
- 关键词列表（表格展示）
- 长尾词列表
- 竞争分析卡片
- 数据导出功能

### API 配置管理页 (KeywordSettings)
- 多 API 源配置
- 加密存储 API Key
- 优先级设置
- 使用统计

## 🔧 配置说明

### 环境变量
```env
# 关键词 API 加密密钥
KEYWORD_API_ENCRYPTION_KEY=your-32-char-key

# 或共用
CONFIG_ENCRYPTION_KEY=your-32-char-key
```

### 支持的 API 提供商
1. **OpenAI** (默认) - 使用 GPT-4o/DALL-E 3
2. **DataForSEO** - 专业 SEO 数据
3. **SerpAPI** - Google 搜索结果
4. **SEMrush/Ahrefs** - 预留接口

## 🚀 使用流程

### 关键词研究流程
1. 进入后台 → 关键词研究
2. 输入核心关键词（如「简历优化」）
3. 点击「开始研究」
4. 查看推荐词、搜索量、竞争度
5. 点击关键词复制使用
6. 导出数据或生成长尾词

### AI 文章生成流程
1. 进入内容管理 → 文章生成
2. 输入文章主题
3. 在右侧关键词面板搜索相关词
4. 点击添加关键词到文章
5. 开启「自动配图」选项
6. 生成文章（自动使用 AI 生成配图）

### API 配置流程
1. 进入 AI 配置 → 关键词 API
2. 点击「添加配置」
3. 选择提供商（如 DataForSEO）
4. 输入 API Key
5. 设置优先级
6. 保存后自动生效

## 📊 数据库表

### keyword_api_configs
API 配置表，支持多源配置

### keywords
关键词库表，存储搜索量、竞争度等数据

### keyword_research_logs
研究日志表，记录查询历史

### generated_images
AI 生成图片表，记录生成的配图

## 🔄 降级策略

### 关键词研究降级
1. 优先使用配置的第三方 API
2. 失败后自动降级到 OpenAI
3. 缓存已查询结果 24 小时

### 图片生成降级
1. 优先使用 DALL-E 3 (OpenAI)
2. API 不可用时降级到 Pollinations.ai
3. 支持保存失败时返回原始 URL

## 📈 后续扩展

1. **关键词排名追踪** - 定时检查关键词排名
2. **竞争对手分析** - 输入 URL 分析对手关键词
3. **内容差距分析** - 对比目标网站覆盖度
4. **批量图片生成** - 为多篇文章批量生成配图
