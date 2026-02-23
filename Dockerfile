# ============================================
# 阶段 1: 依赖安装
# ============================================
FROM node:20-alpine AS deps

WORKDIR /app

# 安装构建所需的系统依赖
RUN apk add --no-cache libc6-compat vips-dev

# 优先复制 package 文件，利用缓存层
COPY package*.json ./

# 禁用 husky 并安装所有依赖（包括 devDependencies，因为构建需要）
ENV HUSKY=0
RUN npm ci --legacy-peer-deps && npm cache clean --force

# ============================================
# 阶段 2: 构建
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# 设置构建参数
ARG VITE_API_URL=/api
ARG VITE_APP_VERSION=1.0.0
ARG VITE_BUILD_TIME

# 设置环境变量
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
ENV VITE_BUILD_TIME=${VITE_BUILD_TIME}
ENV HUSKY=0

# 复制依赖
COPY --from=deps /app/node_modules ./node_modules

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# ============================================
# 阶段 3: 生产运行
# ============================================
FROM nginx:alpine AS runner

# 安装安全更新
RUN apk update && apk upgrade && apk add --no-cache curl

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# 复制 Docker 专用 nginx 配置（仅监听 HTTP，由上游网关终止 HTTPS）
COPY deploy/docker-nginx.conf /etc/nginx/nginx.conf

# 复制构建产物
COPY --from=builder --chown=nextjs:nodejs /app/dist /usr/share/nginx/html

RUN mkdir -p /var/cache/nginx/client_temp && \
    chown -R nextjs:nodejs /var/cache/nginx

RUN echo '#!/bin/sh' > /healthcheck.sh && \
    echo 'curl -f http://localhost/ || exit 1' >> /healthcheck.sh && \
    chmod +x /healthcheck.sh

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD /healthcheck.sh

EXPOSE 80

USER nextjs

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
