# AI 服务多模型重构完成报告

## 📋 变更摘要

✅ **已完成** AI 服务的重构，从单一 OpenAI 支持升级为多模型架构。

## 🏗️ 架构变更

### 之前
```
ai-backend/ (独立微服务 - 已删除)
  └─ 简单的 OpenAI 代理

backend/ (主服务)
  └─ 直接调用 OpenAI API
```

### 之后
```
backend/src/services/ai/
  ├─ adapters/
  │   ├─ base.js          # 适配器基类
  │   ├─ openai.js        # OpenAI 适配器
  │   ├─ deepseek.js      # DeepSeek 适配器
  │   ├─ gemini.js        # Google Gemini 适配器
  │   └─ anthropic.js     # Claude 适配器
  ├─ prompts/
  │   └─ index.js         # 提示词管理
  ├─ utils/
  │   └─ index.js         # 工具函数
  └─ index.js             # AI 服务管理器

backend/src/config/ai.js   # 模型配置
```

## 🎯 支持的模型

| 提供商 | 模型 | 特点 | 适用场景 |
|--------|------|------|----------|
| **OpenAI** | gpt-4o | 最强多模态 | 复杂任务 |
| **OpenAI** | gpt-4o-mini | 性价比高 | 默认推荐 |
| **DeepSeek** | deepseek-chat | 中文能力强 | 中文场景推荐 |
| **DeepSeek** | deepseek-coder | 代码专用 | 技术简历 |
| **DeepSeek** | deepseek-reasoner | 推理能力强 | 复杂分析 |
| **Google** | gemini-2.0-flash | 速度快 | 快速响应 |
| **Google** | gemini-1.5-pro | 专业级 | 高质量输出 |
| **Anthropic** | claude-3-5-sonnet | 平衡型 | 长文本处理 |
| **Anthropic** | claude-3-haiku | 经济型 | 轻量级任务 |

## 🔑 环境变量配置

在 `backend/.env` 中配置 API Keys：

```env
# OpenAI API - https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key

# DeepSeek API - https://platform.deepseek.com/api_keys
DEEPSEEK_API_KEY=sk-your-deepseek-api-key

# Google Gemini API - https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your-gemini-api-key

# Anthropic Claude API - https://console.anthropic.com/settings/keys
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key
```

**至少配置一个即可启用 AI 功能**。建议配置多个以实现自动降级。

## 🚀 API 端点

### 获取可用模型
```http
GET /api/ai/models
```

### 健康检查
```http
GET /api/ai/health
```

### ATS 检测
```http
POST /api/ai/ats-check
Content-Type: application/json

{
  "resumeText": "...",
  "jobDescription": "...",
  "language": "zh",
  "modelId": "deepseek-chat"  // 可选，不传则自动选择
}
```

### 简历润色
```http
POST /api/ai/polish
Content-Type: application/json

{
  "content": "...",
  "type": "experience",
  "tone": "professional",
  "language": "zh",
  "modelId": "deepseek-chat"
}
```

### AI 聊天
```http
POST /api/ai/chat
Content-Type: application/json

{
  "messages": [{"role": "user", "content": "..."}],
  "context": "resume",
  "language": "zh",
  "modelId": "gpt-4o-mini"
}
```

### 流式聊天
```http
POST /api/ai/chat-stream
Content-Type: application/json

{
  "messages": [{"role": "user", "content": "..."}],
  "language": "zh",
  "modelId": "deepseek-chat"
}
```

## 🎨 模型自动选择策略

系统根据语言和场景自动选择最佳模型：

```javascript
// 中文场景 -> 优先 DeepSeek
// 英文场景 -> 优先 GPT-4o Mini

const DEFAULT_MODELS = {
  ats: 'gpt-4o-mini',
  polish: 'deepseek-chat',      // 中文润色用 DeepSeek
  interview: 'gpt-4o-mini',
  coverLetter: 'deepseek-chat', // 中文求职信用 DeepSeek
  chat: 'gpt-4o-mini',
  blog: 'deepseek-chat',        // 中文博客用 DeepSeek
};
```

## 🧪 测试验证

1. **启动后端服务**：
```bash
cd backend
npm install
npm run dev
```

2. **检查健康状态**：
```bash
curl http://localhost:3001/api/ai/health
```

3. **获取模型列表**：
```bash
curl http://localhost:3001/api/ai/models
```

4. **测试 ATS 检测**：
```bash
curl -X POST http://localhost:3001/api/ai/ats-check \
  -H "Content-Type: application/json" \
  -d '{
    "resumeText": "Software Engineer with 5 years experience...",
    "language": "en",
    "modelId": "gpt-4o-mini"
  }'
```

## 📦 依赖更新

新增依赖：
```json
{
  "@anthropic-ai/sdk": "^0.39.0",
  "@google/generative-ai": "^0.24.0",
  "node-cache": "^5.1.2"
}
```

安装命令：
```bash
cd backend
npm install
```

## 🔄 迁移步骤

1. ✅ 删除 `ai-backend/` 目录
2. ✅ 更新 `backend/package.json` 添加新依赖
3. ✅ 安装依赖：`npm install`
4. ✅ 配置环境变量（`.env` 文件）
5. ✅ 启动服务验证

## 📝 注意事项

1. **API 兼容性**：所有 AI 接口保持向后兼容，前端无需修改
2. **缓存机制**：ATS 检测结果会缓存 1 小时，提升响应速度
3. **错误处理**：支持自动重试和优雅降级
4. **流式响应**：新增 `/api/ai/chat-stream` 端点支持 SSE 流式输出
5. **成本控制**：系统会自动选择性价比最高的模型（可配置）

## 🚀 下一步建议

1. **配置多个 API Key**：提高可用性和容错能力
2. **监控用量**：定期查看各模型的调用量和成本
3. **调优提示词**：根据实际效果调整 `prompts/index.js` 中的提示词
4. **添加限流**：考虑为不同模型设置不同的限流策略
