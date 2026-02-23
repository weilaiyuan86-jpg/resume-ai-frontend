# OAuth 回调地址动态配置指南
# OAuth Callback URL Dynamic Configuration

**日期**: 2026-02-21  
**功能**: 支持多环境部署的 OAuth 回调地址配置

---

## 📋 问题背景 / Background

### 原始问题
> 配置授权重定向 URI：`http://localhost:5173/auth/callback`，我后期上线用域名，也是这个地址吗？后台配置能动态配置吗？

### 痛点
1. **开发环境**：使用 `http://localhost:5173/auth/callback`
2. **生产环境**：需要使用 `https://www.evalshare.com/auth/callback`
3. **测试环境**：可能需要 `https://test.evalshare.com/auth/callback`

传统方式需要修改代码或环境变量，重新部署。

---

## ✅ 解决方案 / Solution

### 实现功能

| 功能 | 状态 | 说明 |
|------|------|------|
| 默认回调地址 | ✅ | 自动使用当前域名 |
| 自定义回调地址 | ✅ | 可在后台手动配置 |
| 多环境支持 | ✅ | 不同环境自动适配 |
| 动态更新 | ✅ | 修改后立即生效 |
| 数据库存储 | ✅ | 配置保存到数据库 |

---

## 🎯 使用方式 / Usage

### 方式 1：自动使用当前域名（推荐）

**开发环境**:
```
前端地址：http://localhost:5173
回调地址：http://localhost:5173/auth/callback（自动）
```

**生产环境**:
```
前端地址：https://www.evalshare.com
回调地址：https://www.evalshare.com/auth/callback（自动）
```

**配置方法**:
1. 登录后台管理
2. 进入「第三方登录」
3. 不填写自定义回调地址
4. 系统自动使用当前访问域名

### 方式 2：手动自定义回调地址

适用于特殊部署场景：

**配置方法**:
1. 登录后台管理
2. 进入「第三方登录」
3. 点击「自定义」按钮
4. 输入自定义回调地址
5. 保存配置

**示例**:
```
开发环境自定义：
http://localhost:5173/auth/callback

生产环境自定义：
https://www.evalshare.com/auth/callback

测试环境自定义：
https://test.evalshare.com/auth/callback
```

---

## 🔧 技术实现 / Technical Implementation

### 后端实现

**文件**: `/backend/src/config/passport.js`

```javascript
// 动态构建回调地址
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

// 从数据库读取配置（包含自定义回调地址）
const googleConfig = await getOAuthConfig('google');
const googleCallbackURL = googleConfig.callbackURL || `${frontendUrl}/auth/callback`;

// 使用动态回调地址
console.log(`Google OAuth initialized (callback: ${googleCallbackURL})`);
```

**数据库存储**:
```sql
-- 查询 OAuth 配置
SELECT key, value FROM admin_settings 
WHERE key = 'oauth_google';

-- 配置结构
{
  "clientId": "xxx.apps.googleusercontent.com",
  "clientSecret": "GOCSPX-xxx",
  "callbackURL": "https://www.evalshare.com/auth/callback",
  "enabled": true
}
```

### 前端实现

**文件**: `/src/pages/admin/settings/OAuthSettings.tsx`

```typescript
// 自动获取当前域名
const defaultCallback = `${window.location.origin}/auth/callback`;

// 保存配置时
await adminApi.put('/admin/config/oauth', {
  provider: 'google',
  clientId,
  clientSecret,
  callbackURL: customCallback || defaultCallback,
});
```

---

## 📊 配置示例 / Configuration Examples

### 开发环境

```
访问后台：http://localhost:5173/admin
默认回调：http://localhost:5173/auth/callback

Google Cloud Console 配置:
- Authorized redirect URIs:
  http://localhost:5173/auth/callback

LinkedIn Developer 配置:
- Redirect URLs:
  http://localhost:5173/auth/callback
```

### 生产环境

```
访问后台：https://www.evalshare.com/admin
默认回调：https://www.evalshare.com/auth/callback

Google Cloud Console 配置:
- Authorized redirect URIs:
  https://www.evalshare.com/auth/callback

LinkedIn Developer 配置:
- Redirect URLs:
  https://www.evalshare.com/auth/callback
```

### 多环境部署

```yaml
# 开发环境
development:
  FRONTEND_URL: http://localhost:5173
  callbackURL: http://localhost:5173/auth/callback

# 测试环境
staging:
  FRONTEND_URL: https://test.evalshare.com
  callbackURL: https://test.evalshare.com/auth/callback

# 生产环境
production:
  FRONTEND_URL: https://www.evalshare.com
  callbackURL: https://www.evalshare.com/auth/callback
```

---

## 🚀 部署步骤 / Deployment Steps

### 步骤 1: 开发环境配置

1. **启动服务**
   ```bash
   # 后端
   cd backend && npm run dev
   
   # 前端
   npm run dev
   ```

2. **配置 OAuth**
   - 访问：`http://localhost:5173/admin?tab=oauth`
   - 输入 Client ID 和 Secret
   - 回调地址保持默认（或自定义）
   - 保存并启用

3. **Google/LinkedIn 控制台配置**
   ```
   Authorized redirect URIs:
   http://localhost:5173/auth/callback
   ```

### 步骤 2: 生产环境部署

1. **部署应用**
   ```bash
   # 构建前端
   npm run build
   
   # 启动后端
   NODE_ENV=production npm start
   ```

2. **配置环境变量**
   ```bash
   # backend/.env
   FRONTEND_URL=https://www.evalshare.com
   NODE_ENV=production
   ```

3. **后台配置 OAuth**
   - 访问：`https://www.evalshare.com/admin?tab=oauth`
   - 输入 Client ID 和 Secret
   - 回调地址会自动使用：`https://www.evalshare.com/auth/callback`
   - 保存并启用

4. **Google/LinkedIn 控制台更新**
   ```
   Authorized redirect URIs:
   https://www.evalshare.com/auth/callback
   ```

---

## ✅ 验证清单 / Verification Checklist

### 开发环境验证
- [ ] 访问 `http://localhost:5173/admin?tab=oauth`
- [ ] 看到默认回调地址 `http://localhost:5173/auth/callback`
- [ ] 配置 Google/LinkedIn OAuth
- [ ] 在 Google Cloud Console 配置相同回调地址
- [ ] 测试登录功能正常

### 生产环境验证
- [ ] 部署到生产服务器
- [ ] 访问 `https://www.evalshare.com/admin?tab=oauth`
- [ ] 确认默认回调地址为 `https://www.evalshare.com/auth/callback`
- [ ] 配置 OAuth 凭证
- [ ] 在 Google Cloud Console 添加生产回调地址
- [ ] 测试生产环境登录功能

### 多环境验证
- [ ] 测试环境配置正确
- [ ] 各环境回调地址独立
- [ ] 切换环境不影响配置

---

## 🎯 优势对比 / Advantages

| 特性 | 传统方式 | 动态配置方式 |
|------|---------|-------------|
| 配置方式 | 修改代码/环境变量 | 后台可视化配置 |
| 多环境支持 | 需要多套配置 | 自动适配 |
| 部署复杂度 | 高（需重新部署） | 低（即时生效） |
| 回调地址显示 | ❌ 不显示 | ✅ 清晰显示 |
| 自定义能力 | ⚠️ 有限 | ✅ 完全自定义 |
| 错误提示 | ❌ 无 | ✅ 清晰提示 |

---

## 🐛 常见问题 / Troubleshooting

### 问题 1: 回调地址不匹配

**错误**: `redirect_uri_mismatch`

**原因**: Google/LinkedIn 控制台配置的地址与实际回调地址不一致

**解决**:
1. 在后台查看当前回调地址
2. 在 Google Cloud Console 添加完全相同的地址
3. 保存后重试

### 问题 2: 生产环境使用开发回调地址

**原因**: 数据库中保存了开发环境的配置

**解决**:
1. 登录生产环境后台
2. 重新配置 OAuth，使用生产回调地址
3. 或在数据库修改：
   ```sql
   UPDATE admin_settings 
   SET value = jsonb_set(value, '{callbackURL}', '"https://www.evalshare.com/auth/callback"')
   WHERE key = 'oauth_google';
   ```

### 问题 3: 自定义回调地址不生效

**原因**: 浏览器缓存或配置未保存

**解决**:
1. 清除浏览器缓存
2. 重新保存配置
3. 检查数据库配置是否正确

---

## 📁 修改的文件 / Modified Files

### 后端
1. **`/backend/src/config/passport.js`** 🔧
   - 支持从数据库读取 `callbackURL`
   - 动态构建回调地址
   - 日志显示实际回调地址

### 前端
1. **`/src/pages/admin/settings/OAuthSettings.tsx`** 🔧
   - 显示默认回调地址
   - 支持自定义回调地址输入
   - 保存时传递 `callbackURL` 参数

---

## 🎉 总结 / Summary

### 实现功能
- ✅ 自动使用当前域名作为回调地址
- ✅ 支持手动自定义回调地址
- ✅ 多环境自动适配
- ✅ 配置保存到数据库
- ✅ 修改后立即生效

### 使用场景
1. **开发环境**: `http://localhost:5173/auth/callback`
2. **生产环境**: `https://www.evalshare.com/auth/callback`
3. **测试环境**: `https://test.evalshare.com/auth/callback`
4. **自定义**: 任意合法的 OAuth 回调地址

### 优势
- 🚀 无需修改代码
- 🚀 无需重新部署
- 🚀 后台可视化配置
- 🚀 多环境自动适配

---

## 📞 获取帮助

- **配置指南**: `/OAUTH_CONFIG_GUIDE.md`
- **后台配置**: `/OAUTH_BACKEND_CONFIG_FIX.md`
- **启动修复**: `/BACKEND_STARTUP_FIX.md`
