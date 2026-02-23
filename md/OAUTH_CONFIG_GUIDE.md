# OAuth 第三方登录配置指南
# OAuth Third-Party Login Configuration Guide

**日期**: 2026-02-21  
**状态**: ✅ 后端已实现，⚠️ 需要配置环境变量

---

## 📋 概述 / Overview

系统已完整支持以下第三方登录方式：

| 提供商 | 后端支持 | 前端集成 | 管理员配置页面 | 状态 |
|--------|---------|---------|---------------|------|
| **Google** | ✅ | ✅ | ⏳ | 需配置环境变量 |
| **LinkedIn** | ✅ | ✅ | ⏳ | 需配置环境变量 |

---

## 🔧 后端实现 / Backend Implementation

### 已有文件

1. **OAuth 路由** - `/backend/src/api/auth/oauth.js`
   - `GET /api/auth/oauth/google` - Google 登录入口
   - `GET /api/auth/oauth/google/callback` - Google 回调处理
   - `GET /api/auth/oauth/linkedin` - LinkedIn 登录入口
   - `GET /api/auth/oauth/linkedin/callback` - LinkedIn 回调处理
   - `GET /api/auth/oauth/providers` - 获取已配置的 OAuth 提供商

2. **Passport 配置** - `/backend/src/config/passport.js`
   - Google OAuth 2.0 Strategy
   - LinkedIn OAuth 2.0 Strategy
   - 自动用户查找或创建
   - JWT Token 生成

3. **管理员配置 API** - `/backend/src/api/admin/config.js`
   - `GET /api/admin/config` - 获取配置状态
   - `POST /api/admin/config/oauth` - 更新 OAuth 配置

### 后端环境变量

需要在 `backend/.env` 中配置以下变量：

```bash
# Google OAuth 配置
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# LinkedIn OAuth 配置
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# JWT 配置（必需）
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=7d

# 前端地址（用于回调）
FRONTEND_URL=http://localhost:5173
```

---

## 🎯 Google OAuth 配置步骤

### 1. 创建 Google Cloud 项目

1. 访问 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建新项目或选择现有项目
3. 启用 **Google+ API**

### 2. 创建 OAuth 客户端

1. 导航到 **APIs & Services** > **Credentials**
2. 点击 **Create Credentials** > **OAuth client ID**
3. 选择 **Web application**
4. 配置授权重定向 URI：
   ```
   http://localhost:5173/auth/callback          # 开发环境
   https://www.evalshare.com/auth/callback      # 生产环境
   ```
5. 点击 **Create**
6. 复制 **Client ID** 和 **Client Secret**

### 3. 配置环境变量

编辑 `backend/.env`：

```bash
GOOGLE_CLIENT_ID=123456789-abc123def456.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnop
```

### 4. 测试 Google 登录

1. 启动后端服务器：`cd backend && npm run dev`
2. 访问登录页面：`http://localhost:5173/login`
3. 点击 **Google** 按钮
4. 选择 Google 账户
5. 应该成功登录并跳转到首页

---

## 💼 LinkedIn OAuth 配置步骤

### 1. 创建 LinkedIn App

1. 访问 [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. 登录并创建新应用
3. 填写应用信息：
   - **App Name**: EvalShare
   - **LinkedIn Page**: （可选）
   - **App Logo**: 上传应用图标
   - **Privacy Policy URL**: `https://www.evalshare.com/privacy`
   - **User Agreement**: `https://www.evalshare.com/terms`

### 2. 配置认证

1. 导航到 **Auth** 标签页
2. 添加授权重定向 URL：
   ```
   http://localhost:5173/auth/callback          # 开发环境
   https://www.evalshare.com/auth/callback      # 生产环境
   ```
3. 记下 **Client ID** 和 **Client Secret**

### 3. 添加权限

在 **Auth** 标签页，请求以下权限：
- `r_emailaddress` - 获取用户邮箱
- `r_liteprofile` - 获取基本资料信息

### 4. 配置环境变量

编辑 `backend/.env`：

```bash
LINKEDIN_CLIENT_ID=86xxxxxxxxxx
LINKEDIN_CLIENT_SECRET=xxxxxxxxxxxxxxxx
```

### 5. 测试 LinkedIn 登录

1. 确保后端服务器运行
2. 访问登录页面
3. 点击 **LinkedIn** 按钮
4. 授权应用
5. 应该成功登录

---

## 🖥️ 前端集成 / Frontend Integration

### 登录页面

文件：`/src/pages/Login.tsx`

```tsx
// Google 登录
<Button
  onClick={() => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/google`;
  }}
>
  Google
</Button>

// LinkedIn 登录
<Button
  onClick={() => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/linkedin`;
  }}
>
  LinkedIn
</Button>
```

### 注册页面

文件：`/src/pages/Register.tsx`

同样的 OAuth 按钮实现。

### 回调处理

文件：`/src/pages/AuthCallback.tsx`

```tsx
// 处理 OAuth 回调
const token = searchParams.get('token');
if (token) {
  localStorage.setItem('auth_token', token);
  // 获取用户信息并登录
}
```

---

## 🔐 安全考虑 / Security Considerations

### 1. 环境变量安全

- ⚠️ **永远不要**将 `.env` 文件提交到 Git
- ✅ 使用 `.env.example` 作为模板
- ✅ 在生产环境使用配置管理工具（如 AWS Secrets Manager）

### 2. 回调 URL 验证

后端已配置严格的回调 URL 验证：
```javascript
callbackURL: '/api/auth/oauth/google/callback'
```

### 3. JWT Token 安全

- 使用强密钥（至少 32 位随机字符）
- 设置合理的过期时间（建议 7 天）
- 生产环境使用 HTTPS

---

## 🛠️ 故障排查 / Troubleshooting

### 问题 1: "Google OAuth not configured"

**原因**: 环境变量未配置

**解决方案**:
```bash
# 检查 backend/.env 是否存在
cat backend/.env | grep GOOGLE_CLIENT_ID

# 如果没有，创建并配置
echo "GOOGLE_CLIENT_ID=xxx" >> backend/.env
```

### 问题 2: 回调 URL 不匹配

**错误**: `redirect_uri_mismatch`

**解决方案**:
1. 检查 Google Cloud Console 中的授权重定向 URI
2. 确保与 `FRONTEND_URL` 一致
3. 开发环境：`http://localhost:5173/auth/callback`
4. 生产环境：`https://www.evalshare.com/auth/callback`

### 问题 3: LinkedIn 登录失败

**可能原因**:
- 应用未通过 LinkedIn 审核
- 缺少必要的权限（r_emailaddress, r_liteprofile）

**解决方案**:
1. 检查 LinkedIn Developer Portal 中的应用状态
2. 确保已请求必要的权限
3. 等待应用审核通过（如需）

---

## 📁 相关文件 / Related Files

### 后端
```
backend/
├── src/
│   ├── api/
│   │   └── auth/
│   │       ├── oauth.js          # OAuth 路由
│   │       └── index.js          # 认证主入口
│   ├── config/
│   │   └── passport.js           # Passport OAuth 配置
│   └── index.js                  # 服务器入口（注册路由）
└── .env                          # 环境变量（需创建）
```

### 前端
```
src/
├── pages/
│   ├── Login.tsx                 # 登录页面（含 OAuth 按钮）
│   ├── Register.tsx              # 注册页面（含 OAuth 按钮）
│   └── AuthCallback.tsx          # OAuth 回调处理
├── lib/
│   └── api.ts                    # API 客户端
└── .env                          # 前端环境变量
```

---

## 🎯 管理员配置页面（待实现）

### 建议功能

在后台管理系统中添加 OAuth 配置页面：

**路径**: `/admin/settings/oauth`

**功能**:
- 显示当前 OAuth 配置状态
- 在线配置 Google/LinkedIn 密钥
- 测试连接
- 启用/禁用 OAuth 登录

**UI 示例**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Google OAuth 配置</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      <div>
        <Label>Client ID</Label>
        <Input value={googleClientId} onChange={...} />
      </div>
      <div>
        <Label>Client Secret</Label>
        <Input type="password" value={googleClientSecret} onChange={...} />
      </div>
      <Button onClick={saveGoogleConfig}>保存配置</Button>
    </div>
  </CardContent>
</Card>
```

---

## ✅ 验证清单 / Verification Checklist

配置完成后，请验证以下项目：

- [ ] `backend/.env` 文件存在且包含所有 OAuth 变量
- [ ] 后端服务器启动无错误
- [ ] Google 登录按钮可以点击
- [ ] Google 登录成功并跳转回首页
- [ ] LinkedIn 登录按钮可以点击
- [ ] LinkedIn 登录成功并跳转回首页
- [ ] 用户数据正确保存到数据库
- [ ] JWT Token 正确生成和存储
- [ ] 回调 URL 配置正确

---

## 📞 获取帮助 / Get Help

### Google OAuth 文档
- [Google Identity Platform](https://developers.google.com/identity)
- [OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)

### LinkedIn OAuth 文档
- [LinkedIn Developer](https://www.linkedin.com/developers/)
- [Sign In with LinkedIn](https://learn.microsoft.com/en-us/linkedin/shared/authentication/sign-in-with-linkedin)

### 项目文档
- [后端 README](/backend/README.md)
- [部署指南](/DEPLOY.md)

---

## 🎉 总结 / Summary

**当前状态**:
- ✅ 后端 OAuth 路由完整实现
- ✅ Passport 策略配置完成
- ✅ 前端登录/注册页面集成
- ✅ 回调处理逻辑完善
- ⚠️ 需要配置环境变量才能使用

**下一步**:
1. 按照本指南获取 Google 和 LinkedIn 的 OAuth 凭证
2. 配置 `backend/.env` 环境变量
3. 重启后端服务器
4. 测试登录功能

配置完成后，用户将可以使用 Google 或 LinkedIn 账户快速登录！🚀
