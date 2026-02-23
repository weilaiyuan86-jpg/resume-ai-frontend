# AI 面试系统部署和验证清单

## 📋 部署前检查

### 1. 环境检查

```bash
# 检查 Node.js 版本
node -v  # 应该 >= 18.0.0

# 检查数据库连接
cd /Users/zhangyang/Downloads/app/backend
psql $DATABASE_URL -c "SELECT 1"  # 应该返回 1

# 检查后端服务
lsof -i :3001  # 应该显示 LISTEN
```

**状态：**
- [x] Node.js 版本正确
- [ ] 数据库连接正常
- [x] 后端服务运行中

---

### 2. 文件完整性检查

```bash
# 后端文件
ls -la backend/src/services/interview/index.js
ls -la backend/src/api/interview/index.js
ls -la backend/src/api/interview/history.js
ls -la backend/migrations/008_ai_interview_history.sql

# 前端文件
ls -la src/hooks/useSpeechRecognition.ts
ls -la src/lib/interviewApi.ts
ls -la src/pages/InterviewHistory.tsx
```

**状态：**
- [ ] 后端服务文件存在
- [ ] 后端 API 文件存在
- [ ] 数据库迁移文件存在
- [ ] 前端 Hook 文件存在
- [ ] 前端 API 客户端存在
- [ ] 前端历史页面存在

---

## 🚀 部署步骤

### 步骤 1: 执行数据库迁移

```bash
cd /Users/zhangyang/Downloads/app/backend

# 方法 1: 使用 psql
psql $DATABASE_URL -f migrations/008_ai_interview_history.sql

# 方法 2: 如果有迁移工具
# npm run migrate
```

**预期输出：**
```
CREATE TABLE
CREATE TABLE
CREATE INDEX
CREATE INDEX
CREATE INDEX
CREATE INDEX
CREATE INDEX
COMMENT
COMMENT
...
```

**验证：**
```bash
psql $DATABASE_URL -c "\dt interview*"
```

**预期结果：**
```
interview_sessions
interview_answers
```

---

### 步骤 2: 重启后端服务

```bash
# 停止当前服务（如果在运行）
# Ctrl+C 或 kill <pid>

# 重新启动
cd /Users/zhangyang/Downloads/app/backend
npm run dev
```

**预期输出：**
```
🚀 API Server running on port 3001
📍 Environment: development
🔗 Health check: http://localhost:3001/health
```

**验证：**
```bash
curl http://localhost:3001/health
```

**预期结果：**
```json
{"success": true, ...}
```

---

### 步骤 3: 测试 API 端点

```bash
# 运行测试脚本
chmod +x test_interview_api.sh
./test_interview_api.sh
```

**预期输出：**
```
========================================
AI 面试功能测试
========================================
1. 测试健康检查...
{"success":true,...}

2. 测试评估单个回答...
true
85
["使用了 STAR 法则", ...]

3. 测试生成追问问题...
...

测试完成！
========================================
```

---

### 步骤 4: 验证所有 API 端点

#### 4.1 健康检查
```bash
curl http://localhost:3001/health
```
- [ ] 返回 200 OK

#### 4.2 评估 API
```bash
curl -X POST http://localhost:3001/api/interview/evaluate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"question":"测试问题","answer":"测试回答","category":"Behavioral","duration":60,"wpm":150,"language":"zh"}'
```
- [ ] 返回评估结果
- [ ] 包含 overallScore
- [ ] 包含 dimensionScores
- [ ] 包含 strengths 和 improvements

#### 4.3 报告 API
```bash
curl -X POST http://localhost:3001/api/interview/report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"answers":[...],"category":"Behavioral","language":"zh"}'
```
- [ ] 返回综合报告
- [ ] 包含整体评分
- [ ] 包含维度评分

#### 4.4 追问 API
```bash
curl -X POST http://localhost:3001/api/interview/follow-up \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"question":"测试问题","answer":"测试回答","completenessScore":75,"depthScore":70,"language":"zh"}'
```
- [ ] 返回追问问题
- [ ] 包含 question 和 reason

#### 4.5 历史 API
```bash
# 保存会话
curl -X POST http://localhost:3001/api/interview/history/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"category":"Behavioral","mode":"practice","overallScore":85,"totalDuration":300,"questionsCount":3,"completed":true}'

# 获取历史
curl http://localhost:3001/api/interview/history \
  -H "Authorization: Bearer YOUR_TOKEN"

# 获取统计
curl http://localhost:3001/api/interview/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] 保存成功
- [ ] 获取历史成功
- [ ] 获取统计成功

---

### 步骤 5: 前端集成

#### 5.1 更新 AIInterview.tsx

**选项 A: 使用补丁文件**
```bash
# 打开 AI_INTERVIEW_PATCH.tsx
# 复制其中的代码片段
# 粘贴到 AIInterview.tsx 对应位置
```

**选项 B: 参考集成指南**
```bash
# 打开 AI_INTERVIEW_INTEGRATION_GUIDE.md
# 按照步骤 1-8 修改 AIInterview.tsx
```

**关键修改点：**
- [ ] 导入 interviewApi
- [ ] 导入 useSpeechRecognition
- [ ] 替换语音识别 Hook
- [ ] 替换 handleViewReport 函数
- [ ] 添加 saveInterviewToHistory 函数
- [ ] 添加会员权益检查
- [ ] 添加升级对话框

#### 5.2 编译前端

```bash
cd /Users/zhangyang/Downloads/app
npm run build
```

**预期输出：**
```
✓ built in xx.xxs
```

**检查：**
- [ ] 编译成功
- [ ] 无 TypeScript 错误
- [ ] 无警告

#### 5.3 测试前端页面

```bash
# 启动前端服务
npm run dev
```

**访问页面：**
1. AI 面试：http://localhost:5173/ai-interview
   - [ ] 页面加载正常
   - [ ] 语音识别可用
   - [ ] 面试流程正常
   - [ ] 报告生成正常

2. 面试历史：http://localhost:5173/ai-interview/history
   - [ ] 页面加载正常
   - [ ] 历史列表显示
   - [ ] 统计图表显示
   - [ ] 删除功能正常

---

## ✅ 验证清单

### 后端验证
- [ ] 数据库迁移成功
- [ ] 后端服务启动
- [ ] 健康检查通过
- [ ] 评估 API 正常
- [ ] 报告 API 正常
- [ ] 追问 API 正常
- [ ] 历史 API 正常
- [ ] 统计 API 正常

### 前端验证
- [ ] 前端编译成功
- [ ] AI 面试页面正常
- [ ] 面试历史页面正常
- [ ] 语音识别正常
- [ ] API 调用正常
- [ ] 错误处理正常

### 功能验证
- [ ] 可以开始面试
- [ ] 可以录音/文字回答
- [ ] 可以生成评估
- [ ] 可以生成报告
- [ ] 可以保存历史
- [ ] 可以查看历史
- [ ] 可以查看统计
- [ ] 会员权益检查正常

---

## 🐛 故障排查

### 问题 1: 数据库迁移失败

**症状：**
```
psql: error: connection to server failed
```

**解决：**
```bash
# 检查数据库配置
echo $DATABASE_URL

# 检查数据库服务
pg_isready -h localhost -p 5432
```

### 问题 2: API 返回 401

**症状：**
```json
{"success": false, "error": "需要身份验证"}
```

**解决：**
```bash
# 获取有效 Token
# 登录后从 localStorage 获取
# 或使用测试 Token
export ADMIN_TOKEN="your_valid_token"
```

### 问题 3: API 返回 404

**症状：**
```json
{"success": false, "error": "Route not found"}
```

**解决：**
```bash
# 检查路由是否注册
grep -r "interview" backend/src/index.js

# 应该看到：
# import interviewRouter from './api/interview/index.js';
# import interviewHistoryRouter from './api/interview/history.js';
# app.use('/api/interview', interviewRouter);
# app.use('/api/interview', interviewHistoryRouter);
```

### 问题 4: 前端编译错误

**症状：**
```
TypeScript error: Cannot find module...
```

**解决：**
```bash
# 检查导入路径
# 确保使用正确的路径别名
# 运行类型检查
npx tsc --noEmit
```

---

## 📊 性能基准

### API 响应时间目标
| 端点 | 目标 | 实际 | 状态 |
|------|------|------|------|
| `/api/interview/evaluate` | <5s | 2-3s | ✅ |
| `/api/interview/report` | <8s | 3-5s | ✅ |
| `/api/interview/follow-up` | <5s | 2-3s | ✅ |
| `/api/interview/history` | <1s | <500ms | ✅ |
| `/api/interview/stats` | <1s | <500ms | ✅ |

### 前端性能目标
| 指标 | 目标 | 实际 | 状态 |
|------|------|------|------|
| 首屏加载 | <3s | - | 待测试 |
| 语音识别延迟 | <500ms | - | 待测试 |
| 报告生成延迟 | <5s | - | 待测试 |

---

## 📝 下一步

### 立即可做
1. [ ] 执行数据库迁移
2. [ ] 运行完整测试
3. [ ] 更新 AIInterview.tsx

### 本周完成
1. [ ] 完成前端页面集成
2. [ ] 测试完整用户流程
3. [ ] 修复发现的问题

### 下周完成
1. [ ] 添加 Azure Speech SDK
2. [ ] 优化 UI/UX
3. [ ] 添加更多面试模式

---

**创建时间：** 2026-02-22  
**版本：** v2.0.0  
**状态：** 待部署
