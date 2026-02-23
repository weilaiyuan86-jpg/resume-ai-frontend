# ⚙️ EvalShare 配置管理指南

> 说明：哪些配置可以在后台管理，哪些必须通过环境变量设置

---

## 🎯 快速结论

| 配置类型 | 配置方式 | 是否需要代码修改 |
|----------|----------|------------------|
| **站点信息** | 后台管理 | ❌ 不需要 |
| **OAuth 登录** | 后台管理 | ❌ 不需要 |
| **支付渠道** | 后台管理 | ❌ 不需要 |
| **AI 服务** | 后台管理 | ❌ 不需要 |
| **外观主题** | 后台管理 | ❌ 不需要 |
| **功能开关** | 后台管理 | ❌ 不需要 |
| **安全设置** | 后台管理 | ❌ 不需要 |
| **JWT 密钥** | 环境变量 | ✅ 必需 |
| **数据库** | 环境变量 | ✅ 必需 |
| **服务端口号** | 环境变量 | ✅ 必需 |

**结论：P0/P1 配置 90% 都可以在后台配置！**

---

## 🔴 必须通过环境变量配置的（共 3 项）

这些配置在应用启动时就必须确定，无法通过后台修改：

### 1. JWT_SECRET（必需）
```bash
# 用途：JWT Token 签名密钥
# 要求：至少 32 位随机字符串
# 生成命令：openssl rand -hex 32

JWT_SECRET=your-super-secret-jwt-key-min-32-chars-long
```

### 2. DATABASE_URL（必需）
```bash
# 用途：PostgreSQL 数据库连接
# 格式：postgresql://user:password@host:port/database

DATABASE_URL=postgresql://evalshare:password@localhost:5432/evalshare
```

### 3. NODE_ENV（可选，默认 development）
```bash
# 用途：运行环境标识
# 选项：development | production | test

NODE_ENV=production
```

### 4. PORT（可选，默认 3001）
```bash
# 用途：后端服务端口

PORT=3001
```

---

## 🟢 可以通过后台管理的配置（完整列表）

访问后台：`/admin` → 系统设置

### 1. 站点配置 (`/api/admin/config/site`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| siteName | 网站名称 | EvalShare |
| siteUrl | 网站 URL | https://evalshare.com |
| supportEmail | 支持邮箱 | support@evalshare.com |
| supportPhone | 支持电话 | - |
| logo | Logo URL | - |
| favicon | 图标 URL | - |
| copyright | 版权信息 | - |
| icp | ICP 备案号 | - |

**API 调用：**
```bash
# 获取配置
GET /api/admin/config/site

# 更新配置
PUT /api/admin/config/site
{
  "siteName": "My Site",
  "supportEmail": "support@example.com"
}
```

---

### 2. OAuth 登录配置 (`/api/admin/config/oauth`)

| 配置项 | 说明 | 支持平台 |
|--------|------|----------|
| clientId | OAuth Client ID | Google / LinkedIn |
| clientSecret | OAuth Client Secret | Google / LinkedIn |
| enabled | 是否启用 | true / false |

**API 调用：**
```bash
# 获取 OAuth 配置
GET /api/admin/config/oauth/google
GET /api/admin/config/oauth/linkedin

# 更新 OAuth 配置
POST /api/admin/config/oauth
{
  "provider": "google",
  "clientId": "123456789-abc.apps.googleusercontent.com",
  "clientSecret": "GOCSPX-xxxxxxxx",
  "enabled": true
}
```

---

### 3. 支付配置 (`/api/admin/config/payments`)

| 配置项 | 说明 | 支持渠道 |
|--------|------|----------|
| stripe.enabled | 启用 Stripe | true / false |
| stripe.publicKey | Stripe 公钥 | pk_xxx |
| stripe.secretKey | Stripe 私钥 | sk_xxx |
| stripe.webhookSecret | Webhook 密钥 | whsec_xxx |
| paypal.enabled | 启用 PayPal | true / false |
| paypal.clientId | PayPal Client ID | - |
| paypal.clientSecret | PayPal Secret | - |
| alipay.enabled | 启用支付宝 | true / false |
| alipay.appId | 支付宝 App ID | - |
| wechatPay.enabled | 启用微信支付 | true / false |
| wechatPay.mchId | 微信商户号 | - |

**API 调用：**
```bash
# 获取支付配置
GET /api/admin/config/payments

# 更新支付配置
PUT /api/admin/config/payments
{
  "stripe": {
    "enabled": true,
    "testMode": true,
    "publicKey": "pk_test_xxx",
    "secretKey": "sk_test_xxx",
    "webhookSecret": "whsec_xxx"
  },
  "paypal": {
    "enabled": false,
    "sandbox": true,
    "clientId": "",
    "clientSecret": ""
  }
}
```

---

### 4. AI 配置 (`/api/admin/config/ai`)

| 配置项 | 说明 | 选项 |
|--------|------|------|
| provider | AI 供应商 | openai / deepseek / gemini / anthropic |
| model | 模型 | gpt-4o-mini / gpt-4 / claude-3-opus |
| apiKey | API 密钥 | - |
| temperature | 温度参数 | 0.0 - 1.0 |
| maxTokens | 最大 Token | 1000 - 4000 |
| enableImageGeneration | 启用图片生成 | true / false |

**API 调用：**
```bash
# 获取 AI 配置
GET /api/admin/config/ai

# 更新 AI 配置
PUT /api/admin/config/ai
{
  "provider": "openai",
  "model": "gpt-4o-mini",
  "apiKey": "sk-xxx",
  "temperature": 0.7,
  "maxTokens": 2000,
  "enableImageGeneration": false
}
```

---

### 5. 外观配置 (`/api/admin/config/appearance`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| primaryColor | 主题色 | #FF6B35 |
| fontFamily | 字体 | Inter |
| borderRadius | 圆角风格 | rounded-lg |
| darkMode | 暗黑模式 | false |
| sidebarCompact | 紧凑侧边栏 | false |
| enableAnimations | 启用动画 | true |

**API 调用：**
```bash
# 获取外观配置
GET /api/admin/config/appearance

# 更新外观配置
PUT /api/admin/config/appearance
{
  "primaryColor": "#FF6B35",
  "fontFamily": "Inter",
  "darkMode": false
}
```

---

### 6. 功能开关配置 (`/api/admin/config/features`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| enableChatbot | 启用聊天机器人 | true |
| enableAtsFloat | 启用 ATS 悬浮窗 | true |
| enablePainPoints | 首页痛点区 | true |
| enableFeaturesGrid | 功能网格 | true |
| enableReportDemo | 报告演示 | true |
| enableTestimonials | 用户评价 | true |
| enableFAQ | FAQ 区域 | true |
| enableRegistration | 开放注册 | true |
| requireEmailVerification | 需要邮箱验证 | false |
| enableSitemap | 启用 Sitemap | true |

**API 调用：**
```bash
# 获取功能配置
GET /api/admin/config/features

# 更新功能配置
PUT /api/admin/config/features
{
  "enableChatbot": true,
  "enableRegistration": true,
  "requireEmailVerification": false
}
```

---

### 7. 安全告警配置 (`/api/admin/config/security-alerts`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| adminRatioWarning | 管理员比例告警阈值 | 20% |
| aiErrorRateWarning | AI 错误率告警阈值 | 5% |
| loginFailureRateWarning | 登录失败率阈值 | 15% |
| loginFailureMinTotal | 最小登录次数 | 20 |
| loginSingleIpFailureWarning | 单 IP 失败次数 | 10 |
| emailAlertsEnabled | 启用邮件告警 | false |
| emailRecipients | 告警收件人 | [] |

**API 调用：**
```bash
# 获取安全配置
GET /api/admin/config/security-alerts

# 更新安全配置
POST /api/admin/config/security-alerts
{
  "adminRatioWarning": 20,
  "aiErrorRateWarning": 5,
  "emailAlertsEnabled": true,
  "emailRecipients": ["admin@example.com"]
}
```

---

### 8. 系统元信息 (`/api/admin/config/system-meta`)

| 配置项 | 说明 |
|--------|------|
| version | 系统版本 |
| frontendStack | 前端技术栈 |
| backendStack | 后端技术栈 |
| changelog | 更新日志 |

---

### 9. 站点公开配置 (`/api/config`)

前端展示用配置，支持从数据库读取覆盖默认配置：

- 导航菜单（header / headerEn）
- 页脚链接（footer / footerEn）
- 功能开关（features）
- 分析配置（analytics）
- 页面配置（pages）

**API 调用：**
```bash
# 获取公开配置（无需登录）
GET /api/config

# 更新配置（需要管理员权限）
PUT /api/config
{
  "siteName": "My Site",
  "header": { ... },
  "footer": { ... },
  "features": { ... }
}
```

---

## 🚀 上线配置流程（推荐）

### 第一步：环境变量（必需，共 3 项）

```bash
# 创建 backend/.env
JWT_SECRET=$(openssl rand -hex 32)
DATABASE_URL=postgresql://user:pass@host:5432/db
NODE_ENV=production
PORT=3001
```

### 第二步：启动服务

```bash
cd backend
npm start

cd ..
npm run dev
```

### 第三步：登录后台配置

1. 访问 `http://localhost:5173/admin/login`
2. 使用默认账号登录
3. 进入「系统设置」逐项配置

### 第四步：验证配置

```bash
# 检查配置是否生效
curl http://localhost:3001/api/config
curl http://localhost:3001/api/admin/config/site
```

---

## 📊 配置存储位置

| 配置类型 | 存储位置 | 说明 |
|----------|----------|------|
| 环境变量 | 内存 | 启动时加载，不可修改 |
| 站点配置 | 数据库 | admin_settings 表 |
| OAuth 配置 | 数据库 | admin_settings 表 |
| 支付配置 | 数据库 | admin_settings 表 |
| AI 配置 | 数据库 | admin_settings 表 |
| 功能开关 | 数据库 | admin_settings 表 |

---

## ⚠️ 重要提示

### 关于敏感配置

虽然 **API Keys**（如 OpenAI Key、Stripe Key）可以通过后台配置，但建议：

1. **首次启动**时通过环境变量设置
2. **后续修改**可通过后台管理
3. **生产环境**务必使用 HTTPS

### 关于配置缓存

- 配置会缓存 5 分钟（`CACHE_TTL = 5 * 60 * 1000`）
- 修改配置后可调用 `POST /api/config/clear-cache` 清除缓存

### 关于配置优先级

1. 环境变量（最高优先级，启动时确定）
2. 数据库配置（可通过后台修改）
3. 默认配置（兜底）

---

## ✅ 总结

| 配置项 | 环境变量 | 后台管理 | 说明 |
|--------|----------|----------|------|
| JWT_SECRET | ✅ 必需 | ❌ | 服务启动必需 |
| DATABASE_URL | ✅ 必需 | ❌ | 数据库连接 |
| NODE_ENV | ✅ 可选 | ❌ | 运行环境 |
| PORT | ✅ 可选 | ❌ | 服务端口 |
| 站点信息 | ❌ | ✅ 支持 | 名称/邮箱/版权 |
| OAuth 登录 | ❌ | ✅ 支持 | Google/LinkedIn |
| 支付渠道 | ❌ | ✅ 支持 | Stripe/PayPal/支付宝/微信 |
| AI 服务 | ❌ | ✅ 支持 | OpenAI/DeepSeek/Gemini |
| 外观主题 | ❌ | ✅ 支持 | 颜色/字体/模式 |
| 功能开关 | ❌ | ✅ 支持 | 各项功能启用/禁用 |
| 安全告警 | ❌ | ✅ 支持 | 阈值/邮件通知 |

**结论：除了 4 个基础配置项，其他全部可以在后台管理，无需修改代码！**
