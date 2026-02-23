# Backend API Service Dockerfile

FROM node:20-alpine

WORKDIR /app

# 安装必要的系统依赖
RUN apk add --no-cache libc6-compat curl

# 复制 package 文件
COPY package*.json ./

# 禁用 husky 并安装依赖
ENV HUSKY=0
RUN npm ci --only=production && npm cache clean --force

# 复制源代码
COPY . .

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

# 切换到非 root 用户
USER nodejs

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# 启动命令
CMD ["node", "src/index.js"]
