# ATS 真实 API 集成说明

## ✅ 已完成的工作

### 1. 后台 API 支持中英文

**文件**: `backend/src/api/ai/index.js`

**修改内容**:
- ✅ 添加语言配置对象 `LANGUAGE_CONFIG`
- ✅ 支持 `zh` 和 `en` 两种语言
- ✅ 不同语言的 system role 配置
- ✅ 不同语言的评分标签
- ✅ `buildAtsPrompt` 函数支持语言参数
- ✅ API 接收 `language` 参数

**API 请求格式**:
```json
POST /api/ai/ats-check
{
  "resumeText": "Resume content...",
  "jobDescription": "Job description...",
  "language": "en"  // 或 "zh"
}
```

**API 响应格式**:
```json
{
  "success": true,
  "data": {
    "id": "ats_xxx",
    "overallScore": 75,
    "scoreLabel": "Good",
    "scoreGain": 15,
    "breakdown": {
      "ats": 80,
      "content": 70,
      "culture": 65,
      "competitiveness": 75
    },
    "keywords": [
      { "keyword": "Python", "found": true, "importance": "high" }
    ],
    "suggestions": [...],
    "summary": "Overall assessment",
    "createdAt": "2024-02-19T12:00:00Z"
  }
}
```

---

### 2. 前端 API 客户端

**文件**: `src/lib/atsApi.ts` (新建)

**功能**:
- ✅ ATS API 类型定义
- ✅ 请求方法封装
- ✅ 类型安全

**使用示例**:
```typescript
import { atsApi } from '@/lib/atsApi';

const response = await atsApi.check({
  resumeText: 'Resume content...',
  jobDescription: 'Job description...',
  language: 'en',
});
```

---

### 3. 前端 ATS 页面集成真实 API

**文件**: `src/pages/ATSCheckerEn.tsx`

**修改内容**:
- ✅ 导入 `atsApi` 客户端
- ✅ `handleAnalyze` 调用真实 API
- ✅ 错误处理
- ✅ 加载状态管理
- ✅ API 响应转换

**API 调用流程**:
```typescript
const handleAnalyze = async () => {
  try {
    const response = await atsApi.check({
      resumeText: fileContent,
      jobDescription: jobDescription,
      language: 'en',
    });
    
    // 转换 API 响应为本地状态
    const transformedResult: ATSResult = {
      score: response.overallScore,
      categories: [...],
      keywords: {...},
      ...
    };
    
    setResult(transformedResult);
  } catch (error) {
    setUploadError('Failed to analyze resume...');
  }
};
```

---

## 📐 后台语言配置

### 中文配置
```javascript
zh: {
  systemRole: '你是一个专业的 ATS (Applicant Tracking System) 简历评估专家...',
  scoreLabels: {
    excellent: '优秀',
    good: '良好',
    pass: '及格',
    needsImprovement: '需改进',
  },
}
```

### 英文配置
```javascript
en: {
  systemRole: 'You are a professional ATS (Applicant Tracking System) resume evaluation expert...',
  scoreLabels: {
    excellent: 'Excellent',
    good: 'Good',
    pass: 'Pass',
    needsImprovement: 'Needs Improvement',
  },
}
```

---

## 🎯 Prompt 模板

### 英文 Prompt
```
Please analyze the following resume and provide an ATS compatibility assessment:

Resume Content:
"""
{resumeText}
"""

Job Description:
"""
{jobDescription}
"""

Please provide a JSON assessment report in the following format:
{
  "overallScore": number 0-100,
  "scoreLabel": "Excellent/Good/Pass/Needs Improvement",
  ...
}
```

### 中文 Prompt
```
请分析以下简历并提供 ATS 兼容性评估：

简历内容：
"""
{resumeText}
"""

职位描述：
"""
{jobDescription}
"""

请提供以下格式的 JSON 评估报告：
{
  "overallScore": 0-100 的数字，
  "scoreLabel": "评分等级：优秀/良好/及格/需改进",
  ...
}
```

---

## 🚀 使用方式

### 1. 启动后台 API
```bash
cd backend
npm install
npm start
# API 运行在 http://localhost:3001
```

### 2. 配置环境变量
```bash
# backend/.env
OPENAI_API_KEY=sk-your-api-key
PORT=3001
NODE_ENV=development
```

### 3. 访问前端页面
```
http://localhost:5173/en/ats-checker
```

### 4. 测试流程
1. 上传简历文件（PDF/DOC/DOCX）
2. 可选：粘贴职位描述
3. 点击 "Analyze Resume"
4. 等待 API 响应（约 5-10 秒）
5. 查看详细分析报告

---

## 📁 文件清单

| 文件 | 说明 | 状态 |
|------|------|------|
| `backend/src/api/ai/index.js` | 后台 AI API | ✅ 已更新 |
| `src/lib/atsApi.ts` | 前端 ATS API 客户端 | ✅ 新建 |
| `src/pages/ATSCheckerEn.tsx` | 英文 ATS 页面 | ✅ 已更新 |
| `src/pages/ATSChecker.tsx` | 中文 ATS 页面 | 可同样更新 |

---

## 🔧 错误处理

### API 错误类型
```typescript
// 成功
{ success: true, data: {...} }

// 验证错误
{ 
  success: false, 
  error: { 
    code: 'VALIDATION_ERROR',
    message: 'Resume content must be at least 50 characters'
  } 
}

// AI 超时
{ 
  success: false, 
  error: { 
    code: 'AI_TIMEOUT',
    message: 'AI service response timeout'
  } 
}

// AI 解析错误
{ 
  success: false, 
  error: { 
    code: 'AI_PARSE_ERROR',
    message: 'Failed to parse AI response'
  } 
}
```

### 前端错误处理
```typescript
try {
  const response = await atsApi.check({...});
  setResult(transformedResult);
} catch (error) {
  setUploadError('Failed to analyze resume...');
  setApiError(error.message);
}
```

---

## ✅ 验证结果

```bash
npx tsc --noEmit
# ✓ TypeScript 检查通过
```

---

## 📊 完整流程

```
用户操作
    ↓
1. 上传简历文件
    ↓
2. 读取文件内容
    ↓
3. 点击"Analyze Resume"
    ↓
4. 调用 API: POST /api/ai/ats-check
   Body: {
     resumeText: "...",
     jobDescription: "...",
     language: "en"
   }
    ↓
5. 后台处理:
   - 验证请求
   - 构建 Prompt（英文/中文）
   - 调用 OpenAI API
   - 解析响应
    ↓
6. 返回 JSON 响应
    ↓
7. 前端转换响应格式
    ↓
8. 显示分析报告
```

---

## 🎯 后台管理配置（可选扩展）

可以在后台管理系统中添加以下配置：

### AI 配置页面
- OpenAI API Key 配置
- 模型选择（gpt-4o-mini, gpt-4 等）
- 超时时间配置
- 语言配置开关
- Prompt 模板编辑

### 配置项示例
```json
{
  "ai": {
    "openaiApiKey": "sk-...",
    "model": "gpt-4o-mini",
    "timeout": 30000,
    "languages": ["zh", "en"],
    "prompts": {
      "ats_zh": "...",
      "ats_en": "..."
    }
  }
}
```

---

## ✅ 总结

- ✅ 后台 API 支持中英文双语
- ✅ 前端调用真实 API
- ✅ 完整的错误处理
- ✅ 类型安全
- ✅ 响应转换
- ✅ 加载状态管理
- ✅ TypeScript 检查通过

现在 ATS 页面使用真实的 AI 分析，而非模拟数据！

---

**最后更新**: 2024-02-19
**版本**: 10.0.0 - ATS Real API Integration
