# ATS 提示词配置说明

## 问题总结

之前 ATS 功能有**两套提示词系统**：

1. **旧系统** (`/backend/src/services/ai/index.js`)
   - 使用 `buildAtsPrompt()` 方法动态构建提示词
   - 提示词模板在代码中硬编码

2. **新系统** (`/backend/src/services/ats/index.js`)
   - 独立的 ATS 分析服务
   - 提示词也在代码中硬编码
   - **无法从后台配置**

## ✅ 修复方案

已将新 ATS 服务集成到数据库配置系统，现在 ATS 提示词可以在后台管理页面编辑。

### 修改内容

**文件：** `/backend/src/services/ats/index.js`

1. **添加数据库读取方法**：
```javascript
async getAtsPrompt(language = 'zh') {
  const prompt = await aiConfigStorage.getPromptByKey('ats');
  
  if (prompt && prompt.is_active) {
    return {
      system: language === 'zh' ? prompt.content_zh : (prompt.content_en || prompt.content_zh),
      analysis: this.defaultPrompts[language]?.analysis,
      fromDb: true,
    };
  }
  
  // 使用默认提示词（后备）
  return {
    system: this.defaultPrompts[language]?.system,
    analysis: this.defaultPrompts[language]?.analysis,
    fromDb: false,
  };
}
```

2. **修改分析方法**：
```javascript
async analyzeResume({ resumeContent, jobDescription, jobTitle, company, keywords, language }) {
  // 从数据库获取提示词配置
  const promptConfig = await this.getAtsPrompt(lang);
  
  // 使用数据库中的提示词
  const result = await aiService.chat({
    modelId: lang === 'zh' ? 'deepseek-chat' : 'gpt-4o-mini',
    messages: [
      { role: 'system', content: promptConfig.system },
      { role: 'user', content: analysisPrompt },
    ],
    json: true,
    temperature: 0.5,
  });
  
  return {
    success: true,
    data: validatedAnalysis,
    meta: {
      promptFromDb: promptConfig.fromDb, // 标记是否从数据库读取
    },
  };
}
```

---

## 📋 后台配置方法

### 1. 访问管理后台

打开浏览器访问：`http://localhost:5173/admin/ai`

### 2. 编辑 ATS 提示词

1. 点击 **「提示词管理」** 标签
2. 找到 **「ATS 检测提示词」**（key: `ats`）
3. 点击 **「编辑」** 按钮
4. 修改以下内容：

#### 系统提示词（content_zh）
```
你是一个专业的 ATS（求职者追踪系统）专家和职业顾问。你的任务是分析简历与职位描述的匹配度，并提供可执行的优化建议。

分析维度：
1. 格式与布局（Format & Layout）- 检查是否使用 ATS 友好的格式
2. 关键词匹配（Keywords）- 检查是否包含职位描述中的关键技能
3. 内容完整性（Content）- 检查必要信息是否完整
4. 可读性（Readability）- 检查内容是否清晰易读

评分标准：
- 90-100: 优秀，极大概率通过 ATS 筛选
- 75-89: 良好，需要小幅优化
- 60-74: 中等，需要明显改进
- 40-59: 较差，需要大量修改
- 0-39: 不合格，建议重写

请始终以 JSON 格式返回分析结果。
```

#### 英文提示词（content_en）
```
You are an expert ATS (Applicant Tracking System) consultant and career advisor. Analyze resume ATS compatibility and provide actionable recommendations.

Analysis Dimensions:
1. Format & Layout - ATS-friendly formatting
2. Keywords - Match with job description skills
3. Content - Completeness of essential information
4. Readability - Clear and scannable content

Scoring:
- 90-100: Excellent, highly likely to pass ATS
- 75-89: Good, minor improvements needed
- 60-74: Fair, significant improvements needed
- 40-59: Poor, major revisions required
- 0-39: Fail, recommend rewrite

Always return results in JSON format.
```

5. 填写 **「变更说明」**（必填，用于版本记录）
6. 点击 **「保存」** 按钮

### 3. 查看提示词历史

- 点击提示词列表中的 **「历史」** 按钮
- 可以查看每次修改的内容和变更说明
- 可以回滚到任意历史版本

---

## 🔧 数据库配置

### 提示词数据表

```sql
-- 查询当前 ATS 提示词
SELECT key, name, content_zh, content_en, version, is_active, updated_at
FROM ai_prompts
WHERE key = 'ats';

-- 查看提示词历史版本
SELECT v.version, v.content_zh, v.change_note, v.created_at
FROM ai_prompt_versions v
JOIN ai_prompts p ON v.prompt_id = p.id
WHERE p.key = 'ats'
ORDER BY v.version DESC;
```

### 默认提示词（迁移文件中）

数据库迁移文件 `001_ai_management.sql` 中已包含默认 ATS 提示词：

```sql
INSERT INTO ai_prompts (key, name, category, description, content_zh, variables, recommended_models) VALUES
('ats', 'ATS 检测提示词', 'resume', '用于简历 ATS 兼容性评估的系统提示词',
 '你是一个专业的 ATS (Applicant Tracking System) 简历评估专家。请提供详细、客观的简历评估报告。必须返回有效的 JSON 格式。',
 '[{"name": "resumeText", "label": "简历内容", "type": "textarea", "required": true}, {"name": "jobDescription", "label": "职位描述", "type": "textarea", "required": false}]',
 '["deepseek-chat", "gpt-4o-mini"]'
)
```

---

## 📊 提示词变量说明

ATS 提示词支持以下变量：

| 变量名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `resumeText` | textarea | ✅ | 简历完整内容 |
| `jobDescription` | textarea | ❌ | 职位描述文本 |

这些变量会在运行时自动填充。

---

## 🎯 推荐模型配置

ATS 检测推荐使用的模型：

| 模型 | 提供商 | 优先级 | 说明 |
|------|--------|--------|------|
| `deepseek-chat` | DeepSeek | 50 | 中文能力强，性价比高 |
| `gpt-4o-mini` | OpenAI | 100 | 英文能力强，响应快 |

可以在后台 **「模型管理」** 中调整模型优先级。

---

## 🔍 验证配置是否生效

### 方法 1：查看 API 响应

调用 ATS 分析 API 后，检查返回的 `meta` 字段：

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "modelId": "deepseek-chat",
    "language": "zh",
    "promptFromDb": true  // ← true 表示使用了数据库配置
  }
}
```

### 方法 2：查看后端日志

后端会输出提示词来源：

```javascript
console.log('ATS prompt from database:', promptConfig.fromDb);
```

### 方法 3：测试修改效果

1. 在后台修改 ATS 提示词（例如添加特殊标记）
2. 调用 ATS 分析 API
3. 检查结果中是否包含修改的内容

---

## 🚨 常见问题

### Q1: 修改提示词后不生效？

**A:** 请检查以下几点：
1. 确认提示词的 `is_active` 字段为 `true`
2. 确认修改已保存（查看 `updated_at` 时间）
3. 重启后端服务（开发环境可能需要）

### Q2: 如何回滚到旧版本？

**A:** 
1. 访问 `/admin/ai` 
2. 点击 ATS 提示词的「历史」按钮
3. 选择要回滚的版本
4. 点击「恢复此版本」

### Q3: 提示词长度有限制吗？

**A:** 
- 数据库字段为 `TEXT` 类型，理论上无限制
- 但建议控制在 2000 字以内，避免超出模型上下文限制

### Q4: 可以同时使用中英文提示词吗？

**A:** 
- 系统会根据请求的 `language` 参数自动选择
- 中文请求使用 `content_zh`
- 英文请求使用 `content_en`（如果没有则使用中文版本）

---

## 📝 最佳实践

### 1. 提示词优化建议

- **明确任务**：清楚说明 AI 的角色和任务
- **定义维度**：列出评估的具体维度
- **给出示例**：提供输出格式的 JSON 示例
- **设定标准**：明确评分标准和建议规则

### 2. 版本管理

- 每次修改都填写「变更说明」
- 重大修改前先导出备份
- 定期清理过旧的历史版本

### 3. 测试流程

- 修改提示词后先进行小范围测试
- 对比修改前后的结果质量
- 收集用户反馈后再全量发布

---

## 🔗 相关文件

- 后端服务：`/backend/src/services/ats/index.js`
- AI 配置服务：`/backend/src/services/ai/config.js`
- 提示词定义：`/backend/src/services/ai/prompts/index.js`
- 管理后台：`/src/pages/AIAdmin.tsx`
- 数据库迁移：`/backend/src/database/migrations/001_ai_management.sql`

---

**文档更新时间：** 2026-02-22  
**版本：** v2.1.0
