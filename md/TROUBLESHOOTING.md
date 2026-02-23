# 页面空白问题排查指南

## 问题症状

使用 Docker 部署后，打开网站页面显示空白。

## 可能原因及解决方案

### 1. i18n 初始化失败 ❌

**问题**: i18n 配置导入翻译文件时使用了 `.ts` 扩展名

**解决**: 
```typescript
// ❌ 错误
import enTranslations from './locales/en.ts';

// ✅ 正确
import enTranslations from './locales/en';
```

**已修复文件**: `src/i18n/index.ts`

---

### 2. AuthProvider 无限加载 ⏳

**问题**: AuthProvider 初始化时调用 API 验证 token，如果后端不可用会导致无限加载

**解决**: 添加超时和错误处理
```typescript
// 添加 5 秒超时
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000);
```

**已修复文件**: `src/contexts/AuthContext.tsx`

---

### 3. main.tsx 被修改 📝

**问题**: main.tsx 被意外修改为测试代码

**解决**: 恢复正确的入口文件
```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**已修复文件**: `src/main.tsx`

---

### 4. Vite 基础路径配置 🛤️

**问题**: Vite 的 `base` 配置与 Nginx 不匹配

**检查**:
```typescript
// vite.config.ts
export default defineConfig({
  base: '/', // 确保是 '/'
});
```

**已确认配置**: ✅ 正确

---

### 5. Nginx 配置问题 ⚙️

**问题**: Nginx 未正确配置 SPA 路由

**检查 nginx.conf**:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

**已确认配置**: ✅ 正确

---

### 6. Docker 构建参数 🔧

**问题**: 构建时缺少必要的环境变量

**解决**: 确保 Dockerfile 中设置正确的构建参数
```dockerfile
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
```

**已确认配置**: ✅ 正确

---

## 排查步骤

### 步骤 1: 本地测试构建

```bash
cd /path/to/app
npm run build
npm run preview
```

打开 http://localhost:4173 检查是否正常

### 步骤 2: 检查浏览器控制台

打开浏览器开发者工具，查看：
1. **Console** - 是否有 JavaScript 错误
2. **Network** - 是否成功加载 JS/CSS 文件
3. **Application** - localStorage 是否有异常

### 步骤 3: 检查 Docker 容器日志

```bash
docker logs <container_id>
```

### 步骤 4: 进入容器内部检查

```bash
docker exec -it <container_id> sh
curl http://localhost/
```

---

## 常见错误及修复

### 错误 1: `Cannot find module './locales/en.ts'`

**原因**: i18n 导入使用了 `.ts` 扩展名

**修复**:
```bash
# 修改 src/i18n/index.ts
# 移除 .ts 扩展名
npm run build
```

### 错误 2: 页面一直显示"加载中..."

**原因**: AuthProvider 等待 API 响应

**修复**:
```bash
# AuthContext.tsx 已添加 5 秒超时
# 重新构建即可
npm run build
```

### 错误 3: 刷新页面 404

**原因**: Nginx 未配置 try_files

**修复**:
```nginx
# 确保 nginx.conf 包含
location / {
    try_files $uri $uri/ /index.html;
}
```

---

## 快速验证脚本

```bash
#!/bin/bash

echo "🔍 检查构建产物..."
ls -la dist/

echo "🔍 检查 index.html..."
grep -o "root" dist/index.html

echo "🔍 检查 JS 文件..."
ls dist/assets/*.js | head -5

echo "✅ 检查完成"
```

---

## 最终测试

### 本地开发模式
```bash
npm run dev
# 访问 http://localhost:5173
```

### 生产构建预览
```bash
npm run build
npm run preview
# 访问 http://localhost:4173
```

### Docker 部署
```bash
docker build -t evalshare .
docker run -p 3000:80 evalshare
# 访问 http://localhost:3000
```

---

## 已修复的问题清单

- ✅ i18n 导入路径修复（移除 .ts 扩展名）
- ✅ AuthProvider 添加超时处理
- ✅ main.tsx 恢复正确的 App 导入
- ✅ 错误边界组件完善
- ✅ 构建配置验证通过

---

## 如果问题仍然存在

1. **清除浏览器缓存** - 强制刷新（Cmd+Shift+R）
2. **清除 localStorage** - 打开开发者工具 → Application → Storage → Clear
3. **检查控制台错误** - 截图错误信息
4. **提供详细信息** - Docker 日志、网络请求等

---

## 联系支持

如果以上步骤都无法解决问题，请提供：
- 浏览器控制台截图
- Docker 容器日志
- 访问的 URL 和浏览器版本
