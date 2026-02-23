# EvalShare 部署说明

## ✅ 已修复的问题

### 1. 页面空白问题
**原因**: i18n 配置导入翻译文件时使用了 `.ts` 扩展名
**修复**: 移除扩展名，使用 `import from './locales/en'`
**文件**: `src/i18n/index.ts`

### 2. AuthProvider 无限加载
**原因**: 初始化时调用 API 验证 token，后端不可用时导致问题
**修复**: 添加 5 秒超时和错误处理
**文件**: `src/contexts/AuthContext.tsx`

### 3. main.tsx 入口文件
**原因**: 被意外修改为测试代码
**修复**: 恢复正确的 App 导入
**文件**: `src/main.tsx`

---

## 🚀 部署方式

### 方式 1: Docker 部署（推荐）

#### 构建镜像
```bash
docker build -t evalshare:latest .
```

#### 运行容器
```bash
docker run -d -p 3000:80 --name evalshare-app evalshare:latest
```

#### 使用 Docker Compose
```bash
docker-compose up -d
```

#### 访问
打开 http://localhost:3000

---

### 方式 2: 本地预览

#### 开发模式
```bash
npm install
npm run dev
# 访问 http://localhost:5173
```

#### 生产预览
```bash
npm run build
npm run preview
# 访问 http://localhost:4173
```

---

## 📁 关键文件说明

| 文件 | 说明 | 是否已修复 |
|------|------|-----------|
| `src/i18n/index.ts` | i18n 配置 | ✅ |
| `src/contexts/AuthContext.tsx` | 认证上下文 | ✅ |
| `src/main.tsx` | 应用入口 | ✅ |
| `src/App.tsx` | 根组件 | ✅ |
| `Dockerfile` | Docker 构建配置 | ✅ |
| `nginx.conf` | Nginx 配置 | ✅ |
| `vite.config.ts` | Vite 配置 | ✅ |

---

## 🔍 故障排查

如果部署后页面仍然空白，请按以下步骤排查：

### 1. 检查浏览器控制台
打开开发者工具（F12），查看：
- **Console** 标签 - 是否有 JavaScript 错误
- **Network** 标签 - JS/CSS 文件是否成功加载
- **Application** 标签 - 清除 localStorage 后重试

### 2. 检查 Docker 容器
```bash
# 查看容器状态
docker ps

# 查看容器日志
docker logs evalshare-app

# 进入容器内部
docker exec -it evalshare-app sh

# 在容器内测试
curl http://localhost/
```

### 3. 清除缓存
- 浏览器缓存：Ctrl+Shift+Delete
- Service Worker：开发者工具 → Application → Service Workers → Unregister
- localStorage：开发者工具 → Application → Local Storage → Clear

### 4. 验证构建产物
```bash
# 检查 dist 文件夹
ls -la dist/
ls -la dist/assets/

# 检查 index.html
cat dist/index.html
```

---

## ⚙️ 环境变量配置

### 前端环境变量
创建 `.env` 文件（或使用 Docker 构建参数）：

```env
VITE_API_URL=/api
VITE_APP_VERSION=1.0.0
```

### Docker 构建参数
```bash
docker build \
  --build-arg VITE_API_URL=/api \
  --build-arg VITE_APP_VERSION=1.0.0 \
  -t evalshare:latest .
```

---

## 📊 健康检查

### Docker 健康检查
容器已配置健康检查：
```bash
docker inspect --format='{{.State.Health.Status}}' evalshare-app
```

### 手动健康检查
```bash
curl http://localhost:3000/health
```

---

## 🛡️ 安全配置

### Nginx 安全头
已配置以下安全头：
- `X-Frame-Options: SAMEORIGIN` - 防止点击劫持
- `X-Content-Type-Options: nosniff` - 防止 MIME 类型嗅探
- `X-XSS-Protection: 1; mode=block` - XSS 防护

### HTTPS 配置（生产环境）
生产环境建议使用 Nginx 反向代理配置 HTTPS：
```nginx
server {
    listen 443 ssl;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    # ... 其他配置
}
```

---

## 📝 更新部署

### 更新应用
```bash
# 停止旧容器
docker stop evalshare-app
docker rm evalshare-app

# 构建新镜像
docker build -t evalshare:latest .

# 启动新容器
docker run -d -p 3000:80 --name evalshare-app evalshare:latest
```

### 滚动更新（Docker Compose）
```bash
docker-compose pull
docker-compose up -d
```

---

## 📞 技术支持

如果遇到问题：
1. 查看 `TROUBLESHOOTING.md` 详细排查指南
2. 检查浏览器控制台错误信息
3. 提供 Docker 日志和复现步骤

---

## ✅ 验证清单

部署完成后，请验证以下功能：

- [ ] 首页正常加载
- [ ] 导航栏显示正常
- [ ] 语言切换功能可用
- [ ] ATS 检测页面可访问
- [ ] 简历编辑器可访问
- [ ] 登录/注册页面正常
- [ ] 移动端响应式正常
- [ ] 刷新页面不 404
- [ ] 静态资源正确加载
- [ ] API 请求正常（如果后端已部署）

---

**最后更新**: 2024-02-19
**版本**: 1.0.0
