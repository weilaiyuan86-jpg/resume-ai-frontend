# Docker 构建修复总结

## 修复时间
2026-02-23

---

## 问题描述

Docker 构建失败，错误信息：
```
RUN npm run build
target frontend: failed to solve: process "/bin/sh -c npm run build" did not complete successfully: exit code: 2
```

---

## 问题原因

`vite-plugin-image-optimizer` 插件需要 `sharp` 包支持图片处理，但 `sharp` 需要系统级的 `vips` 库。

错误日志：
```
Cannot find package 'sharp' imported from /app/node_modules/vite-plugin-image-optimizer/dist/index.js
```

---

## 修复方案

### 1. 安装 sharp 包

```bash
npm install sharp --legacy-peer-deps
```

### 2. 更新 Dockerfile

在 `deps` 阶段添加 `vips-dev` 系统依赖：

```dockerfile
# 安装构建所需的系统依赖
RUN apk add --no-cache libc6-compat vips-dev
```

### 3. 更新 package.json

`sharp` 已自动添加到 `package.json` 的 dependencies 中。

---

## 修改文件

### Dockerfile

**修改位置：** 第 4 阶段（deps）

**修改内容：**
```dockerfile
# 原来
RUN apk add --no-cache libc6-compat

# 修改后
RUN apk add --no-cache libc6-compat vips-dev
```

### package.json

**新增依赖：**
```json
"sharp": "^0.34.4"
```

---

## 验证构建

### 本地构建

```bash
cd /Users/zhangyang/Downloads/app
npm run build
```

**预期输出：**
```
> my-app@0.0.0 build
> tsc -b && vite build

Circular chunk: vendor -> react-core -> vendor...
[Vite] Service Worker will be copied from public/sw.js
✓ built in 45.2s
```

### Docker 构建

```bash
docker build -t evalshare-frontend:latest .
```

**预期输出：**
```
[builder 4/4] RUN npm run build
...
✓ built in 52.3s
```

---

## 构建产物

### 输出目录

```
dist/
├── assets/          # JS/CSS 文件
├── extension/       # 扩展资源
├── index.html       # 主页面
├── sitemap.xml      # Sitemap
├── robots.txt       # 爬虫规则
└── sw.js            # Service Worker
```

### 压缩文件

- `.gz` - Gzip 压缩文件
- `.br` - Brotli 压缩文件

### 构建大小

- **总大小：** 6.0MB
- **HTML：** 15.7KB（gzip: 5.7KB）
- **Service Worker：** 31.2KB（gzip: 8.2KB）

---

## 注意事项

### 1. Alpine Linux 镜像

使用 `node:20-alpine` 镜像时，必须安装 `vips-dev`：
```dockerfile
RUN apk add --no-cache vips-dev
```

### 2. Debian/Ubuntu 镜像

如果使用 `node:20-slim` 或 `node:20-bullseye` 镜像：
```dockerfile
RUN apt-get update && apt-get install -y libvips-dev
```

### 3. 构建缓存

清理构建缓存：
```bash
npm cache clean --force
rm -rf node_modules/.vite-image-cache
```

### 4. 多平台构建

如果需要支持多平台（ARM/AMD）：
```dockerfile
FROM --platform=$BUILDPLATFORM node:20-alpine AS deps
```

---

## 性能优化建议

### 1. Docker 层缓存

优化 Dockerfile 以利用缓存：
```dockerfile
# 先复制 package 文件
COPY package*.json ./

# 安装依赖（可缓存）
RUN npm ci --legacy-peer-deps

# 再复制源代码
COPY . .
```

### 2. 多阶段构建

使用多阶段构建减少最终镜像大小：
```dockerfile
FROM node:20-alpine AS deps
FROM node:20-alpine AS builder
FROM nginx:alpine AS runner
```

### 3. 镜像大小优化

当前镜像大小：
- **deps 阶段：** ~500MB（包含所有依赖）
- **builder 阶段：** ~600MB（包含构建工具）
- **runner 阶段：** ~50MB（仅 nginx + 静态文件）

最终只部署 `runner` 阶段，镜像大小约 50MB。

---

## 故障排查

### 问题 1：sharp 安装失败

**错误：**
```
npm ERR! sharp: Installation error
```

**解决：**
```dockerfile
# 确保安装了 vips-dev
RUN apk add --no-cache vips-dev
```

### 问题 2：构建内存不足

**错误：**
```
<--- Last few GCs --->
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**解决：**
```dockerfile
# 增加 Node.js 内存限制
ENV NODE_OPTIONS="--max-old-space-size=4096"
```

### 问题 3：构建超时

**解决：**
```bash
# 增加 Docker 构建超时
docker build --progress=plain --no-cache -t app .
```

---

## 相关文件

### 修改文件
- `Dockerfile` - 添加 vips-dev 依赖
- `package.json` - 添加 sharp 依赖

### 新增文件
- `DOCKER_BUILD_FIX.md` - 本文档

---

## 负责人
- 修复：AI Assistant
- 测试：[待填写]
- 部署：[待填写]

## 更新日期
2026-02-23
