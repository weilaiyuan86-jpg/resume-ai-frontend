# 🔧 环境变量配置详细指南

> 只需配置这 4 项，其他全部在后台管理

---

## 📋 快速配置（3 分钟完成）

### 第一步：进入后端目录

```bash
cd /Users/zhangyang/Downloads/app/backend
```

### 第二步：创建 .env 文件

```bash
# 复制示例文件
cp .env.example .env

# 或者新建
nano .env
```

### 第三步：填写 4 个必需配置

```bash
# ============================================
# EvalShare 环境变量配置（只有这 4 项是必需的）
# ============================================

# 1. JWT_SECRET - Token签名密钥（必须！）
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# 2. DATABASE_URL - 数据库连接（建议配置）
DATABASE_URL=postgresql://user:password@localhost:5432/evalshare

# 3. NODE_ENV - 运行环境（可选，默认 development）
NODE_ENV=development

# 4. PORT - 服务端口（可选，默认 3001）
PORT=3001
```

### 第四步：生成安全的 JWT_SECRET

```bash
# 方式一：使用 openssl（推荐）
openssl rand -hex 32

# 方式二：使用 node
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 方式三：使用 uuid
cat /proc/sys/kernel/random/uuid | sed 's/-//g'
```

**示例输出：**
```
a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
```

把生成的字符串填入 `JWT_SECRET`

---

## 🔑 详细配置说明

### 1. JWT_SECRET（最重要！）

**用途：**
- 签名用户登录 Token
- 验证用户身份
- 防止 Token 被篡改

**要求：**
- 至少 32 位字符
- 随机生成，不可猜测
- 生产环境必须保密
- 修改后所有用户需要重新登录

**生成命令：**
```bash
# 32字节（64位十六进制）
openssl rand -hex 32

# 或者 64字节（128位十六进制，更安全）
openssl rand -hex 64
```

**生产环境建议：**
```bash
# 使用密码管理器生成
# 或者使用随机密码生成器
# 长度至少 64 位
JWT_SECRET=your-very-long-and-random-secret-key-for-production-environment-only
```

---

### 2. DATABASE_URL（建议配置）

**用途：**
- PostgreSQL 数据库连接
- 用户数据持久化存储
- 配置信息存储

**格式：**
```
postgresql://用户名:密码@主机:端口/数据库名
```

**配置示例：**

#### 本地开发
```bash
# 本地 PostgreSQL
DATABASE_URL=postgresql://postgres:your-password@localhost:5432/evalshare

# 或者使用 Docker
DATABASE_URL=postgresql://evalshare:evalshare@localhost:5432/evalshare
```

#### 生产环境（Supabase）
```bash
DATABASE_URL=postgresql://postgres:[password]@db.xxx.supabase.co:5432/postgres
```

#### 生产环境（AWS RDS）
```bash
DATABASE_URL=postgresql://evaluser:[password]@evalshare-db.xxx.us-east-1.rds.amazonaws.com:5432/evalshare
```

#### 生产环境（阿里云 RDS）
```bash
DATABASE_URL=postgresql://evaluser:[password]@pgm-xxx.pg.rds.aliyuncs.com:5432/evalshare
```

**如果不配置：**
- 系统会自动使用内存存储
- 重启后数据会丢失
- 适合本地测试，不适合生产

---

### 3. NODE_ENV（可选）

**用途：**
- 标识运行环境
- 控制日志输出级别
- 启用/禁用某些功能

**选项：**
```bash
# 开发环境（默认）
NODE_ENV=development

# 生产环境
NODE_ENV=production

# 测试环境
NODE_ENV=test
```

**区别：**

| 功能 | development | production |
|------|-------------|------------|
| 日志级别 | debug | info/error |
| CSP 策略 | 关闭 | 启用 |
| 错误详情 | 完整 | 简化 |
| 限流阈值 | 较宽松 | 较严格 |

**建议：**
- 本地开发：不设置（默认 development）
- 生产部署：必须设置为 production

---

### 4. PORT（可选）

**用途：**
- 后端服务监听端口
- 前端代理目标端口

**默认：** 3001

**配置示例：**
```bash
# 使用默认端口
PORT=3001

# 或者自定义端口（如果被占用）
PORT=3002
PORT=8080
PORT=5000
```

**检查端口是否被占用：**
```bash
# macOS/Linux
lsof -i :3001

# Windows
netstat -ano | findstr :3001
```

---

## 🚀 不同环境的配置

### 本地开发环境

```bash
# backend/.env
JWT_SECRET=dev-jwt-secret-key-for-local-development-only
DATABASE_URL=postgresql://postgres:password@localhost:5432/evalshare
NODE_ENV=development
PORT=3001
```

### 生产环境

```bash
# backend/.env
JWT_SECRET=$(openssl rand -hex 32)
DATABASE_URL=postgresql://evalshare:xxx@your-db-host:5432/evalshare
NODE_ENV=production
PORT=3001
```

### Docker 环境

```bash
# 使用 docker-compose 时
JWT_SECRET=${JWT_SECRET}
DATABASE_URL=postgresql://postgres:postgres@db:5432/evalshare
NODE_ENV=production
PORT=3001
```

在 `docker-compose.yml` 中设置：
```yaml
services:
  backend:
    environment:
      - JWT_SECRET=${JWT_SECRET}
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/evalshare
      - NODE_ENV=production
```

---

## ✅ 验证配置是否生效

### 方法 1：启动时查看日志

```bash
cd backend
npm start
```

**成功启动会显示：**
```
✅ Database pool initialized
🚀 API Server running on port 3001
📍 Environment: development
🔗 Health check: http://localhost:3001/health
```

### 方法 2：检查健康端点

```bash
curl http://localhost:3001/health
```

**返回：**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-02-23T10:30:00.000Z",
    "uptime": 3600,
    "version": "2.0.0",
    "environment": "development"
  }
}
```

### 方法 3：检查数据库连接

```bash
curl http://localhost:3001/health/ready
```

**返回：**
```json
{
  "success": true,
  "data": {
    "ready": true,
    "checks": {
      "database": "ok",
      "cache": "ok",
      "aiService": "ok"
    }
  }
}
```

---

## 🛠️ 常见问题

### Q1: JWT_SECRET 有什么要求？

**A:** 
- 至少 32 个字符
- 随机生成，不要手写
- 生产环境必须保密
- 示例：`a1b2c3d4e5f6...`（64位十六进制）

### Q2: 没有 PostgreSQL 怎么办？

**A:** 
- 可以暂时不配置 DATABASE_URL
- 系统会使用内存存储
- 数据在重启后会丢失
- 生产环境强烈建议配置

**快速安装 PostgreSQL：**
```bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu
sudo apt install postgresql
sudo systemctl start postgresql

# Docker
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:15
```

### Q3: 端口 3001 被占用怎么办？

**A:**
```bash
# 查找占用进程
lsof -i :3001

# 杀掉进程（谨慎）
kill -9 <PID>

# 或者修改 PORT
PORT=3002
```

### Q4: 配置后如何重启？

**A:**
```bash
# 停止服务（Ctrl+C）
# 重新启动
cd backend
npm start
```

### Q5: 如何确认配置已加载？

**A:**
```bash
# 在 backend 目录下执行
node -e "require('dotenv').config(); console.log('JWT_SECRET:', process.env.JWT_SECRET ? '已设置' : '未设置')"
```

---

## 📁 完整的 .env 示例

```bash
# ============================================
# EvalShare 后端环境变量配置
# 只有前 4 项是必需的，其他都在后台配置
# ============================================

# ========== 必需配置 ==========

# JWT 密钥（必须修改！）
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# 数据库连接（建议配置）
# 格式: postgresql://user:password@host:port/database
DATABASE_URL=postgresql://postgres:password@localhost:5432/evalshare

# 运行环境（可选，默认 development）
NODE_ENV=development

# 服务端口（可选，默认 3001）
PORT=3001

# ========== 可选配置（以下全部可以在后台管理） ==========

# AI 服务（建议在后台配置）
# OPENAI_API_KEY=sk-xxx
# DEEPSEEK_API_KEY=sk-xxx
# GEMINI_API_KEY=xxx
# ANTHROPIC_API_KEY=sk-ant-xxx

# OAuth 登录（建议在后台配置）
# GOOGLE_CLIENT_ID=xxx
# GOOGLE_CLIENT_SECRET=xxx
# LINKEDIN_CLIENT_ID=xxx
# LINKEDIN_CLIENT_SECRET=xxx

# 支付渠道（建议在后台配置）
# STRIPE_SECRET_KEY=sk_test_xxx
# STRIPE_WEBHOOK_SECRET=whsec_xxx
# PAYPAL_CLIENT_ID=xxx
# PAYPAL_CLIENT_SECRET=xxx

# 邮件服务（建议在后台配置）
# SENDGRID_API_KEY=SG.xxx
# EMAIL_FROM=noreply@evalshare.com

# 前端 URL（用于 CORS）
FRONTEND_URL=http://localhost:5173

# 允许的来源（CORS）
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## 🎯 总结

### 最少配置（本地开发）

```bash
cd backend
echo "JWT_SECRET=dev-secret-key-for-local" > .env
echo "PORT=3001" >> .env
npm start
```

**就这两行！其他全部在后台配置！**

### 生产环境建议

```bash
# 生成强密码
JWT_SECRET=$(openssl rand -hex 32)

# 配置数据库
DATABASE_URL=postgresql://...

# 启动服务
npm start
```

---

**配置完成后，访问 `/admin` 即可在后台配置 AI、支付、OAuth 等所有其他功能！**
