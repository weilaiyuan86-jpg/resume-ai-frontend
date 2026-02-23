# ✅ EvalShare 功能验证检查清单

> 使用此清单验证网站各项功能是否正常工作

---

## 🚀 快速启动验证

### 1. 启动服务

```bash
# 终端 1：启动后端
cd backend
npm start

# 终端 2：启动前端
cd ..
npm run dev
```

### 2. 基础检查

```bash
# 检查后端健康状态
curl http://localhost:3001/health

# 检查 API 测试端点
curl http://localhost:3001/api/test
```

**✅ 预期结果：** 返回 `{"success": true, ...}`

---

## 🔗 页面访问验证

### 首页 & 静态页面

| 页面 | URL | 状态 |
|------|-----|------|
| 首页 | http://localhost:5173/ | ⬜ |
| 英文首页 | http://localhost:5173/en | ⬜ |
| ATS 检测 | http://localhost:5173/ats-checker | ⬜ |
| 简历编辑 | http://localhost:5173/resume-editor | ⬜ |
| 价格方案 | http://localhost:5173/pricing | ⬜ |
| 关于我们 | http://localhost:5173/about | ⬜ |
| 博客 | http://localhost:5173/blog | ⬜ |
| 登录 | http://localhost:5173/login | ⬜ |
| 注册 | http://localhost:5173/register | ⬜ |

### 管理后台

| 页面 | URL | 状态 |
|------|-----|------|
| 管理登录 | http://localhost:5173/admin/login | ⬜ |
| 管理首页 | http://localhost:5173/admin | ⬜ |
| 用户管理 | http://localhost:5173/admin/users | ⬜ |
| 订单管理 | http://localhost:5173/admin/orders | ⬜ |

---

## 🔐 认证功能验证

### 用户注册

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456",
    "name": "Test User"
  }'
```

**✅ 预期结果：** 返回用户信息及 token

| 检查项 | 状态 |
|--------|------|
| 注册成功返回 token | ⬜ |
| token 保存到 localStorage | ⬜ |
| 跳转首页 | ⬜ |

### 用户登录

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456"
  }'
```

**✅ 预期结果：** 返回用户信息和 token

| 检查项 | 状态 |
|--------|------|
| 登录成功 | ⬜ |
| 获取当前用户 `/auth/me` | ⬜ |
| 访问受保护路由 | ⬜ |

### 退出登录

| 检查项 | 状态 |
|--------|------|
| 清除 token | ⬜ |
| 跳转登录页 | ⬜ |

---

## 🤖 AI 功能验证（需要配置 API Key）

### 前置检查

```bash
# 检查 AI 服务健康状态
curl http://localhost:3001/api/ai/health
```

**✅ 预期结果：** 显示至少一个可用 provider

### ATS 检测

```bash
curl -X POST http://localhost:3001/api/ats/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{
    "resumeContent": "Software Engineer with 5 years experience...",
    "jobDescription": "We are looking for a senior software engineer...",
    "jobTitle": "Senior Software Engineer"
  }'
```

| 检查项 | 状态 |
|--------|------|
| API 返回评分 | ⬜ |
| 返回改进建议 | ⬜ |
| 记录使用次数 | ⬜ |

### AI 面试

| 检查项 | 状态 |
|--------|------|
| 生成面试问题 | ⬜ |
| 评估回答 | ⬜ |
| 保存历史记录 | ⬜ |

---

## 💾 数据功能验证

### 简历管理

| 操作 | 端点 | 状态 |
|------|------|------|
| 创建简历 | POST /api/resume | ⬜ |
| 获取列表 | GET /api/resume | ⬜ |
| 获取详情 | GET /api/resume/:id | ⬜ |
| 更新简历 | PUT /api/resume/:id | ⬜ |
| 删除简历 | DELETE /api/resume/:id | ⬜ |

### 文件上传

| 检查项 | 状态 |
|--------|------|
| 上传 PDF 简历 | ⬜ |
| 上传 Word 简历 | ⬜ |
| 解析文本内容 | ⬜ |

---

## 💰 支付功能验证（需要配置支付渠道）

### 价格方案

```bash
curl "http://localhost:3001/api/pricing?region=CN&locale=zh-CN"
```

**✅ 预期结果：** 返回价格方案列表

| 检查项 | 状态 |
|--------|------|
| 获取价格方案 | ⬜ |
| 创建结账会话 | ⬜ |
| 支付回调处理 | ⬜ |

### 权益系统

```bash
# 检查用户权益
curl http://localhost:3001/api/user/entitlements \
  -H "Authorization: Bearer <token>"
```

| 检查项 | 状态 |
|--------|------|
| 获取权益列表 | ⬜ |
| 检查使用次数 | ⬜ |
| 记录使用 | ⬜ |

---

## 🛡️ 安全功能验证

### 限流测试

```bash
# 快速发送 10+ 请求
for i in {1..15}; do
  curl http://localhost:3001/api/test
done
```

**✅ 预期结果：** 超出限流后返回 429

| 检查项 | 状态 |
|--------|------|
| 全局限流生效 | ⬜ |
| AI 接口限流 | ⬜ |
| 认证接口限流 | ⬜ |

### 认证保护

```bash
# 无 token 访问受保护接口
curl http://localhost:3001/api/user/profile
```

**✅ 预期结果：** 返回 401

| 检查项 | 状态 |
|--------|------|
| 未授权返回 401 | ⬜ |
| Token 过期处理 | ⬜ |
| 权限控制生效 | ⬜ |

---

## 📊 管理后台验证

### 管理员登录

默认账号：
- 邮箱：`zhangyang_0105@qq.com`
- 密码：`Zy929931114@`

⚠️ **生产环境必须修改默认密码！**

| 检查项 | 状态 |
|--------|------|
| 管理员登录 | ⬜ |
| 访问 Dashboard | ⬜ |
| 用户列表 | ⬜ |
| 订单列表 | ⬜ |

---

## 🔧 问题排查

### 常见问题

#### 1. 后端无法启动

```bash
# 检查端口占用
lsof -i :3001

# 检查环境变量
cat backend/.env

# 查看错误日志
cd backend && npm start 2>&1
```

#### 2. AI 功能不可用

```bash
# 检查 AI 健康状态
curl http://localhost:3001/api/ai/health

# 检查环境变量
echo $OPENAI_API_KEY
```

**解决方案：** 配置至少一个 AI API Key

#### 3. 数据库连接失败

```bash
# 检查数据库连接
curl http://localhost:3001/health/ready
```

**解决方案：** 
- 配置 `DATABASE_URL` 环境变量
- 或使用内存模式（数据不持久化）

#### 4. 前端 API 请求失败

```bash
# 检查代理配置
cat vite.config.ts | grep proxy -A 10

# 检查 API Base URL
cat src/lib/api.ts | grep API_BASE_URL
```

**解决方案：** 
- 确保后端运行在 3001 端口
- 检查 Vite 代理配置

---

## ✅ 上线前最终检查

### 环境变量检查

```bash
# 检查必需变量
echo $JWT_SECRET
echo $DATABASE_URL
echo $NODE_ENV

# 检查 AI 配置
echo $OPENAI_API_KEY
echo $DEEPSEEK_API_KEY
```

### 功能验证

- [ ] 首页正常加载
- [ ] 用户注册/登录正常
- [ ] ATS 检测返回结果
- [ ] 简历编辑保存成功
- [ ] 价格方案显示正确
- [ ] 管理后台可访问

### 安全检查

- [ ] JWT_SECRET 已配置（非默认值）
- [ ] 默认管理员密码已修改
- [ ] CORS 限制生产域名
- [ ] 限流配置生效

---

## 📈 性能基准

### 响应时间预期

| 操作 | 预期时间 |
|------|----------|
| 页面加载 | < 2s |
| API 响应 | < 500ms |
| AI 分析 | 3-10s |
| 文件上传 | < 5s |

### 资源使用预期

| 指标 | 开发环境 | 生产环境 |
|------|----------|----------|
| 内存 | < 500MB | < 1GB |
| CPU | < 50% | < 70% |
| 数据库连接 | 5-10 | 10-20 |

---

**检查完成时间：_______________**  
**检查人：_______________**  
**结果：✅ 通过 / ❌ 未通过**
